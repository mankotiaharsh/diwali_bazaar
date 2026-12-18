import { useToast } from "./Toast";
import { OCCASIONS, type OccasionId } from "../data/occasions";

interface Props {
  occasion: OccasionId;
  url: string;
  from: string;
  to: string;
}

/** Copy / WhatsApp / native share for a paid gift link. */
export function SharePanel({ occasion, url, from, to }: Props) {
  const toast = useToast();
  const o = OCCASIONS[occasion];
  const shareText = `${from} sent you a ${o.giftTitle} ${o.emoji} Open it here: ${url}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.show("Link copied!");
    } catch {
      toast.show("Couldn't copy — long-press the link instead");
    }
  };

  const nativeShare = async () => {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: `A ${o.giftTitle} for you`, text: shareText, url });
    } catch {
      /* user cancelled */
    }
  };

  return (
    <div className="share">
      <div className="link-box">{url}</div>
      <div className="share-row">
        <button className="btn btn-primary" onClick={copy}>Copy link</button>
        <a className="btn btn-whatsapp" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer">
          WhatsApp
        </a>
        <button className="btn btn-ghost" onClick={nativeShare}>Share…</button>
      </div>
      {/* Preview on this site (localhost while testing); the link you share still uses the official address. */}
      <a className="preview-link" href={new URL(url).pathname} target="_blank" rel="noreferrer">Preview what {to} will see ↗</a>
      {toast.node}
    </div>
  );
}
