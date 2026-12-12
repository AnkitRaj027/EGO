'use client';

import React, { useEffect, useState } from 'react';
import { useEgo } from '@/components/providers/EgoProvider';

const SPLASH_KEY = 'ego_splash_shown';
const MIN_DURATION_MS = 900;
const MAX_WAIT_MS = 3200;

export function SplashScreen() {
  const { isReady } = useEgo();
  const [minElapsed, setMinElapsed] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SPLASH_KEY) === '1') {
        setDismissed(true);
        return;
      }
    } catch {
      // Ignore sessionStorage restrictions
    }

    const minTimer = window.setTimeout(() => setMinElapsed(true), MIN_DURATION_MS);
    const maxTimer = window.setTimeout(() => setMinElapsed(true), MAX_WAIT_MS);
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, []);

  useEffect(() => {
    if (dismissed || exiting) return;
    if (!minElapsed || !isReady) return;

    try {
      window.sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // Ignore sessionStorage restrictions
    }

    setExiting(true);
    const exitTimer = window.setTimeout(() => setDismissed(true), 500);
    return () => window.clearTimeout(exitTimer);
  }, [dismissed, exiting, minElapsed, isReady]);

  if (dismissed) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#14110F] transition-all duration-500 ease-out ${
        exiting ? 'pointer-events-none scale-[1.02] opacity-0' : 'scale-100 opacity-100'
      }`}
    >
      {/* Subtle tactile paper-grain texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Minimalist Concentric Rings Emblem */}
      <div className="ego-splash-emblem relative flex flex-col items-center">
        <svg
          width="148"
          height="148"
          viewBox="0 0 148 148"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-6"
        >
          {/* Faint architectural framing arcs */}
          <path
            d="M 18 74 A 56 56 0 0 1 74 18"
            stroke="rgba(245, 239, 230, 0.08)"
            strokeWidth="1"
            strokeLinecap="round"
            className="ego-splash-ring"
          />
          <path
            d="M 130 74 A 56 56 0 0 1 74 130"
            stroke="rgba(245, 239, 230, 0.08)"
            strokeWidth="1"
            strokeLinecap="round"
            className="ego-splash-ring"
          />
          <circle
            cx="74"
            cy="74"
            r="64"
            stroke="rgba(245, 239, 230, 0.08)"
            strokeWidth="0.75"
            strokeDasharray="3 6"
          />

          {/* Three thin concentric rings: teal-blue, amber-ochre, sage green */}
          <circle
            cx="74"
            cy="74"
            r="46"
            stroke="#2B7A9B"
            strokeWidth="2.25"
            strokeLinecap="round"
            className="ego-splash-ring"
            style={{ animationDelay: '40ms' }}
          />
          <circle
            cx="74"
            cy="74"
            r="34"
            stroke="#C87D28"
            strokeWidth="2.25"
            strokeLinecap="round"
            className="ego-splash-ring"
            style={{ animationDelay: '120ms' }}
          />
          <circle
            cx="74"
            cy="74"
            r="22"
            stroke="#2E8B57"
            strokeWidth="2.25"
            strokeLinecap="round"
            className="ego-splash-ring"
            style={{ animationDelay: '200ms' }}
          />
        </svg>

        <span className="font-serif text-2xl tracking-[0.35em] text-[#F5EFE6]">
          E G O
        </span>
        <span className="mt-4 h-2 w-2 rounded-full bg-[#D96B43] animate-pulse" />
      </div>
    </div>
  );
}
