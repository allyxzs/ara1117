// diario.ts — core of ARA 1117 Mental Health Diary.
// Summarizes dated mood/energy/sleep/symptom entries with transparent
// averages. NOT therapy, diagnosis or treatment: no labels, no risk
// detection, only the person's own record read back gently.

export class ErroDiario extends Error {}

export interface Entry { date: string; mood: number; energy: number; sleepHours: number; symptoms: string[]; }
export interface SymptomCount { code: string; count: number; }

export const SYMPTOMS = ["fatigue", "tension", "insomnia", "irritability", "headache", "low_appetite", "none"];

function num(v: unknown, field: string, min: number, max: number): number {
  if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max)
    throw new ErroDiario(`${field} must be a number ${min}..${max}`);
  return v;
}
const r2 = (n: number) => Math.round(n * 100) / 100;

export function parseEntries(input: unknown): Entry[] {
  const raw = Array.isArray(input) ? input
    : (input as { entries?: unknown })?.entries;
  if (!Array.isArray(raw) || raw.length === 0)
    throw new ErroDiario("expected a non-empty array of entries or {entries:[...]}");
  const entries = raw.map((e, i) => {
    const o = e as Record<string, unknown>;
    if (!o || typeof o !== "object") throw new ErroDiario(`entry ${i} must be an object`);
    if (typeof o.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(o.date) || Number.isNaN(Date.parse(o.date)))
      throw new ErroDiario(`entry ${i}: date must be YYYY-MM-DD`);
    const symptoms = o.symptoms === undefined ? ["none"] : o.symptoms;
    if (!Array.isArray(symptoms) || symptoms.some((s) => typeof s !== "string" || !SYMPTOMS.includes(s)))
      throw new ErroDiario(`entry ${i}: symptoms must be codes among ${SYMPTOMS.join(", ")}`);
    return {
      date: o.date,
      mood: num(o.mood, `entry ${i} mood`, 1, 10),
      energy: num(o.energy, `entry ${i} energy`, 1, 10),
      sleepHours: num(o.sleepHours, `entry ${i} sleepHours`, 0, 24),
      symptoms: symptoms as string[],
    };
  });
  entries.sort((a, b) => a.date.localeCompare(b.date));
  for (let i = 1; i < entries.length; i++)
    if (entries[i].date === entries[i - 1].date)
      throw new ErroDiario(`duplicate date ${entries[i].date}: one entry per day`);
  return entries;
}

export function analisar(input: unknown) {
  const entries = parseEntries(input);
  const n = entries.length;
  const avg = (f: (e: Entry) => number) => r2(entries.reduce((s, e) => s + f(e), 0) / n);
  // Linear trend of mood over entry index (slope per day).
  const mx = (n - 1) / 2, my = entries.reduce((s, e) => s + e.mood, 0) / n;
  let numS = 0, denS = 0;
  entries.forEach((e, i) => { numS += (i - mx) * (e.mood - my); denS += (i - mx) ** 2; });
  const slope = denS === 0 ? 0 : numS / denS;
  const trend = slope > 0.05 ? "up" : slope < -0.05 ? "down" : "stable";
  const best = entries.reduce((a, e) => (e.mood > a.mood ? e : a));
  const hardest = entries.reduce((a, e) => (e.mood < a.mood ? e : a));
  const lowDays = entries.filter((e) => e.mood <= 3).length;
  // Longest run of consecutive calendar days.
  let streak = 1, run = 1;
  for (let i = 1; i < n; i++) {
    const diff = (Date.parse(entries[i].date) - Date.parse(entries[i - 1].date)) / 86400000;
    run = diff === 1 ? run + 1 : 1;
    streak = Math.max(streak, run);
  }
  const counts = new Map<string, number>();
  for (const e of entries) for (const s of e.symptoms)
    if (s !== "none") counts.set(s, (counts.get(s) ?? 0) + 1);
  const symptoms: SymptomCount[] = [...counts.entries()]
    .map(([code, count]) => ({ code, count }))
    .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));
  const avgSleep = avg((e) => e.sleepHours), avgEnergy = avg((e) => e.energy);
  const suggestions: string[] = [];
  if (avgSleep < 6.5) suggestions.push("sleep");
  if (lowDays >= 3 || trend === "down") suggestions.push("support");
  if (avgEnergy < 4.5) suggestions.push("movement");
  suggestions.push("routine");
  if (suggestions.length === 1) suggestions.push("keep");
  return {
    entries, symptoms, suggestions,
    summary: {
      days: n, avgMood: avg((e) => e.mood), avgEnergy, avgSleepHours: avgSleep,
      trend, slopePerDay: r2(slope), lowDays, streakDays: streak,
      bestDay: { date: best.date, mood: best.mood },
      hardestDay: { date: hardest.date, mood: hardest.mood },
    },
  };
}
export type Analysis = ReturnType<typeof analisar>;
