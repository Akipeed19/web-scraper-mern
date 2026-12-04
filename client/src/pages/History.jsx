import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API, { errorMessage } from "../api/axios.js";
import ResultCard from "../components/ResultCard.jsx";

export default function History() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  useEffect(() => {
    API.get("/scrape")
      .then(({ data }) => {
        if (
          !Array.isArray(data) ||
          data.some((record) => !record || typeof record !== "object" || Array.isArray(record))
        ) {
          setError("The server returned an unexpected saved-pages response. Please refresh and try again.");
          return;
        }

        const hasIncompleteRecords = data.some(
          (record) =>
            !Array.isArray(record.headings) ||
            !Array.isArray(record.links) ||
            !Array.isArray(record.images)
        );
        setRecords(
          data.map((record) => ({
            ...record,
            headings: Array.isArray(record.headings) ? record.headings : [],
            links: Array.isArray(record.links) ? record.links : [],
            images: Array.isArray(record.images) ? record.images : [],
          }))
        );
        if (hasIncompleteRecords) {
          setError("Some saved pages have incomplete details. Missing lists are shown as empty.");
        }
      })
      .catch((err) => setError(errorMessage(err, "Could not load saved pages")))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id) => {
    try {
      await API.delete(`/scrape/${id}`);
      setRecords((r) => r.filter((x) => x._id !== id));
      setConfirmId(null);
      if (openId === id) setOpenId(null);
    } catch (err) {
      setError(errorMessage(err, "Could not delete this page"));
    }
  };

  return (
    <main className="page">
      <h1 className="page-title">Saved pages</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p className="muted">Loading your saved pages…</p>}

      {!loading && records.length === 0 && !error && (
        <section className="empty-library">
          <div className="empty-library-intro">
            <span className="empty-mark" aria-hidden="true">+</span>
            <p className="eyebrow">YOUR PERSONAL LIBRARY</p>
            <h2>No saved pages yet</h2>
            <p className="empty-copy">Scrape a public website to collect its headings, links and images. Your research will be saved here so you can return to it anytime.</p>
            <Link className="btn btn-primary" to="/">Start scraping</Link>
          </div>

          <div className="starter-pages">
            <p className="eyebrow">NEED A PLACE TO START?</p>
            <div className="starter-grid">
              <Link className="starter-card" to="/" state={{ scrapeUrl: "https://quotes.toscrape.com/" }}>
                <span className="starter-category">READING</span>
                <strong>Quotes to Scrape</strong>
                <span className="starter-description">Explore quotes, authors and page links.</span>
                <span className="starter-action">Use this example <span aria-hidden="true">→</span></span>
              </Link>
              <Link className="starter-card" to="/" state={{ scrapeUrl: "https://books.toscrape.com/" }}>
                <span className="starter-category">CATALOG</span>
                <strong>Books to Scrape</strong>
                <span className="starter-description">Try a catalog filled with book titles and images.</span>
                <span className="starter-action">Use this example <span aria-hidden="true">→</span></span>
              </Link>
            </div>
          </div>
        </section>
      )}

      <ul className="plain records">
        {records.map((r) => (
          <li key={r._id} className="record">
            <div className="record-row">
              <div className="record-main">
                <button
                  type="button"
                  className="record-title"
                  aria-expanded={openId === r._id}
                  aria-controls={`record-details-${r._id}`}
                  onClick={() => setOpenId(openId === r._id ? null : r._id)}
                >
                  {r.title || "(No title found)"}
                </button>
                <a className="mono small muted record-url" href={r.url} target="_blank" rel="noreferrer">{r.url}</a>
                <span className="small muted">
                  {new Date(r.createdAt).toLocaleString()} · {r.headings.length} headings · {r.links.length} links · {r.images.length} images
                </span>
              </div>
              <div className="record-actions">
                <button className="btn btn-quiet" onClick={() => setOpenId(openId === r._id ? null : r._id)}>
                  {openId === r._id ? "Hide details" : "View details"}
                </button>
                {confirmId === r._id ? (
                  <>
                    <button className="btn btn-danger" onClick={() => remove(r._id)}>Delete page</button>
                    <button className="btn btn-quiet" onClick={() => setConfirmId(null)}>Keep</button>
                  </>
                ) : (
                  <button className="btn btn-quiet" onClick={() => setConfirmId(r._id)}>Delete</button>
                )}
              </div>
            </div>
            <div id={`record-details-${r._id}`} hidden={openId !== r._id}>
              {openId === r._id && <ResultCard record={r} />}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
