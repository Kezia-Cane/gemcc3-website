import { useEffect, useState } from "react";

type Listener = (text: string) => void;
const listeners = new Set<Listener>();

/** Polite screen-reader announcement (saved changes, result counts). */
export function announce(text: string) {
  listeners.forEach((l) => l(text));
}

export function Announcer() {
  const [text, setText] = useState("");
  useEffect(() => {
    let timer = 0;
    const l: Listener = (t) => {
      // Clear first so the same message is read again when repeated.
      setText("");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setText(t), 60);
    };
    listeners.add(l);
    return () => {
      listeners.delete(l);
      window.clearTimeout(timer);
    };
  }, []);
  return (
    <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
      {text}
    </div>
  );
}
