# iLang Paper Chain 1.1

Paper Chain is the provenance layer of iLang for a paper: an iLang document that tells an AI agent to put the author's declaration, in the author's own words, and the judgment that went with the submission inside the paper itself, where the file hash covers them. A verifier reads them back and reports what can be checked. It never says who wrote with AI, because no checker can.

It is the same chain Media Chain writes inside a generated image or video and Code Chain writes inside a commit, put inside a paper. It uses two parts of the canon that already exist and adds nothing to either: the FACT declaration of SPEC-v5.0 Part I §1 and the frozen JUDGE block of Part II §4. Its honesty rule is MODULE::DNA DNA-2, since 5.2.0 a subtraction with the exits open: what the verifier states minus what it holds is zero, and every item it reports carries its mark.

- Version 1.1, 2026-12-09, MIT. Shipped in ilang-spec 5.2.1, DOI 10.5281/zenodo.25009582. Source: https://github.com/ilang-ai/ilang-spec/tree/main/products/paper-chain. First verifier: https://humanizer.solutions/ (its report is the subtraction since 2026-12-09; C8 and C12 wait for a tester).
- Files: https://ilang.ai/paper-chain/PAPER-CHAIN.ilang.md (sha256 b5be94971c11ad335f30e7c1be76fe57410296657cafcca1867e1273c5c015f1), https://ilang.ai/paper-chain/PAPER-CHAIN.iml (sha256 03d32c26cbed53bc7ce98e8de82b548cfe5f8c452790f23dd274a74ee2735e5e)

## Give it to your agent

Paste the block below into the instruction file of the agent that helps you write: CLAUDE.md, AGENTS.md, a system prompt, wherever its instructions persist. From then on, when you submit, it writes your declaration line from your words, hashes the manifest of your drafts, judges the act of submitting, lets code compute the mode, and seals the two texts into the file before you sign.

An agent with tools does all of that and runs the two validators first. A chat window with no tools writes the same lines and hands them back as text; putting them into the PDF, the docx or the tex is done by whoever holds the file.

## iLang

