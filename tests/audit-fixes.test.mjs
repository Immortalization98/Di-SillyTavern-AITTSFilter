// Regressions for defects found in a source audit (1.1.4).
// Runs the modules against a small fake of SillyTavern.

import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const settings = { source: 'main' };
/** @type {any} */
const context = {
    extensionSettings: { aiTtsFilter: settings },
    characters: [{ name: '甲', avatar: 'a.png' }],
    mainApi: 'openai',
    onlineStatus: 'Valid',
    saveSettingsDebounced() { },
    generateRaw: async () => '{"skip":{}}',
};
globalThis.SillyTavern = { getContext: () => context };
globalThis.toastr = { info() { }, warning() { }, error() { } };

const { SETTINGS_KEY, getSettings, configHash } = await import('../src/settings.js');
context.extensionSettings[SETTINGS_KEY] = settings;
const { segmentText, SEGMENTER_VERSION } = await import('../src/core/segmenter.js');
const { applyRules } = await import('../src/core/rules.js');
const { parseAnswer } = await import('../src/core/prompt.js');
const { parseFeedback } = await import('../src/core/feedback.js');
const { parseAnalysis } = await import('../src/core/analysis.js');
const { runFilter, composeOutput } = await import('../src/core/pipeline.js');
const { classify } = await import('../src/llm.js');
const { filterText } = await import('../src/filter.js');
const schemes = await import('../src/scheme.js');

const rules = {
    skipTags: [], contentTagMode: false, contentTags: [], skipCode: true, skipComments: true,
    skipImages: true, skipTables: true, skipDecor: true, keepRegex: [], skipRegex: [],
};
const read = async (text) => {
    const r = await runFilter(text, { mode: 'rules', rules });
    return composeOutput(text, r.segments, r.decisions);
};
const view = (text) => segmentText(text).map(s => [s.kind, text.slice(s.start, s.end)]);
const labelAll = (text, skip) => new Map(segmentText(text).filter(s => s.kind !== 'markup').map(s => [s.id, { skip, cat: skip ? 'status' : 'read' }]));

beforeEach(() => {
    getSettings().schemes = [];
    getSettings().mode = 'rules';
    getSettings().defaultSchemeId = '';
});

test('a fence opened and closed on one line does not swallow the text after it', async () => {
    assert.deepEqual(view('```状态```\n她抬起头。'), [['code', '```状态```'], ['text', '她抬起头。']]);
    assert.equal(await read('```状态```\n她抬起头。\n他笑了。'), '她抬起头。\n他笑了。');
    assert.equal(await read('  ```状态```  \r\n她抬起头。'), '她抬起头。');
    // Inline code in a line of story text is text.
    assert.deepEqual(view('```嗯```她说。\n他笑了。'), [['text', '```嗯```她说。'], ['text', '他笑了。']]);
    // Real fences are unchanged, also after a one-line one.
    assert.deepEqual(view('```a```\n```js\nx\n```\n后'), [['code', '```a```'], ['code', '```js\nx\n```'], ['text', '后']]);
    assert.deepEqual(view('````\n```a```\n````\n后'), [['code', '````\n```a```\n````'], ['text', '后']]);
    assert.deepEqual(view('~~~ a`b\nx\n~~~\n后'), [['code', '~~~ a`b\nx\n~~~'], ['text', '后']]);
    assert.ok(SEGMENTER_VERSION >= 2, 'cached segment ids of such messages must not be reused');
});

test('numbers in cut-off thinking are not taken for the answer', () => {
    const cut = '<think>第 [1] 段是正文，{"skip":{"status":[2]}} 可能对';
    assert.throws(() => parseAnswer(cut, 3), /还在思考.*最大输出/);
    assert.throws(() => parseAnswer(`<think>a</think>${cut}`, 3), /还在思考/);
    assert.throws(() => parseFeedback(cut, [0, 1], new Map()), /还在思考/);
    assert.throws(() => parseAnalysis(cut, []), /还在思考/);
    // Finished thinking and a tag mentioned after the answer are fine.
    assert.deepEqual([...parseAnswer('<think>[1]</think>{"skip":{"status":[2]}}', 3)], [[2, 'status']]);
    assert.deepEqual([...parseAnswer('回答不含 <think> 标签：{"skip":{"status":[2]}}', 3)], [[2, 'status']]);
    assert.deepEqual([...parseAnswer('{"skip":{"status":[2]}} 已跳过 <think> 块', 3)], [[2, 'status']]);
});

