"use client";

import { useEffect, useRef, useState, ReactNode, CSSProperties } from "react";
import { useRouter } from "next/navigation";

const steps = [
  { n: "01", title: "Create your profile", body: "Add your skills, projects and experience once. No more filling the same form on every job site.", tag: "PROFILE" },
  { n: "02", title: "Prove your skills", body: "Take short skill checks and show real work. Verified skills stand out more than claims on a resume.", tag: "PROVE" },
  { n: "03", title: "Apply everywhere", body: "Jobs from every platform in one feed. Apply with one profile, track every application in one place.", tag: "APPLY" },
  { n: "04", title: "Get hired", body: "Recruiters see verified candidates first. Chat, interview and get hired faster.", tag: "HIRED" },
];

const personas = {
  starting: {
    label: "Starting out",
    title: "No experience? Prove it instead.",
    body: "Skill checks, projects and a verified profile help freshers get noticed without years of experience.",
    points: ["Skill checks that replace '2 years experience'", "Project showcase on your profile", "Internships + entry-level jobs in one feed"],
  },
  experienced: {
    label: "Experienced",
    title: "Your work speaks. Make it visible.",
    body: "Verified skills and a complete profile put experienced candidates in front of recruiters first.",
    points: ["Verified React, Node, Python and more", "Salary and role filters that respect your level", "Recruiters reach out to verified profiles first"],
  },
} as const;

const storyText =
  "Your resume is scattered across LinkedIn, Naukri, Indeed and every WhatsApp group. Ten profiles, ten passwords, zero replies. SyncUp turns it into one verified card that recruiters actually open.";

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return reduced;
}