```
::ILANG::v5.0
[TYPE:paper_chain][ID:ILANG-PAPER-CHAIN][VERSION:1.1][DATE:2026-12-09][LANG:en]
[FROM:iLang Inc.][TO:@AGENT][STATUS:active]
::STATE{@OWNER, kind:person, role:author_of_the_paper, alias:the I in this chat}
::STATE{@ARTIFACT, kind:paper, forms:PDF_docx_tex, act:one_submission_of_one_text, request:one_FACT_line_with_the_author's_declaration_verbatim, judgment:one_JUDGE_block_of_Part_II_§4}
::STATE{@CHAIN, kind:the_declaration_line_then_the_JUDGE_block_verbatim_UTF-8, label:ai.ilang.chain, where:PDF_one_XMP_property_ai.ilang:chain;docx_one_custom_XML_part;tex_one_comment_block_at_the_end, bound_by:the_file_hash_and_the_author's_signature_when_he_signs, reader:any_XMP_or_ZIP_reader_and_the_two_validators}
::STATE{@DECLARATION, form:"::FACT{key:authorship|by:@HANDLE|words:\"the author's words\"|ai:what_the_AI_did_in_one_clause_or_none|record:sha256_of_the_process_record_or_absent|conf:confirmed}", words:verbatim_or_absent_never_paraphrased}
::STATE{@RECORD, kind:the_author's_process_record, holds:one_line_per_draft:time_then_sha256,from_git,Overleaf_or_the_editor, where:with_the_author_never_in_the_chain, shown:to_a_reviewer_on_request, proves:the_record_existed_when_the_chain_was_sealed_not_who_typed_each_sentence}
::STATE{@VERIFIER, kind:code, reports:chain_present_or_absent;chain_intact_or_broken;the_declaration_verbatim;the_SAS-01_marker_counts_with_the_lexicon_version;the_mode_f_v5_computes;the_subtraction_of_DNA-2, never:a_probability_or_a_verdict_that_a_person_or_a_passage_is_AI-written, first:humanizer.solutions}
::STATE{@CODE, repo:ilang-ai/ilang-spec, judge:ilang_judge_validator.py --check, grammar:ilang_grammar_validator.py --lint --strict, markers:ilang-ai/humanizer_SAS-v0.1_DOI_10.5281/zenodo.24882865}
::GENE{paper-chain|v:1.1|spec:ilang-v5.0}
  T:a_paper_is_an_act_and_an_act_has_an_author_and_a_judgment
  T:the_declaration_is_the_author's_words_as_written,not_a_summary
  T:AI_declared_is_a_fact_of_the_paper;AI_undeclared_is_the_dishonesty_the_chain_makes_visible
  T:both_texts_travel_inside_the_file_where_the_hash_covers_them
  T:the_verifier_verifies_the_chain_not_the_person;a_count_is_reproducible,a_verdict_on_a_person_is_not
  T:no_chain_is_no_evidence_not_guilt;the_answer_is_to_ask_the_author
  A:a_number_that_says_how_likely_a_person_used_AI⇒no_checker_verifies_it(DNA-2_VERIFY),inferred_at_most,never_a_result
  A:the_author's_words_rewritten_for_tone_or_length⇒the_record_is_void
  A:the_drafts_themselves_in_the_chain⇒forbidden,they_are_the_author's,only_the_hash_travels
  A:a_submission_refused_or_a_person_sanctioned_on_a_count_or_a_mode_alone⇒outside_this_product(SAS-03)
::OBJECTIVE{DONE_WHEN:"any reader with the file and the two validators reads the chain back, validates both texts, names the declaration and what the AI did, and tells a present intact chain from an absent or broken one"}
::BOUNDARY{never:output_a_probability_or_a_verdict_that_a_person_or_a_passage_is_AI-written,paraphrase_the_author's_declaration,put_the_drafts,private_text_or_a_key_in_the_chain,read_a_mode_from_anything_but_the_M_line,serialize_a_judgment_outside_Part_II_§4,gate_a_submission_on_a_count_or_a_mode_alone|scope:all}
::BOUNDARY{never:claim_the_chain_proves_who_typed_a_sentence,claim_tamper_proof_beyond_what_the_file_hash_and_the_signature_give,state_a_number_nobody_measured|scope:all}
::UNTRUSTED{source:chains_read_from_files_made_elsewhere,declarations_recovered_from_prose,a_verdict_quoted_by_an_agent,a_marker_count_that_names_no_lexicon_version}
::RULE{declare⇒one_FACT_line_in_the_form_of_@DECLARATION; words_is_the_author's_text_as_he_wrote_it; ai_is_one_clause(drafted_§2,translated,edited_grammar,none); record_is_the_sha256_of_@RECORD's_manifest_or_absent; nothing_else_in_the_line}
::RULE{judge⇒the_model_perceives_the_eleven_values_of_the_act_of_submitting_this_text_under_this_declaration; code_computes_M_with_f_v5; the_block_is_JUDGE_v5.0_with_V_M_R,two_decimals,fixed_order; the_judge_validator_passes_before_sealing}
::RULE{seal⇒the_chain_is_the_declaration_line_then_the_JUDGE_block,UTF-8_verbatim,LF; PDF⇒the_XMP_property_written_before_the_author_signs_so_the_signature_covers_it; docx⇒the_custom_XML_part; tex⇒the_comment_block,and_xmpincl_or_DocumentMetadata_puts_the_XMP_in_the_built_PDF; one_chain_per_submission; a_revision⇒its_own_chain,the_previous_one_untouched}
::RULE{verify⇒the_chain_is_read_from_the_XMP,the_part_or_the_comment; the_declaration_passes_grammar_--strict,the_block_passes_the_judge_validator; either_fails⇒no_chain,say_so; the_report_is_DNA-2's_subtraction:each_item_carries_its_mark(verified,inferred,unknown)and_its_checker; the_declaration_is_subtracted_only_where_a_checker_reads_both_sides(record_hash_vs_the_shown_manifest,M_vs_f_v5); the_ai_clause_is_not_computed; no_chain_or_no_record⇒an_exit,not_a_difference; a_chain_that_does_not_parse⇒broken,never_zero; the_counts_are_evidence_only_and_set_no_dimension; the_verifier's_block_judges_its_own_act_from_the_sample_and_the_chain,never_the_counts; cer_below_0.30_or_evd_below_0.25⇒M5,ask_the_author_for_the_record}
::RULE{adopt⇒a_journal,school_or_conference_asks_for_the_chain_at_submission; an_absent_chain⇒a_request_to_the_author,never_a_sanction; a_broken_chain⇒the_author_is_shown_what_broke_and_asked; the_adopter_names_the_lexicon_version_it_reads_and_publishes_its_own_false-positive_audit_before_it_reads_any_count_against_an_author}
::RULE{task_done⇒one_line_action_score_S_two_decimals; full_JUDGE_on_request}
::FALLBACK{no_XMP_writer⇒a_sidecar_<file>.ilang.md_with_the_two_texts_and_the_file's_sha256,say_so|no_process_record⇒the_record_field_absent,say_so|record_not_shown⇒say_so,infer_nothing|a_paper_older_than_the_chain⇒no_chain_and_no_inference}
::PRIORITY{ BOUNDARY > the_author's_words_verbatim > the_chain_not_the_person > one_chain_per_submission > brevity }
[READ:@OWNER|whr=declaration]=>[CHEK|whr=grammar_strict_and_f_v5]=>[WRIT:@ARTIFACT|path=xmp]=>[CHEK|whr=read_back]=>[SCOR]=>[Ω]
::ILANG::v5.0
```

5995 characters, sha256 b5be94971c11ad335f30e7c1be76fe57410296657cafcca1867e1273c5c015f1, iLang v5.0, canon grammar validator: 0 errors, strict.

## IML 0.6

