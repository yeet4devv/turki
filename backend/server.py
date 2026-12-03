from dotenv import load_dotenv
from pathlib import Path
load_dotenv(Path(__file__).parent / ".env")

import os
import uuid
import secrets
import logging
from html import escape
from datetime import datetime, timezone, timedelta
from typing import Literal, Optional

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends
from pydantic import BaseModel, EmailStr, Field
from starlette.middleware.cors import CORSMiddleware

from emailer import send_email, verification_html, approved_html, rejected_html

logging.basicConfig(level=logging.INFO)

# Use mongomock-motor for development if MongoDB not available
MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
USE_MOCK = os.environ.get("USE_MONGO_MOCK", "false").lower() == "true"

if USE_MOCK:
    from mongomock_motor import AsyncMongoMockClient
    client = AsyncMongoMockClient()
    db = client[DB_NAME]
    logging.info("Using in-memory MongoDB mock (USE_MONGO_MOCK=true)")
else:
    from motor.motor_asyncio import AsyncIOMotorClient
    client = AsyncIOMotorClient(MONGO_URL, serverSelectionTimeoutMS=2000)
    db = client[DB_NAME]
    logging.info("Connected to MongoDB")
JWT_SECRET = os.environ["JWT_SECRET"]
APP_URL = os.environ["APP_URL"]
TELEGRAM_LINK = os.environ["TELEGRAM_LINK"]

PLANS = {"monthly": ("Aylık", 600), "yearly": ("Yıllık", 2500), "lifetime": ("Sınırsız", 3500)}

app = FastAPI()
api = APIRouter(prefix="/api")


def now():
    return datetime.now(timezone.utc)


