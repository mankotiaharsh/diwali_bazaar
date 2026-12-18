import { useRef, useState, type ChangeEvent } from "react";
import { Modal } from "./Modal";
import { useThali, type GiftPhoto } from "../state/ThaliContext";
import { OCCASIONS } from "../data/occasions";
import { ApiError, uploadPhoto, usePublicConfig } from "../lib/api";
import { PhotoError, shrinkForUpload } from "../lib/photos";
import { priceOf } from "../lib/pricing";

interface Props {
  open: boolean;
  onClose: () => void;
}

/** Add, preview and remove the photos that go inside the gift. Uploads start as soon as photos are picked. */
export function PhotoModal({ open, onClose }: Props) {
  const { photos, setPhotos, occasion } = useThali();
  const config = usePublicConfig();
  const max = config?.max_photos ?? 6;
  const gift = OCCASIONS[occasion].gift;
  const fee = priceOf(config?.item_prices, "photos");
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);
  // The latest list, so photos that finish uploading one after another don't overwrite each other.
  const latest = useRef<GiftPhoto[]>(photos);
  latest.current = photos;

  const room = max - photos.length - uploading;

  const onPick = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ""; // picking the same photo again should work
    if (!files.length) return;
    setError(null);
    const take = files.slice(0, Math.max(room, 0));
    if (files.length > take.length) setError(`You can add up to ${max} photos, so only the first ${take.length || "none"} will be added.`);

    setUploading((n) => n + take.length);
    await Promise.all(
      take.map(async (file) => {
        try {
          const blob = await shrinkForUpload(file);
          const saved = await uploadPhoto(blob);
          const next = [...latest.current, { id: saved.id, url: saved.url }];
          latest.current = next;
          setPhotos(next);
        } catch (err) {
          setError(err instanceof PhotoError || err instanceof ApiError ? err.message : "Couldn't upload that photo. Please try again.");
        } finally {
          setUploading((n) => n - 1);
        }
      }),
    );
  };

  const remove = (id: string) => setPhotos(photos.filter((p) => p.id !== id));

  return (
    <Modal open={open} title="Add photos" onClose={onClose}>
      <p className="style-blurb">
        Add up to {max} photos of you together. They'll appear inside the {gift}.
        {fee > 0 && <> <strong>₹{fee} for all your photos</strong>, however many you add.</>}
      </p>
      <div className="photo-grid">
        {photos.map((p, i) => (
          <figure key={p.id} className="photo-tile" style={{ ["--tilt" as string]: `${i % 2 ? 2.5 : -2.5}deg` }}>
            {p.url ? <img src={p.url} alt={`Photo ${i + 1}`} /> : <span className="photo-missing">📷</span>}
            <button className="photo-remove" aria-label={`Remove photo ${i + 1}`} onClick={() => remove(p.id)}>×</button>
          </figure>
        ))}
        {Array.from({ length: uploading }).map((_, i) => (
          <div key={`u${i}`} className="photo-tile is-loading" aria-label="Uploading photo">
            <span className="spinner" aria-hidden />
          </div>
        ))}
        {room > 0 && (
          <button className="photo-add" onClick={() => input.current?.click()}>
            <span aria-hidden>＋</span>
            {photos.length || uploading ? "Add more" : "Choose photos"}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={onPick} />
      {error && <p className="photo-error" role="alert">{error}</p>}
      <p className="photo-privacy">🔒 Only people with your {gift} link can see these photos. We remove location data from them.</p>
      <button className="btn btn-primary full" onClick={onClose} disabled={uploading > 0}>
        {uploading > 0 ? "Uploading…" : photos.length ? `Done · ${photos.length} ${photos.length === 1 ? "photo" : "photos"}` : "Close"}
      </button>
    </Modal>
  );
}