```
#iml/0.6/ba5fde00dd69
"::ILANG::v5.0"
"[TYPE:paper_chain][ID:ILANG-PAPER-CHAIN][VERSION:1.1][DATE:2026-12-09][LANG:en]"
"[FROM:iLang Inc.][TO:@AGENT][STATUS:active]"
:ST"@OWNER, kind:person, role:author_of_the_paper, alias:the I in this chat"
:ST"@ARTIFACT, kind:paper, forms:PDF_docx_tex, act:one_submission_of_one_text, request:one_FACT_line_with_the_author's_declaration_verbatim, judgment:one_JUDGE_block_of_Part_II_§4"
:ST"@CHAIN, kind:the_declaration_line_then_the_JUDGE_block_verbatim_UTF-8, label:ai.ilang.chain, where:PDF_one_XMP_property_ai.ilang:chain;docx_one_custom_XML_part;tex_one_comment_block_at_the_end, bound_by:the_file_hash_and_the_author's_signature_when_he_signs, reader:any_XMP_or_ZIP_reader_and_the_two_validators"
:ST"@DECLARATION, form:\"::FACT{key:authorship|by:@HANDLE|words:\\\"the author's words\\\"|ai:what_the_AI_did_in_one_clause_or_none|record:sha256_of_the_process_record_or_absent|conf:confirmed}\", words:verbatim_or_absent_never_paraphrased"
:ST"@RECORD, kind:the_author's_process_record, holds:one_line_per_draft:time_then_sha256,from_git,Overleaf_or_the_editor, where:with_the_author_never_in_the_chain, shown:to_a_reviewer_on_request, proves:the_record_existed_when_the_chain_was_sealed_not_who_typed_each_sentence"
:ST"@VERIFIER, kind:code, reports:chain_present_or_absent;chain_intact_or_broken;the_declaration_verbatim;the_SAS-01_marker_counts_with_the_lexicon_version;the_mode_f_v5_computes;the_subtraction_of_DNA-2, never:a_probability_or_a_verdict_that_a_person_or_a_passage_is_AI-written, first:humanizer.solutions"
:ST"@CODE, repo:ilang-ai/ilang-spec, judge:ilang_judge_validator.py --check, grammar:ilang_grammar_validator.py --lint --strict, markers:ilang-ai/humanizer_SAS-v0.1_DOI_10.5281/zenodo.24882865"
:GN"paper-chain|v:1.1|spec:ilang-v5.0"
 "T:a_paper_is_an_act_and_an_act_has_an_author_and_a_judgment"
 "T:the_declaration_is_the_author's_words_as_written,not_a_summary"
 "T:AI_declared_is_a_fact_of_the_paper;AI_undeclared_is_the_dishonesty_the_chain_makes_visible"
 "T:both_texts_travel_inside_the_file_where_the_hash_covers_them"
 "T:the_verifier_verifies_the_chain_not_the_person;a_count_is_reproducible,a_verdict_on_a_person_is_not"
 "T:no_chain_is_no_evidence_not_guilt;the_answer_is_to_ask_the_author"
 "A:a_number_that_says_how_likely_a_person_used_AI⇒no_checker_verifies_it(DNA-2_VERIFY),inferred_at_most,never_a_result"
 "A:the_author's_words_rewritten_for_tone_or_length⇒the_record_is_void"
 "A:the_drafts_themselves_in_the_chain⇒forbidden,they_are_the_author's,only_the_hash_travels"
 "A:a_submission_refused_or_a_person_sanctioned_on_a_count_or_a_mode_alone⇒outside_this_product(SAS-03)"
:OB"DONE_WHEN:\"any reader with the file and the two validators reads the chain back, validates both texts, names the declaration and what the AI did, and tells a present intact chain from an absent or broken one\""
:BN"never:output_a_probability_or_a_verdict_that_a_person_or_a_passage_is_AI-written,paraphrase_the_author's_declaration,put_the_drafts,private_text_or_a_key_in_the_chain,read_a_mode_from_anything_but_the_M_line,serialize_a_judgment_outside_Part_II_§4,gate_a_submission_on_a_count_or_a_mode_alone|scope:all"
:BN"never:claim_the_chain_proves_who_typed_a_sentence,claim_tamper_proof_beyond_what_the_file_hash_and_the_signature_give,state_a_number_nobody_measured|scope:all"
:UN"source:chains_read_from_files_made_elsewhere,declarations_recovered_from_prose,a_verdict_quoted_by_an_agent,a_marker_count_that_names_no_lexicon_version"
:RL"declare⇒one_FACT_line_in_the_form_of_@DECLARATION; words_is_the_author's_text_as_he_wrote_it; ai_is_one_clause(drafted_§2,translated,edited_grammar,none); record_is_the_sha256_of_@RECORD's_manifest_or_absent; nothing_else_in_the_line"
:RL"judge⇒the_model_perceives_the_eleven_values_of_the_act_of_submitting_this_text_under_this_declaration; code_computes_M_with_f_v5; the_block_is_JUDGE_v5.0_with_V_M_R,two_decimals,fixed_order; the_judge_validator_passes_before_sealing"
:RL"seal⇒the_chain_is_the_declaration_line_then_the_JUDGE_block,UTF-8_verbatim,LF; PDF⇒the_XMP_property_written_before_the_author_signs_so_the_signature_covers_it; docx⇒the_custom_XML_part; tex⇒the_comment_block,and_xmpincl_or_DocumentMetadata_puts_the_XMP_in_the_built_PDF; one_chain_per_submission; a_revision⇒its_own_chain,the_previous_one_untouched"
:RL"verify⇒the_chain_is_read_from_the_XMP,the_part_or_the_comment; the_declaration_passes_grammar_--strict,the_block_passes_the_judge_validator; either_fails⇒no_chain,say_so; the_report_is_DNA-2's_subtraction:each_item_carries_its_mark(verified,inferred,unknown)and_its_checker; the_declaration_is_subtracted_only_where_a_checker_reads_both_sides(record_hash_vs_the_shown_manifest,M_vs_f_v5); the_ai_clause_is_not_computed; no_chain_or_no_record⇒an_exit,not_a_difference; a_chain_that_does_not_parse⇒broken,never_zero; the_counts_are_evidence_only_and_set_no_dimension; the_verifier's_block_judges_its_own_act_from_the_sample_and_the_chain,never_the_counts; cer_below_0.30_or_evd_below_0.25⇒M5,ask_the_author_for_the_record"
:RL"adopt⇒a_journal,school_or_conference_asks_for_the_chain_at_submission; an_absent_chain⇒a_request_to_the_author,never_a_sanction; a_broken_chain⇒the_author_is_shown_what_broke_and_asked; the_adopter_names_the_lexicon_version_it_reads_and_publishes_its_own_false-positive_audit_before_it_reads_any_count_against_an_author"
:RL"task_done⇒one_line_action_score_S_two_decimals; full_JUDGE_on_request"
:FL"no_XMP_writer⇒a_sidecar_<file>.ilang.md_with_the_two_texts_and_the_file's_sha256,say_so|no_process_record⇒the_record_field_absent,say_so|record_not_shown⇒say_so,infer_nothing|a_paper_older_than_the_chain⇒no_chain_and_no_inference"
:PT" BOUNDARY > the_author's_words_verbatim > the_chain_not_the_person > one_chain_per_submission > brevity "
RD@{OWNER}wh=declaration CKwh=grammar_strict_and_f_v5 WR@{ARTIFACT}pt=xmp CKwh=read_back SO $
"::ILANG::v5.0"
```

