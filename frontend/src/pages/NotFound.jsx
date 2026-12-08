import { Link } from "react-router-dom";
import { ArrowLeftIcon } from "../components/Icons.jsx";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container status">
        <p className="eyebrow">404</p>
        <h1 className="section__title">Page not found</h1>
        <Link to="/" className="btn btn--ghost">
          <ArrowLeftIcon /> Back to home
        </Link>
      </div>
    </section>
  );
}
