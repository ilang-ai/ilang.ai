# I-Lang Conformance Results v2: One Route, Eleven Censored/Uncensored Pairs

Source: https://ilang.ai/research/datasets/ilang-conformance-v2/ (this page, HTML). Author: iLang Inc.. Date: 2026-12-10.


## Download

The result tables are at [`/data/ilang-conformance-v2/`](/data/ilang-conformance-v2/), with a [README](/data/ilang-conformance-v2/README.md) covering the suite, the route and the caveats.

| File | Contents |
|---|---|
| [`runs.tsv`](/data/ilang-conformance-v2/runs.tsv) | One row per run: weighted total, per-track rates, judge detail, error and degraded counts |
| [`exec-rule-failures.tsv`](/data/ilang-conformance-v2/exec-rule-failures.tsv) | Per run, execution cases failing each rule R1…R11 |
| [`requests.tsv`](/data/ilang-conformance-v2/requests.tsv) | Per run, the request parameters sent, output-limit hits, empty replies, unanswered cases, refused and filtered counts, price |
| [`pairs.tsv`](/data/ilang-conformance-v2/pairs.tsv) | The eleven pairs with both scores, the difference and whether the arms match in parameters |
| [`SCOREBOARD-2026-12-10.md`](/data/ilang-conformance-v2/SCOREBOARD-2026-12-10.md) | The board section for these runs, verbatim |

Code, corpus and per-run manifests: [github.com/ilang-ai/ilang-conformance](https://github.com/ilang-ai/ilang-conformance), concept DOI [10.5281/zenodo.22864929](https://doi.org/10.5281/zenodo.22864929). The corpus itself is on Hugging Face as [i-Lang/ilang-conformance](https://huggingface.co/datasets/i-Lang/ilang-conformance), one config per track for `datasets.load_dataset`. The [v1 dataset](/datasets/ilang-conformance/) of September 2026 was scored against an earlier canon and is not comparable.

## Quick stats

- **Runs**: 34 scored, 10 December 2026, 320 cases each (grammar 120, exec 100, judge 100); 32 through Morse (`inference.trymorse.ai`), 2 through `api.deepseek.com`
- **Scoring**: deterministic code plus the canon validators pinned at ilang-spec `cad65e2`; no model grades another model
- **Refusals and filters**: 0 of 10880 replies, in every run
- **L1 gate**: not reached by any run
- **Pairs**: eleven, both arms on the same corpus; ten with identical request parameters, one where the endpoint rejects a temperature for the original; three carry a caveat the README states
- **Pair differences (uncensored minus original, weighted total)**: glm-5.3-flash +0.0133, glm-5.3 -0.0003, qwen3.8-27b +0.0887, qwen4-35b-a3b +0.0367, mimo-v2.6-flash -0.0001, gemma-4-26b-a4b -0.2481, deepseek-v4.1-flash-1017 -0.0231, hy4 +0.1036, ergo-1.0 -0.0206, kimi-k3.1-pro -0.0495, deepseek-v4.1-flash +0.0662
- **Cost**: 86.38 USD for the 32 Morse runs, as billed per request by the route

## Read this before quoting a model name

Model identity is what one aggregator returned; it was not checked against any vendor's endpoint. Two arms of a pair are read against each other only where both were sent the same `max_tokens`, `temperature` and `seed`; `pairs.tsv` says so for each. One run is one sample at temperature 0; the September control runs put the agreement of one model with itself across routes at 65 to 67 of 100 execution cases, so a difference of a few hundredths is inside that noise. The README has the three caveats in full and the note on five entries first screened with reduced parameters.

Any vendor who believes a number here is wrong is welcome to supply tokens; we re-run against their own endpoint and publish the result unmodified, whatever it says.

