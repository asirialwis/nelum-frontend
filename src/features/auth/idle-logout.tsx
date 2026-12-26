"use client";

import { useEffect } from "react";
import { logout } from "./actions";

const IDLE_MS = 10 * 60 * 1000;

/** Signs out after 10 minutes without input, for customers who walk away from a shared computer. */
export function IdleLogout() {
  useEffect(() => {
    let last = Date.now();
    const touch = () => {
      last = Date.now();
    };
    const events = ["pointerdown", "keydown", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    // Compares timestamps instead of using one long timer, which would pause while a laptop sleeps.
    const timer = setInterval(() => {
      if (Date.now() - last > IDLE_MS) void logout();
    }, 5000);
    return () => {
      clearInterval(timer);
      events.forEach((e) => window.removeEventListener(e, touch));
    };
  }, []);
  return null;
}
