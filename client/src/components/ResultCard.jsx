import { useState } from "react";

const host = (u) => {
  try {
    return new URL(u).hostname;
  } catch {
    return u;
  }
};

export default function ResultCard({ record }) {
  const [tab, setTab] = useState("headings");
  const tabs = [
    { key: "headings", label: "Headings", items: record.headings },
    { key: "links", label: "Links", items: record.links },
    { key: "images", label: "Images", items: record.images },
  ];
  const active = tabs.find((t) => t.key === tab);

  return (
    <article className="result">
      <header className="result-head">
        <h2>{record.title || "(No title found)"}</h2>
        <a className="mono result-url" href={record.url} target="_blank" rel="noreferrer">{record.url}</a>
        <p className="muted">{record.description || "No meta description on this page."}</p>
      </header>

      <div className="tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            className={tab === t.key ? "tab active" : "tab"}
            onClick={() => setTab(t.key)}
          >
            {t.label} <span className="count">{t.items.length}</span>
          </button>
        ))}
      </div>

      <div className="tab-body">
        {active.items.length === 0 && <p className="muted">Nothing of this kind was found on the page.</p>}

        {tab === "headings" && active.items.length > 0 && (
          <ul className="plain">
            {active.items.map((h, i) => <li key={i}>{h}</li>)}
          </ul>
        )}

        {tab === "links" && active.items.length > 0 && (
          <ul className="plain mono small">
            {active.items.map((l, i) => (
              <li key={i}><a href={l} target="_blank" rel="noreferrer">{l}</a></li>
            ))}
          </ul>
        )}

        {tab === "images" && active.items.length > 0 && (
          <div className="img-grid">
            {active.items.map((src, i) => (
              <a key={i} href={src} target="_blank" rel="noreferrer" title={src}>
                <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer"
                     onError={(e) => { e.currentTarget.parentElement.classList.add("broken"); }} />
                <span className="mono small">{host(src)}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
