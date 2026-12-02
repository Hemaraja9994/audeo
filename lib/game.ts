"use client";

/**
 * Audeo game layer: XP, levels, daily streak, combo multiplier, badges and sound.
 * Everything is stored in this browser only (localStorage). Nothing is sent to the server,
 * and nothing here changes how answers are scored.
 */

import { useSyncExternalStore } from "react";

export type Badge = { id: string; title: string; body: string };

export const BADGES: Badge[] = [
  { id: "first", title: "First answer", body: "Answer your first item." },
  { id: "combo3", title: "On a roll", body: "Reach a ×3 combo." },
  { id: "combo5", title: "Unstoppable", body: "Reach a ×5 combo." },
  { id: "ten", title: "Ten right", body: "Get 10 items right." },
  { id: "fifty", title: "Half century", body: "Get 50 items right." },
  { id: "streak3", title: "Three-day streak", body: "Practise on three days in a row." },
  { id: "streak7", title: "Week streak", body: "Practise seven days in a row." },
  { id: "level5", title: "Level 5", body: "Reach level 5." },
];

export type GameState = {
  xp: number;
  correct: number;
  answered: number;
  combo: number;
  bestCombo: number;
  streak: number;
  lastDay: string | null; // YYYY-MM-DD, local time
  badges: string[];
  sound: boolean;
};

const KEY = "audeo.game.v1";
const XP_PER_LEVEL = 1000;
const BASE_XP = 10;

const EMPTY: GameState = {
  xp: 0, correct: 0, answered: 0, combo: 0, bestCombo: 0, streak: 0, lastDay: null, badges: [], sound: true,
};

let state: GameState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load(): GameState {
  if (loaded || typeof window === "undefined") return state;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...EMPTY, ...(JSON.parse(raw) as Partial<GameState>) };
  } catch {
    /* private mode or blocked storage: play without saving */
  }
  return state;
}

function save(next: GameState) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach((fn) => fn());
}

function today(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function dayBefore(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return today(new Date(y, m - 1, d - 1));
}

export function levelOf(xp: number) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const into = xp % XP_PER_LEVEL;
  return { level, into, need: XP_PER_LEVEL, pct: Math.round((into / XP_PER_LEVEL) * 100) };
}

/** Combo multiplier: ×1 for the first right answer, then ×2, ×3 … capped at ×5. */
export function multiplier(combo: number): number {
  return Math.max(1, Math.min(5, combo));
}

export type AnswerResult = { gained: number; combo: number; newBadges: Badge[]; levelUp: boolean };

export function recordAnswer(correct: boolean): AnswerResult {
  const s = load();
  const day = today();
  let streak = s.streak;
  if (s.lastDay !== day) streak = s.lastDay === dayBefore(day) ? s.streak + 1 : 1;

  const combo = correct ? s.combo + 1 : 0;
  const gained = correct ? BASE_XP * multiplier(combo) : 0;
  const xp = s.xp + gained;
  const next: GameState = {
    ...s,
    xp,
    combo,
    bestCombo: Math.max(s.bestCombo, combo),
    correct: s.correct + (correct ? 1 : 0),
    answered: s.answered + 1,
    streak,
    lastDay: day,
  };

  const earned = new Set(s.badges);
  const check: Record<string, boolean> = {
    first: next.answered >= 1,
    combo3: next.bestCombo >= 3,
    combo5: next.bestCombo >= 5,
    ten: next.correct >= 10,
    fifty: next.correct >= 50,
    streak3: next.streak >= 3,
    streak7: next.streak >= 7,
    level5: levelOf(xp).level >= 5,
  };
  const newBadges = BADGES.filter((b) => check[b.id] && !earned.has(b.id));
  next.badges = [...s.badges, ...newBadges.map((b) => b.id)];
  save(next);

  const levelUp = levelOf(xp).level > levelOf(s.xp).level;
  if (correct) {
    playSound(levelUp || newBadges.length ? "level" : "right");
  } else {
    playSound("wrong");
  }
  return { gained, combo, newBadges, levelUp };
}

/** A submitted mock or weekly test: 10 XP per right answer, counts toward streak and badges. */
export function recordPaper(score: number, total: number): AnswerResult {
  const s = load();
  const day = today();
  let streak = s.streak;
  if (s.lastDay !== day) streak = s.lastDay === dayBefore(day) ? s.streak + 1 : 1;
  const gained = Math.max(0, score) * BASE_XP;
  const xp = s.xp + gained;
  const next: GameState = { ...s, xp, correct: s.correct + score, answered: s.answered + total, streak, lastDay: day };
  const earned = new Set(s.badges);
  const check: Record<string, boolean> = {
    first: next.answered >= 1,
    ten: next.correct >= 10,
    fifty: next.correct >= 50,
    streak3: next.streak >= 3,
    streak7: next.streak >= 7,
    level5: levelOf(xp).level >= 5,
  };
  const newBadges = BADGES.filter((b) => check[b.id] && !earned.has(b.id));
  next.badges = [...s.badges, ...newBadges.map((b) => b.id)];
  save(next);
  return { gained, combo: s.combo, newBadges, levelUp: levelOf(xp).level > levelOf(s.xp).level };
}

export function setSound(on: boolean) {
  save({ ...load(), sound: on });
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

/** React hook: the current game state. Server render sees the empty state. */
export function useGame(): GameState {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}

/* ── Sound: tiny tones made with the Web Audio API, no audio files ── */

let ctx: AudioContext | null = null;

export function playSound(kind: "right" | "wrong" | "level") {
  if (typeof window === "undefined" || !load().sound) return;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    const notes: Record<typeof kind, number[]> = {
      right: [660, 880],
      wrong: [220, 165],
      level: [523, 659, 784, 1047],
    };
    const start = ctx.currentTime;
    notes[kind].forEach((freq, i) => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = kind === "wrong" ? "sawtooth" : "triangle";
      osc.frequency.value = freq;
      const t = start + i * 0.09;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  } catch {
    /* audio blocked: stay silent */
  }
}

/* ── Confetti: small DOM pieces that fall and remove themselves ── */

export function confetti(pieces = 80) {
  if (typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const colours = ["#FFC629", "#C62828", "#1E5AA8", "#F1ECF4", "#4C9A62"];
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "arcade-confetti";
  for (let i = 0; i < pieces; i++) {
    const p = document.createElement("i");
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = colours[i % colours.length]!;
    p.style.animationDelay = `${Math.random() * 0.4}s`;
    p.style.animationDuration = `${1.6 + Math.random() * 1.2}s`;
    p.style.setProperty("--drift", `${(Math.random() - 0.5) * 240}px`);
    p.style.setProperty("--turn", `${Math.random() * 720}deg`);
    layer.appendChild(p);
  }
  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), 3400);
}
