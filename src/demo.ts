// demo.ts — deterministic fictional diary (reference date 2026-12-17).
import { analisar } from "./diario.ts";
import type { Analysis, Entry } from "./diario.ts";

export const DEMO_ENTRIES: Entry[] = [
  {"date": "2026-12-04", "mood": 5, "energy": 4, "sleepHours": 6.0, "symptoms": ["fatigue", "tension"]},
  {"date": "2026-12-05", "mood": 6, "energy": 5, "sleepHours": 6.5, "symptoms": ["fatigue"]},
  {"date": "2026-12-06", "mood": 4, "energy": 4, "sleepHours": 5.5, "symptoms": ["insomnia", "irritability"]},
  {"date": "2026-12-07", "mood": 6, "energy": 6, "sleepHours": 7.0, "symptoms": ["tension"]},
  {"date": "2026-12-08", "mood": 7, "energy": 6, "sleepHours": 7.5, "symptoms": ["none"]},
  {"date": "2026-12-09", "mood": 6, "energy": 5, "sleepHours": 6.5, "symptoms": ["headache"]},
  {"date": "2026-12-10", "mood": 5, "energy": 5, "sleepHours": 6.0, "symptoms": ["fatigue", "low_appetite"]},
  {"date": "2026-12-11", "mood": 7, "energy": 7, "sleepHours": 7.5, "symptoms": ["none"]},
  {"date": "2026-12-12", "mood": 8, "energy": 7, "sleepHours": 8.0, "symptoms": ["none"]},
  {"date": "2026-12-13", "mood": 7, "energy": 6, "sleepHours": 7.0, "symptoms": ["tension"]},
  {"date": "2026-12-14", "mood": 6, "energy": 6, "sleepHours": 7.0, "symptoms": ["fatigue"]},
  {"date": "2026-12-15", "mood": 8, "energy": 8, "sleepHours": 8.0, "symptoms": ["none"]},
  {"date": "2026-12-16", "mood": 7, "energy": 7, "sleepHours": 7.5, "symptoms": ["none"]},
  {"date": "2026-12-17", "mood": 8, "energy": 7, "sleepHours": 7.5, "symptoms": ["none"]},
];

export function executarDemo(): Analysis { return analisar({ entries: DEMO_ENTRIES }); }

export function relatorioDemo(a: Analysis, titulo = "demo (fictional diary)"): string {
  const s = a.summary;
  const lines = [
    `ARA 1117 Mental Health Diary — ${titulo} (2026-12-17)`,
    `Days: ${s.days} · Avg mood: ${s.avgMood}/10 · Avg energy: ${s.avgEnergy}/10 · Avg sleep: ${s.avgSleepHours}h`,
    `Trend: ${s.trend} (${s.slopePerDay}/day) · Low days: ${s.lowDays} · Streak: ${s.streakDays} days`,
    `Brightest: ${s.bestDay.date} (mood ${s.bestDay.mood}) · Hardest: ${s.hardestDay.date} (mood ${s.hardestDay.mood})`,
    "",
    "Daily scale (mood):",
    ...a.entries.map((e) => `  ${e.date}  mood ${String(e.mood).padStart(2)}  energy ${String(e.energy).padStart(2)}  sleep ${e.sleepHours}h  ${e.symptoms.join(",")}`),
    "",
    "Symptoms noted: " + (a.symptoms.map((x) => `${x.code} x${x.count}`).join(" · ") || "none"),
    "Gentle suggestions: " + a.suggestions.join(", "),
    "Not therapy, diagnosis or treatment. In crisis, seek professional help or local emergency services.",
  ];
  return lines.join("\n") + "\n";
}
