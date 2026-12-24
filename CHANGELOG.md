# Changelog / 更新日志

## 1.1.5 — 2026-12-24

- Fixed: when the model wrote about the parts before its answer ("[1] is story text, …"), such a number was taken for the whole answer, so the wrong part was skipped and the result remembered. The answer itself is now used (also for feedback); if there is none, it counts as a failed answer.
  修复：模型在给出答案前先说明各段内容（比如“[1] 是正文，……”）时，这个编号会被当成答案，结果跳错段落，还会被记住。现在会用真正的答案（提意见也一样）；找不到答案时按出错处理。
- Fixed: "采用" after the AI analysis cleared your own format note when the model gave none, and replaced all rules confirmed earlier, including those from feedback ("固化"). It now adds to them.
  修复：AI 分析后点“采用”时，如果模型没有给出格式说明，你自己写的说明会被清空；以前确认过的规则（包括“固化”得来的）也会被整批替换。现在只会补充，不会清掉原有的。
- Fixed: rules adopted after a sample had been relabelled were not checked against the new labels. They now are, and those that would drop text that is read are switched off.
  修复：分析之后又改了样例标注再点“采用”，规则没有按新标注重新检查。现在会检查，会误删正文的规则自动关闭并提示。
- Fixed: a new message arriving while a manual narration was still being filtered could start to be read and then be cut off. The automatic narration now waits for the manual one.
  修复：手动朗读还在过滤时来了新消息，自动朗读可能抢先开口，随后又被打断。现在自动朗读会等手动的先读。

## 1.1.4 — 2026-12-19

- Fixed: a line such as `` ```status``` `` (a code block opened and closed on one line) made the filter skip everything after it, so the story text was silently not read. Only that line is now treated as code.
  修复：消息里有一行写成 `` ```状态``` ``（同一行开头和结尾都是三个反引号）时，它后面的内容全部被当成代码跳过，正文不出声也没有提示。现在只把这一行当作代码。
- Fixed: when a thinking model ran out of output while still thinking, a number in its reasoning such as `[1]` could be taken for the answer, and the wrong result was remembered. This now counts as a failed answer, with the hint to raise the max output. The same goes for AI analysis and feedback.
  修复：思考模型还没想完就用光输出额度时，思考里的编号（比如 `[1]`）会被当成答案，错误结果还会被记住。现在按出错处理，并提示调高“最大输出”。AI 分析和提意见也一样。
- Fixed: with the main API as the filtering model, stopping at the wrong moment could still send the request, and the automatic narration waited for its answer, without a timeout.
  修复：用主 API 过滤时，如果停止得不巧，请求仍会发出，自动朗读会一直等它回答，超时也不起作用。
- Fixed: correcting a message that is a sample of its format scheme had no lasting effect, since the sample's old labels win. The sample is now updated; adding the same text again updates it too instead of making a second copy.
  修复：消息已经是格式方案的样例时，纠错后“按此朗读并记住”不起作用，因为样例的旧标注优先。现在会同时更新样例；再次加入同一段原文也是更新，不会多出一份。
- Fixed: when a sample was too long for a new scheme, an empty scheme was left behind and the character card lost its binding. Both are now undone.
  修复：把超长消息加入“新建方案”失败时，会留下一个空方案，角色卡原来的绑定也会丢失。现在会撤销。
- Fixed: with "附带样例" on, a sample that replaced an older one could be left out first instead of last when the samples were too long in total.
  修复：打开“附带样例”、样例总长超限时，替换进来的新样例可能反而最先被舍弃。
- Remembered results are computed again once after this update. Corrections kept only with "按此朗读并记住" must be made again; samples, schemes and settings are kept.
  更新后，以前记住的过滤结果会重新计算一次。只用“按此朗读并记住”保存的纠错需要重新做；样例、格式方案和设置都保留。

## 1.1.3 — 2026-11-16

