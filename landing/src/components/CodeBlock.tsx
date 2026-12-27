import CopyButton from "./CopyButton";

export default function CodeBlock({ label, code, id }: { label: string; code: string; id?: string }) {
  return (
    <div className="docs-code-card">
      <div className="docs-code-head">
        <span>{label}</span>
        <CopyButton key={code} text={code} />
      </div>
      <pre><code id={id}>{code}</code></pre>
    </div>
  );
}