def hash_pw(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def check_pw(p: str, h: str) -> bool:
    return bcrypt.checkpw(p.encode(), h.encode())


def make_token(user_id: str) -> str:
    return jwt.encode({"sub": user_id, "exp": now() + timedelta(days=7), "type": "access"}, JWT_SECRET, algorithm="HS256")


def public_user(u: dict) -> dict:
    return {"id": u["id"], "email": u["email"], "name": u["name"], "role": u["role"], "verified": u["verified"]}


async def current_user(request: Request) -> dict:
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(401, "Giriş yapmalısın")
    try:
        payload = jwt.decode(auth[7:], JWT_SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(401, "Oturum süresi doldu")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
    if not user or not user["verified"]:
        raise HTTPException(401, "Geçersiz oturum")
    return user


async def admin_user(user: dict = Depends(current_user)) -> dict:
    if user["role"] != "admin":
        raise HTTPException(403, "Yetkisiz")
    return user


async def issue_code(user: dict):
    last = user.get("code_sent_at")
    if last and now() - last.replace(tzinfo=timezone.utc) < timedelta(seconds=45):
        raise HTTPException(429, "Yeni kod için biraz bekle")
    code = f"{secrets.randbelow(1000000):06d}"
    await db.users.update_one({"id": user["id"]}, {"$set": {
        "code_hash": hash_pw(code), "code_expires": now() + timedelta(minutes=15),
        "code_sent_at": now(), "code_attempts": 0}})
    await send_email(to=user["email"], subject="TURKİ doğrulama kodun",
                     html=verification_html(escape(user["name"]), code))


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    email: EmailStr
    password: str = Field(min_length=6, max_length=100)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class VerifyIn(BaseModel):
    email: EmailStr
    code: str = Field(min_length=6, max_length=6)


class EmailIn(BaseModel):
    email: EmailStr


class PaymentIn(BaseModel):
    plan: Literal["monthly", "yearly", "lifetime"]
    sender_name: str = Field(min_length=3, max_length=80)
    note: Optional[str] = Field(default="", max_length=300)


class RejectIn(BaseModel):
    reason: str = Field(default="Ödeme bilgileri eşleşmedi", max_length=300)


@api.post("/auth/register")
async def register(body: RegisterIn):
    email = body.email.lower()
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing and existing["verified"]:
        raise HTTPException(400, "Bu e-posta zaten kayıtlı")
    if existing:
        await db.users.update_one({"id": existing["id"]}, {"$set": {"name": body.name, "password_hash": hash_pw(body.password)}})
        user = {**existing, "name": body.name}
    else:
        user = {"id": str(uuid.uuid4()), "email": email, "name": body.name, "role": "member",
                "verified": False, "password_hash": hash_pw(body.password), "created_at": now()}
        await db.users.insert_one(dict(user))
    await issue_code(user)
    return {"status": "code_sent", "email": email}


@api.post("/auth/resend")
async def resend(body: EmailIn):
    user = await db.users.find_one({"email": body.email.lower()}, {"_id": 0})
    if user and not user["verified"]:
        await issue_code(user)
    return {"status": "code_sent"}


@api.post("/auth/verify")
async def verify(body: VerifyIn):
    user = await db.users.find_one({"email": body.email.lower()}, {"_id": 0})
    if not user or not user.get("code_hash"):
        raise HTTPException(400, "Kod geçersiz")
    if user.get("code_attempts", 0) >= 5:
        raise HTTPException(429, "Çok fazla deneme, yeni kod iste")
    if user["code_expires"].replace(tzinfo=timezone.utc) < now():
        raise HTTPException(400, "Kodun süresi doldu, yeni kod iste")
    if not check_pw(body.code, user["code_hash"]):
        await db.users.update_one({"id": user["id"]}, {"$inc": {"code_attempts": 1}})
        raise HTTPException(400, "Kod hatalı")
    await db.users.update_one({"id": user["id"]}, {"$set": {"verified": True}, "$unset": {"code_hash": ""}})
    user["verified"] = True
    return {"token": make_token(user["id"]), "user": public_user(user)}


@api.post("/auth/login")
async def login(body: LoginIn, request: Request):
    email = body.email.lower()
    ident = f"{request.client.host}:{email}"
    att = await db.login_attempts.find_one({"identifier": ident})
    if att and att["count"] >= 5 and att["last"].replace(tzinfo=timezone.utc) > now() - timedelta(minutes=15):
        raise HTTPException(429, "Çok fazla hatalı deneme. 15 dakika sonra tekrar dene")
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user or not check_pw(body.password, user["password_hash"]):
        await db.login_attempts.update_one({"identifier": ident}, {"$inc": {"count": 1}, "$set": {"last": now()}}, upsert=True)
        raise HTTPException(401, "E-posta veya şifre hatalı")
    await db.login_attempts.delete_one({"identifier": ident})
    if not user["verified"]:
        await issue_code(user)
        return {"status": "verify_required", "email": email}
    return {"token": make_token(user["id"]), "user": public_user(user)}


@api.get("/auth/me")
async def me(user: dict = Depends(current_user)):
    return public_user(user)


def public_payment(p: dict, with_link: bool) -> dict:
    out = {k: p.get(k) for k in ("id", "plan", "plan_label", "amount", "sender_name", "note", "status", "reason")}
    out["created_at"] = p["created_at"].isoformat()
    if with_link and p["status"] == "approved":
        out["telegram_link"] = TELEGRAM_LINK
    return out


@api.post("/payments")
async def create_payment(body: PaymentIn, user: dict = Depends(current_user)):
    if await db.payments.find_one({"user_id": user["id"], "status": {"$in": ["pending", "approved"]}}):
        raise HTTPException(400, "Zaten bekleyen veya onaylı bir ödemen var")
    label, amount = PLANS[body.plan]
    p = {"id": str(uuid.uuid4()), "user_id": user["id"], "user_email": user["email"], "user_name": user["name"],
         "plan": body.plan, "plan_label": label, "amount": amount, "sender_name": body.sender_name.strip(),
         "note": (body.note or "").strip(), "status": "pending", "reason": None, "created_at": now()}
    await db.payments.insert_one(dict(p))
    return public_payment(p, True)


@api.get("/payments/me")
async def my_payment(user: dict = Depends(current_user)):
    p = await db.payments.find_one({"user_id": user["id"]}, {"_id": 0}, sort=[("created_at", -1)])
    return {"payment": public_payment(p, True) if p else None}


@api.get("/admin/payments")
async def admin_list(status: Optional[str] = None, _: dict = Depends(admin_user)):
    q = {"status": status} if status in ("pending", "approved", "rejected") else {}
    items = await db.payments.find(q, {"_id": 0}).sort("created_at", -1).to_list(500)
    return [{**public_payment(p, False), "user_email": p["user_email"], "user_name": p["user_name"]} for p in items]


async def _pending(pid: str) -> dict:
    p = await db.payments.find_one({"id": pid}, {"_id": 0})
    if not p:
        raise HTTPException(404, "Kayıt bulunamadı")
    if p["status"] != "pending":
        raise HTTPException(400, "Bu talep zaten sonuçlandırıldı")
    return p


@api.post("/admin/payments/{pid}/approve")
async def approve(pid: str, _: dict = Depends(admin_user)):
    p = await _pending(pid)
    await db.payments.update_one({"id": pid}, {"$set": {"status": "approved", "decided_at": now()}})
    mailed = True
    try:
        await send_email(to=p["user_email"], subject="TURKİ üyeliğin onaylandı",
                         html=approved_html(escape(p["user_name"]), escape(p["plan_label"]), APP_URL))
    except HTTPException:
        mailed = False
    return {"status": "approved", "emailed": mailed}


@api.post("/admin/payments/{pid}/reject")
async def reject(pid: str, body: RejectIn, _: dict = Depends(admin_user)):
    p = await _pending(pid)
    await db.payments.update_one({"id": pid}, {"$set": {"status": "rejected", "reason": body.reason, "decided_at": now()}})
    mailed = True
    try:
        await send_email(to=p["user_email"], subject="TURKİ ödeme bildirimin hakkında",
                         html=rejected_html(escape(p["user_name"]), escape(body.reason), APP_URL))
    except HTTPException:
        mailed = False
    return {"status": "rejected", "emailed": mailed}


app.include_router(api)

# CORS Configuration
# Production: Set CORS_ORIGINS=https://turki.vercel.app,https://turki.yourdomain.com
# Development: Leave empty or set to *
cors_origins = os.environ.get("CORS_ORIGINS", "*")
if cors_origins == "*":
    allow_origins = ["*"]
else:
    allow_origins = [origin.strip() for origin in cors_origins.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=allow_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.payments.create_index("user_id")
    await db.login_attempts.create_index("identifier")
    email = os.environ["ADMIN_EMAIL"].lower()
    if not await db.users.find_one({"email": email}):
        await db.users.insert_one({"id": str(uuid.uuid4()), "email": email, "name": "Yönetici", "role": "admin",
                                   "verified": True, "password_hash": hash_pw(os.environ["ADMIN_PASSWORD"]), "created_at": now()})


@app.on_event("shutdown")
async def shutdown():
    client.close()
