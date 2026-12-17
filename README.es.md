# ARA 1117 · Diario de Salud Mental

[English](README.md) · [Português](README.pt-BR.md) · **Español**

![ARA 1117 Diario de Salud Mental demo](assets/demo.gif)

<img src="assets/logo.svg" alt="ARA 1117 logo" width="96" align="left">

**Un diario violeta con escala diaria de ánimo: ánimo, energía, sueño y síntomas, resumidos con amabilidad y guardados solo en tu máquina.**

ARA 1117 registra la evolución de los días de salud mental sin fingir ser atención clínica: entradas con fecha, ánimo (1–10), energía (1–10), horas de sueño y síntomas se convierten en promedios, una tendencia amable, el día más luminoso y el más difícil, frecuencia de síntomas, días seguidos y sugerencias amables y no médicas. Todo funciona localmente: sin cuenta, sin telemetría, cero dependencias (solo la biblioteca estándar de Node 22+).

<br clear="left">

![Diario de Salud Mental](assets/print.png)

## Qué hace

- **Escala diaria de ánimo** — una columna por día (ánimo 1–10) del violeta al rosa, con energía y sueño al lado.
- **Resumen honesto** — ánimo/energía/sueño medios, tendencia lineal, día más luminoso y más difícil, días bajos y mayor racha de días seguidos.
- **Frecuencia de síntomas** — cuántas veces aparece cada síntoma anotado, ordenado, sin ninguna etiqueta diagnóstica.
- **Sugerencias amables** — sueño, anclas de rutina, movimiento, o hablar con una persona de confianza/profesional cuando se acumulan los días bajos.
- **Página de diario trilingüe** — interfaz completa en inglés (por defecto), portugués y español, selector EN/PT/ES visible, preferencia guardada en `localStorage`; añade hoy en el formulario y relee el diario.

![Ánimo por día, generado por el agente](assets/grafico.svg)

## Ejemplo real (demo determinista)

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

Ejecútalo con tu propio archivo JSON (ver `exemplo/diario.json`):

```console
$ ./bin/ara1117 analyze exemplo/diario.json
$ ./bin/ara1117 analyze exemplo/diario.json --json
```

La entrada es una lista de registros o `{"entries":[...]}`. Cada registro necesita `date` (AAAA-MM-DD), `mood` (1–10), `energy` (1–10) y `sleepHours` (0–24); `symptoms` es una lista opcional de códigos (`fatigue`, `tension`, `insomnia`, `irritability`, `headache`, `low_appetite`, `none`).

## Cómo ejecutarlo

Requiere Node.js 22.18+ (type stripping nativo de TypeScript). Sin instalación, sin dependencias.

```console
./bin/ara1117 demo          # demo sin conexión (diario ficticio)
./bin/ara1117 serve         # http://127.0.0.1:11170/
./bin/ara1117 grafico       # assets/grafico.svg
./bin/ara1117 --version
make test
make check
```

## API local

| Ruta | Descripción |
|---|---|
| `GET /` | Página trilingüe (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1117","porta":11170}` |
| `GET /api/demo` | Demo ficticia determinista |
| `POST /api/analyze` | Cuerpo: `{"entries":[...]}` → promedios, tendencia, síntomas, sugerencias |

Una entrada inválida devuelve HTTP 400 con un mensaje `error` claro.

## Pruebas

```console
make test
```

12 pruebas cubren las reglas del núcleo, la validación, el determinismo de la demo y del gráfico, el contrato HTTP y la regla trilingüe (diccionarios EN/PT/ES con el mismo conjunto de claves, selector + preferencia guardada + inglés por defecto en el HTML servido y los tres README enlazados entre sí).

## Privacidad

Local y privado por diseño: el servidor escucha solo en `127.0.0.1:11170`, sin CDN, sin telemetría, sin cuenta y sin peticiones externas. Lo que escribes nunca sale de la máquina; la única preferencia guardada es el idioma de la interfaz en el `localStorage` del navegador. Las notas de salud mental son sensibles: guarda tus archivos donde confíes.

## Límites honestos

**Si estás en crisis o pensando en hacerte daño, busca ayuda profesional o los servicios de emergencia locales ahora mismo.** Este diario **no es terapia, diagnóstico ni tratamiento**: solo resume lo que registras, con promedios simples y transparentes, y una nota de ánimo no es una medida médica. No detecta riesgo ni sustituye a un profesional de salud calificado. Si los síntomas persisten o empeoran, habla con uno. Las entradas de la demo son ficticias, con fecha de referencia fija (2026-12-17).

## Licencia

MIT © 2026 allyxzs — ver [LICENSE](LICENSE).