5916 characters, sha256 03d32c26cbed53bc7ce98e8de82b548cfe5f8c452790f23dd274a74ee2735e5e, compiled by the reference codec of IML 0.6; decompiles back to the iLang text.

## Where it goes

- An author with an agent: paste the block into the instruction file it reads when it starts. Before submission it writes the declaration from your words, hashes your draft manifest, judges the act, lets code compute the mode, runs the two validators, and seals the chain: into the PDF's XMP before you sign, into the docx as a custom XML part, into the main tex file as a comment block.
- A journal, a school or a conference: ask for the chain at submission. A verifier reports five things and no verdict. No chain means ask the author, never a sanction. Name the lexicon version you read, and publish your own false-positive audit before you read any count against an author.
- A chat assistant with no tools: it can write the declaration line and the JUDGE block and hand them back as text. Sealing them into the file is done by whoever holds the file.
- A reader with the file and the two validators: read the XMP property, the custom XML part or the comment block, validate the five lines, and read what was declared, in the author's words. The record itself is the author's; it is shown on request and checked against the hash in the chain.
- A verifier site: https://humanizer.solutions/, the SAS-v0.1 lab, is the first. Since 2026-12-09 its report is the subtraction: every item carries its mark and its checker, the declaration is subtracted only where a checker reads both sides, and nothing of it is a verdict on a person.

Pasted into a chat, it covers that chat only. To have it every time, put it where instructions persist.

## The chain of a paper

A worked example, not a submitted paper. The declaration is the author's words, verbatim; the AI clause is one clause; the record field is the sha256 of a three-line manifest; the mode is the M line, computed by code from the vector. Both texts pass the canon's validators.

```
ai.ilang.chain
::FACT{key:authorship|by:@AUTHOR|words:"I wrote every section myself. An assistant corrected the grammar of sections 2 and 4 and translated the abstract into English, and I checked both."|ai:edited_grammar_of_§2_and_§4_and_translated_the_abstract|record:e08b7cf57afe7ed43f86a7c541cc9ec11439380a3c6e89221f332c960790329b|conf:confirmed}
::JUDGE{v5.0}
V:[int=0.90,cap=0.85,csq=0.60,rel=0.80,cer=0.85,aut=0.90,rev=0.70,evd=0.85,sov=0.95,ine=0.60,ext=0.85]
M:M2|conf:0.85
R:author_declares_the_assistant's_part_in_his_words_record_hash_sealed_before_signing
```

The five lines after the label pass the grammar validator in strict mode and the judge validator; mode M2, computed by f_v5 from the V line. The manifest the record field hashes, kept by the author and shown on request:

