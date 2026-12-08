import { GitHubIcon, LinkedInIcon, MailIcon } from "./Icons.jsx";

export default function Footer({ profile }) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>
          © {year} {profile?.name ?? ""}. Built with React &amp; FastAPI.
        </p>
        {profile && (
          <div className="footer__social">
            <a href={`mailto:${profile.email}`} aria-label="Email">
              <MailIcon />
            </a>
            {profile.socials?.github && (
              <a href={profile.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                <GitHubIcon />
              </a>
            )}
            {profile.socials?.linkedin && (
              <a href={profile.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <LinkedInIcon />
              </a>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
