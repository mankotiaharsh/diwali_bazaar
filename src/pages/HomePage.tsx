import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BRAND } from "../config/brand";
import { DEFAULT_STYLES, getStyle, type ItemId, type StyleChoice, type StyledItemId } from "../data/items";
import { OCCASIONS, countdownChip, daysUntil, occasionsByDate, type Occasion, type OccasionId } from "../data/occasions";
import { ThaliPlate } from "../components/ThaliPlate";
import { Sky } from "../components/Sky";
import { useThali } from "../state/ThaliContext";
import { formatRupees, usePublicConfig } from "../lib/api";
import { playClick } from "../lib/sound";

const HERO_ORDER: OccasionId[] = ["birthday", "christmas", "new-year", "diwali"];

const STEPS = [
  { icon: "🛍️", title: "Pick & fill", text: "Choose an occasion and fill your gift with cake, sweets, flowers and more. Many items are free." },
  { icon: "💌", title: "Add your words", text: "Write a note, add a shagun and pay securely with UPI, cards or netbanking." },
  { icon: "📲", title: "Send the link", text: "Share it on WhatsApp. They open it to music, animation and every gift you picked." },
];

/** Items you can drop on the plate in the "try it" builder (all from the birthday shop). */
const PLAY_ITEMS: { item: StyledItemId; style: string }[] = [
  { item: "cake", style: "rainbow" },
  { item: "balloons", style: "bunch" },
  { item: "gifts", style: "teddy" },
  { item: "treats", style: "cupcake" },
  { item: "party", style: "popper" },
  { item: "chocolate", style: "box" },
];

/** A scrolling strip of things you can send. */
const TICKER: [StyledItemId, string][] = [
  ["cake", "chocolate"], ["tree", "classic"], ["diya", "golden"], ["fireworks", "rocket"], ["balloons", "heart"],
  ["santa", "snowman"], ["mithai", "kaju-katli"], ["cheers", "glasses"], ["gifts", "teddy"], ["ornaments", "bell"],
  ["treats", "donut"], ["phool", "kamal"], ["midnight", "disco-ball"], ["xmas-treats", "gingerbread"], ["party", "hat"],
  ["sajavat", "kandil"], ["cake", "strawberry"], ["gifts", "bouquet"], ["chocolate", "truffles"], ["patakhe", "chakri"],
];

/** Adds .is-in to every .rv element as it scrolls into view. */
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".rv");
    if (!("IntersectionObserver" in window)) return els.forEach((el) => el.classList.add("is-in"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("is-in"), io.unobserve(e.target))),
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/** Gentle 3D tilt that follows the pointer. */
function tilt(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  e.currentTarget.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
  e.currentTarget.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
}
const untilt = (e: MouseEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
};

// ── Hero ──────────────────────────────────────────────────────────

function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const o = OCCASIONS[HERO_ORDER[i]];

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % HERO_ORDER.length), 5200);
    return () => window.clearInterval(id);
  }, [paused]);

  const pick = (n: number) => {
    setPaused(true);
    setI(n);
  };

  return (
    <header className={`hero2 theme-${o.id}`}>
      {HERO_ORDER.map((id) => (
        <div key={id} className={`hero2-bg hero2-bg-${id}${id === o.id ? " is-on" : ""}`} aria-hidden />
      ))}
      <Sky key={o.id} occasion={o.id} fixed={false} />

      <nav className="home-nav">
        <Link to="/" className="home-logo"><span aria-hidden>🎁</span> {BRAND.name}</Link>
        <div className="home-nav-links">
          <a href="#try">Try it</a>
          <a href="#occasions">Occasions</a>
          <a href="#how">How it works</a>
        </div>
      </nav>

      <div className="hero2-body">
        <div className="hero2-copy">
          <p className="hero2-eyebrow">Digital gifts that open with a smile</p>
          <h1>
            Send a{" "}
            <span className="hero2-word-wrap">
              <span key={o.id} className="hero2-word">{o.giftTitle}</span>
            </span>
            <br />
            they'll never forget.
          </h1>
          <p className="hero2-lead">
            Fill it with cake, sweets, flowers and your own words. They open it on their phone with music and
            animation, wherever they are.
          </p>

          <div className="hero2-switch" role="tablist" aria-label="Choose an occasion">
            {HERO_ORDER.map((id, n) => (
              <button
                key={id}
                role="tab"
                aria-selected={n === i}
                className={`hero2-pill${n === i ? " is-on" : ""}`}
                onClick={() => pick(n)}
              >
                <span aria-hidden>{OCCASIONS[id].emoji}</span> {OCCASIONS[id].name}
                {n === i && !paused && <span className="hero2-pill-bar" key={`bar-${i}`} />}
              </button>
            ))}
          </div>

          <div className="hero2-ctas">
            <Link to={o.path} className="btn btn-hero big">
              Make a {o.giftTitle} {o.emoji}
            </Link>
            <a href="#try" className="btn btn-glass big">Try it free ↓</a>
          </div>
          <ul className="hero-points">
            <li>✓ Ready in a minute</li>
            <li>✓ No app or sign-up</li>
            <li>✓ Many items free</li>
          </ul>
        </div>

        <PhoneDemo occasion={o} />
      </div>
    </header>
  );
}

