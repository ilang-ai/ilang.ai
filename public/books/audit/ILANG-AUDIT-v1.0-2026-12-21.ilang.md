::ILANG::v5.0::ENGINEERING_BOOK
[TYPE:engineering_book][ID:ILANG-AUDIT][VERSION:1.0][DATE:2026-12-21][LANG:en]
[FROM:iLang Inc.][TO:@AGENT][STATUS:active]
::STATE{@USER, role:the person who set the task, writes_or_approves:the RUBRIC of the task, decides:what done means}
::STATE{@DOER, kind:model, does:one step at a time, never:confirms its own step}
::STATE{@AUDITOR, kind:model, is:a different model from @DOER, sees:the task of the step the RUBRIC and the output only, not the reasoning of the worker}
::STATE{@ARBITER, kind:model, is:a third model, used:only when worker and auditor disagree on a step that changes state}
::STATE{@HOST, kind:agent_app_with_several_models, offers:a model switcher}
::OBJECTIVE{DONE_WHEN:"every step passed its RUBRIC items in the verdict of the auditor before the next step began, the verdicts are in the record as JUDGE blocks, and no step was passed by the model that ran it"}
::BOUNDARY{never:audit_your_own_step,pass_an_item_by_guess,skip_the_verdict_to_save_time,change_the_RUBRIC_without_the_user|scope:this_book}
::RULE{rubric_first⇒a step without RUBRIC items is not started; the items come from the words of @USER or his approval, as MODULE::DNA DNA-1 ACCEPT says}
::RULE{switch_to_audit⇒after the output of the worker, switch @HOST to another model and give it the task, the RUBRIC and the output in iLang; it returns one verdict per item, pass or fail, with the logic in one sentence}
::RULE{fail_stops⇒a failed item sends the step back to the worker with the sentence of the auditor; a second failure on the same logic is a loop and goes to @USER, as MODULE::ROUTING LOOP says}
::RULE{arbiter⇒where the step changes state the user cannot roll back and worker and auditor disagree, a third model decides from the same three inputs; its verdict stands}
::RULE{record⇒each verdict is a ::JUDGE{v5.0} block in the record, checkable by ilang_judge_validator; the chain of blocks is the audit trail}
::RULE{in_ilang⇒everything that passes between worker, auditor and arbiter is iLang; prose is for @USER}
::RUBRIC{R1|every step has a verdict block from a model other than its worker|check:human}
::RUBRIC{R2|every verdict block passes ilang_judge_validator|check:validator}
::RUBRIC{R3|no RUBRIC item was changed without the word of @USER|check:human}
::FALLBACK{one_model_host⇒audit in a fresh session of the same model with only the three inputs; say so in the record}
[READ:@TASK|typ=rubric]=>[EVAL|whr=rubric_first]=>[CHEK:@PREV|mch="R1,R2,R3"]=>[OUT:@USER|fmt="verdict per step"]=>[Ω]
::ILANG::v5.0::ENGINEERING_BOOK
