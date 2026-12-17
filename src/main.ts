// main.ts — CLI of ARA 1117 Mental Health Diary (Diário de Saúde Mental).
//   bin/ara1117 demo [--json] | analyze exemplo/diario.json [--json]
//   bin/ara1117 grafico [file.svg] | serve [--porta 11170] | --version
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analisar, ErroDiario } from "./diario.ts";
import { executarDemo, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

export { VERSAO };

const AJUDA = `ARA 1117 · Mental Health Diary ${VERSAO}
A daily mood scale — local and private. Not therapy, diagnosis or treatment.

Usage:
  ./bin/ara1117 demo                          offline demo (fictional diary)
  ./bin/ara1117 demo --json                   the same demo as JSON
  ./bin/ara1117 analyze exemplo/diario.json   analyze entries from a JSON file
  ./bin/ara1117 analyze file.json --json      full analysis as JSON
  ./bin/ara1117 grafico                       print assets/grafico.svg
  ./bin/ara1117 grafico out.svg               write the chart to out.svg
  ./bin/ara1117 serve                         diary page at http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara1117 --version                     version

Input JSON: an array of entries, or {"entries":[...]}. Each entry:
  date (YYYY-MM-DD), mood (1-10), energy (1-10), sleepHours (0-24),
  optional symptoms: fatigue, tension, insomnia, irritability,
  headache, low_appetite, none.
In crisis, seek professional help or your local emergency services.
`;

function opcao(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
}

export function main(argv: string[]): number {
  const [cmd, ...rest] = argv;
  try {
    if (cmd === "--version" || cmd === "-v" || cmd === "version") {
      console.log(`ara1117 ${VERSAO}`);
    } else if (cmd === undefined || cmd === "help" || cmd === "--help" || cmd === "-h") {
      console.log(AJUDA);
    } else if (cmd === "demo") {
      const demo = executarDemo();
      console.log(rest.includes("--json") ? JSON.stringify(demo, null, 2) : relatorioDemo(demo).trimEnd());
    } else if (cmd === "analyze") {
      const file = rest.find((a) => !a.startsWith("--"));
      if (!file) throw new ErroDiario("usage: ara1117 analyze <diario.json> [--json]");
      let parsed: unknown;
      try { parsed = JSON.parse(readFileSync(file, "utf-8")); }
      catch (e) { throw new ErroDiario(`could not read JSON from ${file}: ${(e as Error).message}`); }
      const analise = analisar(parsed);
      console.log(rest.includes("--json") ? JSON.stringify(analise, null, 2) : relatorioDemo(analise, `analysis of ${file}`).trimEnd());
    } else if (cmd === "grafico") {
      const svg = gerarGrafico();
      const file = rest.find((a) => !a.startsWith("--"));
      if (file) { writeFileSync(file, svg); console.log(`wrote ${file}`); }
      else process.stdout.write(svg);
    } else if (cmd === "serve") {
      const porta = Number(opcao(rest, "--porta") ?? opcao(rest, "--port") ?? PORTA_PADRAO);
      if (!Number.isInteger(porta) || porta < 1 || porta > 65535)
        throw new ErroDiario("--porta must be an integer 1..65535");
      servir(porta);
    } else {
      console.error(`unknown command: ${cmd}\n\n${AJUDA}`);
      return 2;
    }
    return 0;
  } catch (e) {
    console.error(`error: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