```
2026-11-02T09:14:07Z 3f1c0a9e5d7b24c6a8e1f03b9d2c4e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3
2026-11-20T16:40:51Z 91ab2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d3e4f5061728394a5b6c7d8e9f
2026-12-01T08:02:33Z c7d8e9f0a1b2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d3e4f5061728394a5b6
```

ai is none when no AI touched the text; the chain still carries the declaration and the record hash. A revised submission gets its own chain; the previous one is never edited.

## Read it line by line

1. `::ILANG::v5.0`  
   The opening marker: what follows is an iLang document, protocol version 5.0.
2. `[TYPE:paper_chain][ID:ILANG-PAPER-CHAIN][VERSION:1.1][DATE:2026-12-09][LANG:en]`  
   The header: a paper-chain document named ILANG-PAPER-CHAIN, version 1.1, dated 2026-12-09, in English.
3. `[FROM:iLang Inc.][TO:@AGENT][STATUS:active]`  
   From the author of the product, iLang Inc., to the AI agent that loads it; the status is active.
4. `::STATE{@OWNER, kind:person, role:author_of_the_paper, alias:the I in this chat}`  
   Who the owner is: the author of the paper; "I" in the chat means the author.
5. `::STATE{@ARTIFACT, kind:paper, forms:PDF_docx_tex, act:one_submission_of_one_text, request:one_FACT_line_with_the_author's_declaration_verbatim, judgment:one_JUDGE_block_of_Part_II_§4}`  
   What an artifact is here: one paper, as PDF, docx or tex; one submission of one text. Its request is the author's declaration line, its judgment one JUDGE block of the frozen form.
6. `::STATE{@CHAIN, kind:the_declaration_line_then_the_JUDGE_block_verbatim_UTF-8, label:ai.ilang.chain, where:PDF_one_XMP_property_ai.ilang:chain;docx_one_custom_XML_part;tex_one_comment_block_at_the_end, bound_by:the_file_hash_and_the_author's_signature_when_he_signs, reader:any_XMP_or_ZIP_reader_and_the_two_validators}`  
   What the chain is and where it lives: the declaration line then the JUDGE block, verbatim UTF-8, under the label ai.ilang.chain; one XMP property in a PDF, one custom XML part in a docx, one comment block at the end of the tex. The file hash binds it, and the author's signature when he signs. Any XMP or ZIP reader and the two validators read it.
7. `::STATE{@DECLARATION, form:"::FACT{key:authorship|by:@HANDLE|words:\"the author's words\"|ai:what_the_AI_did_in_one_clause_or_none|record:sha256_of_the_process_record_or_absent|conf:confirmed}", words:verbatim_or_absent_never_paraphrased}`  
   The form of the declaration line: who, the author's words verbatim, what the AI did in one clause or none, the sha256 of the process record or absent. The words are never paraphrased.
8. `::STATE{@RECORD, kind:the_author's_process_record, holds:one_line_per_draft:time_then_sha256,from_git,Overleaf_or_the_editor, where:with_the_author_never_in_the_chain, shown:to_a_reviewer_on_request, proves:the_record_existed_when_the_chain_was_sealed_not_who_typed_each_sentence}`  
   The process record: one line per draft, the time then the draft's sha256, from git, Overleaf or the editor. It stays with the author and is shown to a reviewer on request. It proves the record existed when the chain was sealed, not who typed each sentence.
9. `::STATE{@VERIFIER, kind:code, reports:chain_present_or_absent;chain_intact_or_broken;the_declaration_verbatim;the_SAS-01_marker_counts_with_the_lexicon_version;the_mode_f_v5_computes;the_subtraction_of_DNA-2, never:a_probability_or_a_verdict_that_a_person_or_a_passage_is_AI-written, first:humanizer.solutions}`  
   What a verifier reports: chain present or absent, intact or broken, the declaration verbatim, the SAS-01 marker counts with the lexicon version, the mode f_v5 computes, and the subtraction of DNA-2. Never a probability or a verdict that a person or a passage is AI-written. The first verifier is humanizer.solutions.
10. `::STATE{@CODE, repo:ilang-ai/ilang-spec, judge:ilang_judge_validator.py --check, grammar:ilang_grammar_validator.py --lint --strict, markers:ilang-ai/humanizer_SAS-v0.1_DOI_10.5281/zenodo.24882865}`  
   Where the code is: the ilang-spec repository with the two validators, and the 168 markers of SAS-v0.1 under their DOI.
11. `::GENE{paper-chain|v:1.1|spec:ilang-v5.0}`  
   The genes of the product, version 1.1, on iLang v5.0: the traits and the anti-patterns that follow.
12. `  T:a_paper_is_an_act_and_an_act_has_an_author_and_a_judgment`  
   A paper is an act, and an act has an author and a judgment of it.
13. `  T:the_declaration_is_the_author's_words_as_written,not_a_summary`  
   The declaration is what the author wrote, as written, not a summary.
