import os
import re
import ipaddress
import logging
import httpx
from html.parser import HTMLParser
from urllib.parse import urlparse
from fastapi import HTTPException

logger = logging.getLogger(__name__)

# Email provider configuration
# Option 1: Emergent (original)
EMAIL_BASE_URL = "https://integrations.emergentagent.com"
EMERGENT_EMAIL_KEY = os.environ.get("EMERGENT_EMAIL_KEY", "")

# Option 2: Resend (free: 3,000 emails/month) - RECOMMENDED for production
# Get API key from: https://resend.com/api-keys
RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "")
RESEND_FROM_EMAIL = os.environ.get("RESEND_FROM_EMAIL", "onay@yourdomain.com")

EMAIL_FROM_NAME = os.environ.get("EMAIL_FROM_NAME", "TURKİ")
EMAIL_REPLY_TO = os.environ.get("EMAIL_REPLY_TO")

# Determine which email provider to use
USE_RESEND = bool(RESEND_API_KEY)
USE_EMERGENT = bool(EMERGENT_EMAIL_KEY) and not USE_RESEND
DEV_MODE = not (USE_RESEND or USE_EMERGENT)

if DEV_MODE:
    logger.info("📧 Email: Development mode (logging only)")
elif USE_RESEND:
    logger.info("📧 Email: Using Resend API")
elif USE_EMERGENT:
    logger.info("📧 Email: Using Emergent API")

_SHORTENERS = ("bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "goo.gl", "rebrand.ly")
_CRED_ASK = ("reply with your password", "reply with the code", "send your password", "cvv",
             "send us your password", "enter your password below", "confirm your card number",
             "your full card number", "seed phrase", "recovery phrase", "verify your card",
             "social security number", "confirm your bank details")
_HOSTISH = re.compile(r"\b(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})", re.I)


def _host_ok(host: str) -> bool:
    if not host or "xn--" in host:
        return False
    try:
        ipaddress.ip_address(host)
        return False
    except ValueError:
        pass
    return not any(host == s or host.endswith("." + s) for s in _SHORTENERS)


def _same_site(shown: str, real: str) -> bool:
    return shown == real or real.endswith("." + shown) or shown.endswith("." + real)


class _EmailScan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.urls, self.anchors = set(), [], []
        self._href, self._text = None, []

    def handle_starttag(self, tag, attrs):
        self.tags.add(tag.lower())
        self.urls += [v for k, v in attrs if k.lower() in ("href", "src") and v]
        if tag.lower() == "a":
            self._href = dict((k.lower(), v) for k, v in attrs).get("href")
            self._text = []

    def handle_data(self, data):
        if self._href is not None:
            self._text.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "a" and self._href is not None:
            self.anchors.append((self._href, "".join(self._text)))
            self._href, self._text = None, []


def _assert_safe_email(subject: str, html: str) -> None:
    scan = _EmailScan()
    scan.feed(html)
    if scan.tags & {"form", "input", "textarea", "select"}:
        raise ValueError("No forms or input fields in email (G2)")
    body = f"{subject}\n{html}".lower()
    for p in _CRED_ASK:
        if p in body:
            raise ValueError(f"Email asks the recipient for credentials: {p!r} (G2)")
    for url in scan.urls:
        low = url.strip().lower()
        if low.startswith(("mailto:", "tel:", "cid:", "#")):
            continue
        if not low.startswith("https://"):
            raise ValueError(f"Email links/assets must be absolute https: {url!r} (G3)")
        host = urlparse(low).hostname or ""
        if not _host_ok(host) or urlparse(low).username is not None:
            raise ValueError(f"Shortened, numeric-host or credential-bearing URL: {url!r} (G3)")
    for href, text in scan.anchors:
        real = urlparse(href.strip().lower()).hostname or ""
        if not real:
            continue
        for m in _HOSTISH.finditer(text):
            if not _same_site(m.group(1).lower(), real):
                raise ValueError(f"Anchor text {m.group(1)!r} ≠ real link host {real!r} (G3)")


async def send_email(*, to: str, subject: str, html: str) -> str | None:
    _assert_safe_email(subject, html)
    
    # Development mode: log email instead of sending
    if DEV_MODE:
        logger.info(f"📧 [DEV MODE] Email to {to}: {subject}")
        # Extract verification code from HTML for easy testing
        import re
        code_match = re.search(r'color:#D4AF37">(\d{6})</p>', html)
        if code_match:
            logger.info(f"📧 [DEV MODE] VERIFICATION CODE: {code_match.group(1)}")
        else:
            logger.warning(f"📧 [DEV MODE] Could not extract verification code from HTML")
        logger.info(f"📧 [DEV MODE] HTML content preview: {html[:500]}...")
        return "dev-mock-email-id"
    
    # Use Resend (recommended for production - free tier available)
    if USE_RESEND:
        return await _send_via_resend(to, subject, html)
    
    # Use Emergent (original integration)
    if USE_EMERGENT:
        return await _send_via_emergent(to, subject, html)
    
    raise HTTPException(status_code=500, detail="E-posta servisi yapılandırılmamış")


async def _send_via_resend(*, to: str, subject: str, html: str) -> str:
    """Send email via Resend API (https://resend.com)"""
    payload = {
        "from": f"{EMAIL_FROM_NAME} <{RESEND_FROM_EMAIL}>",
        "to": [to],
        "subject": subject,
        "html": html,
    }
    if EMAIL_REPLY_TO:
        payload["reply_to"] = EMAIL_REPLY_TO
    
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                "https://api.resend.com/emails",
                headers={
                    "Authorization": f"Bearer {RESEND_API_KEY}",
                    "Content-Type": "application/json"
                },
                json=payload
            )
        resp.raise_for_status()
        data = resp.json()
        logger.info(f"📧 Email sent via Resend to {to}: {data.get('id')}")
        return data.get("id")
    except httpx.HTTPStatusError as e:
        logger.error(f"Resend email failed: {e.response.status_code} {e.response.text}")
        raise HTTPException(status_code=502, detail="E-posta gönderilemedi (Resend)")
    except Exception as e:
        logger.error(f"Resend email error: {e}")
        raise HTTPException(status_code=500, detail="E-posta gönderilemedi")


