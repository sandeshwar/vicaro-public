import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import { metaDeletionData } from "./content";
import LegalPage from "./pages/LegalPage";
import "./styles.css";

const el = document.getElementById("root");
if (!el) throw new Error("root element missing");

const tree = (
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <LegalPage data={metaDeletionData} />
    </MotionConfig>
  </StrictMode>
);

if (el.hasChildNodes()) {
  hydrateRoot(el, tree);
} else {
  createRoot(el).render(tree);
}
