"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";

const people = [
  { name: "Aarav Mehta", role: "Frontend Developer · Bengaluru", color: "#ffd166" },
  { name: "Priya Sharma", role: "Product Designer · Remote", color: "#8fc6f7" },
  { name: "Rohan Verma", role: "Backend Engineer · Gurugram", color: "#b5e048" },
  { name: "Sneha Iyer", role: "Data Analyst · Hyderabad", color: "#f4a7c3" },
];

const feedByTab: Record<string, { name: string; meta: string; color: string; body: string; likes: number }[]> = {
  "For You": [
    { name: "Kavya Reddy", meta: "Full Stack Developer · 2h", color: "#8fc6f7", body: "Shipped my first production feature this week. The biggest lesson: small pull requests and testing the failure cases, not only the happy path.", likes: 128 },
    { name: "Arjun Nair", meta: "Backend Engineer · 5h", color: "#ffd166", body: "Idempotency keys saved us from duplicate payments during a retry storm. If your API moves money, this one pattern is non-negotiable.", likes: 342 },
  ],
  Following: [
    { name: "Meera Joshi", meta: "AI Engineer · 1h", color: "#f4a7c3", body: "Hybrid search (BM25 + vectors) beat pure semantic search on our test set again. Exact terms matter more than people think.", likes: 96 },
  ],
  Hiring: [
    { name: "TechNova Careers", meta: "Hiring · Remote · 3h", color: "#b5e048", body: "We are hiring a React + Node developer. Verified skills and a live project link will put you at the top of our list.", likes: 54 },
    { name: "FinEdge Team", meta: "Hiring · Gurugram · 8h", color: "#8fc6f7", body: "Backend role open for someone who enjoys PostgreSQL, Redis and clean APIs. Immediate joiners preferred.", likes: 41 },
  ],
  "Tech Insights": [
    { name: "Dev Digest", meta: "Tech Insights · 4h", color: "#ffd166", body: "RAG quality is mostly retrieval quality. Fix chunking and ranking before you blame the model.", likes: 517 },
  ],
};

const tabs = Object.keys(feedByTab);

