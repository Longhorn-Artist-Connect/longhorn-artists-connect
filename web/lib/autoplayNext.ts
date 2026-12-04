"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's "Autoplay next" choice, kept in this browser and shared by every player
 * on the page. On by default, like YouTube.
 */
const KEY = "nexus.autoplayNext";
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setAutoplayNext(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Private mode or storage blocked: the choice just lasts until the page reloads.
  }
  memory = on;
  listeners.forEach((fn) => fn());
}

let memory: boolean | null = null;

function subscribe(fn: () => void) {
  // Another tab changed the choice: re-read it.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    memory = null;
    fn();
  };
  listeners.add(fn);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export function useAutoplayNext(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, () => (memory !== null ? memory : (memory = read())), () => true);
  return [on, setAutoplayNext];
}

/** Seconds the "Up next" countdown runs before the next video opens. */
export const AUTOPLAY_NEXT_SECONDS = 5;
