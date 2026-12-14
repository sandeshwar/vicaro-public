import { renderToString } from "react-dom/server";
import { MotionConfig } from "motion/react";
import App from "./App";
import DocsPage from "./pages/DocsPage";
import LegalPage from "./pages/LegalPage";
import { privacyData, supportData } from "./content";

export function renderHome(): string {
  return renderToString(
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>,
  );
}

export function renderDocs(guideId?: string): string {
  return renderToString(
    <MotionConfig reducedMotion="user">
      <DocsPage initialGuideId={guideId} />
    </MotionConfig>,
  );
}

export function renderPrivacy(): string {
  return renderToString(
    <MotionConfig reducedMotion="user">
      <LegalPage data={privacyData} />
    </MotionConfig>,
  );
}

export function renderSupport(): string {
  return renderToString(
    <MotionConfig reducedMotion="user">
      <LegalPage data={supportData} />
    </MotionConfig>,
  );
}
