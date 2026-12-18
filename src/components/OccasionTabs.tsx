import { NavLink } from "react-router-dom";
import { occasionsByDate } from "../data/occasions";

/** Jump between shops. Each keeps its own basket, so switching never loses anything. */
export function OccasionTabs() {
  return (
    <nav className="occasion-tabs" aria-label="Occasions">
      {occasionsByDate().map((o) => (
        <NavLink key={o.id} to={o.path} className={({ isActive }) => `occasion-tab${isActive ? " is-active" : ""}`}>
          <span aria-hidden>{o.emoji}</span> {o.name}
        </NavLink>
      ))}
    </nav>
  );
}
