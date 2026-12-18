import { getStyle, itemLooks, type ItemId, type StyleChoice } from "../data/items";
import { OCCASIONS, type OccasionId } from "../data/occasions";

interface Props {
  occasion: OccasionId;
  items: ItemId[];
  styles: StyleChoice;
  /** Photo URLs to lay on the plate as little polaroids, between the items. */
  photos?: string[];
  /** Play the "items land on the plate" animation. */
  animate?: boolean;
}

type Slot = { kind: "item"; id: ItemId } | { kind: "photo"; url: string; n: number };

/** Mix photos in among the items so they don't bunch up on one side of the plate. */
function arrange(ring: ItemId[], photos: string[]): Slot[] {
  const out: Slot[] = ring.map((id) => ({ kind: "item", id }));
  if (!photos.length) return out;
  const total = out.length + photos.length;
  photos.forEach((url, n) => {
    const at = Math.min(Math.round(((n + 0.5) * total) / photos.length), out.length);
    out.splice(at, 0, { kind: "photo", url, n });
  });
  return out;
}

const TILTS = [-8, 6, -4, 9, -7, 5];

/**
 * The occasion's plate (brass thali, party plate, wreath, midnight plate) with its centrepiece
 * (diya, cake, tree, clock) in the middle and everything else, photos included, in a ring around it.
 */
export function ThaliPlate({ occasion, items, styles, photos = [], animate = false }: Props) {
  const o = OCCASIONS[occasion];
  const ring = items.filter((i) => i !== o.centre);
  const hasCentre = items.includes(o.centre);
  const slotsList = arrange(ring, photos);
  const slots = Math.max(slotsList.length, 1);
  // Shrink things as the ring fills up so they don't overlap.
  const size = slots > 9 ? 18 : slots > 6 ? 21 : 26;
  const centre = getStyle(o.centre, styles[o.centre][0]);
  let landed = 0;
  const delay = () => (animate ? `${0.4 + landed++ * 0.18}s` : "0s");

  return (
    <div className={`thali theme-${occasion}${animate ? " thali-animate" : ""}${hasCentre ? " is-lit" : ""}`}>
      <img className="thali-base" src={o.plate} alt={o.plateAlt} />

      {slotsList.flatMap((slot, i) => {
        const angle = (i / slots) * 2 * Math.PI - Math.PI / 2;
        const x = 50 + Math.cos(angle) * 31;
        const y = 50 + Math.sin(angle) * 31;

        if (slot.kind === "photo") {
          return [
            <div
              key={`photo-${slot.n}`}
              className="thali-photo"
              style={{ left: `${x}%`, top: `${y}%`, width: `${size * 0.82}%`, animationDelay: delay() }}
            >
              <div className="thali-photo-frame" style={{ transform: `rotate(${TILTS[slot.n % TILTS.length]}deg)` }}>
                <img src={slot.url} alt={`Photo ${slot.n + 1}`} loading="lazy" />
              </div>
            </div>,
          ];
        }

        const looks = itemLooks(slot.id, styles);
        // Several designs share one spot: shrink them and fan them out around it.
        const n = looks.length;
        const w = n === 1 ? size : size * (n === 2 ? 0.72 : 0.6);
        const spread = n === 1 ? 0 : size * 0.3;
        return looks.map((look, j) => {
          const a = (j / n) * 2 * Math.PI - Math.PI / 2;
          return (
            <img
              key={look.key}
              className="thali-item"
              src={look.image}
              alt={look.name}
              style={{
                left: `${x + Math.cos(a) * spread}%`,
                top: `${y + Math.sin(a) * spread}%`,
                width: `${w}%`,
                animationDelay: delay(),
              }}
            />
          );
        });
      })}

      {hasCentre && (
        <img
          className="thali-centre"
          src={centre.image}
          alt={centre.name}
          style={{ animationDelay: animate ? `${0.5 + landed * 0.18}s` : "0s" }}
        />
      )}
    </div>
  );
}
