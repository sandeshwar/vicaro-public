import { ArrowUpRight } from "lucide-react";
import { docsData, landing } from "../content";
import "./examples.css";

export default function Examples() {
  const { examples } = landing;
  return (
    <section id="examples" className="examples wrap" aria-labelledby="examples-title">
      <p className="mono-stamp warm">{examples.eyebrow}</p>
      <h2 id="examples-title">{examples.heading}</h2>
      <div className="examples-links">
        {docsData.guides.filter((guide) => guide.example).map((guide) => (
          <a key={guide.id} href={`/docs/${guide.id}/`}>
            <h3>{guide.title}<ArrowUpRight size={20} aria-hidden="true" /></h3>
            <p>{guide.summary}</p>
          </a>
        ))}
      </div>
      <p className="examples-setup">
        {examples.setup}{" "}
        <a href="/docs/quickstart/">{examples.quickstart}</a>
      </p>
    </section>
  );
}