/** A phone playing what the recipient sees. */
function PhoneDemo({ occasion: o }: { occasion: Occasion }) {
  return (
    <div className="phone-stage" aria-label={`Preview of a ${o.giftTitle} on a phone`}>
      <div className="phone-glow" aria-hidden />
      <div className={`phone theme-${o.id}`}>
        <div className="phone-notch" aria-hidden />
        <div className="phone-screen" key={o.id}>
          <p className="phone-from">Aman sent you a {o.giftTitle}</p>
          <p className="phone-wish">{o.wish}!</p>
          <ThaliPlate occasion={o.id} items={o.sample.items} styles={o.sample.styles} animate />
          <div className="phone-note">“{o.sample.note}”</div>
        </div>
      </div>
      <span className="float-tag float-tag-1" aria-hidden>🔊 Plays music</span>
      <span className="float-tag float-tag-2" aria-hidden>💌 Your own note</span>
      <span className="float-tag float-tag-3" aria-hidden>🎁 {o.sample.items.length} gifts inside</span>
    </div>
  );
}

// ── Try it ────────────────────────────────────────────────────────

function Playground() {
  const thali = useThali();
  const navigate = useNavigate();
  const [picked, setPicked] = useState<StyledItemId[]>(["cake"]);
  const [burst, setBurst] = useState(0);

  const styles: StyleChoice = { ...DEFAULT_STYLES };
  for (const p of PLAY_ITEMS) styles[p.item] = [p.style];

  const toggle = (item: StyledItemId) => {
    playClick();
    const on = picked.includes(item);
    setPicked(on ? picked.filter((x) => x !== item) : [...picked, item]);
    if (!on) setBurst((b) => b + 1);
  };

  /** Put the same choices in the real birthday basket and open the shop. */
  const carryOn = () => {
    playClick();
    thali.setOccasion("birthday");
    for (const p of PLAY_ITEMS) if (picked.includes(p.item)) thali.setStyles(p.item, [p.style]);
    navigate("/birthday");
  };

  return (
    <section id="try" className="home-section">
      <div className="play rv theme-birthday">
        <div className="play-head">
          <span className="eyebrow">🎂 Try it right here</span>
          <h2>Build a birthday box in seconds</h2>
          <p>Tap the treats and watch them land on the plate. Birthdays happen every day, so this one is always in season.</p>
        </div>
        <div className="play-controls">
          <div className="play-items">
            {PLAY_ITEMS.map(({ item, style }) => {
              const s = getStyle(item, style);
              const on = picked.includes(item);
              return (
                <button key={item} className={`play-item${on ? " is-on" : ""}`} onClick={() => toggle(item)} aria-pressed={on}>
                  <img src={s.image} alt="" />
                  <span>{s.name}</span>
                  <span className="play-check" aria-hidden>{on ? "✓" : "+"}</span>
                </button>
              );
            })}
          </div>
          <button className="btn btn-light big" onClick={carryOn} disabled={!picked.length}>
            {picked.length ? `Continue with ${picked.length} ${picked.length === 1 ? "gift" : "gifts"} →` : "Tap something to add it"}
          </button>
        </div>
        <div className="play-stage">
          <div className="play-plate">
            <ThaliPlate occasion="birthday" items={picked as ItemId[]} styles={styles} />
            {burst > 0 && (
              <div className="burst" key={burst} aria-hidden>
                {Array.from({ length: 14 }).map((_, n) => (
                  <span key={n} style={{ "--a": `${n * (360 / 14)}deg`, "--d": `${70 + (n % 3) * 25}px` } as CSSProperties} />
                ))}
              </div>
            )}
          </div>
          <p className="play-caption">{picked.length ? `${picked.length} on the plate · Riya is going to love it` : "Your plate is empty"}</p>
        </div>
      </div>
    </section>
  );
}

// ── Countdown ─────────────────────────────────────────────────────

function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}

