"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { REFERENCE_BOOKS_COUNT, REFERENCE_BOOKS_TOTAL, REFERENCE_BOOKS_URL } from "@/lib/reference-books";

const KEY = "audeo-book-wise-strip-closed";

/**
 * Slim scrolling line at the very top of the main page that announces the Reference Book Series.
 * Pauses on hover or keyboard focus, and stays away once the student closes it.
 */
export function BookWiseStrip() {
  const home = usePathname() === "/";
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      setShow(localStorage.getItem(KEY) !== "1");
    } catch {
      setShow(true);
    }
  }, []);

  if (!home || !show) return null;

  const close = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setShow(false);
  };

  return (
    <div role="region" aria-label="Announcements" className="flex items-center bg-gold text-sm text-gold-ink print:hidden">
      <div className="book-strip flex-1 overflow-hidden py-2">
        <a href={REFERENCE_BOOKS_URL} className="book-strip-text font-semibold">
          <span className="underline underline-offset-2">
            New: Prepare book-wise! {REFERENCE_BOOKS_TOTAL.toLocaleString("en-IN")} MCQs from {REFERENCE_BOOKS_COUNT} reference books. Click here to start.
          </span>
          <span className="px-5" aria-hidden="true">•</span>
          Vestibular, diagnostic audiology, hearing science, implantable devices, speech perception, genetics, otitis media, tinnitus and auditory neuropathy
        </a>
      </div>
      <button type="button" onClick={close} aria-label="Close this announcement" className="grid h-9 w-11 shrink-0 place-items-center hover:bg-black/10">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
