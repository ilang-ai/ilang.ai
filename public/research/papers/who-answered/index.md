# Who Answered? A Record-Level Audit of LLM Evaluation Across API Routes

Source: https://ilang.ai/research/papers/who-answered/ (this page, HTML). Author: Long Quan Zhu. Date: 2026-12-18. DOI: https://doi.org/10.5281/zenodo.25404040. PDF: https://ilang.ai/research/Who_Answered_v1_0.pdf.

An API benchmark observes a deployed service, not a model. Reanalysing 54 archived runs and 17,280 request records of a fixed 320-case conformance evaluation separates strict scores, output validity and agreement among valid predictions, restores schema validity from zero to 91/100 and 99/100 for two Claude runs by correcting declared protocol-key casing and one header literal, and corrects a comparator that counted pairs of invalid fallback values as agreement. Preprint v1.0, DOI 10.5281/zenodo.25404040.


##### Download

+ [PDF (preprint v1.0, 9 pages)](/Who_Answered_v1_0.pdf)
+ [LaTeX source](/Who_Answered_v1_0_latex_source.zip)
+ Analysis software and the archived records the manuscript was written from (54 runs, 17,280 case records): files of the [Zenodo record](https://zenodo.org/records/25404040)

**DOI:** [10.5281/zenodo.25404040](https://doi.org/10.5281/zenodo.25404040) (preprint v1.0, 2026-12-18) · License CC BY 4.0

##### Abstract

An API benchmark observes a deployed service, including response format and failure handling, yet its score is often interpreted as model capability. We reanalyze a fixed 320-case conformance evaluation using 54 archived runs and 17,280 request records. Deterministic rescoring separates strict endpoint scores, output validity, and agreement among valid predictions. Normalizing only declared protocol-key casing recovers 73 previously failing grammar records across the archive but no judgment records become schema-valid. A bounded, post-hoc diagnostic that also corrects one fixed header literal restores schema validity from zero to 91/100 and 99/100 for two initial Claude runs, without changing their predicted values. A third Claude run remains invalid. We also correct a comparison error: apparent judgment agreements of 6/100, 1/100, and 8/100 were pairs of invalid fallback values; valid-prediction agreement is undefined in all three original pairs. Nine route comparisons are reanalyzed with directional paired differences and multiplicity adjustment. The resulting audit documents how preserved records support corrections to model-labelled rankings while leaving backend identity and the internal causes of route differences unresolved.

##### Key Contributions

+ A documented case study linking observable service and format failures to the interpretation of benchmark scores
+ A separation of schema validity, valid-prediction agreement and paired score differences, with a restricted offline casing diagnostic
+ A reproducible correction of earlier interpretations that preserves both the historical records and the revised analyses, including a comparator error of our own

##### Data and Code

| Artifact | Where |
|---|---|
| Analysis software and archived records, as reviewed (54 runs, 17,280 case records) | [Zenodo record 25404040](https://zenodo.org/records/25404040) |
| The published record set (55 runs, 17,600 case records) | DOI [10.5281/zenodo.22987356](https://doi.org/10.5281/zenodo.22987356) |
| Benchmark code and corpus | [ilang-conformance](https://github.com/ilang-ai/ilang-conformance) 1.2.0, DOI [10.5281/zenodo.22970400](https://doi.org/10.5281/zenodo.22970400) |
| The original report this paper reanalyses | [I-Lang Conformance Results v1](/datasets/ilang-conformance/) |

##### Cite

Zhu, L. Q. (2026). *Who Answered? A Record-Level Audit of LLM Evaluation Across API Routes* (preprint v1.0). Zenodo. https://doi.org/10.5281/zenodo.25404040

##### Related

The evaluation this paper reanalyses is the conformance campaign reported in [The Missing Definition of Right](/papers/missing-definition-of-right/); the route-interference correction in its version 1.2 is the starting point of this audit.