- Fixed: with a slow speech service, the pieces of a long text could be read out of order. A piece whose speech had not come back after 20 s counted as done, so the next one was handed over; SillyTavern's TTS resets playback for it but does not cancel the request in flight, whose audio then arrived later. Now the next piece follows only once the previous one's speech has come back (waiting up to 100 s); if it never does, the rest is not read and a notice says so. The automatic narration waits the same way before the next message.
  修复：语音服务较慢时，长文字分成的几段可能乱序朗读。以前一段的语音 20 秒没回来就当作读完了，于是交出下一段；酒馆的朗读会为它重置播放，却不会取消还在请求中的上一段，那段的音频晚些回来照样会播。现在要等上一段的语音回来才交下一段（最多等 100 秒）；一直没回来时，后面的段不再朗读，并会提示。自动朗读在读下一条消息前也一样等待。

## 1.1.2 — 2026-11-16

- The **trial run** (试运行) in the panel gets **纠错** and **提意见** under its result. They open the preview's correction and feedback for the pasted text, so a message the filter got wrong can be corrected there and kept as a sample (anchor) of a format scheme, or turned into rules ("固化"). The format scheme is the one a message of the open chat would use; another one can be chosen when saving.
  面板里的 **试运行** 结果下面新增 **纠错** 和 **提意见**，打开和预览里一样的纠错和意见修正。过滤有疏漏的消息可以贴到这里改正，存成格式方案的样例（锚点），或者总结成规则（“固化”）。格式方案用当前打开的聊天里的消息会用的那个，保存时也可以改选。
- Fixed: the preview showed "提意见" twice, and one tap opened the feedback twice.
  修复：预览里的“提意见”按钮显示了两个，点一次会打开两遍意见修正。

## 1.1.1 — 2026-11-16

- Fixed: 1.1.0 did not load at all (a duplicate import in `src/index.js` stopped the whole extension with a syntax error). A new test now checks that every module parses and that every imported name exists.
  修复：1.1.0 完全加载不起来（`src/index.js` 里有一行重复的导入，整个扩展因语法错误停止）。新加的测试会检查每个模块都能解析、导入的名字都存在。
- Fixed: long text failed with a server error (500) when SillyTavern's TTS option "Narrate by paragraphs" was off, as the whole text went to the speech service in one request and was over its length limit. Text is now handed over in pieces of at most 1000 characters (cut between lines, else at sentence ends), each after the previous one has been played; with the option on, it is handed over at once as before, only over-long lines are broken. Stopping the playback or a new narration also stops the remaining pieces; automatic narration waits until a long manual one is done.
  修复：酒馆 TTS 设置里没勾选“Narrate by paragraphs”时，长文字会报服务器错误（500）：整段文字一次发给语音服务，超过了它的长度上限。现在会分成每段最多 1000 字交出去（在换行处断开，不行就在句末断开），上一段播完再交下一段；勾选了这个选项时仍然一次交出，只把过长的行断开。停止播放或开始新的朗读时，剩下的段也不再朗读；自动朗读会等手动的长文读完再开始。
- Fixed: a message without story text (only status, variables and choices) failed with "模型要跳过发给它的全部内容，视为异常" and was then read with the rules only, code and all. When the model tells at least two kinds of content apart (for example status and code), skipping all of it is now accepted and nothing is read; "skip everything" with a single kind or none is still treated as a broken answer.
  修复：没有正文的消息（只有状态栏、变量和选项）会报“模型要跳过发给它的全部内容，视为异常”，然后只按规则朗读，连代码一起读出来。现在模型分出了至少两种内容（比如状态栏和代码）时，就接受全部跳过，什么都不读；只给一种内容或不说明内容就要求全部跳过的，仍然当作模型答错。

## 1.1.0 — 2026-11-12

