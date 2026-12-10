"use client";

import { useEffect, useState } from "react";

/**
 * One strategy row that opens in place. The heavy panel mounts only once opened.
 * `#<id>` in the address opens it on load and on hash change; opening writes the hash back.
 */
export default function Disclosure({ id, summary, children }: { id: string; summary: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      if (window.location.hash !== `#${id}`) return;
      setOpen(true);
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [id]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    const here = window.location.hash === `#${id}`;
    if (next) window.history.replaceState(null, "", `#${id}`);
    else if (here) window.history.replaceState(null, "", window.location.pathname + window.location.search);
  };

  return (
    <li id={id} className="sg-st" data-open={open ? "true" : "false"}>
      <h3 className="sg-st-h">
        <button type="button" className="sg-st-btn" aria-expanded={open} aria-controls={`${id}-panel`} data-cursor={open ? "Close" : "Open"} onClick={toggle}>
          {summary}
          <svg className="sg-st-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M3 6 L8 11 L13 6" />
          </svg>
        </button>
      </h3>
      <div id={`${id}-panel`} className="sg-st-panel" hidden={!open}>
        {open && children}
      </div>
    </li>
  );
}
