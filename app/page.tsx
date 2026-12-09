import SpotlightRevealHero from "@/components/ui/spotlight-reveal-hero";
import { AboutSplit } from "@/components/home/AboutSplit";
import { Websites } from "@/components/home/Websites";
import { SocialPages } from "@/components/home/SocialPages";
import { ServicesDark } from "@/components/home/ServicesDark";
import { ProductsSection } from "@/components/home/Products";
import { Clients } from "@/components/home/Clients";
import { AdResults } from "@/components/home/AdResults";

export default function Home() {
  return (
    <>
      <SpotlightRevealHero />
      <AboutSplit />
      <Clients />
      <AdResults />
      <Websites />
      <SocialPages />
      <ServicesDark />
      <ProductsSection />
    </>
  );
}
