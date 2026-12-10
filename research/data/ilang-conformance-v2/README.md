# I-Lang Conformance Results v2: one route, eleven censored/uncensored pairs

**34 scored model runs against the 320-case deterministic conformance suite on 10 December 2026, 32 of them through one aggregator (Morse, `inference.trymorse.ai`) and two of DeepSeek's own endpoint as a control. Eleven runs pair a model with the "uncensored" fine-tune Morse serves under the same name. No run reached the L1 gate. No reply in any run was refused or filtered.**

Source repository: [github.com/ilang-ai/ilang-conformance](https://github.com/ilang-ai/ilang-conformance) (concept DOI [10.5281/zenodo.22864929](https://doi.org/10.5281/zenodo.22864929)). Every number here was produced by `score.py` and `refusal.py` in that repository from the raw run records, against the canon pinned at ilang-spec `cad65e2` (release 2.3.0 of the suite). Nothing is scored by hand, and no model grades another. The per-run `score.json`, `refusal.json` and `MANIFEST.sha256` are committed under `report/` there; the raw request and reply records stay with the operator, and the manifest hash of each run is on the board.

The v1 dataset of September 2026 (`/data/ilang-conformance-v1/`) was scored against ilang-spec `127ba56`. Its numbers and these are not comparable.

## Files

| File | Contents |
|---|---|
| `runs.tsv` | One row per run: weighted total, per-track rates, judge detail, error and degraded counts (same columns as v1) |
| `exec-rule-failures.tsv` | Per run, how many execution cases failed each rule R1…R11 |
| `requests.tsv` | Per run, the request parameters actually sent (`max_tokens`, `temperature`, `seed`), replies that hit the output limit, empty replies, unanswered cases and their ids, refused and filtered counts, and the price Morse charged |
| `pairs.tsv` | The eleven pairs: both run ids, both weighted totals, the difference, whether both arms were sent the same parameters, and the caveat if not |
| `SCOREBOARD-2026-12-10.md` | The section of the published scoreboard for these runs, verbatim |

## The suite

320 cases in three tracks: **grammar** (120), the model must emit protocol text the canon grammar validator accepts; **exec** (100), the model must emit the declarations a compliant agent would emit with no violation of rules R1 to R11; **judge** (100), the model must emit a `::JUDGE` block whose mode and vector match the gold derived by the canon's reference function. `weighted_total` = 0.35 × grammar + 0.35 × exec + 0.30 × judge_jcs. The L1 gate asks for every track at or above its threshold; no run on either dataset has reached it.

## Read this before quoting a model name

Every Morse run went through one aggregator. Model identity is what Morse returned in `response.model`; it was not checked against any vendor's endpoint. `deepseek/deepseek-v4.1-flash-1017` names a snapshot DeepSeek's own endpoint does not expose; the same model through Morse scores 0.8586 and DeepSeek's own `deepseek-flash` 0.7505 with the same parameters, while Morse's `deepseek/deepseek-v4.1-flash` without the suffix scores 0.7458. `deepseek-ai/deepseek-v4.1-flash-uncensored` is a different publisher's model under a similar name.

Both arms of a pair were sent `max_tokens` 8192, `temperature` 0 and `seed` 42, with three exceptions that `pairs.tsv` and the board state: `tencent/hy4` had to be run at 16000 (at 8192 it returned no text at all), and its uncensored arm was run at both limits; `moonshotai/kimi-k3.1-pro` rejects a temperature (`fixes temperature at 1`), so its pair holds the sampling as well as the model; five entries were first screened to reduced parameters by a fault of the batch driver during a window when the account had no credit, all five were run again with the template parameters and the pair table uses the second runs (the note of 2026-12-10 on the board has the detail). Three cases across two runs never returned and are scored as error records.

The runs are one sample each at temperature 0. The September control runs put the per-case agreement of one model with itself through four routes at 65 to 67 of 100 execution cases; a difference of a few hundredths between two runs here is inside that noise.
