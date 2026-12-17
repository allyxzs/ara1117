import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, ErroDiario } from "../src/diario.ts";
import { executarDemo, DEMO_ENTRIES } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo is deterministic with known averages", () => {
  const a = executarDemo(), b = executarDemo();
  assert.deepEqual(a, b);
  assert.equal(a.summary.days, 14);
  assert.equal(a.summary.avgMood, 6.43);
  assert.equal(a.summary.streakDays, 14);
  assert.equal(a.summary.lowDays, 0);
  assert.equal(a.summary.trend, "up");
});

test("symptom frequency excludes none and sorts by count", () => {
  const a = executarDemo();
  assert.ok(a.symptoms.every((s) => s.code !== "none"));
  assert.equal(a.symptoms[0].code, "fatigue");
  assert.equal(a.symptoms[0].count, 4);
});

test("low days and poor sleep trigger support and sleep suggestions", () => {
  const a = analisar({ entries: [
    { date: "2026-12-01", mood: 2, energy: 3, sleepHours: 4, symptoms: ["insomnia"] },
    { date: "2026-12-02", mood: 3, energy: 3, sleepHours: 5, symptoms: ["fatigue"] },
    { date: "2026-12-04", mood: 2, energy: 4, sleepHours: 4.5, symptoms: ["fatigue"] },
  ]});
  assert.equal(a.summary.lowDays, 3);
  assert.equal(a.summary.streakDays, 2);
  assert.ok(a.suggestions.includes("support"));
  assert.ok(a.suggestions.includes("sleep"));
});

test("validation rejects bad mood, date, symptom and duplicates", () => {
  assert.throws(() => analisar({ entries: [] }), ErroDiario);
  assert.throws(() => analisar([{ date: "2026-12-01", mood: 11, energy: 5, sleepHours: 7 }]), ErroDiario);
  assert.throws(() => analisar([{ date: "01/12/2026", mood: 5, energy: 5, sleepHours: 7 }]), ErroDiario);
  assert.throws(() => analisar([{ date: "2026-12-01", mood: 5, energy: 5, sleepHours: 7, symptoms: ["x"] }]), ErroDiario);
  assert.throws(() => analisar([
    { date: "2026-12-01", mood: 5, energy: 5, sleepHours: 7 },
    { date: "2026-12-01", mood: 6, energy: 5, sleepHours: 7 }]), ErroDiario);
});

test("chart is deterministic SVG with one bar per demo day", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.equal((svg.match(/<rect x=/g) ?? []).length, DEMO_ENTRIES.length);
  assert.ok(svg.includes("ARA 1117"));
});
