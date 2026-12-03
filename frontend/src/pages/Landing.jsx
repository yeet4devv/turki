import { Nav } from "@/components/landing/Nav";
import { Hero } from "@/components/landing/Hero";
import { Marquee } from "@/components/landing/Marquee";
import { Bento } from "@/components/landing/Bento";
import { Pricing } from "@/components/landing/Pricing";
import { Faq, Footer } from "@/components/landing/Faq";

export default function Landing() {
  return (
    <main className="overflow-x-hidden">
      <Nav />
      <Hero />
      <Marquee />
      <Bento />
      <Pricing />
      <Faq />
      <Footer />
    </main>
  );
}
