import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useRemoteThali } from "../lib/useRemoteThali";
import happyUrl from "../assets/sounds/happy.mp3";
import { ThaliPlate } from "../components/ThaliPlate";
import { GiftList } from "../components/GiftList";
import { PhotoGallery } from "../components/PhotoGallery";
import { Sky } from "../components/Sky";
import { BRAND } from "../config/brand";
import { OCCASIONS } from "../data/occasions";
import { Footer } from "../components/Footer";

/** What the recipient sees when they open the link. */
export default function OpenThaliPage() {
  const { id = "" } = useParams();
  const remote = useRemoteThali(id);
  const thali = remote.state === "ok" ? remote.thali : null;
  const [opened, setOpened] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const music = useRef<HTMLAudioElement | null>(null);
  const [muted, setMuted] = useState(false);

  // Background music loops while the gift is open; stop it when the visitor leaves the page.
  useEffect(() => () => music.current?.pause(), []);

  const open = () => {
    setOpened(true);
    // Started from the tap, so browsers allow it to play.
    music.current ??= Object.assign(new Audio(happyUrl), { loop: true, volume: 0.5 });
    void music.current.play().catch(() => {});
  };

  const toggleMusic = () => {
    const audio = music.current;
    if (!audio) return;
    audio.muted = !muted;
    if (audio.paused) void audio.play().catch(() => {});
    setMuted(!muted);
  };

  useEffect(() => {
    if (!opened || !thali) return;
    const delay = 900 + thali.items.length * 260;
    const id = window.setTimeout(() => setShowNote(true), delay);
    return () => window.clearTimeout(id);
  }, [opened, thali]);

  useEffect(() => {
    if (thali) document.title = `${thali.from || "Someone"} sent you a ${OCCASIONS[thali.occasion].giftTitle}`;
  }, [thali]);

  if (remote.state === "loading") {
    return (
      <div className="page open-page">
        <div className="envelope-card">
          <div className="envelope" aria-hidden><div className="seal">🎁</div></div>
          <p className="kicker">Opening your gift…</p>
          {remote.slow && <p className="slow-hint">Wrapping things up — this can take up to a minute the first time. Please keep this page open.</p>}
        </div>
      </div>
    );
  }

  if (remote.state === "error") {
    return (
      <div className="page open-page">
        <div className="envelope-card">
          <h1 className="title">Couldn't open this gift</h1>
          <p>{remote.message}</p>
          <button className="btn btn-primary" onClick={remote.retry}>Try again</button>
        </div>
      </div>
    );
  }

  if (!thali) {
    return (
      <div className="page open-page">
        <div className="envelope-card">
          <h1 className="title">Hmm, this link looks broken</h1>
          <p>Ask whoever sent it to share it again, or make one of your own.</p>
          <Link to="/" className="btn btn-primary">Make a gift</Link>
        </div>
      </div>
    );
  }

  const o = OCCASIONS[thali.occasion];
  const from = thali.from || "Someone special";
  const to = thali.to || "you";

  return (
    <div className={`page open-page theme-${o.id}`}>
      {!opened ? (
        <div className="envelope-card pop-in">
          <div className="envelope" aria-hidden>
            <div className="seal">{o.emoji}</div>
          </div>
          <p className="kicker">Dear {to},</p>
          <h1 className="title">{from} sent you a {o.giftTitle}</h1>
          <button className="btn btn-primary big" onClick={open}>
            Open your {o.gift}
          </button>
        </div>
      ) : (
        <div className="reveal">
          <button
            className="music-toggle"
            onClick={toggleMusic}
            aria-label={muted ? "Play music" : "Mute music"}
            title={muted ? "Play music" : "Mute music"}
          >
            {muted ? "🔇" : "🔊"}
          </button>
          <p className="kicker">{o.wish}, {to}!</p>
          <ThaliPlate occasion={o.id} items={thali.items} styles={thali.styles} photos={remote.state === "ok" ? remote.photoUrls : []} animate />
          {showNote && (
            <div className="note-card pop-in">
              {thali.note && <p>“{thali.note}”</p>}
              <p className="sign">— with love, {from}</p>
            </div>
          )}
          {showNote && remote.state === "ok" && <PhotoGallery urls={remote.photoUrls} from={from} />}
          {showNote && <GiftList occasion={o.id} items={thali.items} styles={thali.styles} from={from} />}
          {showNote && (
            <div className="make-own pop-in">
              <p className="make-own-title">💌 Want to send one too?</p>
              <p>Fill a {o.giftTitle} for someone you love and share it in a minute. Birthdays, Christmas, New Year and Diwali — every occasion is covered.</p>
              <Link to={o.path} className="btn btn-primary">Make your own {o.gift} {o.emoji}</Link>
              <Link to="/" className="make-own-brand">See every occasion at {BRAND.name} →</Link>
            </div>
          )}
          <Sky occasion={o.id} />
        </div>
      )}
      <Footer />
    </div>
  );
}
