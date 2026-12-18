import { useEffect, useLayoutEffect, useState } from "react";
import { Link } from "react-router-dom";
import sceneImg from "../assets/shop-scene.svg";
import { ITEM_BY_ID, isStyled, itemLooks, type ItemId, type ShopItem, type StyledItemId } from "../data/items";
import { OCCASIONS, countdownLabel, type OccasionId } from "../data/occasions";
import { useThali } from "../state/ThaliContext";
import { ShelfItem } from "../components/ShelfItem";
import { BasketBar } from "../components/BasketBar";
import { StylePicker } from "../components/StylePicker";
import { NoteModal } from "../components/NoteModal";
import { PhotoModal } from "../components/PhotoModal";
import { Footer } from "../components/Footer";
import { OccasionTabs } from "../components/OccasionTabs";
import { Sky } from "../components/Sky";
import { useToast } from "../components/Toast";
import { BRAND } from "../config/brand";
import { playClick } from "../lib/sound";
import { usePublicConfig } from "../lib/api";
import { priceLabel, priceOf, shelfBadge } from "../lib/pricing";

export default function ShopPage({ occasion }: { occasion: OccasionId }) {
  const thali = useThali();
  const o = OCCASIONS[occasion];
  const [picking, setPicking] = useState<StyledItemId | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [photosOpen, setPhotosOpen] = useState(false);
  const toast = useToast();
  const config = usePublicConfig();
  const prices = config?.item_prices;

  // Entering a shop makes its basket the current one (before paint, so the basket bar never flashes another shop's).
  useLayoutEffect(() => thali.setOccasion(occasion), [occasion]);
  const ready = thali.occasion === occasion;

  useEffect(() => {
    document.title = `${o.giftTitle} — ${BRAND.name}`;
  }, [o]);

  // The photos tile only shows when the server can store photos.
  const shelf = o.shelf.filter((id) => id !== "photos" || config?.photos_enabled).map((id) => ITEM_BY_ID[id]);

  const onPick = (item: ShopItem) => {
    playClick();
    if (item.kind === "soon") return toast.show(`${item.name} is coming soon ✨`);
    if (item.kind === "note") return setNoteOpen(true);
    if (item.kind === "photos") return setPhotosOpen(true);
    if (isStyled(item.id)) return setPicking(item.id);
    const id = item.id as ItemId;
    thali.toggle(id);
    const price = priceOf(prices, id);
    toast.show(thali.has(id) ? `${item.name} removed` : `${item.name} added · ${priceLabel(price)}`);
  };

  return (
    <div className={`page shop-page theme-${occasion}`}>
      <header className={`scene scene-${occasion}`}>
        {occasion === "diwali" ? (
          <img className="scene-bg" src={sceneImg} alt="A Diwali stall at night, lit with diyas, lanterns and fireworks" />
        ) : (
          <div className="scene-art" aria-hidden>
            <Sky occasion={occasion} fixed={false} />
            {o.art.map((src, i) => (
              <img key={src} src={src} alt="" className={`scene-float scene-float-${i}`} />
            ))}
          </div>
        )}
        <div className="scene-top">
          <Link to="/" className="home-pill">← {BRAND.name}</Link>
          <OccasionTabs />
        </div>
        <div className="scene-overlay">
          <h1 className="brand-mark">{o.giftTitle}</h1>
          <div className="countdown">{countdownLabel(o)}</div>
        </div>
      </header>

      <main className="counter">
        <div className="counter-top" aria-hidden />
        <div className="shelf">
          {shelf.map((item, i) => {
            const onIt = ready && item.kind === "free" && thali.has(item.id as ItemId);
            return (
              <ShelfItem
                key={item.id}
                index={i}
                item={item}
                image={onIt ? itemLooks(item.id as ItemId, thali.styles)[0].image : item.id === "photos" && ready ? thali.photos[0]?.url ?? undefined : undefined}
                selected={item.id === "note" ? ready && !!thali.note : item.id === "photos" ? ready && thali.photos.length > 0 : onIt}
                onClick={() => onPick(item)}
                badge={
                  !prices ? undefined
                  : item.kind === "free" ? shelfBadge(item.id as ItemId, prices)
                  : item.kind === "photos" ? priceLabel(priceOf(prices, "photos"))
                  : undefined
                }
              />
            );
          })}
        </div>
        <p className="tagline">{o.tagline}</p>
        <Footer />
      </main>

      {ready && <BasketBar />}
      <StylePicker itemId={picking} onClose={() => setPicking(null)} />
      <NoteModal open={noteOpen} onClose={() => setNoteOpen(false)} />
      <PhotoModal open={photosOpen} onClose={() => setPhotosOpen(false)} />
      {toast.node}
    </div>
  );
}
