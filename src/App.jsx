import React, { useState, useEffect } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────

const JOB_CATEGORIES = ["Engineering", "Design", "Marketing", "Product", "Sales", "Operations"];
const LOCATIONS      = ["Remote", "New York", "San Francisco", "Austin", "London", "Berlin"];
const TYPES          = ["Full-time", "Part-time", "Contract", "Internship"];
const COMPANIES      = ["Stripe", "Figma", "Linear", "Vercel", "Notion", "Loom", "Retool", "Coda", "Rippling", "Brex"];
const ROLES = {
  Engineering: ["Software Engineer", "Backend Engineer", "Frontend Engineer", "DevOps Engineer", "ML Engineer"],
  Design:      ["Product Designer", "UX Researcher", "Brand Designer", "Motion Designer", "Design Systems"],
  Marketing:   ["Growth Marketer", "Content Strategist", "SEO Specialist", "Email Marketer", "Performance Marketer"],
  Product:     ["Product Manager", "Associate PM", "Senior PM", "Director of Product", "Head of Product"],
  Sales:       ["Account Executive", "SDR", "Sales Engineer", "VP of Sales", "Customer Success"],
  Operations:  ["Operations Manager", "Chief of Staff", "BizOps Analyst", "Strategy Lead", "Program Manager"],
};
const CATEGORY_COLORS = {
  Engineering: "#3b82f6", Design: "#a855f7", Marketing: "#f59e0b",
  Product: "#5b5bf6", Sales: "#22c55e", Operations: "#ef4444",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────



function mapPostToJob(post) {
  const category = JOB_CATEGORIES[post.id % JOB_CATEGORIES.length];
  const location = LOCATIONS[post.id % LOCATIONS.length];
  const type     = TYPES[post.id % TYPES.length];
  const company  = COMPANIES[post.id % COMPANIES.length];
  const salaryMin = 60000 + (post.id * 1500);
  const salaryMax = salaryMin + 30000;
  const daysAgo  = post.id % 14;
  const title    = ROLES[category][post.id % ROLES[category].length];

  return {
    id: post.id, title, company, category, location, type,
    salaryMin, salaryMax, daysAgo,
    description: post.body.replace(/\n/g, " ").slice(0, 120) + "...",
  };
}
const fmt = (n) => `$${(n / 1000).toFixed(0)}k`;

// ─── SkeletonCard ─────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <div className="skeleton" style={{ height: 18, width: "35%" }} />
        <div className="skeleton" style={{ height: 18, width: "15%" }} />
      </div>
      <div className="skeleton" style={{ height: 13, width: "20%", marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 11, width: "80%" }} />
    </div>
  );
}

// ─── JobCard ──────────────────────────────────────────────────────────────────

function JobCard({ job, isSaved, onToggleSave, animationDelay }) {
  const [expanded, setExpanded] = useState(false);
  const color = CATEGORY_COLORS[job.category] || "#888";

  return (
    <div
      className={`card ${isSaved ? "card-saved" : ""} ${expanded ? "card-expanded" : ""}`}
      style={{ animationDelay: `${animationDelay}s` }}
      onClick={() => setExpanded((p) => !p)}
    >
      <div className="card-top">
        <div className="card-info">
          <div className="title-row">
            <h3 className="job-title">{job.title}</h3>
            <span className="tag" style={{ background: color + "18", color, border: `1px solid ${color}33` }}>
              {job.category}
            </span>
          </div>
          <div className="meta">
            <span className="company">{job.company}</span>
            <span className="dot">·</span>
            <span className="dim">{job.location}</span>
            <span className="dot">·</span>
            <span className="dim">{job.type}</span>
            <span className="dot">·</span>
            <span className="salary">{fmt(job.salaryMin)}–{fmt(job.salaryMax)}</span>
          </div>
        </div>

        <div className="card-actions" onClick={(e) => e.stopPropagation()}>
          <span className="days-ago">{job.daysAgo === 0 ? "TODAY" : `${job.daysAgo}d ago`}</span>
          <button
            className={`save-btn ${isSaved ? "save-btn-saved" : "save-btn-unsaved"}`}
            onClick={() => onToggleSave(job.id)}
          >
            {isSaved ? "✓ Saved" : "+ Save"}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="card-body">
          <p className="description">{job.description}</p>
          <div className="perks">
            {["Competitive benefits", "Flexible PTO", "Remote-first"].map((p) => (
              <span key={p} className="perk-tag">{p}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [jobs, setJobs]               = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState("");
  const [savedIds, setSavedIds]       = useState(new Set());
  const [view, setView]               = useState("All");
  const [activeCategory, setCategory] = useState("All");

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/posts")
      .then((r) => r.json())
      .then((posts) => { setJobs(posts.map(mapPostToJob)); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const toggleSave = (id) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const filtered = jobs.filter((j) => {
    const matchSearch   = j.title.toLowerCase().includes(search.toLowerCase()) ||
                          j.company.toLowerCase().includes(search.toLowerCase());
    const matchCategory = activeCategory === "All" || j.category === activeCategory;
    const matchView     = view === "All" || savedIds.has(j.id);
    return matchSearch && matchCategory && matchView;
  });

  return (
    <div className="page">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-text">WORK<span className="accent">://</span></span>
            <div className="logo-divider" />
            <span className="logo-sub">job board</span>
          </div>
          <div className="header-meta">
            {savedIds.size > 0 && (
              <div className="saved-badge">
                <span className="pulse-dot" />
                <span>{savedIds.size} saved</span>
              </div>
            )}
            <span className="listing-count">
              {loading ? "fetching..." : `${jobs.length} listings`}
            </span>
          </div>
        </div>
      </header>

      <main className="main">
        {/* ── Search ── */}
        <div className="search-wrapper">
          <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="search-input"
            placeholder="Search by role or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch("")}>×</button>
          )}
        </div>

        {/* ── Category Pills ── */}
        <div className="categories">
          {["All", ...JOB_CATEGORIES].map((cat) => (
            <button
              key={cat}
              className={`cat-btn ${activeCategory === cat ? "cat-active" : "cat-inactive"}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
              <span className="cat-count">
                {cat === "All" ? jobs.length : jobs.filter((j) => j.category === cat).length}
              </span>
            </button>
          ))}
        </div>

        {/* ── View Tabs ── */}
        <div className="tabs">
          {["All", "Saved"].map((v) => (
            <button
              key={v}
              className={`tab ${view === v ? "tab-active" : "tab-inactive"}`}
              onClick={() => setView(v)}
            >
              {v}
              {v === "Saved" && savedIds.size > 0 && (
                <span className="tab-badge">{savedIds.size}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── Job List ── */}
        {loading ? (
          <div className="list">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">⊘</div>
            <p className="empty-text">
              {view === "Saved" && savedIds.size === 0 ? "No saved jobs yet" : "No results found"}
            </p>
            {view === "Saved" && savedIds.size === 0 && (
              <p className="empty-hint">Save jobs from the All tab to see them here</p>
            )}
          </div>
        ) : (
          <div className="list">
            {filtered.map((job, i) => (
              <JobCard
                key={job.id}
                job={job}
                isSaved={savedIds.has(job.id)}
                onToggleSave={toggleSave}
                animationDelay={Math.min(i, 8) * 0.04}
              />
            ))}
          </div>
        )}

        <footer className="footer">
          <span>work:// — {new Date().getFullYear()}</span>
          <span>{filtered.length} of {jobs.length} listings shown</span>
        </footer>
      </main>
    </div>
  );
}