function Countdown({ occasion: o }: { occasion: Occasion }) {
  const now = useNow();
  const target = o.nextDate(now);
  if (!target) return null;
  const left = Math.max(0, target.getTime() - now.getTime());
  const parts = [
    [Math.floor(left / 86_400_000), "days"],
    [Math.floor(left / 3_600_000) % 24, "hours"],
    [Math.floor(left / 60_000) % 60, "mins"],
    [Math.floor(left / 1000) % 60, "secs"],
  ] as const;

  return (
    <section className="home-section">
      <div className={`count rv theme-${o.id}`}>
        <Sky occasion={o.id} fixed={false} />
        <div className="count-art" aria-hidden>
          <img src={o.art[0]} alt="" />
        </div>
        <div className="count-body">
          <span className="eyebrow">{o.emoji} Coming up next</span>
          <h2>{left === 0 ? `${o.name} is here!` : `${o.name} is almost here`}</h2>
          <div className="count-tiles" role="timer" aria-label={`${parts[0][0]} days until ${o.name}`}>
            {parts.map(([value, label]) => (
              <div key={label} className="count-tile">
                <strong key={label === "secs" ? value : undefined} className={label === "secs" ? "tick-pop" : undefined}>
                  {String(value).padStart(2, "0")}
                </strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <Link to={o.path} className="btn btn-light big">Fill a {o.giftTitle} {o.emoji}</Link>
        </div>
      </div>
    </section>
  );
}

// ── Page ──────────────────────────────────────────────────────────

export default function HomePage() {
  const occasions = occasionsByDate();
  const festivals = occasions.filter((o) => o.id !== "birthday");
  const next = festivals.find((o) => daysUntil(o) !== null);
  const config = usePublicConfig();
  useScrollReveal();

  useEffect(() => {
    document.title = `${BRAND.name} — Digital gifts for birthdays, Christmas, New Year & Diwali`;
  }, []);

  const tickerItems = TICKER.map(([item, style]) => getStyle(item, style));

  return (
    <div className="page home-page">
      <Hero />

      {/* Everything you can send, on a loop */}
      <div className="ticker" aria-hidden>
        <div className="ticker-track">
          {[...tickerItems, ...tickerItems].map((s, n) => (
            <span key={n} className="ticker-item">
              <img src={s.image} alt="" />
              {s.name}
            </span>
          ))}
        </div>
      </div>

      <main>
        <Playground />

        {next && <Countdown occasion={next} />}

        {/* All occasions */}
        <section id="occasions" className="home-section">
          <div className="section-head rv">
            <h2>Pick your occasion</h2>
            <p>Every shop has its own shelf, plate and surprises.</p>
          </div>
          <div className="festival-grid">
            {occasions.map((o, n) => (
              <Link
                key={o.id}
                to={o.path}
                className={`festival-card tilt rv theme-${o.id}`}
                style={{ transitionDelay: `${n * 80}ms` }}
                onMouseMove={tilt}
                onMouseLeave={untilt}
              >
                <div className="festival-top">
                  <span className="festival-chip">{countdownChip(o)}</span>
                  {next?.id === o.id && <span className="festival-next">Next up</span>}
                  {o.id === "birthday" && <span className="festival-next is-pink">Always on</span>}
                </div>
                <div className="festival-art" aria-hidden>
                  <img src={o.art[0]} alt="" className="festival-hero" />
                  <img src={o.art[1]} alt="" className="festival-side festival-side-l" />
                  <img src={o.art[2]} alt="" className="festival-side festival-side-r" />
                </div>
                <h3><span aria-hidden>{o.emoji}</span> {o.name}</h3>
                <p>{o.pitch}</p>
                <span className="festival-cta">Fill a {o.giftTitle} <span aria-hidden>→</span></span>
              </Link>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="home-section how">
          <div className="section-head rv">
            <h2>How it works</h2>
            <p>Three steps, about a minute.</p>
          </div>
          <ol className="steps">
            {STEPS.map((s, n) => (
              <li key={s.title} className="step rv" style={{ transitionDelay: `${n * 120}ms` }}>
                <span className="step-num">{n + 1}</span>
                <span className="step-icon" aria-hidden>{s.icon}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="home-section">
          <ul className="trust rv">
            <li><strong>Free</strong><span>items on every shelf</span></li>
            <li><strong>₹10</strong><span>for special extras</span></li>
            <li><strong>{config ? formatRupees(config.min_amount) : `₹${BRAND.shagunAmount}`}+</strong><span>shagun, you choose</span></li>
            <li><strong>🔒</strong><span>Secure payments by Cashfree</span></li>
          </ul>
        </section>

        <section className="home-section final-cta rv">
          <h2>Who are you celebrating today?</h2>
          <div className="final-grid">
            {occasions.map((o) => (
              <Link key={o.id} to={o.path} className={`final-pill theme-${o.id}`}>
                <img src={o.art[0]} alt="" />
                <span>{o.name}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-footer-brand">
          <strong><span aria-hidden>🎁</span> {BRAND.name}</strong>
          <span>{BRAND.tagline}</span>
        </div>
        <nav className="home-footer-links" aria-label="Footer">
          {occasions.map((o) => <Link key={o.id} to={o.path}>{o.name}</Link>)}
          <Link to="/policies">Policies</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <p className="home-footer-copy">© {new Date().getFullYear()} {BRAND.name} · Digital greetings only, nothing is shipped.</p>
      </footer>
    </div>
  );
}
