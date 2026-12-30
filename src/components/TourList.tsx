"use client";
import { useState } from "react";
import { level, levelLabel, tours } from "@/lib/tours";
import { TourCard } from "./TourCard";

const durations = [["", "Mọi lịch trình"], ["1", "Trong ngày"], ["2", "2 ngày"], ["3", "3 ngày"]];
const levels = [["", "Mọi độ khó"], ...Object.entries(levelLabel)];

export function TourList() {
  const [d, setD] = useState("");
  const [l, setL] = useState("");
  const [sort, setSort] = useState("");

  const list = tours.filter((t) => (!d || t.duration === d) && (!l || level(t.difficulty) === l));
  if (sort === "peak") list.sort((a, b) => (b.peak ?? 0) - (a.peak ?? 0));
  if (sort === "price") list.sort((a, b) => a.price - b.price);
  if (sort === "easy") list.sort((a, b) => a.difficulty - b.difficulty);

  const group = (label: string, opts: string[][], value: string, set: (v: string) => void) => (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {opts.map(([v, text]) => (
        <button key={v} type="button" className="chip" aria-pressed={value === v} onClick={() => set(v)}>
          {text}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="flex flex-col gap-3">
          {group("Số ngày", durations, d, setD)}
          {group("Độ khó", levels, l, setL)}
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="sort" className="whitespace-nowrap text-muted">Sắp xếp</label>
          <select id="sort" className="field w-auto" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="">Gợi ý</option>
            <option value="peak">Đỉnh cao nhất</option>
            <option value="price">Giá thấp nhất</option>
            <option value="easy">Dễ nhất</option>
          </select>
        </div>
      </div>
      <p className="mt-6 text-muted" aria-live="polite">{list.length} tour phù hợp</p>
      {list.length ? (
        <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => (
            <li key={t.slug} className="grid"><TourCard tour={t} /></li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-2xl border border-line p-8">
          <p>Chưa có tour nào khớp cả hai điều kiện.</p>
          <button type="button" className="btn btn-line mt-4" onClick={() => { setD(""); setL(""); }}>Bỏ lọc</button>
        </div>
      )}
    </>
  );
}