/* Reveal on scroll with stagger */
function Reveal({ children, delay = 0, className = "", style }: { children: ReactNode; delay?: number; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }),
      { threshold: 0.18 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms`, ...style }}>
      {children}
    </div>
  );
}

function CountUp({ end, suffix = "", format }: { end: number; suffix?: string; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      if (reduced) { setVal(end); return; }
      const t0 = performance.now(), dur = 1600;
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        setVal(Math.round(end * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [end, reduced]);
  return <span ref={ref}>{format ? format(val) : val.toLocaleString("en-IN")}{suffix}</span>;
}

export default function Home() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [audience, setAudience] = useState<"job" | "hiring">("job");
  const [persona, setPersona] = useState<keyof typeof personas>("starting");
  const [step, setStep] = useState(0);
  const [swiped, setSwiped] = useState(false);
  const [dragRatio, setDragRatio] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [heroP, setHeroP] = useState(0);       // hero scroll progress 0..1
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [storyP, setStoryP] = useState(0);     // story word reveal 0..1
  const [themeMix, setThemeMix] = useState(0); // dark -> light
  const [howP, setHowP] = useState(0);         // pinned how-it-works 0..1
  const swipeRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLElement>(null);
  const personaRef = useRef<HTMLElement>(null);
  const howRef = useRef<HTMLElement>(null);

  /* One rAF-throttled scroll handler driving every scroll effect */
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      setHeroP(Math.min(1, window.scrollY / vh));
      const prog = (el: HTMLElement | null, span = 0.9) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        return Math.min(1, Math.max(0, (vh - r.top) / (vh * span)));
      };
      setStoryP(prog(storyRef.current, 1.15));
      setThemeMix(prog(personaRef.current, 0.85));
      const how = howRef.current;
      if (how) {
        const r = how.getBoundingClientRect();
        const total = how.offsetHeight - vh;
        const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
        setHowP(p);
        setStep(Math.min(steps.length - 1, Math.floor(p * steps.length)));
      }
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setLoginOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
  const themeBg = `rgb(${lerp(10, 246, themeMix)}, ${lerp(15, 243, themeMix)}, ${lerp(20, 236, themeMix)})`;
  const themeFg = `rgb(${lerp(246, 16, themeMix)}, ${lerp(243, 24, themeMix)}, ${lerp(236, 32, themeMix)})`;

  const openLoginWithWipe = () => {
    if (reduced) { setLoginOpen(true); return; }
    setWiping(true);
    setTimeout(() => setLoginOpen(true), 520);
    setTimeout(() => setWiping(false), 950);
  };

  const startDrag = (clientX: number) => {
    const track = swipeRef.current;
    if (!track) return;
    setDragging(true);
    const rect = track.getBoundingClientRect();
    const max = rect.width - 68;
    const ratio = (x: number) => Math.min(1, Math.max(0, (x - rect.left - 34) / max));
    setDragRatio(ratio(clientX));
    const onMove = (e: PointerEvent) => setDragRatio(ratio(e.clientX));
    const onUp = (e: PointerEvent) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setDragging(false);
      if (ratio(e.clientX) >= 0.7) {
        setDragRatio(1);
        setSwiped(true);
        setTimeout(openLoginWithWipe, 180);
        setTimeout(() => { setDragRatio(0); setSwiped(false); }, 1100);
      } else {
        setDragRatio(0); // elastic snap-back via CSS transition
      }
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const goToStep = (i: number) => {
    const how = howRef.current;
    if (!how) { setStep(i); return; }
    const top = how.offsetTop + (how.offsetHeight - window.innerHeight) * ((i + 0.5) / steps.length);
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  const words = storyText.split(" ");
  const px = reduced ? 0 : mouse.x, py = reduced ? 0 : mouse.y;
  const dragPx = dragRatio * 312;

  return (
    <main>
      {/* Drag theme shade + full-screen wipe */}
      <div className="dragShade" style={{ opacity: dragging || swiped ? dragRatio * 0.82 : 0 }} aria-hidden="true" />
      <div className={`wipeOverlay ${wiping ? "active" : ""}`} aria-hidden="true" />

      <header className="nav">
        <a className="logo" href="#top" aria-label="SyncUp Dashboard home">
          <span className="logoMark">S</span> SyncUp<span className="logoDot">.</span>
        </a>
        <nav className="navLinks">
          <a href="#how">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#companies">Companies</a>
        </nav>
        <div className="navActions">
          <button className="login navBtn" onClick={openLoginWithWipe}>Log in</button>
          <button className="signup navBtn" onClick={openLoginWithWipe}>Sign up</button>
        </div>
      </header>

      {/* Hero with parallax layers */}
      <section
        className="hero" id="top"
        onMouseMove={(e) => setMouse({ x: (e.clientX / window.innerWidth - 0.5) * 2, y: (e.clientY / window.innerHeight - 0.5) * 2 })}
        style={{ filter: `brightness(${1 - dragRatio * 0.45}) saturate(${1 - dragRatio * 0.4})` }}
      >
        <div className="sun" style={{ transform: `translate(${px * -14}px, ${heroP * 90 + py * -10}px)` }} />
        <div className="cloud c1" style={{ transform: `translate(${px * -34 - heroP * 120}px, ${heroP * 60}px)` }} />
        <div className="cloud c2" style={{ transform: `translate(${px * -22 + heroP * 90}px, ${heroP * 40}px)` }} />
        <div className="cloud c3" style={{ transform: `translate(${px * -48 - heroP * 170}px, ${heroP * 80}px)` }} />
        <div className="plane p1" style={{ transform: `translate(${px * 40 + heroP * 260}px, ${py * 18 - heroP * 130}px) rotate(${12 + heroP * 24}deg)` }}>✈</div>
        <div className="plane p2" style={{ transform: `translate(${px * 26 - heroP * 190}px, ${py * 12 - heroP * 90}px) rotate(${-14 - heroP * 18}deg)` }}>✈</div>
        <div
          className="heroInner"
          style={{
            transform: `translateY(${heroP * -70}px) scale(${1 - heroP * 0.14})`,
            opacity: 1 - heroP * 0.85,
          }}
        >
          <p className="eyebrow">★ Jobs from every platform, in one place</p>
          <h1>
            <span className="serif">Prove it. Apply.</span>
            <span className="pixel">Get hired.</span>
          </h1>
          <p className="heroSub">
            {audience === "job"
              ? "Verify your skills once, then apply to jobs across platforms with a single profile."
              : "Hire verified candidates faster — skills proven before the first interview."}
          </p>

          <div ref={swipeRef} className={`swipe ${swiped ? "done" : ""} ${dragging ? "dragging" : ""}`} role="slider" aria-label="Drag to log in" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(dragRatio * 100)}>
            <span className="swipeFill" style={{ width: `calc(${dragRatio * 100}% )`, minWidth: 60 }} />
            <button
              className="swipeKnob"
              style={{ transform: `translateX(min(${dragPx}px, calc(min(380px, 90vw) - 68px))) scale(${dragging ? 1.12 : 1})` }}
              onPointerDown={(e) => { e.preventDefault(); startDrag(e.clientX); }}
              aria-label="Drag right to log in"
            >➜</button>
            <span className="swipeLabel" style={{ opacity: 1 - dragRatio * 0.9 }}>{swiped ? "Opening login…" : "Swipe to explore →"}</span>
          </div>
          <p className="swipeHint">Drag the green circle — watch the sky turn dark</p>

          <div className="mascotWrap" style={{ transform: `translate(${px * 16}px, ${heroP * 40}px)` }}>
            <div className="bubble">Psst — it&apos;s free for job seekers! 👋</div>
            <div className="mascot" aria-hidden="true">
              <div className="mascotEye left" /><div className="mascotEye right" />
              <div className="mascotMouth" />
            </div>
          </div>
        </div>
        <svg className="hills hillsBack" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true"
          style={{ transform: `translateX(${px * -10}px) translateY(${heroP * 34}px)` }}>
          <path d="M0,140 L120,140 L120,100 L260,100 L260,130 L420,130 L420,80 L600,80 L600,120 L780,120 L780,70 L960,70 L960,115 L1140,115 L1140,90 L1300,90 L1300,130 L1440,130 L1440,220 L0,220 Z" fill="#5b9bd5" opacity="0.6" />
        </svg>
        <svg className="hills hillsFront" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true"
          style={{ transform: `translateX(${px * 14}px) translateY(${heroP * 70}px)` }}>
          <path d="M0,180 L180,180 L180,145 L360,145 L360,170 L560,170 L560,135 L760,135 L760,165 L980,165 L980,140 L1180,140 L1180,170 L1440,170 L1440,220 L0,220 Z" fill="#2e7d46" />
        </svg>
      </section>

      {/* Dark story: word-by-word scroll reveal */}
      <section className="dark story" ref={storyRef}>
        <p className="kicker">THE PROBLEM</p>
        <h2 className="storyWords" aria-label={storyText}>
          {words.map((w, i) => {
            const on = storyP * words.length > i;
            const hot = ["LinkedIn,", "Naukri,", "Indeed", "SyncUp", "verified"].includes(w);
            return (
              <span key={i} className={`storyWord ${on ? "on" : ""} ${hot ? "hot" : ""}`}>{w} </span>
            );
          })}
        </h2>
        <div className="scatter">
          {[
            ["n1", "📄 Resume_final_v7.pdf", "Uploaded 3 months ago"],
            ["n2", "🔔 Application viewed", "…and then nothing"],
            ["n3", "📧 “We’ll get back to you”", "They didn’t"],
            ["n4", "🧩 Fill this form again", "Name, skills, experience… again"],
            ["n5", "👻 Ghosted", "No status. No feedback."],
            ["n6 limeNote", "✅ Skill verified: React", "This is the one recruiters open"],
          ].map(([cls, t, s], i) => (
            <Reveal key={t} delay={i * 130} className="noteWrap">
              <article className={`note ${cls}`}><b>{t}</b><span>{s}</span></article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Benefits slide in */}
      <section className="dark benefits">
        <p className="kicker">ONLY ON SYNCUP</p>
        <Reveal><h2 className="serif big">Every platform.<br /><em>One place.</em></h2></Reveal>
        <div className="benefitRows">
          {[
            ["01", "Track every job.", "Every job you've applied to, on any platform, tracked in one place."],
            ["02", "Apply from here.", "Apply to jobs on every platform, right from SyncUp."],
            ["03", "Always hear back.", "Rejected? You always get feedback on why, so the next one lands."],
          ].map(([n, t, b], i) => (
            <Reveal key={n} delay={i * 160} className="benefitRowWrap">
              <article className="benefitRow"><span className="benefitNum">{n}</span><div><h3>{t}</h3><p>{b}</p></div></article>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="themeFade darkToLight" aria-hidden="true" />
      <section className="persona" ref={personaRef} style={{ backgroundColor: themeBg, color: themeFg }}>
        <p className="kicker darkKicker">BEFORE YOU START</p>
        <h2 className="serif big" style={{ color: themeFg }}>Which one<br /><em>are you?</em></h2>
        <div className="personaTabs" role="tablist">
          {(Object.keys(personas) as (keyof typeof personas)[]).map((k) => (
            <button key={k} role="tab" aria-selected={persona === k} className={persona === k ? "active" : ""} onClick={() => setPersona(k)}>
              {personas[k].label}
            </button>
          ))}
        </div>
        <div className="personaCard" key={persona}>
          <h3>{personas[persona].title}</h3>
          <p>{personas[persona].body}</p>
          <ul>{personas[persona].points.map((p) => <li key={p}>✓ {p}</li>)}</ul>
        </div>
      </section>

      <div className="themeFade lightToDark" aria-hidden="true" />

      {/* How it works: pinned side-scroller, scroll advances steps */}
      <section className="howPin" id="how" ref={howRef}>
        <div className="howSticky dark">
          <p className="kicker">HOW IT WORKS</p>
          <h2 className="serif big howTitle">Four steps. <em>That&apos;s the whole game.</em></h2>
          <div className="stepTabs">
            {steps.map((s, i) => (
              <button key={s.n} className={step === i ? "active" : ""} onClick={() => goToStep(i)}>
                {s.n} {s.tag}
              </button>
            ))}
          </div>
          <div className="gameScene" aria-hidden="true">
            <div className="gameSky" />
            <div className="buildings" style={{ transform: `translateX(${-howP * 46}%)` }}>
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} className="building" style={{ height: `${52 + ((i * 37) % 90)}px`, width: `${44 + ((i * 23) % 40)}px` }}>
                  <i /><i /><i /><i />
                </span>
              ))}
            </div>
            <div className="gameHills" style={{ transform: `translateX(${-howP * 22}%)` }} />
            <div className="runner" style={{ left: `${6 + howP * 84}%`, transform: `translateY(${Math.abs(Math.sin(howP * Math.PI * 8)) * -16}px)` }}>
              <span className="runnerBody">🏃</span>
            </div>
            <span className="sceneTag">Step {step + 1} · {steps[step].tag}</span>
            <span className="sceneNum">{steps[step].n}</span>
            <div className="sceneBar"><i style={{ width: `${howP * 100}%` }} /></div>
          </div>
          <div className="stepCopy" key={step}>
            <h3>{steps[step].title}</h3>
            <p>{steps[step].body}</p>
          </div>
          <p className="scrollHint">Keep scrolling — the character runs the level ↓</p>
        </div>
      </section>

      {/* Pricing scale-in + count-up */}
      <section className="pricing" id="pricing">
        <Reveal className="priceReveal">
          <div className="pricePanel">
            <p className="kicker light">PRICING</p>
            <h2 className="serif big">Free for you. <em>Always.</em></h2>
            <div className="priceRow"><span className="price">₹<CountUp end={0} /></span><span>No card. Nothing to pay. Not now, not later.</span></div>
            <ul className="checklist">
              <li>✓ Apply to jobs on every platform, right from SyncUp</li>
              <li>✓ Track every job you&apos;ve applied to, in one place</li>
              <li>✓ Feedback every time you&apos;re rejected</li>
              <li>✓ Get invited when a role fits</li>
            </ul>
            <button className="signup bigBtn" onClick={openLoginWithWipe}>Explore the platform</button>
          </div>
        </Reveal>
      </section>

      {/* Stats count-up */}
      <section className="dark stats">
        <p className="kicker">ON THE RECORD</p>
        <Reveal><h2 className="serif big">The scoreboard, <em>as of today.</em></h2></Reveal>
        <div className="statGrid">
          <Reveal delay={0}><article><strong><CountUp end={800} suffix="M" /></strong><span>Profiles in our own pool</span></article></Reveal>
          <Reveal delay={120}><article><strong><CountUp end={60000} suffix="+" /></strong><span>Professionals on SyncUp</span></article></Reveal>
          <Reveal delay={240}><article><strong><CountUp end={100} suffix="+" /></strong><span>Companies hiring now</span></article></Reveal>
          <Reveal delay={360}><article><strong><CountUp end={180000} suffix="+" /></strong><span>Applications delivered</span></article></Reveal>
        </div>
      </section>

      <div className="themeFade darkToLight" aria-hidden="true" />
      <section className="companies" id="companies">
        <p className="kicker darkKicker">CANDIDATES HIRED AT</p>
        <div className="logoStrip">
          {["TechNova", "CloudKart", "FinEdge", "HealthSync", "EduSpark", "DataNest", "ShopLoop", "AIWorks"].map((c, i) => (
            <Reveal key={c} delay={i * 80}><span>{c}</span></Reveal>
          ))}
        </div>
      </section>

      <section className="finalCta" id="cta">
        <div className="cloud c1" /><div className="cloud c2" />
        <Reveal>
          <h2><span className="serif">One profile.</span><span className="pixel">Every opportunity.</span></h2>
          <button className="signup bigBtn" onClick={openLoginWithWipe}>Explore the platform</button>
        </Reveal>
        <svg className="hills" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,180 L180,180 L180,145 L360,145 L360,170 L560,170 L560,135 L760,135 L760,165 L980,165 L980,140 L1180,140 L1180,170 L1440,170 L1440,220 L0,220 Z" fill="#2e7d46" />
        </svg>
      </section>
      <footer className="footer">
        <div className="footerLinks">
          <span>About</span><span>Help</span><span>Contact</span><span>Terms</span><span>Privacy</span><span>LinkedIn</span><span>Instagram</span>
        </div>
        <div className="wordmark">SyncUp</div>
        <p>Built with Next.js.</p>
      </footer>

      {loginOpen && (
        <div className="modalOverlay" onClick={() => setLoginOpen(false)} role="dialog" aria-modal="true" aria-label="Log in">
          <div className="loginCard" onClick={(e) => e.stopPropagation()}>
            <button className="modalClose" onClick={() => setLoginOpen(false)} aria-label="Close">✕</button>
            <div className="loginLogo"><span className="logoMark">S</span> SyncUp<span className="logoDot">.</span></div>
            <h2 className="serif">Welcome back.</h2>
            <p>Prove it. Apply. <b>Get hired.</b></p>
            <button className="googleBtn" onClick={() => router.push("/dashboard")}><span className="gMark">G</span> Continue with Google</button>
            <div className="orRow"><span />or<span /></div>
            <label className="fieldLabel">Email
              <input type="email" placeholder="you@example.com" />
            </label>
            <button className="emailBtn" onClick={() => router.push("/dashboard")}>Continue with email</button>
            <p className="loginFine">New here? Your free profile takes 2 minutes.</p>
          </div>
        </div>
      )}

      <div className="audienceToggle" role="tablist" aria-label="Audience">
        <button role="tab" aria-selected={audience === "job"} className={audience === "job" ? "active" : ""} onClick={() => setAudience("job")}>
          🔍 I&apos;m looking for a job
        </button>
        <button role="tab" aria-selected={audience === "hiring"} className={audience === "hiring" ? "active" : ""} onClick={() => setAudience("hiring")}>
          💼 I&apos;m hiring
        </button>
      </div>
    </main>
  );
}
