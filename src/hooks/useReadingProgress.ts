"use client";
import { useEffect, useState } from "react";

export function useReadingProgress(key: string) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    try { setProgress(Number(localStorage.getItem(`reading:${key}`) || 0)); } catch {}
  }, [key]);
  function saveProgress(value: number) {
    const safe = Math.max(0, Math.min(100, value));
    setProgress(safe);
    try { localStorage.setItem(`reading:${key}`, String(safe)); } catch {}
  }
  return { progress, saveProgress };
}
