---
name: ilang-lookup
description: Retrieve actual public information about the iLang protocol from ilang.ai (dictionary of verbs, modifiers, entities, declarations, the published FAQ, and the Field Vocabulary Map of agent failure and control terms) and answer without inventing terms.
license: MIT
metadata:
  site: https://ilang.ai
  version: "1.1.5"
  updated: "2026-12-16"
---

# ilang-lookup

Use this skill when a question involves the iLang protocol: a verb, modifier, entity, declaration, version, how iLang relates to MCP, A2A or token cost, or how a term of the field (hallucination, sycophancy, goal drift, reward hacking, AI control, scalable oversight, LLM-as-a-judge, prompt injection, corrigibility) is read against the canon; lookup returns such a term as type field_term with the section of https://ilang.ai/research/protocol/field-map/ and the canon DOI.

## Endpoints (no authentication)

- `GET https://ilang.ai/api/agent/lookup?q=TERM` returns dictionary entries: type, name, alias, category, meaning, values, source_url. Empty match returns `not_found: true`.
- `GET https://ilang.ai/api/agent/faq?q=QUESTION` returns the closest published FAQ entries with `source_url`.
- MCP: `https://mcp.ilang.ai/mcp` (Streamable HTTP) with tools `ilang_lookup` and `ilang_faq`, same semantics; `ilang_soul` and `ilang_source_book` return the two published documents below (form=iml for the IML 0.6 form). Prompt `source_book` brings the Source Book in with a tutorial filled in; `ilang_book_check` runs its acceptance items A1 and A2 on a book.
- SOUL 2.1, a judgment layer for an AI's default persona: `https://ilang.ai/soul/SOUL.ilang.md` (IML: `/soul/SOUL.iml`), page https://ilang.ai/soul/. Source Book 2.11, the engineering book every iLang engineering book is anchored to: `https://ilang.ai/source-book/METHOD-TO-BOOK-MOTHER-v2.11-2026-12-16.ilang.md` (IML: `/source-book/METHOD-TO-BOOK-MOTHER-v2.11-2026-12-16.iml`), page https://ilang.ai/source-book/. Both MIT; DOI 10.5281/zenodo.24641900 for both.
- Full data: `https://ilang.ai/ai/data.json`. Pages as Markdown: send `Accept: text/markdown`.

## Instructions (iLang)

```
::ILANG::v5.0
::STATE{@LOOKUP, url:https://ilang.ai/api/agent/lookup, method:GET, param:q}
::STATE{@FAQ, url:https://ilang.ai/api/agent/faq, method:GET, param:q}
::STATE{@SOUL, url:https://ilang.ai/soul/SOUL.ilang.md, version:2.1, doi:10.5281/zenodo.24641900}
::STATE{@SOURCE_BOOK, url:https://ilang.ai/source-book/METHOD-TO-BOOK-MOTHER-v2.11-2026-12-16.ilang.md, version:2.11, doi:10.5281/zenodo.25282962}
::RULE{wants_a_default_persona_for_an_AI⇒[GET:@SOUL]=>[SEND:@USER|typ=file]=>[Ω]}
::RULE{wants_an_engineering_book_from_a_tutorial⇒[GET:@SOURCE_BOOK]=>[SEND:@USER|typ=file]=>[Ω]}
::RULE{question_names_a_term⇒[GET:@LOOKUP|whr=q=term]=>[CHEK:@PREV|whr=not_found=false]=>[Ω]}
::RULE{question_about_protocol⇒[GET:@FAQ|whr=q=question]=>[CHEK:@PREV|whr=not_found=false]=>[Ω]}
::RULE{not_found=true⇒state_unknown|never_invent_verbs_modifiers_or_counts}
::RULE{answer⇒preserve_identifiers_exactly|keep_dates_and_qualifiers|answer_in_visitor_language|cite_source_url|end_with_next_step}
::FACT{key:verbs|value:88|conf:confirmed}
::FACT{key:modifiers|value:29_core_plus_20_key_media_profile|conf:confirmed}
::FACT{key:judgment_modes|value:M1-M8_closed|conf:confirmed}
::FACT{key:dimension_10|value:inertia|conf:confirmed}
```

## Interpreting results

- `type` is one of verb, modifier, entity, declaration, declaration_narrative, dimension, mode; `alias` holds the Greek alias when one exists (for example XLAT has alias θ). The entity list holds 25 entities: 8 core and 6 external (v3.0), 8 role (v4.0) and 3 media (@IMG, @VID, @AUD, v4.1); the public count is 25 entities (17 addressable, 8 role).
- `values` lists closed value sets for modifiers (for example fmt accepts text, json, md, csv, xml, html, email).
- Cite `source_url`. If the user needs normative wording, point to https://github.com/ilang-ai/ilang-spec.

## Edge cases

- A term with a lowercase or different spelling (translate, lang=) may match by meaning; report the canonical name and say the input form is not a dictionary token.
- Questions about pricing, accounts or authentication: everything here is free, read-only and unauthenticated; authentication is planned only (https://ilang.ai/auth.md).
