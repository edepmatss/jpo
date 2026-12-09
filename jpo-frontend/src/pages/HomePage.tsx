import { HeroSection } from "../components/home/HeroSection";
import { FormationSection } from "../components/home/FormationSection";
import { MmiSection } from "../components/home/MmiSection";
import { BigWordScene } from "../components/home/BigWordScene";
import { ManifestoSection } from "../components/home/ManifestoSection";
import { ProgrammeSection } from "../components/home/ProgrammeSection";
import { LocauxSection } from "../components/home/LocauxSection";
import { OutilsMarquee } from "../components/home/OutilsMarquee";
import { InfosSection } from "../components/home/InfosSection";
import { CtaSection } from "../components/home/CtaSection";

export function HomePage() {
	return (
		<>
			<HeroSection />
			<FormationSection />
			<MmiSection />
			<BigWordScene />
			<ManifestoSection />
			<ProgrammeSection />
			<LocauxSection />
			<OutilsMarquee />
			<InfosSection />
			<CtaSection />
		</>
	);
}
