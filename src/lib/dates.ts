/** Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD. */
export const todayVN = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);

export const addDays = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Trả về false với ngày không tồn tại như 2027-02-31. */
export const isRealDate = (s: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

const WD = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
export const shortDate = (iso: string) => {
  const d = new Date(iso + "T00:00:00Z");
  return { weekday: WD[d.getUTCDay()], day: `${d.getUTCDate()}/${d.getUTCMonth() + 1}` };
};
export const viDate = (iso: string) => iso.split("-").reverse().join("/");
