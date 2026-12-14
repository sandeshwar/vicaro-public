import { skipLabel } from "./content";
import CustomCursor from "./components/CustomCursor";
import HudFrame from "./components/HudFrame";
import Hero from "./components/Hero";
import KineticStage from "./components/KineticStage";
import ManifestoLedger from "./components/ManifestoLedger";
import SovereigntyXRay from "./components/SovereigntyXRay";
import HonestyAndHorizon from "./components/HonestyAndHorizon";
import InstallPlinth from "./components/InstallPlinth";
import FaqAndOutro from "./components/FaqAndOutro";

export default function App() {
  return (
    <div className="app-monument">
      <CustomCursor />

      <a className="skip-link" href="#main">
        {skipLabel}
      </a>

      <HudFrame />

      <main id="main">
        <Hero />
        <KineticStage />
        <ManifestoLedger />
        <SovereigntyXRay />
        <HonestyAndHorizon />
        <InstallPlinth />
        <FaqAndOutro />
      </main>
    </div>
  );
}
