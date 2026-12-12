import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function openDemo(t, { reducedMotion = false } = {}) {
  const dom = new JSDOM(html, { runScripts: 'outside-only' });
  const { window } = dom;
  t.after(() => window.close());
  const timers = new Map();
  let nextTimer = 1;
  window.setInterval = (callback) => {
    const id = nextTimer++;
    timers.set(id, callback);
    return id;
  };
  window.clearInterval = (id) => timers.delete(id);
  window.matchMedia = (query) => {
    assert.equal(query, '(prefers-reduced-motion: reduce)');
    return { matches: reducedMotion, addEventListener() {} };
  };

  const demoScript = window.document.querySelector('script[type="module"]');
  window.eval(demoScript.textContent);
  return {
    document: window.document,
    get: (id) => window.document.getElementById(id),
    parts: (selector) => Array.from(window.document.querySelectorAll(selector), (el) => el.textContent),
    tick: () => { for (const callback of timers.values()) callback(); },
    timerCount: () => timers.size,
  };
}

function assertReadyToShrink({ get, parts }) {
  assert.equal(get('shrink').hidden, false);
  assert.equal(get('shrink').disabled, false);
  assert.equal(get('placeholder').hidden, false);
  assert.equal(get('placeholder').textContent, 'Press Shrink to find the shortest recipe that still shows the bug');
  assert.equal(get('result-summary').hidden, true);
  assert.equal(get('short-count').textContent, '');
  assert.equal(get('short-result').hidden, true);
  assert.equal(get('replay-label').textContent, '');
  assert.equal(get('log').hidden, true);
  assert.equal(get('log').open, false);
  assert.equal(get('reset').hidden, true);
  assert.equal(get('after-grid').querySelectorAll('tbody td').length, 0);
  assert.equal(get('after-list').children.length, 0);
  assert.equal(get('before-list').children.length, 10);
  assert.deepEqual(parts('#before-list .step-status'), []);
}

function b2(demo, board) {
  return demo.get(board + '-grid').tBodies[0].rows[1].cells[2];
}

test('page opens with the whole recording and no reduced result', (t) => {
  const demo = openDemo(t);
  assertReadyToShrink(demo);
  assert.equal(demo.get('v1').checked, false);
  assert.equal(b2(demo, 'before').dataset.mismatch, 'true');
  assert.match(b2(demo, 'before').textContent, /B2, black, expected red/);
});

test('Shrink reveals the three-step recipe and B2 before the collapsed log', (t) => {
  const demo = openDemo(t);
  const { document, get, parts } = demo;
  get('shrink').click();

  assert.equal(get('result-summary').hidden, false);
  assert.equal(get('full-count').textContent, '10');
  assert.equal(get('short-count').textContent, '3 steps');
  assert.equal(get('outcome').textContent, 'same bug');
  assert.equal(document.activeElement, get('result-heading'));
  assert.equal(get('placeholder').hidden, true);
  assert.equal(get('short-result').hidden, false);
  assert.deepEqual(parts('#after-list .step-number'), ['1.', '2.', '3.']);
  assert.deepEqual(parts('#after-list .step-action'), ['Paint B2 red', 'Clear all', 'Undo']);
  assert.deepEqual(parts('#after-list .step-origin'), ['was step 4', 'was step 6', 'was step 7']);
  assert.equal(parts('#before-list .dropped').length, 7);
  assert.equal(parts('#after-list .step-reason').length, 3);
  assert.equal(get('replay-label').textContent, 'Replay these 3');
  assert.equal(get('replay').classList.contains('primary'), true);
  assert.match(b2(demo, 'after').textContent, /B2, black, expected red/);
  assert.match(get('after-caption').textContent, /B2 is the same bug in both runs; other cells may differ\./);
  assert.equal(get('log').hidden, false);
  assert.equal(get('log').open, false);
  assert.equal(get('after-list').compareDocumentPosition(get('log')), document.defaultView.Node.DOCUMENT_POSITION_FOLLOWING);

  get('log').open = true;
  assert.match(get('log-count').textContent, /^Check 1 of /);
  get('next').click();
  assert.match(get('log-count').textContent, /^Check 2 of /);
  get('previous').click();
  assert.match(get('log-count').textContent, /^Check 1 of /);
});

test('Replay these 3 walks the steps and reproduces the B2 Undo fault', (t) => {
  const demo = openDemo(t);
  const { get, tick, timerCount } = demo;
  get('shrink').click();
  get('replay').click();

  assert.equal(b2(demo, 'after').dataset.colour, 'white');
  tick();
  assert.equal(b2(demo, 'after').dataset.colour, 'red');
  assert.equal(get('after-list').children[0].getAttribute('aria-current'), 'step');
  tick();
  assert.equal(b2(demo, 'after').dataset.colour, 'white');
  tick();
  assert.equal(b2(demo, 'after').dataset.colour, 'black');
  assert.equal(b2(demo, 'after').dataset.mismatch, 'true');
  assert.match(b2(demo, 'after').textContent, /expected red/);
  assert.match(get('live').textContent, /Replay complete\. B2 · black instead of red\./);
  assert.equal(get('replay-label').textContent, 'Replay these 3');
  assert.equal(timerCount(), 0);
});

test('Reset clears the result and pending replay, and Shrink works again', (t) => {
  const demo = openDemo(t);
  const { document, get, tick, timerCount } = demo;
  get('shrink').click();
  get('log').open = true;
  get('next').click();
  get('replay').click();
  assert.equal(timerCount(), 1);

  get('reset').click();
  tick();
  assertReadyToShrink(demo);
  assert.equal(timerCount(), 0);
  assert.equal(document.activeElement, get('shrink'));
  get('shrink').click();
  assert.equal(get('after-list').children.length, 3);
  assert.equal(get('after-grid').tBodies.length, 1);
  assert.match(get('log-count').textContent, /^Check 1 of /);
});

test('v1 requires Shrink and returns the separate Redo fault', (t) => {
  const demo = openDemo(t);
  const { get, parts, tick } = demo;
  get('v1').click();
  assertReadyToShrink(demo);
  assert.match(get('mode-note').textContent, /171 of 300 benchmark recordings/);
  assert.match(get('before-caption').textContent, /black instead of red/);

  get('shrink').click();
  assert.equal(get('outcome').textContent, 'different bug');
  assert.deepEqual(parts('#after-list .step-action'), ['Fill blue', 'Undo', 'Redo']);
  assert.deepEqual(parts('#after-list .step-origin'), ['was step 8', 'was step 9', 'was step 10']);
  get('replay').click();
  tick();
  tick();
  tick();
  assert.match(b2(demo, 'after').textContent, /B2, black, expected blue/);
  assert.match(get('after-caption').textContent, /The short recipe shows the Redo bug/);

  get('reset').click();
  assertReadyToShrink(demo);
  assert.equal(get('v1').checked, true);
  get('shrink').click();
  get('v1').click();
  assertReadyToShrink(demo);
  get('shrink').click();
  assert.equal(get('outcome').textContent, 'same bug');
});

test('reduced motion shows the replay result immediately and keeps manual log navigation', (t) => {
  const demo = openDemo(t, { reducedMotion: true });
  const { get, timerCount } = demo;
  get('shrink').click();
  get('replay').click();
  assert.match(get('live').textContent, /Replay complete\. B2 · black instead of red\./);
  assert.equal(timerCount(), 0);
  assert.equal(get('play').hidden, true);
  get('log').open = true;
  get('next').click();
  assert.match(get('log-count').textContent, /^Check 2 of /);
});
