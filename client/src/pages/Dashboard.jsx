import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ScrapeForm from "../components/ScrapeForm.jsx";
import ResultCard from "../components/ResultCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import API, { errorMessage } from "../api/axios.js";

export default function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [initialUrl] = useState(() => location.state?.scrapeUrl || "");
  const [record, setRecord] = useState(null);
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState("");
  const hasScraped = useRef(false);

  useEffect(() => {
    if (location.state?.scrapeUrl) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    let active = true;
    API.get("/scrape/stats")
      .then(({ data }) => {
        if (active && !hasScraped.current) setStats(data);
      })
      .catch((err) => {
        if (active) setStatsError(errorMessage(err, "Could not load your workspace summary"));
      });

    return () => {
      active = false;
    };
  }, []);

  const showResult = (nextRecord) => {
    hasScraped.current = true;
    setRecord(nextRecord);
    setStats((current) => ({
      pages: (current?.pages || 0) + 1,
      headings: (current?.headings || 0) + nextRecord.headings.length,
      links: (current?.links || 0) + nextRecord.links.length,
    }));
    setStatsError("");
  };

  return (
    <main className="page">
      <p className="eyebrow">YOUR WEB RESEARCH WORKSPACE</p>
      <h1 className="page-title">A clearer view of the web.</h1>
      <p className="muted lead">
        Welcome back, {user.name.split(" ")[0]}. Extract useful page details and keep your research organized in one place.
      </p>

      <section className="stats" aria-label="Your scraping summary">
        <article className="stat">
          <span className="stat-label">PAGES SAVED</span>
          <strong>{stats ? stats.pages.toLocaleString() : "—"}</strong>
        </article>
        <article className="stat">
          <span className="stat-label">HEADINGS FOUND</span>
          <strong>{stats ? stats.headings.toLocaleString() : "—"}</strong>
        </article>
        <article className="stat">
          <span className="stat-label">LINKS COLLECTED</span>
          <strong>{stats ? stats.links.toLocaleString() : "—"}</strong>
        </article>
      </section>
      {statsError && <p className="error stats-error" role="status">{statsError}</p>}

      <section className="scrape-section" aria-labelledby="scrape-title">
        <p className="eyebrow">START A NEW EXTRACTION</p>
        <h2 id="scrape-title" className="section-title">Enter a public website</h2>
        <p className="muted section-copy">We’ll collect its title, description, headings, links and images, then save the result to your account.</p>
        <ScrapeForm initialUrl={initialUrl} onResult={showResult} />
      </section>

      {record ? (
        <>
          <p className="saved-note">Saved to your account. <Link to="/history">See all saved pages</Link></p>
          <ResultCard record={record} />
        </>
      ) : (
        <div className="empty">
          <p>Your result will appear here.</p>
        </div>
      )}
    </main>
  );
}
