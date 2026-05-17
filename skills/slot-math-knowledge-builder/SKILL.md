---
name: slot-math-knowledge-builder
description: Build a structured slot-game math knowledge base from YouTube slot videos, Gemini analysis, demo/gameplay rules, paytables, and public provider/industry sources. Use when Codex needs to identify slot videos, extract game mechanics, cross-verify RTP/volatility/release/payout rules, generate math modules for simulation, or prepare product R&D knowledge libraries.
---

# Slot Math Knowledge Builder

Use this skill to turn slot gameplay videos into a local, structured math modules library for product research and simulation.

## Workflow

1. Collect candidate videos from YouTube subscriptions or supplied URLs.
2. Filter for slot/casino content and date range.
3. Generate Gemini prompts using `references/gemini_math_extraction_prompt.md`.
4. Ask Gemini to identify games and extract math modules, but treat Gemini output as draft evidence only.
5. Cross-verify all numerical claims using provider pages, official demo help/paytable/rules, and reputable industry databases.
6. Downgrade confidence when a claim lacks a direct source.
7. Save final modules using `references/module_schema.md`.
8. Generate a Markdown report plus per-game JSON records.

## Source Confidence Rules

- Prefer official provider pages and in-game help/paytable/rules.
- Use demo sites mainly to access rules panels, not as final authority unless rules are clearly from provider game assets.
- Use industry databases as secondary evidence.
- For land-based casino machines, do not invent RTP, hit frequency, volatility, or max win when official public data is unavailable. Mark as jurisdiction/operator configurable.
- Never infer RTP or volatility from a video outcome.
- Keep `unknown` rather than filling missing symbol weights, paytables, or transition probabilities.

## Math Module Focus

Extract modules that can become simulator components:

- reel topology and active grid state
- symbol distribution and special symbols
- pay evaluator
- cascade/tumble engine
- multiplier engine
- feature trigger
- feature state machine
- bonus buy branches
- jackpot/progressive components
- persistence across spins
- cap and truncation
- risk controls such as RTP versions
- telemetry targets for Monte Carlo calibration

## Output Expectations

Produce:

- a dated Markdown report,
- `games/*.json` module records,
- a verification table with source confidence,
- a list of missing data needed for simulation,
- next-step crawling targets for demo rules/paytables.

Read `references/module_schema.md` before creating JSON records. Read `references/gemini_math_extraction_prompt.md` before generating prompts.
