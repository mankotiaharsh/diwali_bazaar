import { NAME_MAX, NOTE_MAX, STYLED_ITEMS, normalizeStyles, type ItemId, type StyleChoice } from "../data/items";
import { DEFAULT_OCCASION, isOccasionId, isShelfItem, type OccasionId } from "../data/occasions";

/** A gift (thali, box or hamper) as the backend stores it and the recipient sees it. */
export interface ThaliData {
  occasion: OccasionId;
  from: string;
  to: string;
  items: ItemId[];
  styles: Partial<StyleChoice>;
  note: string;
  /** Uploaded photo ids. */
  photos: string[];
}

/** What gets sent to the backend: only the designs of items actually on the thali. */
export function toThaliData(t: {
  occasion: OccasionId;
  from: string;
  to: string;
  items: ItemId[];
  styles: StyleChoice;
  note: string;
  photos: { id: string }[];
}): ThaliData {
  const styles = Object.fromEntries(STYLED_ITEMS.filter((id) => t.items.includes(id)).map((id) => [id, t.styles[id]]));
  return { occasion: t.occasion, from: t.from, to: t.to, items: t.items, styles, note: t.note, photos: t.photos.map((p) => p.id) };
}

/**
 * Read a gift from the backend defensively: unknown items are dropped, missing designs get defaults.
 * Links made before there were several occasions have none: they are Diwali thalis.
 */
export function fromThaliData(raw: unknown): ThaliData & { styles: StyleChoice } {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const occasion = isOccasionId(r.occasion) ? r.occasion : DEFAULT_OCCASION;
  return {
    occasion,
    from: String(r.from ?? "").slice(0, NAME_MAX),
    to: String(r.to ?? "").slice(0, NAME_MAX),
    items: Array.isArray(r.items) ? r.items.filter((id) => isShelfItem(occasion, id)) : [],
    styles: normalizeStyles(r.styles),
    note: String(r.note ?? "").slice(0, NOTE_MAX),
    photos: Array.isArray(r.photos) ? r.photos.filter((p): p is string => typeof p === "string") : [],
  };
}

// Share links always use the official site address, even if the buyer paid on a preview or alternate domain
// (the backend only accepts requests from its allowed origins). Falls back to the current site locally.
const SITE_URL = (import.meta.env.VITE_PUBLIC_SITE_URL || window.location.origin).trim().replace(/\/+$/, "");

/** Full shareable URL for a paid gift id. */
export const thaliUrl = (id: string) => `${SITE_URL}/t/${id}`;