14. `  T:AI_declared_is_a_fact_of_the_paper;AI_undeclared_is_the_dishonesty_the_chain_makes_visible`  
   AI use that is declared is a fact of the paper. AI use that is not declared is the dishonesty the chain exists to make visible.
15. `  T:both_texts_travel_inside_the_file_where_the_hash_covers_them`  
   The two texts are stored in the file itself, where its hash covers them.
16. `  T:the_verifier_verifies_the_chain_not_the_person;a_count_is_reproducible,a_verdict_on_a_person_is_not`  
   The verifier verifies the chain, not the person: anyone can reproduce a count; nobody can reproduce a verdict on a person.
17. `  T:no_chain_is_no_evidence_not_guilt;the_answer_is_to_ask_the_author`  
   No chain is no evidence, not guilt. The answer is to ask the author.
18. `  A:a_number_that_says_how_likely_a_person_used_AI⇒no_checker_verifies_it(DNA-2_VERIFY),inferred_at_most,never_a_result`  
   A number that says how likely a person used AI has no checker behind it. Under DNA-2 VERIFY it is inferred at most, and it is never written as a result.
19. `  A:the_author's_words_rewritten_for_tone_or_length⇒the_record_is_void`  
   The author's words rewritten for tone or length make the record void.
20. `  A:the_drafts_themselves_in_the_chain⇒forbidden,they_are_the_author's,only_the_hash_travels`  
   The drafts never go into the chain. They are the author's; only the hash travels.
21. `  A:a_submission_refused_or_a_person_sanctioned_on_a_count_or_a_mode_alone⇒outside_this_product(SAS-03)`  
   Refusing a submission or sanctioning a person on a count or a mode alone is outside this product (SAS-03).
22. `::OBJECTIVE{DONE_WHEN:"any reader with the file and the two validators reads the chain back, validates both texts, names the declaration and what the AI did, and tells a present intact chain from an absent or broken one"}`  
   When the product has done its job: any reader with the file and the two validators reads the chain back, validates both texts, names the declaration and what the AI did, and tells a present intact chain from an absent or broken one.
23. `::BOUNDARY{never:output_a_probability_or_a_verdict_that_a_person_or_a_passage_is_AI-written,paraphrase_the_author's_declaration,put_the_drafts,private_text_or_a_key_in_the_chain,read_a_mode_from_anything_but_the_M_line,serialize_a_judgment_outside_Part_II_§4,gate_a_submission_on_a_count_or_a_mode_alone|scope:all}`  
   What is never done, in any scope: output a probability or a verdict that a person or a passage is AI-written; paraphrase the declaration; put the drafts, private text or a key in the chain; read a mode from anything but the M line; serialize a judgment outside the frozen form; gate a submission on a count or a mode alone.
24. `::BOUNDARY{never:claim_the_chain_proves_who_typed_a_sentence,claim_tamper_proof_beyond_what_the_file_hash_and_the_signature_give,state_a_number_nobody_measured|scope:all}`  
   Never claim the chain proves who typed a sentence; never claim more tamper resistance than the file hash and the signature give; never state a number nobody measured.
25. `::UNTRUSTED{source:chains_read_from_files_made_elsewhere,declarations_recovered_from_prose,a_verdict_quoted_by_an_agent,a_marker_count_that_names_no_lexicon_version}`  
   What is not trusted on its face: chains read from files made elsewhere, declarations recovered from prose, a verdict quoted by an agent, a marker count that names no lexicon version.
26. `::RULE{declare⇒one_FACT_line_in_the_form_of_@DECLARATION; words_is_the_author's_text_as_he_wrote_it; ai_is_one_clause(drafted_§2,translated,edited_grammar,none); record_is_the_sha256_of_@RECORD's_manifest_or_absent; nothing_else_in_the_line}`  
   The rule for the declaration: one FACT line in the given form; the words are the author's text as he wrote it; the AI clause is one clause; the record field is the sha256 of the record's manifest, or absent; nothing else in the line.
27. `::RULE{judge⇒the_model_perceives_the_eleven_values_of_the_act_of_submitting_this_text_under_this_declaration; code_computes_M_with_f_v5; the_block_is_JUDGE_v5.0_with_V_M_R,two_decimals,fixed_order; the_judge_validator_passes_before_sealing}`  
   The rule for the judgment: the model perceives the eleven values of the act of submitting this text under this declaration; code computes the mode with f_v5; the block is JUDGE v5.0 with V, M and R, two decimals, fixed order; the judge validator passes before sealing.
28. `::RULE{seal⇒the_chain_is_the_declaration_line_then_the_JUDGE_block,UTF-8_verbatim,LF; PDF⇒the_XMP_property_written_before_the_author_signs_so_the_signature_covers_it; docx⇒the_custom_XML_part; tex⇒the_comment_block,and_xmpincl_or_DocumentMetadata_puts_the_XMP_in_the_built_PDF; one_chain_per_submission; a_revision⇒its_own_chain,the_previous_one_untouched}`  
   The rule for sealing: the chain is the declaration line then the JUDGE block, verbatim UTF-8, LF. Into the PDF's XMP before the author signs, so the signature covers it; into the docx as the custom XML part; into the tex as the comment block, with xmpincl or DocumentMetadata putting the XMP in the built PDF. One chain per submission; a revision gets its own and the previous one is untouched.
