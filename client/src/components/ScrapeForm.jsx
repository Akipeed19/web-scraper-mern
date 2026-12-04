import { useEffect, useState } from "react";
import API, { errorMessage } from "../api/axios.js";

export default function ScrapeForm({ onResult, initialUrl = "" }) {
  const [url, setUrl] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialUrl) setUrl(initialUrl);
  }, [initialUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    let target = url.trim();
    if (!target) return setError("Enter a website address to scrape.");
    if (!/^https?:\/\//i.test(target)) target = "https://" + target;

    setLoading(true);
    try {
      const { data } = await API.post("/scrape", { url: target });
      onResult(data);
    } catch (err) {
      setError(errorMessage(err, "Scraping failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="scrape-form" onSubmit={handleSubmit}>
      <label htmlFor="url" className="sr-only">Website address</label>
      <div className="addressbar">
        <span className="dots" aria-hidden="true"><i /><i /><i /></span>
        <input
          id="url"
          className="mono"
          type="text"
          inputMode="url"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          autoFocus
        />
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Scraping…" : "Scrape page"}
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
