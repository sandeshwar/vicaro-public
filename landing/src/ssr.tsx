import { renderToString } from "react-dom/server";
import { MotionConfig } from "motion/react";
import App from "./App";
import DocsPage from "./pages/DocsPage";
import FaqPage from "./pages/FaqPage";
import LegalPage from "./pages/LegalPage";
import { metaDeletionData, privacyData, supportData } from "./content";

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

export function renderFaq(): string {
  return renderToString(
    <MotionConfig reducedMotion="user">
      <FaqPage />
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

export function renderMetaDeletion(): string {
  return renderToString(
    <MotionConfig reducedMotion="user">
      <LegalPage data={metaDeletionData} />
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
