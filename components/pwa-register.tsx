"use client";

import { useEffect } from "react";

/** Registers the tiny service worker in /public/sw.js so the site can be installed. */
export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
