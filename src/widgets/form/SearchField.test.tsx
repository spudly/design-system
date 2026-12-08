/**
 * Contract tests for spudly/design-system#562: `SearchField`
 * forwarded a caller's `onSubmitEditing` straight through its
 * rest props to the Tamagui Input, whose web build fires
 * `onSubmitEditing` from its Enter keydown handler without
 * checking IME composition — so a CJK user confirming a
 * composition candidate with Enter submitted the search
 * mid-typing (the AppShellPage header search, via AppTopBar,
 * and VerseSearchPage both pass a submit handler to this
 * field).
 *
 * The contract now mirrors TextField's shipped guard:
 * 1. `onSubmitEditing`, `onCompositionStart`, and
 *    `onCompositionEnd` are destructured OUT of the rest props,
 *    so none of them can reach the input unwrapped.
 * 2. On web, submit-editing is held while a composition is
 *    active AND for a 100 ms grace window after
 *    `compositionend` (Safari fires `compositionend` before the
 *    confirming Enter keydown, and Tamagui's submit event
 *    carries no isComposing to check). The window is measured
 *    on the monotonic `performance.now()` clock, seeded at
 *    -Infinity so no submit is held before any composition.
 * 3. The caller's own composition handlers are always invoked;
 *    on native they are forwarded unchanged and
 *    `onSubmitEditing` is wired to the same wrapper, whose
 *    guard condition is web-only (composition events do not
 *    exist on native).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import * as formControlsError from "../../../test/formControlsErrorShared.js";

const searchField = readCode("src/widgets/form/SearchField.tsx");
// The guard itself lives in the shared hook since the #587
// phase-2 dedupe; the field files only wire its handlers in.
const guard = readCode("src/views/shared/useImeCompositionGuard.ts");
const fieldShell = readCode("src/widgets/form/FieldShell.tsx");

void test("SearchField destructures the submit/composition handlers out of rest (#562)", () => {
  assert.match(searchField, /\n {4}onSubmitEditing,/);
  assert.match(searchField, /\n {4}onCompositionStart,/);
  assert.match(searchField, /\n {4}onCompositionEnd,/);
  assert.match(searchField, /from "tamagui"/);
  assert.match(guard, /\bisWeb\b/, "the guard is gated on the web platform flag");
});

void test("SearchField tracks composition state with a monotonic grace window (#562)", () => {
  assert.match(guard, /composingRef = useRef\(false\)/);
  assert.match(
    guard,
    /compositionEndedAtRef = useRef\(Number\.NEGATIVE_INFINITY\)/,
    "the grace clock must start at -Infinity so early submits are not held",
  );
  assert.match(
    guard,
    /compositionEndedAtRef\.current = performance\.now\(\)/,
    "composition end stamps the monotonic clock",
  );
});

void test("the submit wrapper suppresses only while composing or inside the grace window (#562)", () => {
  assert.match(
    guard,
    /isWeb &&\s*\(composingRef\.current \|\| performance\.now\(\) - compositionEndedAtRef\.current < 100\)/,
    "web-only suppression: composing flag OR <100 ms since compositionend",
  );
  assert.match(
    guard,
    /onSubmitEditing\?\.\(event\)/,
    "an ordinary Enter (no composition, outside the window) still reaches the caller",
  );
});

void test("the caller's composition handlers are always invoked (#562)", () => {
  assert.match(guard, /onCompositionStart\?\.\(event\)/);
  assert.match(guard, /onCompositionEnd\?\.\(event\)/);
});

void test("the guarded handlers are wired onto the inner input (#562)", () => {
  // The spread pair is built once in the shared guard hook
  // (#587 phase 2, tranche 10); the field only spreads it in.
  assert.match(
    guard,
    /onSubmitEditing \? \{ onSubmitEditing: handleSubmitEditing \} : \{\}/,
    "a caller-supplied submit handler is replaced by the guarded wrapper",
  );
  assert.match(
    guard,
    /isWeb\s*\?\s*\{\s*onCompositionStart: handlers\.handleCompositionStart,\s*onCompositionEnd: handlers\.handleCompositionEnd/,
    "on web the input gets the tracking composition handlers",
  );
  assert.match(
    guard,
    /\.\.\.\(guard\.onCompositionStart \? \{ onCompositionStart: guard\.onCompositionStart \} : \{\}\)/,
    "on native the caller's composition handlers forward unchanged",
  );
  assert.match(
    guard,
    /\.\.\.\(guard\.onCompositionEnd \? \{ onCompositionEnd: guard\.onCompositionEnd \} : \{\}\)/,
    "on native the caller's composition handlers forward unchanged",
  );
  assert.match(searchField, /\{\.\.\.submitEditingProps\}/);
  assert.match(searchField, /\{\.\.\.compositionProps\}/);
});

void test("SearchField defaults to search keyboard semantics, translated per platform (#994)", () => {
  // Both vocabularies are destructured out of rest, so neither
  // can reach the input untranslated through the rest spread.
  assert.match(searchField, /\n {4}enterKeyHint,/);
  assert.match(searchField, /\n {4}returnKeyType,/);
  // Web gets only enterKeyHint, native only returnKeyType, each
  // defaulting to "search"; a caller value in either vocabulary
  // wins over the default on both platforms.
  assert.match(
    searchField,
    /isWeb\s*\?\s*\{ enterKeyHint: enterKeyHint \?\? returnKeyType \?\? "search" \}\s*:\s*\{ returnKeyType: returnKeyType \?\? enterKeyHint \?\? "search" \}/,
    "the platform split defaults both vocabularies to search",
  );
  assert.match(searchField, /\{\.\.\.searchKeyboardProps\}/);
});

void test("SearchField passes its callbacks to the shared guard hook and binds the returned handlers (#587)", () => {
  // The guard call itself lives in FieldShell (#587 phase 3):
  // SearchField hands its callbacks to the shell, and the shell
  // passes them to the hook and binds the returned handlers.
  assert.match(
    searchField,
    /<FieldShell[\s\S]*?onCompositionStart=\{onCompositionStart\}[\s\S]*?onCompositionEnd=\{onCompositionEnd\}[\s\S]*?onSubmitEditing=\{onSubmitEditing\}/,
    "the field's own callbacks go into the shell",
  );
  assert.match(
    fieldShell,
    /const guard = useImeCompositionGuard\(\{\s*onCompositionStart,\s*onCompositionEnd,\s*onSubmitEditing,\s*\}\);/,
    "the shell passes the callbacks to the hook and the guarded prop spreads come back out",
  );
});

void test("SSR: SearchField gains the same Alert error treatment (#804)", async () => {
  const { loadRuntime, renderToHtml, assertAlertError } = formControlsError;
  const { SearchField } = await loadRuntime();
  const html = await renderToHtml(
    <SearchField
      id="search"
      label="Search"
      value=""
      onChangeText={() => null}
      error="Enter a term."
    />,
  );
  assertAlertError(html, "Enter a term.", "SearchField");
  assert.ok(html.includes('aria-invalid="true"'), "SearchField: the input reports the error state");
  assert.ok(
    html.includes('aria-describedby="search-error"'),
    "SearchField: the input describes itself by the error id",
  );
});
