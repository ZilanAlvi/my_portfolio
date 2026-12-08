import { useEffect, useId, useRef, useState } from "react";
import { CloseIcon, ExternalIcon } from "./Icons.jsx";

// Renders a Mermaid diagram from text. The mermaid library is large, so it is
// imported on demand: pages without a diagram never download it.
let mermaidPromise = null;
function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily: "Inter, system-ui, sans-serif",
        themeVariables: {
          fontSize: "15px",
          primaryColor: "#eef2ff",
          primaryBorderColor: "#c7d2fe",
          lineColor: "#64748b",
          clusterBkg: "#ffffff",
          clusterBorder: "#cbd5e1",
          titleColor: "#0f172a",
          edgeLabelBackground: "#f6f7fb",
        },
        flowchart: { htmlLabels: true, curve: "basis", padding: 14, nodeSpacing: 36, rankSpacing: 56 },
      });
      return mermaid;
    });
  }
  return mermaidPromise;
}

export default function MermaidDiagram({ code, title }) {
  const ref = useRef(null);
  const id = "mmd-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = useState("");
  const [state, setState] = useState("loading");
  const [full, setFull] = useState(false);

  useEffect(() => {
    let alive = true;
    // Mermaid sizes each box from the text width it measures. If the web font is
    // still loading, it measures the narrower fallback font and the real text is
    // clipped later, so wait for Inter before rendering.
    const fontsReady = document.fonts
      ? Promise.all([
          document.fonts.load('400 15px "Inter"'),
          document.fonts.load('600 15px "Inter"'),
        ]).then(() => document.fonts.ready)
      : Promise.resolve();
    Promise.all([loadMermaid(), fontsReady.catch(() => {})])
      .then(([mermaid]) => mermaid.render(id, code))
      .then(({ svg }) => {
        if (!alive) return;
        setSvg(svg);
        setState("ready");
      })
      .catch(() => alive && setState("error"));
    return () => {
      alive = false;
    };
  }, [code, id]);

  useEffect(() => {
    if (ref.current) ref.current.innerHTML = svg;
  }, [svg]);

  useEffect(() => {
    if (!full) return;
    const onKey = (e) => e.key === "Escape" && setFull(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [full]);

  return (
    <>
      <div className="mermaid-wrap" aria-label={title}>
        {state === "loading" && <p className="mermaid-status">Drawing diagram…</p>}
        {state === "error" && <p className="mermaid-status">The diagram could not be displayed.</p>}
        <button
          className="mermaid-svg"
          ref={ref}
          onClick={() => state === "ready" && setFull(true)}
          aria-label="View the diagram full size"
          disabled={state !== "ready"}
        />
        {state === "ready" && (
          <button className="btn btn--ghost btn--sm mermaid-expand" onClick={() => setFull(true)}>
            <ExternalIcon width={15} height={15} /> View full size
          </button>
        )}
      </div>

      {full && (
        <div className="mermaid-full" role="dialog" aria-modal="true" aria-label={title}>
          <div className="mermaid-full__bar">
            <span>{title}</span>
            <button className="mermaid-full__close" onClick={() => setFull(false)} aria-label="Close">
              <CloseIcon width={22} height={22} />
            </button>
          </div>
          <div className="mermaid-full__body" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
      )}
    </>
  );
}
