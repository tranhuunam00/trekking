"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { distance, metres, peakLabel, peaks, vnd } from "@/lib/tours";
import { Difficulty } from "./Difficulty";

const Terrain = dynamic(() => import("./Terrain"), { ssr: false });
const TOP = 3143;

export function Peaks() {
  const [i, setI] = useState(0);
  const p = peaks[i];
  const km = distance(p);
  return (
    <div className="relative overflow-hidden rounded-3xl bg-ink text-white">
      <div className="relative h-[380px] sm:h-[480px]">
        <Terrain metres={p.peak} seed={p.peak} />
        <p className="pointer-events-none absolute right-5 top-5 hidden text-sm text-white/75 sm:block">Kéo ngang để xoay núi</p>
      </div>
      <div className="px-5 sm:absolute sm:left-6 sm:top-6 sm:w-[310px] sm:p-0" aria-live="polite">
        <p className="display text-5xl tabular-nums text-sun">{metres(p.peak)}</p>
        <h3 className="display mt-1 text-2xl">{peakLabel(p.name)}</h3>
        <p className="mt-2 text-white/80">{[p.area, p.durationLabel, km && `${km}km`].filter(Boolean).join(" · ")}</p>
        <div className="mt-3"><Difficulty value={p.difficulty} /></div>
        <Link href={`/tours/${p.slug}`} className="btn btn-sun mt-5">Xem tour, {vnd(p.price)}</Link>
      </div>
      {/* Mỗi tam giác cao đúng tỉ lệ độ cao thật của đỉnh */}
      <div className="mt-8 overflow-x-auto sm:mt-0">
        <ul className="flex min-w-[1120px] items-end px-4 sm:px-6">
          {peaks.map((o, k) => (
            <li key={o.slug} className="flex-1">
              <button type="button" aria-pressed={k === i} onClick={() => setI(k)} className="group flex w-full flex-col items-center pb-5 pt-3 text-center text-white/75 hover:text-white aria-pressed:text-sun">
                <svg viewBox="0 0 80 100" preserveAspectRatio="none" className="w-full" style={{ height: `${(o.peak / TOP) * 92}px` }} aria-hidden="true">
                  <path d="M0 100 28 34 40 0 54 28 80 100Z" className="fill-white/20 transition-colors group-hover:fill-white/40 group-aria-pressed:fill-sun" />
                </svg>
                <span className="mt-2 flex min-h-[3.75em] items-start px-0.5 text-[0.82rem] font-semibold leading-tight">{peakLabel(o.name)}</span>
                <span className="text-[0.8rem] tabular-nums">{metres(o.peak)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
