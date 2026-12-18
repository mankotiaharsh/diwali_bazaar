import { useEffect, useState } from "react";
import { Modal } from "./Modal";
import { NOTE_MAX } from "../data/items";
import { useThali } from "../state/ThaliContext";
import { OCCASIONS } from "../data/occasions";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function NoteModal({ open, onClose }: Props) {
  const { note, setNote, occasion } = useThali();
  const o = OCCASIONS[occasion];
  const [draft, setDraft] = useState(note);

  useEffect(() => {
    if (open) setDraft(note);
  }, [open, note]);

  const save = () => {
    setNote(draft.trim());
    onClose();
  };

  return (
    <Modal open={open} title="Write a note" onClose={onClose}>
      <textarea
        className="note-input"
        value={draft}
        maxLength={NOTE_MAX}
        placeholder={o.notePlaceholder}
        rows={6}
        autoFocus
        onChange={(e) => setDraft(e.target.value)}
      />
      <div className="note-meta">{draft.length}/{NOTE_MAX}</div>
      <div className="chips">
        {o.noteSuggestions.map((s) => (
          <button key={s} className="chip" onClick={() => setDraft(s)}>{s}</button>
        ))}
      </div>
      <button className="btn btn-primary full" onClick={save}>
        {draft.trim() ? `Tuck note into ${o.gift}` : "Save without a note"}
      </button>
    </Modal>
  );
}
