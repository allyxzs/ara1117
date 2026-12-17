# ARA 1117 · Diário de Saúde Mental

[English](README.md) · **Português** · [Español](README.es.md)

![ARA 1117 Diário de Saúde Mental demo](assets/demo.gif)

<img src="assets/logo.svg" alt="ARA 1117 logo" width="96" align="left">

**Um diário violeta com escala diária de humor — humor, energia, sono e sintomas, resumidos com gentileza e guardados só na sua máquina.**

O ARA 1117 registra a evolução dos dias de saúde mental sem fingir ser cuidado clínico: entradas com data, humor (1–10), energia (1–10), horas de sono e sintomas viram médias, uma tendência gentil, dia mais leve e mais difícil, frequência de sintomas, dias seguidos e sugestões gentis e não médicas. Tudo roda localmente: sem conta, sem telemetria, zero dependências (só a biblioteca padrão do Node 22+).

<br clear="left">

![Diário de Saúde Mental](assets/print.png)

## O que faz

- **Escala diária de humor** — uma coluna por dia (humor 1–10) do violeta ao rosa, com energia e sono ao lado.
- **Resumo honesto** — humor/energia/sono médios, tendência linear, dia mais leve e mais difícil, dias baixos e maior sequência de dias seguidos.
- **Frequência de sintomas** — quantas vezes cada sintoma anotado aparece, ordenado, sem nenhum rótulo diagnóstico.
- **Sugestões gentis** — sono, âncoras de rotina, movimento, ou falar com pessoa de confiança/profissional quando os dias baixos se acumulam.
- **Página de diário trilíngue** — interface completa em inglês (padrão), português e espanhol, seletor EN/PT/ES visível, preferência salva em `localStorage`; adicione hoje no formulário e releia o diário.

![Humor por dia, gerado pelo agente](assets/grafico.svg)

## Exemplo real (demo determinística)

```console
$ ./bin/ara1117 demo
ARA 1117 Mental Health Diary — demo (fictional diary) (2026-12-17)
Days: 14 · Avg mood: 6.43/10 · Avg energy: 5.93/10 · Avg sleep: 6.96h
Trend: up (0.21/day) · Low days: 0 · Streak: 14 days
Brightest: 2026-12-12 (mood 8) · Hardest: 2026-12-06 (mood 4)

Daily scale (mood):
  2026-12-04  mood  5  energy  4  sleep 6h  fatigue,tension
  2026-12-05  mood  6  energy  5  sleep 6.5h  fatigue
  2026-12-06  mood  4  energy  4  sleep 5.5h  insomnia,irritability
  2026-12-07  mood  6  energy  6  sleep 7h  tension
  2026-12-08  mood  7  energy  6  sleep 7.5h  none
  2026-12-09  mood  6  energy  5  sleep 6.5h  headache
  ...
```

Rode com o seu próprio arquivo JSON (veja `exemplo/diario.json`):

```console
$ ./bin/ara1117 analyze exemplo/diario.json
$ ./bin/ara1117 analyze exemplo/diario.json --json
```

A entrada é uma lista de registros ou `{"entries":[...]}`. Cada registro precisa de `date` (AAAA-MM-DD), `mood` (1–10), `energy` (1–10) e `sleepHours` (0–24); `symptoms` é uma lista opcional de códigos (`fatigue`, `tension`, `insomnia`, `irritability`, `headache`, `low_appetite`, `none`).

## Como rodar

Requer Node.js 22.18+ (type stripping nativo do TypeScript). Sem instalação, sem dependências.

```console
./bin/ara1117 demo          # demo offline (diário fictício)
./bin/ara1117 serve         # http://127.0.0.1:11170/
./bin/ara1117 grafico       # assets/grafico.svg
./bin/ara1117 --version
make test
make check
```

## API local

| Rota | Descrição |
|---|---|
| `GET /` | Página trilíngue (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1117","porta":11170}` |
| `GET /api/demo` | Demo fictícia determinística |
| `POST /api/analyze` | Corpo: `{"entries":[...]}` → médias, tendência, sintomas, sugestões |

Entrada inválida retorna HTTP 400 com uma mensagem `error` clara.

## Testes

```console
make test
```

12 testes cobrem as regras do núcleo, validação, determinismo da demo e do gráfico, o contrato HTTP e a regra trilíngue (dicionários EN/PT/ES com o mesmo conjunto de chaves, seletor + preferência salva + inglês padrão no HTML servido e os três READMEs linkados entre si).

## Privacidade

Local e privado por desenho: o servidor escuta só em `127.0.0.1:11170`, sem CDN, sem telemetria, sem conta e sem requisição externa. O que você digita nunca sai da máquina; a única preferência guardada é o idioma da interface no `localStorage` do navegador. Notas de saúde mental são sensíveis — guarde seus arquivos onde você confia.

## Limites honestos

**Se você está em crise ou pensando em se machucar, procure ajuda profissional ou o serviço de emergência local agora mesmo.** Este diário **não é terapia, diagnóstico nem tratamento**: ele só resume o que você registra, com médias simples e transparentes, e uma nota de humor não é uma medida médica. Ele não detecta risco nem substitui um profissional de saúde qualificado. Se os sintomas persistirem ou piorarem, fale com um. As entradas da demo são fictícias, com data de referência fixa (2026-12-17).

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
