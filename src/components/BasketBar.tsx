import { Link } from "react-router-dom";
import { useThali } from "../state/ThaliContext";
import { itemLooks } from "../data/items";
import { OCCASIONS } from "../data/occasions";
import { usePublicConfig } from "../lib/api";
import { billFor, billTotal, photosPrice } from "../lib/pricing";

export function BasketBar() {
  const { items, styles, note, photos, occasion } = useThali();
  const o = OCCASIONS[occasion];
  const count = items.reduce((n, id) => n + itemLooks(id, styles).length, 0) + (note.trim() ? 1 : 0) + photos.length;
  const empty = items.length === 0;
  const prices = usePublicConfig()?.item_prices;
  const itemsTotal = prices ? billTotal(billFor(items, styles, prices)) + photosPrice(prices, photos.length) : 0;

  return (
    <div className="basket-bar">
      <div className="basket-info">
        <span className="basket-icon" aria-hidden>{o.emoji}</span>
        <span>
          Basket · <strong>{count}</strong> {count === 1 ? "item" : "items"}
        </span>
        {itemsTotal > 0 && <span className="basket-total">₹{itemsTotal}</span>}
      </div>
      {empty ? (
        <span className="btn btn-primary is-disabled" aria-disabled>
          Add something to your {o.gift}
        </span>
      ) : (
        <Link to="/review" className="btn btn-primary">
          Review your {o.giftTitle.split(" ").pop()} →
        </Link>
      )}
    </div>
  );
}
