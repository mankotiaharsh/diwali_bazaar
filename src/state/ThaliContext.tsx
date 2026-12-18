import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_STYLES, normalizeStyles, type ItemId, type StyleChoice, type StyledItemId } from "../data/items";
import { DEFAULT_OCCASION, OCCASION_LIST, isOccasionId, isShelfItem, type OccasionId } from "../data/occasions";

/** An uploaded photo: its server id and a temporary preview link. */
export interface GiftPhoto {
  id: string;
  url: string | null;
}

/** What's being put together in one shop. */
export interface Basket {
  items: ItemId[];
  styles: StyleChoice;
  note: string;
  photos: GiftPhoto[];
}

interface StoredState {
  /** The shop the visitor is in (or was last in) — the review page builds this one. */
  occasion: OccasionId;
  baskets: Partial<Record<OccasionId, Basket>>;
  from: string;
  to: string;
}

export interface ThaliState extends Basket {
  occasion: OccasionId;
  from: string;
  to: string;
}

interface ThaliApi extends ThaliState {
  /** Switch shops. Each shop keeps its own basket, so nothing is lost by looking around. */
  setOccasion: (o: OccasionId) => void;
  has: (id: ItemId) => boolean;
  toggle: (id: ItemId) => void;
  add: (id: ItemId) => void;
  /** Set the chosen designs; an empty list takes the item off. */
  setStyles: (item: StyledItemId, styleIds: string[]) => void;
  setNote: (n: string) => void;
  setPhotos: (photos: GiftPhoto[]) => void;
  setNames: (from: string, to: string) => void;
  /** Empty the current shop's basket. */
  reset: () => void;
}

const KEY = "bazaar-basket:v2";
const OLD_KEY = "diwali-thali:v1"; // single Diwali basket, before there were several shops
const EMPTY_BASKET: Basket = { items: [], styles: DEFAULT_STYLES, note: "", photos: [] };
const EMPTY: StoredState = { occasion: DEFAULT_OCCASION, baskets: {}, from: "", to: "" };

/** Drop items that aren't on this shop's shelf any more and fill in any new style defaults. */
function cleanBasket(occasion: OccasionId, raw: unknown): Basket {
  const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    items: Array.isArray(b.items) ? b.items.filter((id) => isShelfItem(occasion, id)) : [],
    styles: normalizeStyles(b.styles),
    note: typeof b.note === "string" ? b.note : "",
    photos: Array.isArray(b.photos)
      ? b.photos
          .filter((p): p is GiftPhoto => !!p && typeof p === "object" && typeof (p as GiftPhoto).id === "string")
          .map((p) => ({ id: p.id, url: typeof p.url === "string" ? p.url : null }))
      : [],
  };
}

// The baskets live only as long as the tab: they survive a refresh and the Cashfree redirect,
// but every new visit starts empty, filled only by the visitor's own choices.
function load(): StoredState {
  try {
    localStorage.removeItem(OLD_KEY); // baskets saved long-term by early versions
    const raw = sessionStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      const baskets: StoredState["baskets"] = {};
      for (const o of OCCASION_LIST) if (saved.baskets?.[o.id]) baskets[o.id] = cleanBasket(o.id, saved.baskets[o.id]);
      return {
        occasion: isOccasionId(saved.occasion) ? saved.occasion : DEFAULT_OCCASION,
        baskets,
        from: String(saved.from ?? ""),
        to: String(saved.to ?? ""),
      };
    }
    // Someone mid-way through a Diwali thali when this version went live.
    const old = sessionStorage.getItem(OLD_KEY);
    if (old) {
      const saved = JSON.parse(old);
      sessionStorage.removeItem(OLD_KEY);
      return { ...EMPTY, baskets: { diwali: cleanBasket("diwali", saved) }, from: String(saved.from ?? ""), to: String(saved.to ?? "") };
    }
  } catch {
    /* corrupt or unavailable storage — start fresh */
  }
  return EMPTY;
}

const Ctx = createContext<ThaliApi | null>(null);

export function ThaliProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredState>(load);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable — keep working in memory */
    }
  }, [state]);

  const api = useMemo<ThaliApi>(() => {
    const basket = state.baskets[state.occasion] ?? EMPTY_BASKET;
    /** Change the current shop's basket. */
    const edit = (fn: (b: Basket) => Basket) =>
      setState((s) => ({ ...s, baskets: { ...s.baskets, [s.occasion]: fn(s.baskets[s.occasion] ?? EMPTY_BASKET) } }));

    return {
      ...basket,
      occasion: state.occasion,
      from: state.from,
      to: state.to,
      setOccasion: (occasion) => setState((s) => (s.occasion === occasion ? s : { ...s, occasion })),
      has: (id) => basket.items.includes(id),
      toggle: (id) =>
        edit((b) => ({ ...b, items: b.items.includes(id) ? b.items.filter((x) => x !== id) : [...b.items, id] })),
      add: (id) => edit((b) => (b.items.includes(id) ? b : { ...b, items: [...b.items, id] })),
      setStyles: (item, styleIds) =>
        edit((b) =>
          styleIds.length
            ? { ...b, styles: { ...b.styles, [item]: styleIds }, items: b.items.includes(item) ? b.items : [...b.items, item] }
            : { ...b, items: b.items.filter((x) => x !== item) },
        ),
      setNote: (note) => edit((b) => ({ ...b, note })),
      setPhotos: (photos) => edit((b) => ({ ...b, photos })),
      setNames: (from, to) => setState((s) => ({ ...s, from, to })),
      reset: () => edit(() => EMPTY_BASKET),
    };
  }, [state]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useThali() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useThali must be used inside <ThaliProvider>");
  return v;
}
