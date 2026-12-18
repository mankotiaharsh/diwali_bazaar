import thaliImg from "../assets/thali.svg";
import plateBirthday from "../assets/plate-birthday.svg";
import plateChristmas from "../assets/plate-christmas.svg";
import plateNewYear from "../assets/plate-new-year.svg";
import { DEFAULT_STYLES, ITEM_BY_ID, getStyle, isItemId, type ExtraShelfId, type ItemId, type StyleChoice, type StyledItemId } from "./items";
import { BRAND } from "../config/brand";

/**
 * Every occasion has its own shop: a shelf of items, a centrepiece, a plate and its own words.
 * The backend knows the same ids (app/occasions.py) — add a new one in both places.
 */
export type OccasionId = "diwali" | "birthday" | "christmas" | "new-year";

export interface Occasion {
  id: OccasionId;
  /** Shop address, e.g. "/birthday". */
  path: string;
  name: string;
  emoji: string;
  /** What the sender fills: "thali", "box", "hamper". */
  gift: string;
  /** "Diwali Thali", "Birthday Box"… */
  giftTitle: string;
  /** The single-pick item that sits in the middle of the plate. */
  centre: StyledItemId;
  /** Shelf order in this shop. */
  shelf: (ItemId | ExtraShelfId)[];
  plate: string;
  plateAlt: string;
  /** "Happy Diwali", "Happy Birthday"… */
  wish: string;
  /** One line under the shop shelf. */
  tagline: string;
  /** Short pitch on the home page card. */
  pitch: string;
  /** Illustrations shown on the home page card and the shop header (first one is the hero). */
  art: string[];
  noteSuggestions: string[];
  notePlaceholder: string;
  /** A ready-made example for the home page preview. */
  sample: { items: ItemId[]; styles: StyleChoice; note: string };
  /** The next date this occasion falls on (local midnight), or null when it isn't tied to a date. */
  nextDate: (today: Date) => Date | null;
}

const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Next yearly date (month is 0-based), today included. */
const yearly = (month: number, day: number) => (today: Date) => {
  const t = midnight(today);
  const thisYear = new Date(t.getFullYear(), month, day);
  return thisYear >= t ? thisYear : new Date(t.getFullYear() + 1, month, day);
};

const nextDiwali = (today: Date) => {
  const t = midnight(today);
  for (const iso of BRAND.diwaliDates) {
    const [y, m, d] = iso.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    if (date >= t) return date;
  }
  return null;
};

const sample = (items: ItemId[], styles: Partial<StyleChoice>, note: string) => ({
  items,
  styles: { ...DEFAULT_STYLES, ...styles },
  note,
});

const art = (item: StyledItemId, ...ids: string[]) => ids.map((id) => getStyle(item, id).image);