- **Feedback correction** in the preview ("提意见"), carried over from the successor extension AI Voice: say in a sentence or two what the filter got wrong, and tap parts if you like. One request to the filtering model answers which parts of this message change, rules of the scheme's fixed shapes that would decide such parts from now on, and a line for the format note. Every rule is checked first: it must hit this message and must not drop anything that is read, here or in the scheme's other samples. You see the changes, can adjust them, and choose what to keep; only then is the message read and remembered, added to (or updated in) a format scheme as a sample, and the chosen rules and note saved. Rules learned this way can be switched off one by one in the scheme. The opinion and the message are sent to the filtering model's provider. Two kinds: **solidify** (described above: rules and a note for the scheme) and **add as sample** (only this message is corrected, then kept as a sample — an anchor — of the scheme; no rules or note are added, and the scheme's "附带样例" can be switched on so new messages are filtered with the samples as examples). The kind chosen last is remembered on the device.
  **意见修正**（预览里的“提意见”，从后继扩展 AI Voice 移植）：用一两句话说过滤哪里不对，也可以顺手点几段。过滤模型一次回答三样东西：这条消息哪些片段要改，以后能自动判定同类内容的规则（只能是格式方案现有的几种），以及一句格式说明。每条规则都先检查：必须在这条消息里命中，而且不能删掉这条消息和方案其他样例里要读的内容。你看过改动、可以再调整、选好要保留哪些之后，才会朗读并记住这条消息，把它作为样例加入（或更新）格式方案，并保存选中的规则和说明。这样学到的规则在方案里可以逐条关掉。意见和这条消息会发给过滤模型的服务商。分两种：**固化**（就是上面说的，存成方案的规则和说明）和 **补充样例**（只改这条消息，改好后存为方案的样例，也就是锚点；不新增规则和说明，可以顺手打开方案的“附带样例”，让新消息过滤时参考样例）。上次选的方式记在本设备上。

## 1.0.2 — 2026-11-10

- The default max output is now 8,192 tokens (was 1,024). Thinking models count their reasoning against it, and 1,024 was often used up before any answer, so AI analysis and filtering failed. Settings still on the old 1,024 default are raised once; any other value you set is kept.
  “最大输出”默认改为 8192（原来 1024）。思考模型的思考也算在里面，1024 常常在给出正文前就用完了，AI 分析和过滤因此失败。仍是旧默认值 1024 的设置会自动升级一次；你改过的其他值保持不变。
- The default timeout is now 60 seconds (was 30), since thinking models take longer to answer. Settings still on the old 30 are raised once.
  默认超时改为 60 秒（原来 30 秒），思考模型回答得更慢。仍是旧默认值 30 的设置会自动升级一次。
- When the answer is empty or cut off, the error now says so and points to the max output setting, instead of only "no JSON in the answer".
  回答为空或被截断时，报错会直接说明，并提示调高“最大输出”，不再只显示“模型回答里没有 JSON”。

## 1.0.1 — 2026-11-10

- The length limit for a sample's original text is now a setting (default 50,000 characters, up to 200,000); 6,000 was too low for messages with CSS beautification.
  样例原文的字数上限改为可调的设置（默认 5 万字，最多 20 万）；原来的 6000 字放不下带 CSS 美化的消息。
- AI analysis collapses long "not read" blocks (for example a whole `<style>` block) into one line with a count, so long samples stay cheap to analyse.
  AI 分析时，把连续的“不读”长块（比如整段 `<style>`）合并成一行并注明段数，长样例也不会多花很多字数。

## 1.0.0 — 2026-11-10

First release. / 首个版本。

- Filters thinking, calculation, status, option, memory and variable blocks out of a message before SillyTavern's built-in TTS reads it; deletion only, the chat is never modified.
  在酒馆自带朗读之前去掉思考、计算、状态、选项、记忆、变量等结构块；只删不改，不修改聊天。
- Rules plus a model that only returns segment numbers; custom OpenAI-compatible endpoint (key kept in SillyTavern's secret store), Connection Manager profile, chat connection, or rules only.
  规则加模型，模型只返回片段编号；过滤模型可用自定义接口（密钥存在酒馆密钥库）、连接配置、聊天连接，或只用规则。
- Manual narration (narrate button takeover, wand menu, slash commands), optional automatic narration with a queue, preview with correction mode, per-device cache without chat text.
  手动朗读（接管朗读按钮、魔杖菜单、斜杠命令），可选的自动朗读与排队，带纠错模式的预览，不存原文的本机缓存。
- Format schemes: samples (original + 正文, tolerant of words hidden by display regex), learned fixed-shape rules, one-off AI analysis, optional worked examples, back-test; bound to character cards or presets.
  格式方案：样例（原文 + 正文，容忍显示正则隐藏的字）、自动学出的固定形式规则、一次性 AI 分析、可选的附带样例、回测；可绑定角色卡或预设。
- Tested with SillyTavern 1.19.0; unit tests on Node 20 / 22 / 24.
  已在 SillyTavern 1.19.0 上测试；单元测试覆盖 Node 20 / 22 / 24。
