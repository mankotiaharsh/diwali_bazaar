import type { OccasionId } from "../data/occasions";

const FIREWORK_COLORS = ["#fde047", "#f472b6", "#67e8f9", "#fb923c", "#a78bfa", "#4ade80"];

/**
 * Moving background for each occasion: fireworks and sparks for Diwali and New Year,
 * snow for Christmas, confetti for birthdays. Purely decorative; hidden for reduced motion.
 */
export function Sky({ occasion, fixed = true }: { occasion: OccasionId; fixed?: boolean }) {
  const fireworks = occasion === "diwali" || occasion === "new-year" ? 7 : occasion === "birthday" ? 3 : 0;
  const particle = occasion === "christmas" ? "snow" : occasion === "birthday" ? "confetti" : "spark";
  const count = occasion === "christmas" ? 34 : 20;

  return (
    <div className={`sky sky-${occasion}${fixed ? "" : " is-local"}`} aria-hidden>
      {Array.from({ length: fireworks }).map((_, i) => (
        <span
          key={i}
          className="firework"
          style={{
            left: `${8 + ((i * 37) % 84)}%`,
            top: `${6 + ((i * 23) % 38)}%`,
            color: FIREWORK_COLORS[i % FIREWORK_COLORS.length],
            animationDelay: `${(i * 0.7) % 3.5}s`,
          }}
        />
      ))}
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={`p${i}`}
          className={particle}
          style={{
            left: `${(i * 53) % 100}%`,
            animationDelay: `${(i % 7) * 0.7}s`,
            animationDuration: `${(particle === "snow" ? 7 : 5) + (i % 5)}s`,
            ...(particle === "snow" ? { width: 4 + (i % 4) * 2, height: 4 + (i % 4) * 2 } : {}),
          }}
        />
      ))}
    </div>
  );
}
