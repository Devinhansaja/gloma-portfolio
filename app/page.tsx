import SpotlightRevealHero from "@/components/ui/spotlight-reveal-hero";
import { CrimsonHome } from "@/components/home/CrimsonHome";
import { AdResults } from "@/components/home/AdResults";

export default function Home() {
  return (
    <>
      <SpotlightRevealHero />
      <CrimsonHome>
        <AdResults />
      </CrimsonHome>
    </>
  );
}
