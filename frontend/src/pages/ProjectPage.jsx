import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { asset, useApi } from "../api.js";
import { ErrorState, Loading } from "../components/Status.jsx";
import MermaidDiagram from "../components/MermaidDiagram.jsx";
import BarChart from "../components/BarChart.jsx";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon, ExternalIcon, GitHubIcon, LockIcon } from "../components/Icons.jsx";

// Renders **bold** markers inside plain strings (content stays plain text in JSON).
function Rich({ text }) {
  if (!text) return null;
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s]+)/g).map((part, i) => {
    const md = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (md)
      return (
        <a key={i} href={md[2]} target="_blank" rel="noreferrer" className="rich-link">
          {md[1]}
        </a>
      );
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    if (/^https?:\/\//.test(part))
      return (
        <a key={i} href={part} target="_blank" rel="noreferrer" className="rich-link">
          {part}
        </a>
      );
    return part;
  });
}

// Renders multi-paragraph text: blank lines split paragraphs,
// "- " lines become a bulleted list and "1. " lines a numbered list.
function RichBlocks({ text }) {
  if (!text) return null;
  const out = [];
  text.split(/\n\s*\n/).forEach((block, bi) => {
    let list = null;
    const flush = () => {
      if (!list) return;
      const Tag = list.ordered ? "ol" : "ul";
      out.push(
        <Tag key={`l${bi}-${out.length}`} className={list.ordered ? "rich-ol" : "bullets rich-ul"}>
          {list.items.map((it, i) => (
            <li key={i}>
              <Rich text={it} />
            </li>
          ))}
        </Tag>
      );
      list = null;
    };
    const para = [];
    const flushPara = () => {
      if (!para.length) return;
      out.push(
        <p key={`p${bi}-${out.length}`}>
          <Rich text={para.join(" ")} />
        </p>
      );
      para.length = 0;
    };
    block.split("\n").forEach((line) => {
      const ul = line.match(/^\s*[-*]\s+(.*)$/);
      const ol = line.match(/^\s*\d+\.\s+(.*)$/);
      if (ul || ol) {
        flushPara();
        const ordered = !!ol;
        if (list && list.ordered !== ordered) flush();
        if (!list) list = { ordered, items: [] };
        list.items.push((ul || ol)[1]);
      } else if (line.trim()) {
        flush();
        para.push(line.trim());
      }
    });
    flushPara();
    flush();
  });
  return out;
}

// Every section is optional, so each case study can use only what fits it.
const SECTIONS = [
  { id: "overview", label: "Overview", has: (p) => p.tldr || p.problem },
  { id: "architecture", label: "Architecture", has: (p) => p.architecture },
  { id: "approach", label: "How I built it", has: (p) => p.pipeline },
  { id: "decisions", label: "Key decisions", has: (p) => p.decisions },
  { id: "examples", label: "Examples", has: (p) => p.examples },
  { id: "technical", label: "Technical details", has: (p) => p.training_config || p.code || p.config_images },
  { id: "results", label: "Results", has: (p) => p.results },
  { id: "gallery", label: "Screenshots", has: (p) => p.gallery?.length },
  { id: "challenges", label: "Challenges", has: (p) => p.challenges },
  { id: "stack", label: "Tech stack", has: (p) => p.stack },
];

