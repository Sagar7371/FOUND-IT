import { useEffect, useState } from "react";
import { Search, Sparkles } from "lucide-react";

export default function SplashScreen() {
  const [leaving, setLeaving] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const revealDelay = reducedMotion ? 180 : 2250;
    const fadeDelay = reducedMotion ? 180 : 550;

    const revealTimer = window.setTimeout(() => setLeaving(true), revealDelay);
    const removeTimer = window.setTimeout(() => setVisible(false), revealDelay + fadeDelay);

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`findit-splash ${leaving ? "findit-splash-leaving" : ""}`} role="status" aria-label="Welcome to FindIt">
      <div className="findit-splash-glow findit-splash-glow-one" />
      <div className="findit-splash-glow findit-splash-glow-two" />
      <div className="findit-splash-grid" aria-hidden="true" />
      <div className="findit-splash-content">
        <div className="findit-splash-logo-wrap">
          <div className="findit-splash-logo">
            <Search size={43} strokeWidth={2.3} />
            <Sparkles className="findit-splash-spark" size={17} />
          </div>
        </div>
        <div className="findit-splash-brand" aria-label="FindIt">
          <span>Find</span><span className="findit-splash-brand-accent">It</span>
        </div>
        <p className="findit-splash-powered">POWERED BY FINDIT</p>
        <div className="findit-splash-divider"><span /></div>
        <h1>Lost something? <span>Don't worry,</span><br />we're here to help.</h1>
        <div className="findit-splash-progress" aria-hidden="true"><span /></div>
        <p className="findit-splash-support">Connecting people with their belongings...</p>
      </div>
      <div className="findit-splash-footnote"><span /> SMART LOST &amp; FOUND PLATFORM</div>
    </div>
  );
}
