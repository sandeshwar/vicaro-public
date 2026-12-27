import { useEffect, useState } from "react";
import { Check, Copy, AlertCircle } from "lucide-react";
import { copiedLabel, copyLabel, copyFailedLabel } from "../content";

export default function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "pending" | "copied" | "failed">("idle");

  useEffect(() => {
    if (status !== "copied" && status !== "failed") return;
    const timer = window.setTimeout(() => setStatus("idle"), status === "copied" ? 1800 : 4000);
    return () => window.clearTimeout(timer);
  }, [status]);

  const onCopy = async () => {
    setStatus("pending");
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  const Icon = status === "copied" ? Check : status === "failed" ? AlertCircle : Copy;
  return (
    <button
      type="button"
      className={`plinth-copy is-${status}`}
      onClick={onCopy}
      disabled={status === "pending"}
      aria-live="polite"
    >
      <Icon size={14} aria-hidden="true" />
      <span>{status === "copied" ? copiedLabel : status === "failed" ? copyFailedLabel : copyLabel}</span>
    </button>
  );
}
