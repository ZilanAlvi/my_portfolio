import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { asset, useApi } from "../api.js";
import { ErrorState, Loading, SectionHeader } from "../components/Status.jsx";
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CapIcon,
  DownloadIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
} from "../components/Icons.jsx";

export default function Home() {
  const profileQ = useApi("/api/profile");
  const projectsQ = useApi("/api/projects");
  const { hash } = useLocation();
  const ready = !!profileQ.data && !projectsQ.loading;

  // Scroll to #section once content has rendered (also handles links from other pages).
  useEffect(() => {
    if (!ready || !hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [ready, hash]);

  if (profileQ.error) return <ErrorState error={profileQ.error} />;
  if (!ready) return <Loading slow={profileQ.slow || projectsQ.slow} />;

  const p = profileQ.data;
  const projects = projectsQ.data ?? [];

  return (
    <>
      <Hero p={p} />
      <About p={p} />
      <Experience items={p.experience} />
      <Projects items={projects} />
      <Skills groups={p.skills} />
      <Education items={p.education} />
      <Contact p={p} />
    </>
  );
}

/* ----------------------------------------------------------------------- */

function Hero({ p }) {
  return (
    <section className="hero" id="top">
      <div className="container hero__grid">
        <div className="hero__text">
          {p.open_to_work && (
            <p className="badge badge--live">
              <span className="dot" /> Open to new opportunities
            </p>
          )}
          <h1 className="hero__name">{p.name}</h1>
          <p className="hero__title">{p.title}</p>
          <p className="hero__headline">{p.headline}</p>
          {[].concat(p.intro).map((para, i) => (
            <p className="hero__intro" key={i}>
              {para}
            </p>
          ))}

          <div className="hero__actions">
            <Link to="/#projects" className="btn btn--primary">
              View case studies <ArrowRightIcon width={16} height={16} />
            </Link>
            <a className="btn btn--ghost" href={asset(p.cv_url)} target="_blank" rel="noreferrer">
              <DownloadIcon width={16} height={16} /> Download CV
            </a>
          </div>

          <ul className="hero__meta">
            <li>
              <PinIcon width={16} height={16} /> {p.location}
            </li>
            <li>
              <a href={`mailto:${p.email}`}>
                <MailIcon width={16} height={16} /> {p.email}
              </a>
            </li>
            {p.socials?.github && (
              <li>
                <a href={p.socials.github} target="_blank" rel="noreferrer">
                  <GitHubIcon width={16} height={16} /> GitHub
                </a>
              </li>
            )}
            {p.socials?.linkedin && (
              <li>
                <a href={p.socials.linkedin} target="_blank" rel="noreferrer">
                  <LinkedInIcon width={16} height={16} /> LinkedIn
                </a>
              </li>
            )}
          </ul>
        </div>

        {p.photo ? (
          <div className="hero__visual">
            <figure className="portrait">
              <img
                src={asset(p.photo)}
                srcSet={p.photo_small ? `${asset(p.photo_small)} 440w, ${asset(p.photo)} 800w` : undefined}
                sizes="(max-width: 920px) 300px, 400px"
                width="800"
                height="1000"
                alt={`Portrait of ${p.name}`}
                fetchpriority="high"
              />
            </figure>
            <p className="portrait__chip portrait__chip--role">
              <span className="portrait__chip-icon" aria-hidden="true">AI</span>
              <span>
                <strong>{p.title}</strong>
                <small>LLMs · RAG · Vision-Language Models</small>
              </span>
            </p>
            {p.location && (
              <p className="portrait__chip portrait__chip--place">
                <PinIcon width={14} height={14} /> {p.location.split(",").slice(-1)[0].trim()}
              </p>
            )}
          </div>
        ) : (
          <Glance stats={p.stats} />
        )}
      </div>

      {p.photo && (
        <div className="container">
          <Glance stats={p.stats} wide />
        </div>
      )}
    </section>
  );
}

function Glance({ stats, wide = false }) {
  return (
    <aside className={`hero__card ${wide ? "hero__card--wide" : ""}`} aria-label="Highlights">
      <p className="hero__card-title">At a glance</p>
      <dl className="stats">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <dt className={`stat__value ${s.value.length > 8 ? "stat__value--long" : ""}`}>{s.value}</dt>
            <dd className="stat__label">{s.label}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

function About({ p }) {
  return (
    <section className="section" id="about">
      <div className="container">
        <SectionHeader eyebrow="About" title="Beyond Models. Building Intelligence." />
        <div className="about">
          <div className="about__text">
            {p.about.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
            {p.about_focus && (
              <p className="about__focus">
                <strong>My focus:</strong> {p.about_focus}
              </p>
            )}
          </div>
          <div className="focus">
            {p.focus_areas.map((f) => (
              <div className="focus__item" key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.description}</p>
                {f.technologies?.length > 0 && (
                  <ul className="tags tags--sm">
                    {f.technologies.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Experience({ items }) {
  return (
    <section className="section section--alt" id="experience">
      <div className="container">
        <SectionHeader eyebrow="Experience" title="Where I've worked" />
        {items.map((job) => (
          <article className="job" key={job.company}>
            <header className="job__head">
              <div className="job__icon">
                <BriefcaseIcon />
              </div>
              <div>
                <h3 className="job__role">{job.role}</h3>
                <p className="job__company">
                  {job.company} · {job.location}
                </p>
              </div>
              <p className="job__dates">
                {job.start} – {job.end}
              </p>
            </header>

            <div className="job__projects">
              {job.projects.map((proj) => (
                <div className="card" key={proj.name}>
                  <h4 className="card__title">
                    {proj.name}
                    <span className="card__tagline">{proj.tagline}</span>
                  </h4>
                  <ul className="bullets">
                    {proj.points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                  <ul className="tags">
                    {proj.tech.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Projects({ items }) {
  return (
    <section className="section" id="projects">
      <div className="container">
        <SectionHeader
          eyebrow="Projects"
          title="Case studies"
          intro="Each case study covers the problem, my approach, the system architecture, results with real numbers, and screenshots of the working product."
        />
        {items.length === 0 ? (
          <p className="empty">Detailed case studies are being added. Check back soon.</p>
        ) : (
          <div className="projects">
            {items.map((proj) => (
              <ProjectCard key={proj.slug} proj={proj} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ProjectCard({ proj }) {
  return (
    <Link to={`/projects/${proj.slug}`} className="pcard">
      {proj.cover && (
        <div className="pcard__media">
          <img src={asset(proj.cover)} alt="" loading="lazy" />
        </div>
      )}
      <div className="pcard__body">
        <p className="pcard__meta">
          {proj.category}
          {proj.date && <> · {proj.date}</>}
        </p>
        <h3 className="pcard__title">{proj.title}</h3>
        <p className="pcard__summary">{proj.summary}</p>
        {proj.metrics?.length > 0 && (
          <ul className="pcard__metrics">
            {proj.metrics.slice(0, 3).map((m) => (
              <li key={m.label}>
                <strong>{m.value}</strong>
                <span>{m.label}</span>
              </li>
            ))}
          </ul>
        )}
        <ul className="tags">
          {proj.tags?.slice(0, 6).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <span className="pcard__cta">
          Read case study <ArrowRightIcon width={16} height={16} />
        </span>
      </div>
    </Link>
  );
}

function Skills({ groups }) {
  return (
    <section className="section section--alt" id="skills">
      <div className="container">
        <SectionHeader eyebrow="Skills" title="Technical toolkit" />
        <div className="skills">
          {groups.map((g) => (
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
      </div>
    </section>
  );
}

function Education({ items }) {
  return (
    <section className="section" id="education">
      <div className="container">
        <SectionHeader eyebrow="Education" title="Academic background" />
        <div className="edu">
          {items.map((e) => (
            <article className={`edu__item ${e.thesis ? "edu__item--main" : ""}`} key={e.degree}>
              <div className="edu__head">
                <div className="job__icon">
                  <CapIcon />
                </div>
                <div>
                  <h3 className="edu__degree">{e.degree}</h3>
                  <p className="edu__inst">{e.institution}</p>
                </div>
                <div className="edu__right">
                  <p className="job__dates">{e.start ? `${e.start} – ${e.end}` : e.end}</p>
                  <p className="edu__grade">{e.grade}</p>
                </div>
              </div>
              {e.thesis && (
                <div className="edu__thesis">
                  <p className="edu__thesis-label">Undergraduate thesis</p>
                  <h4>{e.thesis.title}</h4>
                  <ul className="bullets">
                    {e.thesis.points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact({ p }) {
  return (
    <section className="section section--contact" id="contact">
      <div className="container contact">
        <p className="eyebrow">Contact</p>
        <h2 className="section__title">Let's work together</h2>
        <p className="section__intro">
          I'm looking for Machine Learning / AI Engineer roles. The fastest way to reach me is by email.
        </p>
        <div className="contact__actions">
          <a className="btn btn--primary btn--lg" href={`mailto:${p.email}`}>
            <MailIcon /> {p.email}
          </a>
          <a className="btn btn--ghost btn--lg" href={`tel:${p.phone}`}>
            <PhoneIcon /> {p.phone}
          </a>
        </div>
        <div className="contact__links">
          {p.socials?.linkedin && (
            <a href={p.socials.linkedin} target="_blank" rel="noreferrer">
              <LinkedInIcon /> LinkedIn
            </a>
          )}
          {p.socials?.github && (
            <a href={p.socials.github} target="_blank" rel="noreferrer">
              <GitHubIcon /> GitHub
            </a>
          )}
          <a href={asset(p.cv_url)} target="_blank" rel="noreferrer">
            <DownloadIcon /> CV (PDF)
          </a>
        </div>
      </div>
    </section>
  );
}
