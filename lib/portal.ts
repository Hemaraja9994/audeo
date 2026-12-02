"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export type Portal = {
  announcement: string;
  mockCount: number;
  mockMinutes: number;
  mockNegative: number;
  dailyCap: number;
  usedToday: number;
  role: "student" | "coordinator" | "admin";
};

/** Portal settings for the signed-in student (mock length, announcement, today's question limit). */
export function usePortal(): Portal | null {
  const [data, setData] = useState<Portal | null>(null);
  useEffect(() => {
    let live = true;
    api<Portal>("/api/portal")
      .then((d) => live && setData(d))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  return data;
}