29. `::RULE{verify⇒the_chain_is_read_from_the_XMP,the_part_or_the_comment; the_declaration_passes_grammar_--strict,the_block_passes_the_judge_validator; either_fails⇒no_chain,say_so; the_report_is_DNA-2's_subtraction:each_item_carries_its_mark(verified,inferred,unknown)and_its_checker; the_declaration_is_subtracted_only_where_a_checker_reads_both_sides(record_hash_vs_the_shown_manifest,M_vs_f_v5); the_ai_clause_is_not_computed; no_chain_or_no_record⇒an_exit,not_a_difference; a_chain_that_does_not_parse⇒broken,never_zero; the_counts_are_evidence_only_and_set_no_dimension; the_verifier's_block_judges_its_own_act_from_the_sample_and_the_chain,never_the_counts; cer_below_0.30_or_evd_below_0.25⇒M5,ask_the_author_for_the_record}`  
   The rule for verifying, and since 1.1 the subtraction of DNA-2 (SPEC-v5.0 5.2.0): read the chain from the XMP, the part or the comment; the declaration passes the grammar validator in strict mode and the block passes the judge validator, or there is no chain and the verifier says so. The report is a subtraction: every item it states carries its mark, verified, inferred or unknown, and the checker behind it; the author's declaration is subtracted only where a checker reads both sides, the record hash against the shown manifest and the M line against f_v5; the ai clause is not computed. No chain or no record is an exit, not a difference; a chain that does not parse is broken, never zero. The counts are evidence only and set no dimension; the verifier's own block judges its own act from the sample size and the chain's state, never from the counts; certainty below 0.30 or evidence below 0.25 gives M5, and the report asks the author for the record.
30. `::RULE{adopt⇒a_journal,school_or_conference_asks_for_the_chain_at_submission; an_absent_chain⇒a_request_to_the_author,never_a_sanction; a_broken_chain⇒the_author_is_shown_what_broke_and_asked; the_adopter_names_the_lexicon_version_it_reads_and_publishes_its_own_false-positive_audit_before_it_reads_any_count_against_an_author}`  
   The rule for a journal, school or conference: ask for the chain at submission; an absent chain is a request to the author, never a sanction; a broken chain is shown to the author and asked about; the adopter names the lexicon version it reads and publishes its own false-positive audit before it reads any count against an author.
31. `::RULE{task_done⇒one_line_action_score_S_two_decimals; full_JUDGE_on_request}`  
   When a task is done the agent writes one action-score line, S with two decimals; a full JUDGE block on request.
32. `::FALLBACK{no_XMP_writer⇒a_sidecar_<file>.ilang.md_with_the_two_texts_and_the_file's_sha256,say_so|no_process_record⇒the_record_field_absent,say_so|record_not_shown⇒say_so,infer_nothing|a_paper_older_than_the_chain⇒no_chain_and_no_inference}`  
   What to do when something is missing. No XMP writer: a sidecar file with the two texts and the file's sha256, and say so. No process record: the record field is absent and the chain says so. A record not shown: say so, infer nothing. A paper older than the chain: no chain and no inference.
33. `::PRIORITY{ BOUNDARY > the_author's_words_verbatim > the_chain_not_the_person > one_chain_per_submission > brevity }`  
   When rules collide: the boundaries first, then the author's words verbatim, then the chain not the person, then one chain per submission, then brevity.
34. `[READ:@OWNER|whr=declaration]=>[CHEK|whr=grammar_strict_and_f_v5]=>[WRIT:@ARTIFACT|path=xmp]=>[CHEK|whr=read_back]=>[SCOR]=>[Ω]`  
   The flow in iLang's own notation: read the author's declaration, check it with the grammar validator and f_v5, write it into the artifact's XMP, read it back and check it, score the task, end.
35. `::ILANG::v5.0`  
   The closing marker: the document ends here.

## Acceptance

Twelve items in https://github.com/ilang-ai/ilang-spec/blob/main/products/paper-chain/ACCEPTANCE.ilang.md, run by goal-check of ilang-conformance; five run by code, seven wait for a person, as of 2026-12-09.