export default function Dashboard() {
  const [dark, setDark] = useState(true);
  const [themeReady, setThemeReady] = useState(false);
  const themeBtnRef = useRef<HTMLButtonElement>(null);

  // Restore saved theme before enabling transitions (no flash / no sweep on load).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("syncup-theme");
      if (saved === "light" || saved === "dark") setDark(saved === "dark");
    } catch {}
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setThemeReady(true)));
    return () => cancelAnimationFrame(raf);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    const apply = () => {
      setDark(next);
      try { window.localStorage.setItem("syncup-theme", next ? "dark" : "light"); } catch {}
    };
    const btn = themeBtnRef.current;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!btn || reduced || typeof doc.startViewTransition !== "function") {
      apply(); // fallback: CSS .5s color transitions on every surface
      return;
    }
    const rect = btn.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const transition = doc.startViewTransition(() => flushSync(apply));
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 1600,
          easing: "cubic-bezier(.65,0,.25,1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    }).catch(() => {});
  };
  const [tab, setTab] = useState("For You");
  const [side, setSide] = useState("home");
  const [added, setAdded] = useState<Set<string>>(new Set());
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [draft, setDraft] = useState("");
  const [claim, setClaim] = useState("");
  const [claimed, setClaimed] = useState(false);
  const [myPosts, setMyPosts] = useState<string[]>([]);

  const toggle = (set: Set<string>, key: string, apply: (s: Set<string>) => void) => {
    const next = new Set(set);
    if (next.has(key)) next.delete(key); else next.add(key);
    apply(next);
  };

  const sideItems: [string, string, string][] = [
    ["home", "⌂", "Home"], ["jobs", "▣", "Jobs"], ["people", "👥", "People"], ["messages", "✉", "Messages"],
  ];

  return (
    <div className={`dash ${dark ? "darkTheme" : "lightTheme"} ${themeReady ? "themeReady" : "noThemeTransition"}`}>
      {/* Far-left icon sidebar */}
      <aside className="dashSide">
        <Link href="/" className="dashLogo" aria-label="Back to homepage">S</Link>
        {sideItems.map(([id, icon, label]) => (
          <button key={id} title={label} aria-label={label} className={`sideBtn ${side === id ? "active" : ""}`} onClick={() => setSide(id)}>{icon}</button>
        ))}
        <div className="sideSpacer" />
        <button title="Settings" aria-label="Settings" className={`sideBtn ${side === "settings" ? "active" : ""}`} onClick={() => setSide("settings")}>⚙</button>
      </aside>

      <div className="dashMain">
        {/* Top bar */}
        <header className="dashTop">
          <label className="dashSearch">
            <span>⌕</span>
            <input placeholder="Search jobs, people, companies…" />
            <span className="kbd">⌘K</span>
          </label>
          <div style={{ flex: 1 }} />
          <button className="topBtn feedback">Feedback</button>
          <button className="iconBtn" aria-label="Notifications">🔔<span className="dot" /></button>
          <button
            ref={themeBtnRef}
            id="theme-toggle-btn"
            type="button"
            className={`group relative flex items-center justify-center rounded-sm text-gray-700 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-zinc-800/80 transition-colors duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-su-brand/50 size-8 p-1.5 themeToggle ${dark ? "isDark" : "isLight"}`}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={!dark}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleTheme}
          >
            <span className="themeIconWrap" aria-hidden="true">
              <svg className="themeIcon sunIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
              <svg className="themeIcon moonIcon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.6 14.2A8.5 8.5 0 1 1 9.8 3.4a7 7 0 1 0 10.8 10.8Z" />
              </svg>
            </span>
          </button>
          <div className="avatar" title="vishal gupta">V</div>
        </header>

        <div className="dashGrid">
          {/* Left column */}
          <div className="dashCol">
            <section className="card profileCard">
              <div className="profileAvatar">V<span className="onlineDot" /></div>
              <h1>vishal gupta</h1>
              <p className="handle">@vishal-gupta-1</p>
              <span className="memberBadge">★ SyncUp Member</span>
              <p className="onlineText">● Online</p>
              <button className="editBtn">Edit Profile</button>
              <div className="connRow">
                <div><strong>0</strong><span>Connections</span></div>
                <div><strong>0</strong><span>Followers</span></div>
              </div>
            </section>

            <section className="card">
              <h2>Claim your user ID</h2>
              <p>Get a clean profile link like syncup.in/yourname before someone else takes it.</p>
              <div className="claimRow">
                <span>@</span>
                <input value={claim} onChange={(e) => setClaim(e.target.value)} placeholder="yourname" aria-label="Your user ID" />
                <button className="claimBtn" onClick={() => claim.trim() && setClaimed(true)}>Claim</button>
              </div>
              <p className="helper">{claimed ? `✅ @${claim.trim()} is yours. Nice one!` : "Letters, numbers and hyphens only. You can change it later."}</p>
            </section>

            <section className="card">
              <h2>People to Connect</h2>
              {people.map((p) => (
                <div className="personRow" key={p.name}>
                  <div className="personAvatar" style={{ background: p.color }}>{p.name[0]}</div>
                  <div className="personInfo"><b>{p.name}</b><span>{p.role}</span></div>
                  <button
                    className={`plusBtn ${added.has(p.name) ? "added" : ""}`}
                    aria-label={`Connect with ${p.name}`}
                    onClick={() => toggle(added, p.name, setAdded)}
                  >{added.has(p.name) ? "✓" : "+"}</button>
                </div>
              ))}
            </section>
          </div>

          {/* Main column */}
          <div className="dashCol">
            <section className="verifyBanner">
              <div>
                <h2>🛡 Verify your identity</h2>
                <p>Verified members get shortlisted first. It takes about two minutes.</p>
              </div>
              <button className="verifyBtn">Verify now</button>
            </section>

            <section className="card composer">
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Share a win, a project, or what you learned today…" aria-label="Write a post" />
              <div className="composerBar">
                <button className="chipBtn">🖼 Media</button>
                <button className="chipBtn">▣ Job</button>
                <button className="chipBtn">{"</>"} Code</button>
                <button
                  className="postBtn"
                  disabled={!draft.trim()}
                  onClick={() => { setMyPosts([draft.trim(), ...myPosts]); setDraft(""); setTab("For You"); }}
                >Post</button>
              </div>
            </section>

            <nav className="feedTabs" role="tablist" aria-label="Feed">
              {tabs.map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{t}</button>
              ))}
            </nav>

            {tab === "For You" && myPosts.map((body, i) => (
              <article className="card" key={`mine-${i}`}>
                <div className="postHead">
                  <div className="personAvatar" style={{ background: "var(--lime)" }}>V</div>
                  <div><b>vishal gupta</b><span>@vishal-gupta-1 · just now</span></div>
                </div>
                <p className="postBody">{body}</p>
              </article>
            ))}

            {feedByTab[tab].map((post) => (
              <article className="card" key={post.name + post.body.slice(0, 20)}>
                <div className="postHead">
                  <div className="personAvatar" style={{ background: post.color }}>{post.name[0]}</div>
                  <div><b>{post.name}</b><span>{post.meta}</span></div>
                </div>
                <p className="postBody">{post.body}</p>
                <div className="postActions">
                  <button className={liked.has(post.name) ? "liked" : ""} onClick={() => toggle(liked, post.name, setLiked)}>
                    {liked.has(post.name) ? "♥" : "♡"} {post.likes + (liked.has(post.name) ? 1 : 0)}
                  </button>
                  <button>💬 Comment</button>
                  <button>↗ Share</button>
                  <button>🔖 Save</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
