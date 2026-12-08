import CoreHero from "@/components/ui/core-hero";
import { WhyGloma } from "@/components/home/WhyGloma";
import { AboutSplit } from "@/components/home/AboutSplit";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Websites } from "@/components/home/Websites";
import { ServicesDark } from "@/components/home/ServicesDark";
import { ProductsSection } from "@/components/home/Products";
import { Clients } from "@/components/home/Clients";
import { AdResults } from "@/components/home/AdResults";
import { JournalPreview } from "@/components/home/JournalPreview";

export default function Home() {
  return (
    <>
      <CoreHero />
      <WhyGloma />
      <AboutSplit />
      <Clients />
      <AdResults />
      <SelectedWork />
      <Websites />
      <ServicesDark />
      <ProductsSection />
      <JournalPreview />
    </>
  );
}