export const OCCASIONS: Record<OccasionId, Occasion> = {
  birthday: {
    id: "birthday",
    path: "/birthday",
    name: "Birthday",
    emoji: "🎂",
    gift: "box",
    giftTitle: "Birthday Box",
    centre: "cake",
    shelf: ["cake", "balloons", "gifts", "treats", "party", "chocolate", "photos", "note"],
    plate: plateBirthday,
    plateAlt: "A party plate with a lace edge",
    wish: "Happy Birthday",
    tagline: "Fill a birthday box with cake, balloons and gifts, then send it to the birthday star.",
    pitch: "Cake, balloons, a teddy and your wishes — a birthday surprise they open on their phone.",
    art: [...art("cake", "rainbow"), ...art("balloons", "bunch"), ...art("gifts", "teddy"), ...art("party", "popper")],
    noteSuggestions: [
      "Happy birthday! May this year bring you everything you've been wishing for. 🎂",
      "Another year older, but still the coolest person I know. Have the best day!",
      "Wish I could be there to eat the cake with you. Sending a big hug! 🤗",
    ],
    notePlaceholder: "Happy birthday! Wishing you…",
    sample: sample(
      ["cake", "balloons", "gifts", "treats", "party"],
      { cake: ["rainbow"], balloons: ["bunch", "heart"], gifts: ["teddy"], treats: ["cupcake", "donut"], party: ["popper"] },
      "Happy birthday, Riya! Wish I could be there to eat the cake with you. 🎂",
    ),
    nextDate: () => null,
  },
  christmas: {
    id: "christmas",
    path: "/christmas",
    name: "Christmas",
    emoji: "🎄",
    gift: "hamper",
    giftTitle: "Christmas Hamper",
    centre: "tree",
    shelf: ["tree", "ornaments", "xmas-treats", "santa", "gifts", "chocolate", "photos", "note"],
    plate: plateChristmas,
    plateAlt: "A plate ringed with a holly wreath",
    wish: "Merry Christmas",
    tagline: "Fill a Christmas hamper with a tree, treats and presents, then send it with love.",
    pitch: "A tree, candy canes, plum cake and presents — Christmas cheer delivered as a link.",
    art: [...art("tree", "classic"), ...art("santa", "snowman"), ...art("xmas-treats", "candy-cane"), ...art("ornaments", "bauble")],
    noteSuggestions: [
      "Merry Christmas! May your home be filled with love, laughter and plum cake. 🎄",
      "Wishing you a cosy Christmas and a very happy New Year!",
      "Santa told me you've been extra good this year. Merry Christmas! 🎅",
    ],
    notePlaceholder: "Merry Christmas! Wishing you…",
    sample: sample(
      ["tree", "ornaments", "xmas-treats", "santa", "gifts"],
      { tree: ["classic"], ornaments: ["bauble", "bell"], "xmas-treats": ["candy-cane", "gingerbread"], santa: ["snowman"], gifts: ["surprise"] },
      "Merry Christmas, Aunty! Save me a slice of plum cake. 🎄",
    ),
    nextDate: yearly(11, 25),
  },
  "new-year": {
    id: "new-year",
    path: "/new-year",
    name: "New Year",
    emoji: "🎆",
    gift: "hamper",
    giftTitle: "New Year Hamper",
    centre: "midnight",
    shelf: ["midnight", "fireworks", "cheers", "party", "balloons", "chocolate", "photos", "note"],
    plate: plateNewYear,
    plateAlt: "A midnight-blue plate with golden stars",
    wish: "Happy New Year",
    tagline: "Fill a New Year hamper with fireworks and a toast, then ring in the year together.",
    pitch: "Fireworks, a midnight clock and a toast — start their year with a smile.",
    art: [...art("midnight", "clock"), ...art("fireworks", "rocket"), ...art("cheers", "glasses"), ...art("midnight", "disco-ball")],
    noteSuggestions: [
      "Happy New Year! Here's to new adventures and old friends. 🥂",
      "May this year be your best one yet. So glad you're in my life!",
      "New year, same wonderful you. Let's make it a great one! 🎆",
    ],
    notePlaceholder: "Happy New Year! This year…",
    sample: sample(
      ["midnight", "fireworks", "cheers", "party", "balloons"],
      { midnight: ["clock"], fireworks: ["rocket", "sparkler"], cheers: ["glasses"], party: ["hat", "confetti"], balloons: ["star"] },
      "Happy New Year, Kabir! Here's to more road trips this year. 🥂",
    ),
    nextDate: yearly(0, 1),
  },
  diwali: {
    id: "diwali",
    path: "/diwali",
    name: "Diwali",
    emoji: "🪔",
    gift: "thali",
    giftTitle: "Diwali Thali",
    centre: "diya",
    shelf: ["sajavat", "phool", "mithai", "dry-fruits", "patakhe", "pooja", "diya", "chocolate", "photos", "note"],
    plate: thaliImg,
    plateAlt: "Brass pooja thali",
    wish: "Happy Diwali",
    tagline: "Fill a pooja thali with light and sweets, then send it to someone you love.",
    pitch: "Diyas, mithai, phool and patakhe on a brass pooja thali — the festival of lights, shared.",
    art: [...art("diya", "golden"), ...art("mithai", "kaju-katli"), ...art("patakhe", "anaar"), ...art("sajavat", "kandil")],
    noteSuggestions: [
      "May this Diwali light up your home with joy and prosperity. 🪔",
      "Miles apart this year, but sending you all my light and love.",
      "Save me some kaju katli! Happy Diwali! 😄",
    ],
    notePlaceholder: "Wishing you a Diwali full of…",
    sample: sample(
      ["diya", "mithai", "phool", "patakhe", "sajavat", "pooja"],
      { diya: ["golden"], mithai: ["kaju-katli", "laddoo"], phool: ["genda"], patakhe: ["anaar"], sajavat: ["kandil"], pooja: ["kalash"] },
      "Happy Diwali, Maa! Miles apart, but sending you all my light. 🪔",
    ),
    nextDate: nextDiwali,
  },
};

export const OCCASION_LIST = Object.values(OCCASIONS);
export const DEFAULT_OCCASION: OccasionId = "diwali";

export const isOccasionId = (v: unknown): v is OccasionId => typeof v === "string" && v in OCCASIONS;
export const occasionOf = (v: unknown): Occasion => OCCASIONS[isOccasionId(v) ? v : DEFAULT_OCCASION];

/** Items on this occasion's shelf (the note and photos tiles are not items). */
export const isShelfItem = (occasion: OccasionId, id: unknown): id is ItemId =>
  isItemId(id) && id in ITEM_BY_ID && OCCASIONS[occasion].shelf.includes(id);

/** Whole days until the occasion, or null if it has no date (birthdays) or none is known yet. */
export function daysUntil(o: Occasion, now = new Date()): number | null {
  const date = o.nextDate(now);
  if (!date) return null;
  return Math.round((date.getTime() - midnight(now).getTime()) / 86_400_000);
}

export function countdownLabel(o: Occasion, now = new Date()): string {
  const n = daysUntil(o, now);
  if (o.id === "birthday") return "Someone's birthday is always today 🎉";
  if (n === null) return `Send a ${o.name} ${o.gift} any day`;
  if (n === 0) return `${o.name} is today!`;
  if (n === 1) return `${o.name} is tomorrow!`;
  return `${o.name} in ${n} days`;
}

/** Short chip for the home page: "Today!", "In 7 days", "Any day". */
export function countdownChip(o: Occasion, now = new Date()): string {
  const n = daysUntil(o, now);
  if (n === null) return o.id === "birthday" ? "Any day" : "Any time";
  if (n === 0) return "Today!";
  if (n === 1) return "Tomorrow";
  if (n <= 60) return `In ${n} days`;
  const date = o.nextDate(now)!;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** Home page order: birthdays first (they're every day), then whatever is coming up soonest. */
export function occasionsByDate(now = new Date()): Occasion[] {
  const rank = (o: Occasion) => (o.id === "birthday" ? -1 : daysUntil(o, now) ?? 10_000);
  return [...OCCASION_LIST].sort((a, b) => rank(a) - rank(b));
}
