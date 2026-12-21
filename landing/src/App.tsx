import { ArrowUpRight } from "lucide-react";
import { skipLabel } from "./content";
import CustomCursor from "./components/CustomCursor";
import HudFrame from "./components/HudFrame";
import Hero from "./components/Hero";
import ConsoleShowcase from "./components/ConsoleShowcase";
import KineticStage from "./components/KineticStage";
import ManifestoLedger from "./components/ManifestoLedger";
import SovereigntyXRay from "./components/SovereigntyXRay";
import HonestyAndHorizon from "./components/HonestyAndHorizon";
import InstallPlinth from "./components/InstallPlinth";
import SiteFooter from "./components/SiteFooter";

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
        <ConsoleShowcase />
        <KineticStage />
        <ManifestoLedger />
        <SovereigntyXRay />
        <HonestyAndHorizon />
        <InstallPlinth />

        <section className="section-daylight faq-bridge" aria-label="Frequently asked questions">
          <div className="wrap faq-bridge-inner">
            <div className="faq-bridge-copy">
              <p className="mono-stamp accent">HONEST ANSWERS</p>
              <p className="faq-bridge-text">Questions about local models, privacy, safety modes, or setup?</p>
            </div>
            <a className="btn-vermilion faq-bridge-cta" href="/faq.html">
              <span>Read the FAQ</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
