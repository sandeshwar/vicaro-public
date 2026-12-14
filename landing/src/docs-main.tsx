import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import DocsPage from "./pages/DocsPage";
import "./styles.css";

const el = document.getElementById("root");
if (!el) throw new Error("root element missing");

const tree = (
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <DocsPage />
    </MotionConfig>
  </StrictMode>
);

if (el.hasChildNodes()) {
  hydrateRoot(el, tree);
} else {
  createRoot(el).render(tree);
}