export default function ProjectPage() {
  const { slug } = useParams();
  const { data: p, error, loading, slow } = useApi(`/api/projects/${slug}`);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    if (p) document.title = `${p.title} | Md. Shahanur Zilane`;
    return () => {
      document.title = "Md. Shahanur Zilane | Machine Learning & AI Engineer";
    };
  }, [p]);

  if (error) return <ErrorState error={error} />;
  if (loading || !p) return <Loading slow={slow} />;

  const sections = SECTIONS.filter((s) => s.has(p));
  (p.extra_sections ?? []).forEach((x) => {
    const at = sections.findIndex((s) => s.id === "challenges");
    sections.splice(at < 0 ? sections.length : at, 0, { id: x.id, label: x.nav ?? x.title });
  });
  const h = p.headings ?? {};

  return (
    <article className="cs">
      {/* ---------- Header ---------- */}
      <header className="cs-hero">
        <div className="container">
          <Link to="/#projects" className="cs-back">
            <ArrowLeftIcon width={16} height={16} /> All projects
          </Link>
          <p className="eyebrow">
            {p.category}
            {p.date && <> · {p.date}</>}
          </p>
          <h1 className="cs-title">{p.title}</h1>
          {p.subtitle && <p className="cs-subtitle">{p.subtitle}</p>}

          {p.links?.length > 0 && (
            <div className="cs-links">
              {p.links.map((l) =>
                l.type === "github-private" ? (
                  <a
                    key={l.url}
                    className="btn btn--private"
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    title="This repository is private. Contact me for access."
                  >
                    <LockIcon width={18} height={18} />
                    <GitHubIcon width={18} height={18} />
                    {l.label}
                  </a>
                ) : (
                  <a
                    key={l.url}
                    className={`btn ${l.type === "github" ? "btn--github" : "btn--ghost"}`}
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {l.type === "github" ? <GitHubIcon width={20} height={20} /> : <ExternalIcon width={18} height={18} />}
                    {l.type === "github" ? "View code on GitHub" : l.label}
                    <ArrowRightIcon width={16} height={16} />
                  </a>
                )
              )}
            </div>
          )}

          {p.metrics?.length > 0 && (
            <dl className="cs-metrics">
              {p.metrics.map((m) => (
                <div key={m.label} className="cs-metric">
                  <dt>{m.value}</dt>
                  <dd>{m.label}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </header>

      {/* ---------- Section nav ---------- */}
      <nav className="cs-nav" aria-label="Case study sections">
        <div className="container cs-nav__inner">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="container cs-body">
        {/* ---------- Overview ---------- */}
        {(p.tldr || p.problem) && (
          <section id="overview" className="cs-section">
            <div className="cs-overview">
              <div>
                {p.tldr && (
                  <div className="cs-tldr">
                    <h2 className="cs-h2">{h.tldr ?? "In short"}</h2>
                    <ul className="bullets">
                      {p.tldr.map((t, i) => (
                        <li key={i}>
                          <Rich text={t} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {p.problem && (
                  <div className="cs-problem">
                    <h2 className="cs-h2">{p.problem.title ?? "The problem"}</h2>
                    {p.problem.paragraphs?.map((t, i) => (
                      <p key={i}>
                        <Rich text={t} />
                      </p>
                    ))}
                    {p.problem.goal && (
                      <p className="cs-goal">
                        <strong>{p.problem.goal_label ?? "Goal:"}</strong> <Rich text={p.problem.goal} />
                      </p>
                    )}
                  </div>
                )}
              </div>
              {p.facts?.length > 0 && (
                <aside className="cs-facts">
                  <h3>Project facts</h3>
                  <dl>
                    {p.facts.map((f) => (
                      <div key={f.label}>
                        <dt>{f.label}</dt>
                        <dd>
                          <Rich text={f.value} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </aside>
              )}
            </div>
          </section>
        )}

        {/* ---------- Architecture ---------- */}
        {p.architecture && (
          <section id="architecture" className="cs-section">
            <h2 className="cs-h2">{p.architecture.title ?? "System architecture"}</h2>
            {p.architecture.intro && <p className="cs-lead">{p.architecture.intro}</p>}
            {p.architecture.mermaid ? (
              <MermaidDiagram code={p.architecture.mermaid} title={p.architecture.title} />
            ) : (
            <div className="arch">
              {p.architecture.lanes.map((lane) => (
                <div key={lane.label} className="arch__lane">
                  <p className="arch__label">{lane.label}</p>
                  <ol className="arch__nodes">
                    {lane.nodes.map((n) => (
                      <li key={n.title} className={`arch__node arch__node--${n.kind ?? "agent"}`}>
                        <strong>{n.title}</strong>
                        {n.sub && <span>{n.sub}</span>}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            )}
          </section>
        )}

        {/* ---------- Pipeline ---------- */}
        {p.pipeline && (
          <section id="approach" className="cs-section">
            <h2 className="cs-h2">{h.pipeline ?? "How I built it"}</h2>
            {p.pipeline_intro && <p className="cs-lead">{p.pipeline_intro}</p>}
            <ol className="pipeline">
              {p.pipeline.map((step, i) => (
                <li key={i} className="pipeline__step">
                  <header className="pipeline__head">
                    <span className="pipeline__num">
                      <small>Step</small>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3>{step.title}</h3>
                  </header>
                  <div className="pipeline__text">
                    <RichBlocks text={step.description} />
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* ---------- Decisions ---------- */}
        {p.decisions && (
          <section id="decisions" className="cs-section">
            <h2 className="cs-h2">{h.decisions ?? "Key decisions and why"}</h2>
            <div className="decisions">
              {p.decisions.map((d) => (
                <div key={d.title} className="decision">
                  <h3>{d.title}</h3>
                  {d.paragraphs?.map((t, i) => (
                    <p key={i}>
                      <Rich text={t} />
                    </p>
                  ))}
                  {d.list?.length > 0 && (
                    <ul className="bullets decision__list">
                      {d.list.map((t, i) => (
                        <li key={i}>
                          <Rich text={t} />
                        </li>
                      ))}
                    </ul>
                  )}
                  {d.why &&
                    (d.paragraphs ? (
                      <p className="decision__why">
                        <strong>Why:</strong> <Rich text={d.why} />
                      </p>
                    ) : (
                      <p>
                        <Rich text={d.why} />
                      </p>
                    ))}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ---------- Examples ---------- */}
        {p.examples && (
          <section id="examples" className="cs-section">
            <h2 className="cs-h2">{p.examples.title ?? "Examples"}</h2>
            {p.examples.intro && <p className="cs-lead">{p.examples.intro}</p>}
            <div className="table-wrap">
              <table className="rtable rtable--examples">
                <thead>
                  <tr>
                    {p.examples.headers.map((hd) => (
                      <th key={hd}>{hd}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {p.examples.rows.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td key={j}>
                          <Rich text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ---------- Technical ---------- */}
        {(p.training_config || p.code || p.config_images) && (
          <section id="technical" className="cs-section">
            <h2 className="cs-h2">Technical details</h2>
            <p className="cs-lead">For engineers who want the specifics.</p>
            <div className={`tech ${p.config_images || p.code ? "" : "tech--single"}`}>
              {p.training_config && (
                <div className="tech__config">
                  <h3>{h.config ?? "Training configuration"}</h3>
                  <table className="ktable">
                    <tbody>
                      {p.training_config.map(([k, v]) => (
                        <tr key={k}>
                          <th>{k}</th>
                          <td>{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {p.config_images && (
                <div className="tech__code">
                  <h3>Training configuration file</h3>
                  <div className="cfg-grid">
                  {p.config_images.map((c, i) => (
                    <figure key={c.src} className="cfg">
                      <button
                        className="cfg__img"
                        onClick={() => setLightbox({ items: p.config_images, index: i })}
                        aria-label={`Enlarge: ${c.title}`}
                      >
                        <img src={asset(c.src)} alt={c.title} loading="lazy" />
                      </button>
                      <figcaption>{c.title}</figcaption>
                    </figure>
                  ))}
                  </div>
                  <p className="cfg-hint">Click an image to view the full config file.</p>
                </div>
              )}
              {p.code && (
                <div className="tech__code">
                  {p.code.map((c) => (
                    <div key={c.title} className="codeblock">
                      <div className="codeblock__head">
                        <span>{c.title}</span>
                        <span className="codeblock__lang">{c.language}</span>
                      </div>
                      <pre>
                        <code>{c.code}</code>
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ---------- Results ---------- */}
        {p.results && (
          <section id="results" className="cs-section">
            <h2 className="cs-h2">Results</h2>
            {p.results.intro && <p className="cs-lead">{p.results.intro}</p>}
            {p.results.chart && <BarChart data={p.results.chart} />}
            {p.results.charts?.length > 0 && (
              <div className="bchart-grid">
                {p.results.charts.map((c) => (
                  <BarChart key={c.title} data={c} />
                ))}
              </div>
            )}
            <div className={`results-grid ${p.results.tables?.length ? "results-grid--split" : ""}`}>
            {p.results.rows && (
              <div className="rsub rsub--main">
                {p.results.title && <h3>{p.results.title}</h3>}
                <div className="table-wrap">
                <table className="rtable">
                  <thead>
                    <tr>
                      {p.results.headers.map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {p.results.rows.map((row, i) => (
                      <tr key={i}>
                        {row.map((cell, j) => (
                          <td key={j} className={j === row.length - 1 ? "rtable__delta" : undefined}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
                {p.results.notes && (
                  <ul className="bullets cs-notes">
                    {p.results.notes.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {p.results.tables?.map((t) => (
              <div key={t.title} className="rsub">
                <h3>{t.title}</h3>
                <div className="table-wrap table-wrap--narrow">
                  <table className="rtable rtable--compact">
                    <thead>
                      <tr>
                        {t.headers.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {t.rows.map((row, i) => (
                        <tr key={i} className={i === t.highlight ? "is-best" : undefined}>
                          {row.map((cell, j) => (
                            <td key={j}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {t.note && (
                  <p className="rsub__note">
                    <Rich text={t.note} />
                  </p>
                )}
              </div>
            ))}
            </div>
            {p.results.groups?.map((g) => (
              <div key={g.title} className="rgroup">
                <h3 className="rgroup__title">{g.title}</h3>
                {g.intro && (
                  <p className="rgroup__intro">
                    <Rich text={g.intro} />
                  </p>
                )}
                {g.charts?.length > 0 && (
                  <div className="bchart-grid">
                    {g.charts.map((c) => (
                      <BarChart key={c.title} data={c} />
                    ))}
                  </div>
                )}
                {g.tables?.length > 0 && (
                  <div className={`rgroup__tables ${g.tables.length > 1 ? "rgroup__tables--two" : ""}`}>
                    {g.tables.map((t, ti) => (
                      <div key={t.title ?? ti} className="rsub">
                        {t.title && <h4>{t.title}</h4>}
                        <div className="table-wrap">
                          <table className="rtable rtable--compact">
                            <thead>
                              <tr>
                                {t.headers.map((hd) => (
                                  <th key={hd}>{hd}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {t.rows.map((row, i) => (
                                <tr key={i} className={i === t.highlight ? "is-best" : undefined}>
                                  {row.map((cell, j) => (
                                    <td key={j}>
                                      <Rich text={String(cell)} />
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        {t.note && (
                          <p className="rsub__note">
                            <Rich text={t.note} />
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {g.notes?.length > 0 && (
                  <ul className="bullets cs-notes">
                    {g.notes.map((n, i) => (
                      <li key={i}>
                        <Rich text={n} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}

        {/* ---------- Gallery ---------- */}
        {p.gallery?.length > 0 && (
          <section id="gallery" className="cs-section">
            <h2 className="cs-h2">Screenshots</h2>
            <p className="cs-lead">From the actual project runs. Click any image to view it full size.</p>
            <div className="gallery">
              {p.gallery.map((g, i) => (
                <figure key={g.src} className="shot">
                  <button className="shot__img" onClick={() => setLightbox({ items: p.gallery, index: i })} aria-label={`Enlarge: ${g.title}`}>
                    <img src={asset(g.src)} alt={g.title} loading="lazy" />
                  </button>
                  <figcaption>
                    <h3>{g.title}</h3>
                    <p>{g.caption}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* ---------- Extra sections (e.g. work in progress) ---------- */}
        {p.extra_sections?.map((x) => (
          <section key={x.id} id={x.id} className="cs-section">
            <h2 className="cs-h2">
              {x.title}
              {x.badge && <span className="wip-badge">{x.badge}</span>}
            </h2>
            {x.lead && <p className="cs-lead">{x.lead}</p>}
            <div className="extra-body">
              <RichBlocks text={x.text} />
            </div>
          </section>
        ))}

        {/* ---------- Challenges & learnings ---------- */}
        {p.challenges && (
          <section id="challenges" className="cs-section">
            <h2 className="cs-h2">Challenges and how I solved them</h2>
            <div className="challenges">
              {p.challenges.map((c, i) => (
                <div key={i} className="challenge">
                  <p className="challenge__q">
                    <span>Challenge {i + 1}</span>
                    {c.title && <strong className="challenge__title">{c.title}</strong>}
                    <Rich text={c.challenge} />
                  </p>
                  <p className="challenge__a">
                    <span>Solution</span>
                    <Rich text={c.solution} />
                  </p>
                </div>
              ))}
            </div>
            {p.learnings && (
              <div className="learnings">
                <h3>{h.learnings ?? "What I learned"}</h3>
                <ul className="bullets">
                  {p.learnings.map((l, i) => (
                    <li key={i}>
                      <Rich text={l} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* ---------- Stack ---------- */}
        {p.stack && (
          <section id="stack" className="cs-section">
            <h2 className="cs-h2">Tech stack</h2>
            <div className="skills">
              {p.stack.map((g) => (
                <div className="skills__group" key={g.group}>
                  <h3>{g.group}</h3>
                  <ul className="tags">
                    {g.items.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {p.note && <p className="cs-footnote">{p.note}</p>}
            {p.availability && (
              <div className="availability">
                <h3>{p.availability.title}</h3>
                <p>
                  <Rich text={p.availability.text} />
                </p>
              </div>
            )}
          </section>
        )}

        {/* ---------- Prev / next ---------- */}
        <nav className="cs-pager" aria-label="More projects">
          {p.prev ? (
            <Link to={`/projects/${p.prev.slug}`} className="cs-pager__link">
              <span>
                <ArrowLeftIcon width={14} height={14} /> Previous project
              </span>
              <strong>{p.prev.title}</strong>
            </Link>
          ) : (
            <span />
          )}
          {p.next ? (
            <Link to={`/projects/${p.next.slug}`} className="cs-pager__link cs-pager__link--next">
              <span>
                Next project <ArrowRightIcon width={14} height={14} />
              </span>
              <strong>{p.next.title}</strong>
            </Link>
          ) : (
            <Link to="/#projects" className="cs-pager__link cs-pager__link--next">
              <span>
                More work <ArrowRightIcon width={14} height={14} />
              </span>
              <strong>See all projects</strong>
            </Link>
          )}
        </nav>
      </div>

      {lightbox !== null && (
        <Lightbox
          items={lightbox.items}
          index={lightbox.index}
          onChange={(index) => setLightbox((lb) => ({ ...lb, index }))}
          onClose={() => setLightbox(null)}
        />
      )}
    </article>
  );
}

function Lightbox({ items, index, onChange, onClose }) {
  const item = items[index];
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChange((index + 1) % items.length);
      if (e.key === "ArrowLeft") onChange((index - 1 + items.length) % items.length);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, items.length, onChange, onClose]);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <button className="lightbox__close" aria-label="Close" onClick={onClose}>
        <CloseIcon width={24} height={24} />
      </button>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={asset(item.src)} alt={item.title} />
        <figcaption>
          <strong>
            {index + 1}/{items.length} · {item.title}
          </strong>
          <span>{item.caption}</span>
        </figcaption>
      </figure>
      {items.length > 1 && (
        <>
          <button
            className="lightbox__nav lightbox__nav--prev"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              onChange((index - 1 + items.length) % items.length);
            }}
          >
            <ArrowLeftIcon width={22} height={22} />
          </button>
          <button
            className="lightbox__nav lightbox__nav--next"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              onChange((index + 1) % items.length);
            }}
          >
            <ArrowRightIcon width={22} height={22} />
          </button>
        </>
      )}
    </div>
  );
}