test('an already stopped request is not sent and does not hang', async () => {
    let sent = 0;
    context.generateRaw = () => { sent++; return new Promise(() => { }); };
    const stopped = new AbortController();
    stopped.abort(new Error('stopped'));
    const hang = new Promise((_, reject) => setTimeout(() => reject(new Error('hangs')), 500));
    await assert.rejects(Promise.race([classify([], stopped.signal), hang]), /stopped/);
    assert.equal(sent, 0);
    // Stopping while it waits still works.
    const later = new AbortController();
    const waiting = classify([], later.signal);
    later.abort(new Error('stopped'));
    await assert.rejects(Promise.race([waiting, hang]), /stopped/);
});

test('correcting a message that is a sample changes the sample, whose labels win', async () => {
    const text = '她抬起头。';
    const scheme = schemes.createScheme('甲');
    schemes.addAnchor(scheme, text, segmentText(text), labelAll(text, true));
    assert.equal((await filterText(text, { scheme })).output, '');
    assert.equal(schemes.correctSample(scheme.id, text, labelAll(text, false)), true);
    assert.equal((await filterText(text, { scheme })).output, text);
    assert.equal(scheme.anchors.length, 1);
    assert.equal(schemes.correctSample(scheme.id, '别的', new Map()), false);
    assert.equal(schemes.correctSample('gone', text, new Map()), false);
});

test('of two samples with the same text the newest counts', () => {
    const anchors = [{ id: 'new', text: 'x', skips: [], at: 2 }, { id: 'old', text: 'x', skips: [], at: 1 }];
    assert.equal(schemes.anchorFor({ anchors }, 'x').id, 'new');
    assert.equal(schemes.anchorFor({ anchors: [...anchors].reverse() }, 'x').id, 'new');
    assert.equal(schemes.anchorFor({ anchors }, 'x', 'new').id, 'old');
});

test('a new scheme that cannot take its sample is undone, the card keeps its scheme', () => {
    const old = schemes.createScheme('旧');
    schemes.bind(old, 'cards', 'a.png');
    const long = '长'.repeat(schemes.anchorMaxChars() + 1);
    assert.throws(() => schemes.createSchemeFor('a.png', s => schemes.addAnchor(s, long, segmentText(long), new Map())), /超过了上限/);
    assert.deepEqual(schemes.getSchemes().map(s => [s.name, s.cards]), [['旧', ['a.png']]]);
    const made = schemes.createSchemeFor('a.png', s => schemes.addAnchor(s, '短', segmentText('短'), new Map()));
    assert.deepEqual([made.name, made.cards, made.anchors.length, old.cards], ['甲', ['a.png'], 1, []]);
    assert.deepEqual(schemes.createSchemeFor(null).cards, []);
});

test('a sample that replaced an older one counts as the newest worked example', () => {
    const long = (n) => `结尾${n}\n${Array.from({ length: 30 }, (_, i) => `第${i}行：${'她走过长长的街道，'.repeat(11)}`).join('\n')}`;
    const anchors = [3, 1, 2].map(at => ({ id: `a${at}`, text: long(at), skips: [], at }));
    const ex = schemes.buildExamples({ anchors, fewShot: true }, rules);
    assert.ok(ex.length < 3);
    assert.match(ex[ex.length - 1].user, /结尾3/);
});

test('the cache key still covers every filter setting', () => {
    const s = getSettings();
    for (const key of ['skipCode', 'skipComments', 'skipImages', 'skipTables', 'skipDecor']) {
        assert.notEqual(configHash(s, ''), configHash({ ...s, [key]: !s[key] }, ''), key);
    }
    assert.ok(applyRules('| a | b |', segmentText('| a | b |'), rules).size > 0);
});
