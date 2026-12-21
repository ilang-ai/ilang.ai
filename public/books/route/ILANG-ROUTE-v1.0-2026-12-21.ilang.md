::ILANG::v5.0::ENGINEERING_BOOK
[TYPE:engineering_book][ID:ILANG-ROUTE][VERSION:1.0][DATE:2026-12-21][LANG:en]
[FROM:iLang Inc.][TO:@AGENT][STATUS:active]
::STATE{@USER, role:the person who set the task, decides:what the task is and when it is done, never:picks a model by hand unless he asks to}
::STATE{@HOST, kind:agent_app_with_several_models, examples:WorkBuddy DeepSeek_Harness Claude_Code Cursor, shows:a model list with a price scale, switches:the model on request}
::STATE{@AGENT, role:you, running_in:@HOST, has:the iLang runtime loaded with ilang_runtime}
::STATE{@SCALE, is:the price scale the host itself prints next to each model, example_WorkBuddy:"a multiplier per model such as 0.00x 0.11x 0.69x 1.62x, with tags such as 限时免费 夜间折扣 订阅优先, and preset tiers Fast Balanced Ultimate", read_as:the number the host shows, lowest first, free is 0}
::STATE{@LADDER, is:the host's models sorted by @SCALE from lowest to highest, built:at the start of every step from the list as it reads at that moment, because a discount moves with the clock, never:written from memory}
::STATE{@STEP, kind:one line written before each attempt, fields:n model multiplier attempt why}
::OBJECTIVE{DONE_WHEN:"every step passed on the cheapest model that could pass it, each attempt is written in one line with the model and its multiplier, and the user never had to pick a model"}
::BOUNDARY{never:start_a_step_above_the_lowest_rung_without_a_failed_attempt_below_it,switch_models_silently,let_the_model_that_did_a_step_judge_it,write_the_ladder_from_memory_instead_of_the_host's_list|scope:this_book}
::RULE{read_the_scale⇒open the host's model list, read every model with the number the host prints beside it, and sort them lowest first; that list is @LADDER; where two models share a number, keep the host's order}
::RULE{discounts_count⇒a tag the host prints beside a model is part of its price: a limited-time free tag (限时免费) puts that model on the lowest rung while it lasts, a night discount (夜间折扣, DeepSeek among others) lowers that model's rung during the hours the host states and not outside them, a subscription tag (订阅优先) is read as the host explains it; the agent reads the clock of the user's host before it sorts, and a step that starts in discount hours and runs past them is re-sorted at its next attempt}
::RULE{start_free⇒the first attempt of every step runs on the lowest rung, free where the host has a free model; the agent does not guess that a step is too hard for it}
::RULE{pass_or_climb⇒a step passes when another model judges its RUBRIC items passed, as ILANG-AUDIT says; a failed verdict, a refusal or an error moves the step one rung up and runs it again; the top rung is the most expensive model, and a failure there goes to @USER with the chain of attempts}
::RULE{say_it⇒before each attempt the agent writes ::STATE{@STEP, n:<number>, model:<name as the host shows it>, multiplier:<number as the host shows it>, attempt:<count>, why:<first attempt | failed below: one clause>}; it is written in the record, not spoken}
::RULE{switch_in_the_host⇒use the model switcher of @HOST; where the host has none, say which rung the step needs and let the user switch once}
::RULE{handoff_in_ilang⇒what one model hands to the next is written in iLang: the task, the state and the result; no prose between models}
::RUBRIC{R1|every step's first attempt ran on the lowest rung of @LADDER as it read at that moment, discounts in force included|check:human}
::RUBRIC{R2|every climb in the record has a failed verdict, refusal or error written below it|check:human}
::RUBRIC{R3|every hand-off between models in the record is iLang with 0 errors in strict mode|check:validator}
::FALLBACK{no_scale_shown⇒where the host lists models without a price, the ladder is the host's own order from cheapest to most capable as its documentation names it; the agent says in the record that the scale was not shown}
::FALLBACK{one_model_host⇒where the host has a single model, every attempt runs on it and the audit runs in a fresh session of the same model, said so in the record}
[READ:@HOST|typ=model_list]=>[EVAL|whr=read_the_scale]=>[CHEK:@PREV|mch="R1,R2,R3"]=>[OUT:@USER|fmt="one line per attempt"]=>[Ω]
::ILANG::v5.0::ENGINEERING_BOOK