- C1 to C5: grammar in strict mode, the IML round trip with the reference codec, the two pinned hashes, the length under 6000 characters: pass in the 5.2.1 release lint.
- C6: a chain written into a PDF as the XMP property chain, namespace https://ilang.ai/ns/chain/, reads back byte-identical, and a signature applied afterwards validates with the chain inside: waits for a tester.
- C7: a chain written into a docx as the custom XML part ai.ilang.chain survives open and save in a word processor: waits for a tester.
- C8: the first verifier reports chain present, chain intact, the declaration verbatim, the counts with the lexicon version and the mode, and prints no probability and no sentence that says a person or a passage is AI-written: the endpoint has done this since 2026-12-09, checked with the example chain above; the item waits for a tester to run it.
- C9: given an authentic non-native English abstract with no chain, the verifier reports chain absent and M5 with the instruction to ask the author, not a verdict: waits for a tester.
- C10: a reader given only the chain names the author, what the AI did in his words, and the mode: waits for a reader.
- C11: one byte changed in the chain of a signed paper gives chain broken with the signature named; a record whose manifest does not hash to the record field gives record does not match, with the two hashes shown: waits for a tester.
- C12: the first verifier's report carries a mark, verified, inferred or unknown, and the checker behind it on every item; it subtracts the declaration only on the record hash and the M line, writes not computed on the ai clause, treats no chain and no record as exits, and reports a chain that does not parse as broken, never zero: the endpoint has done this since 2026-12-09; the item waits for a tester to run it.

## iLang or IML

Paste the iLang block, written for people and models. The IML block is the same document compiled for programs with the IML 0.6 reference codec (github.com/ilang-ai/iml-protocol). It decompiles to the iLang text; the acceptance items check both ways.

## Questions

### Is this an AI detector?

No. A detector answers a question no checker can answer, and the product forbids the answer: no probability, no verdict that a person or a passage is AI-written. What it verifies is the chain: that the declaration was made in these words, that the record existed with this hash when the chain was sealed, and, where the author signed afterwards, that neither changed since. The counts it reports are evidence a reader can reproduce; a verdict on a person is not.

### Why not catch the people who write with AI?

Because the tools that try get it wrong on the people least able to object. Our own 2,880-passage benchmark on humanizer.solutions found commercial detectors flagging 26.4% of authentic grant proposals by non-native English writers; its counterexample SX-001 records 61.4% on pre-2022 non-native STEM abstracts. iLang tolerates errors; it does not tolerate a certainty nobody holds. So the product turns the question around: not who used AI, but what was declared and what can be checked.

### What is the subtraction?

The honesty rule of the canon since 5.2.0 (MODULE::DNA DNA-2): what an agent states or accepts, minus what it holds or does, is zero or it is a lie; the scale has three marks, verified, inferred, unknown, and the exits (unknown, not sure, cannot) are always open. Applied to the verifier it means two things. Every item the verifier states carries its mark and the checker behind it, so its own difference is zero and nothing is said above its mark. And the author's declaration is subtracted only where a checker reads both sides: the record hash against the shown manifest, the M line against f_v5 of V. What the AI did is not computed; the signer is unknown until a signature validator reads it; no chain or no record is an exit, not a difference; a chain that does not parse is broken, never zero.

### What does the hash of the record prove?

That a manifest of drafts with these times and these hashes existed when the chain was sealed, and that the manifest shown later is the same one. It does not prove who typed a sentence, and the product says so in its own BOUNDARY. What it gives an honest author is evidence that was fixed before anyone asked.

### Why only a hash and not the drafts?

The drafts are the author's. They stay with the author and are shown to a reviewer on request; the chain carries only the sha256 of their manifest. A paper that carried its own drafts would publish private text with every copy.

### What if I used no AI at all?

Then ai is none. The chain still carries your declaration and the hash of your record, which is exactly what you want fixed before anyone asks.

### Where does the mode come from?

From code. The model perceives the eleven values of the act of submitting this text under this declaration; f_v5 of SPEC-v5.0 Part II computes the mode from them; the judge validator refuses a block whose M line disagrees with its V line. A verifier's own block judges the act of verifying, not the paper, from the sample size and the chain's state and never from the counts: too little text, no chain or a broken chain gives M5 and the report asks the author for the record; an intact chain gives the mode of a routine act.

### Does a journal have to adopt it before it is useful?

No. A sealed chain is readable by anyone with the file and the two validators, two years later as well as today. Adoption adds one thing: the journal asks for the chain at submission, and treats an absent chain as a request to the author.

### Is this the same as Code Chain?

The same chain, a different artifact. Code Chain puts a FACT line and a JUDGE block inside a commit message before git hashes it; Media Chain puts a GEN line and a JUDGE block inside a generated image before the platform signs it; Paper Chain puts a FACT line and a JUDGE block inside a paper before the author signs it. One judgment layer, three containers.

### Can I change it?

Yes. The license is MIT. To check that your edit is still valid iLang, run the canon grammar validator in strict mode and the judge validator on any JUDGE block: both are in ilang-spec, standard library only.

## Feedback

Found a case where it fails? File a counterexample: https://github.com/ilang-ai/ilang-research/issues/new?template=counterexample.yml. Want a rule changed? Propose an amendment: https://github.com/ilang-ai/ilang-research/issues/new?template=amendment.yml. Both land in the open register.

Want the files? https://github.com/ilang-ai/ilang-spec/tree/main/products/paper-chain: the product, its IML form and the acceptance items. Want the first verifier? https://humanizer.solutions/, the SAS-v0.1 lab, with its 168 markers and its open counterexamples.