async def _send_via_emergent(*, to: str, subject: str, html: str) -> str:
    """Send email via Emergent integration (original)"""
    payload = {"to": [to], "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if EMAIL_REPLY_TO:
        payload["contact_email"] = EMAIL_REPLY_TO
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(f"{EMAIL_BASE_URL}/api/v1/email/send",
                                     headers={"X-Email-Key": EMERGENT_EMAIL_KEY}, json=payload)
        resp.raise_for_status()
        return resp.json().get("id")
    except httpx.HTTPStatusError as e:
        try:
            code = e.response.json().get("code", "")
        except ValueError:
            code = ""
        if code in ("insufficient_credits", "integration_disabled", "daily_limit_reached"):
            logger.warning(f"Email paused: {code} ({e.response.status_code}): {e.response.text}")
            raise HTTPException(status_code=503, detail="E-posta servisi şu an kullanılamıyor")
        logger.error(f"Email send failed: {e.response.status_code} {e.response.text}")
        raise HTTPException(status_code=502, detail="E-posta gönderilemedi")
    except Exception as e:
        logger.error(f"Email send error: {e}")
        raise HTTPException(status_code=500, detail="E-posta gönderilemedi")


def _wrap(inner: str) -> str:
    return ('<table role="presentation" width="100%" style="background:#08090C"><tr><td style="padding:32px;'
            'font-family:Arial,sans-serif;color:#F8FAFC">'
            '<p style="font-size:22px;letter-spacing:6px;color:#D4AF37;margin:0 0 24px">TURKİ</p>'
            f'{inner}'
            f'<p style="font-size:12px;color:#94A3B8;margin-top:32px">Bu e-posta {EMAIL_FROM_NAME} tarafından gönderildi. '
            'Şifrenizi asla e-posta ile istemeyiz.</p></td></tr></table>')


def verification_html(name: str, code: str) -> str:
    return _wrap(f'<p>Merhaba {name},</p><p>Hesabını doğrulamak için kodun:</p>'
                 f'<p style="font-size:34px;letter-spacing:10px;font-weight:bold;color:#D4AF37">{code}</p>'
                 '<p style="color:#94A3B8">Kod 15 dakika geçerlidir. Bu kodu siteye kendin gir, kimseyle paylaşma.</p>')


def approved_html(name: str, plan: str, app_url: str) -> str:
    return _wrap(f'<p>Merhaba {name},</p><p><strong>{plan}</strong> üyelik ödemen onaylandı.</p>'
                 '<p>Telegram grup davet linkin üye panelinde seni bekliyor.</p>'
                 f'<p><a href="{app_url}/panel" style="display:inline-block;background:#D4AF37;color:#08090C;'
                 'padding:12px 22px;text-decoration:none;font-weight:bold">Üye Paneline Git</a></p>')


def rejected_html(name: str, reason: str, app_url: str) -> str:
    return _wrap(f'<p>Merhaba {name},</p><p>Ödeme bildirimin doğrulanamadı.</p>'
                 f'<p style="color:#94A3B8">Not: {reason}</p>'
                 f'<p><a href="{app_url}/panel" style="color:#D4AF37">Üye panelinden tekrar bildirim yapabilirsin</a></p>')
