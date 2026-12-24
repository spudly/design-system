/* eslint-disable max-lines -- single cohesive overlay component (portal, focus handling, and render in one definition); splitting it would scatter one component across files (#902 T4) */
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Dialog as TamaguiDialog, isWeb, styled } from "tamagui";
import type { TamaguiElement } from "tamagui";

import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/tokens.js";
import {
  ModalLayerContext,
  isActiveModalLayer,
  registerModalLayer,
  registeredModalFrames,
  registeredModalRoots,
  unregisterModalLayer,
} from "../modalRegistry.js";
import type { ModalLayer } from "../modalRegistry.js";
import { Text } from "../data/Text.js";

const StyledOverlay = styled(TamaguiDialog.Overlay, {
  name: "DialogOverlay",

  backgroundColor: tokens.colors.gray.gray10,
  opacity: 0.5,
});

const StyledContent = styled(TamaguiDialog.Content, {
  name: "DialogContent",

  backgroundColor: "$surface",
  borderRadius: "$radiusLg",
  padding: tokens.spacing[5],
  width: "90%",
  maxWidth: 400,
});

export type DialogProps = {
  /** Whether the dialog is currently shown. Controlled — pair with `onOpenChange`. */
  open: boolean;
  /** Called with the next open state when the dialog asks to open or close (dismiss, action, or programmatic change). */
  onOpenChange: (open: boolean) => void;
  /** The dialog's heading text; it is also the dialog's accessible name. */
  title: string;
  /** Supporting text under the title explaining what the dialog is asking or confirming. */
  description?: string;
  /** The dialog's body content, rendered between the description and the footer actions. */
  children: ReactNode;
  /** Optional footer row of buttons (the app composes these). */
  actions?: ReactNode;
};

/**
 * Modal dialog wrapping Tamagui's Dialog (focus trap, Escape-to-close, and
 * overlay dismissal come from the primitive). Controlled via
 * `open`/`onOpenChange`; the app renders its own trigger element and calls
 * `onOpenChange(true)`. The title uses proper heading semantics.
 *
 * Focus restoration (#385): the dialog has no trigger element of its own —
 * the host renders the trigger and flips `open` — and Tamagui cancels its
 * fallback focus restoration while trying to focus that missing trigger, so
 * without help a dismissed dialog leaves keyboard focus nowhere and the user
 * must navigate back through the page to the control that opened it. On web
 * the dialog therefore tracks the element that most recently held focus
 * outside the dialog and returns focus to it on close (and on unmount
 * while open), when that element is still in the document and focusable.
 * The tracker reads the current active element rather than a focus
 * event's target, which can be stale after a synchronous focus
 * redirect nested inside another element's focus handling, and a
 * focus event observed with focus on the body clears the candidate
 * (a nested blur left no control holding focus).
 * A tracked element that loses focus to the body while the dialog is
 * closed stops being a candidate (focus history alone is not an
 * opener) — including when that blur and a programmatic opening land
 * in the same task: the blur is recorded as it happens and consumed
 * by the opening commit, so racing the open does not forgive it; a
 * successful restore retains its target (an already-
 * focused opener emits no focusin to re-track it), and the deferred
 * re-asserts a restore schedules are generation-guarded so
 * a newer restore, a reopening, or intervening focus activity retires
 * them instead of letting a stale retry focus the wrong control. A
 * restore also yields to focus a host deliberately placed on a control
 * outside the dialog in the closing commit itself.
 * The mechanism is this component's own (see the effects below): an
 * earlier version rode the primitive's autofocus events, which manual
 * Storybook QA on PR #386 showed do not restore focus in the shipped
 * build. On native there is no DOM focus to restore.
 */
type ElementRef = { current: HTMLElement | null };
type ContentRef = { current: TamaguiElement | null };

// Respect focus a host deliberately placed in the closing
// commit: if focus already rests on a real control outside
// this dialog — an autoFocus input the host mounted as it
// closed the dialog, say — that placement wins over returning
// focus to the opener. Focus inside the dialog's own content
// or portal frame is not such a placement: it is where the
// trap left focus, and the restore proceeds as usual. This
// runs BEFORE the target-validity guard in performRestoreFocus:
// a missing or detached opener must not discard the host's
// placement, whose own focusin was ignored while the dialog was
// still open — dropping it would leave a reopening from that
// still-focused control with no restore target at all
// (Copilot review on PR #386, head b298361). Returns true when
// the restore yielded to (and retained) that control.
function retainYieldedControl(
  contentRef: ContentRef,
  restoreTarget: HTMLElement | null,
  restoreTargetRef: ElementRef,
): boolean {
  const activeElement = document.activeElement as HTMLElement | null;
  if (!activeElement || activeElement === document.body || activeElement === restoreTarget) {
    return false;
  }
  const content = contentRef.current as unknown as HTMLElement | null;
  const frame =
    content && typeof content.closest === "function" ? content.closest("dialog") : null;
  const insideOwnDialog = Boolean(
    // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- boolean containment disjunction; ?? does not apply to booleans.
    (content && typeof content.contains === "function" && content.contains(activeElement)) ||
    (frame?.contains(activeElement)),
  );
  if (insideOwnDialog) {
    return false;
  }
  // Retain the yielded-to control as the restore target: it
  // holds focus now, outside the dialog, and if it reopens
  // this dialog without a focus change there is no focusin
  // to name it — the next dismissal returns to it just as
  // if it had been tracked all along.
  restoreTargetRef.current = activeElement;
  return true;
}

// Re-assert a restore on a deferred tick: an overlay-click
// dismissal's own pointer sequence resets focus to the body
// AFTER the restore runs (manual QA on PR #386: Cancel/Delete/
// Escape restored, overlay click did not). The re-assert fires
// only while focus sits on the body, so it never steals focus
// from a control the user has actually moved to in the meantime.
type RestoreReassertArgs = {
  restoreTarget: HTMLElement;
  restoreGen: number;
  restoreTargetRef: ElementRef;
  restoreGenRef: { current: number };
  reassertRafRef: { current: number | null };
  reassertTimerRef: { current: ReturnType<typeof setTimeout> | null };
};

function scheduleRestoreReassert(args: RestoreReassertArgs) {
  const { restoreTarget, restoreGen, restoreTargetRef, restoreGenRef } = args;
  const { reassertRafRef, reassertTimerRef } = args;
  const reassert = () => {
    if (restoreGenRef.current !== restoreGen) {
      return;
    }
    if (document.activeElement === document.body && document.contains(restoreTarget)) {
      restoreTarget.focus();
    }
  };
  reassertRafRef.current = requestAnimationFrame(reassert);
  reassertTimerRef.current = setTimeout(() => {
    // The long retry must not reclaim a target the staleness
    // check has since retired — an intentional blur of the
    // restored opener after the animation-frame retry (focus
    // to the body, target cleared) means focus was
    // deliberately surrendered, and refocusing would steal it
    // back. The overlay's own focus reset is unaffected: the
    // frame retry's recovery re-tracks the opener through its
    // focusin, so the target matches again by the time this
    // runs (Copilot review on PR #386, head b298361).
    if (restoreTargetRef.current !== restoreTarget) {
      return;
    }
    reassert();
  }, 350);
}

// Restore helper: focus the tracked element if it is still in
// the document and focusable, and clear the target either way
// so a later open tracks fresh. A restore scheduled from
// unmount schedules NO re-asserts: teardown has removed the
// focus listener whose intervening-activity check is what
// retires a stale retry, so a retry scheduled then could steal
// focus back after the user has moved on (Copilot review on
// PR #386, head aeea1fb).
type RestoreFocusRefs = {
  contentRef: ContentRef;
  restoreTargetRef: ElementRef;
  unmountRestoreRef: { current: boolean };
  restoreGenRef: { current: number };
  lastRestoreTargetRef: ElementRef;
  reassertRafRef: { current: number | null };
  reassertTimerRef: { current: ReturnType<typeof setTimeout> | null };
};

function performRestoreFocus(refs: RestoreFocusRefs) {
  const { contentRef, restoreTargetRef, unmountRestoreRef, restoreGenRef } = refs;
  const { lastRestoreTargetRef, reassertRafRef, reassertTimerRef } = refs;
  const fromUnmount = unmountRestoreRef.current;
  unmountRestoreRef.current = false;
  const restoreTarget = restoreTargetRef.current;
  restoreTargetRef.current = null;
  // Every restore supersedes the deferred re-asserts of any
  // earlier one: with overlapping dismissals (close, reopen,
  // close again) a stale retry must never focus an opener a
  // newer close has already replaced, so the re-asserts carry
  // this restore's generation and no-op once it moves on.
  const restoreGen = ++restoreGenRef.current;
  lastRestoreTargetRef.current = restoreTarget;
  if (!isWeb || typeof document === "undefined") {
    return;
  }
  if (retainYieldedControl(contentRef, restoreTarget, restoreTargetRef)) {
    return;
  }
  if (!restoreTarget || !document.contains(restoreTarget) || typeof restoreTarget.focus !== "function") {
    return;
  }
  // Retain the target BEFORE focusing it: when the element
  // already held focus at close time (a host focused the opener
  // itself in the closing commit), focus() emits no focusin, so
  // nothing else would repopulate the tracker — and a reopening
  // from that still-focused opener, again with no focus change
  // to track, would dismiss to the body. Retaining first also
  // lets a synchronous focus redirection supersede it: if a host
  // focus handler moves focus from the opener to another control
  // during focus(), that control's focusin re-tracks it as the
  // target, and a reopening from it dismisses back to it rather
  // than to the opener (Copilot review on PR #386, head
  // 47ca297). Retention is safe alongside the staleness rule: if
  // the retained element later loses focus to the body while
  // closed, the focusout check retires it as usual.
  restoreTargetRef.current = restoreTarget;
  restoreTarget.focus();
  if (!fromUnmount) {
    scheduleRestoreReassert({ restoreTarget, restoreGen, restoreTargetRef, restoreGenRef, reassertRafRef, reassertTimerRef });
  }
}

// Track the restore target from real focus events (web): a
// `focusin` anywhere outside the dialog's own content names the
// element focus would return to — in practice the control the
// user last used, which is the opener when they open the dialog
// from it. The body is not a useful target (a programmatically
// opened dialog), so it is ignored. A negative-tabIndex element
// is NOT excluded: it cannot be tabbed to, but a host can focus
// it programmatically and open the dialog from it, and it can
// receive focus() on the way back.
type TrackRestoreTargetArgs = {
  target: HTMLElement | null;
  contentRef: ContentRef;
  restoreTargetRef: ElementRef;
  blurredTargetRef: ElementRef;
};

function trackRestoreTarget(args: TrackRestoreTargetArgs) {
  const { target, contentRef, restoreTargetRef, blurredTargetRef } = args;
  if (!target || target === document.body) {
    return;
  }
  const content = contentRef.current as unknown as HTMLElement | null;
  if (content && typeof content.contains === "function" && content.contains(target)) {
    return;
  }
  // The portal frame itself (the native <dialog> element the
  // primitive renders the portal into) and everything else in
  // it — the overlay, the focus-scope wrapper — are this
  // dialog's own chrome, not the opener: the frame can receive
  // focus when the primitive shows it, and when the dialog has
  // no focusable descendants the focus scope lands focus on its
  // own wrapper inside the frame. Tracking any of those would
  // replace the opener with an element that unmounts on close
  // (manual QA on PR #386: the no-actions dialog lost its
  // restore target this way while the with-actions one, whose
  // focus lands inside the content, did not).
  const frame =
    content && typeof content.closest === "function" ? content.closest("dialog") : null;
  if (frame && (target === frame || frame.contains(target))) {
    return;
  }
  // A fresh (re)focus supersedes any recorded blur of an older
  // target: the record names a candidate this focus replaces.
  blurredTargetRef.current = null;
  restoreTargetRef.current = target;
}

type DialogFocusInRefs = {
  openRef: { current: boolean };
  contentRef: ContentRef;
  restoreTargetRef: ElementRef;
  blurredTargetRef: ElementRef;
  lastRestoreTargetRef: ElementRef;
  restoreGenRef: { current: number };
};

function handleDialogFocusIn(refs: DialogFocusInRefs) {
  const { openRef, contentRef, restoreTargetRef, blurredTargetRef } = refs;
  const { lastRestoreTargetRef, restoreGenRef } = refs;
  // While this dialog is open its restore target is frozen at
  // the opener: focus events from outside the frame in that
  // window belong to something else — a nested dialog's
  // portaled controls, say — and must not replace the opener,
  // which is the only element a close should return to. (The
  // mount sample in the effect is exempt: it runs once at
  // setup, for the already-focused-opener capture.)
  if (openRef.current) {
    return;
  }
  // Track the CURRENT active element, never the event's own
  // target: the target can be stale by the time this listener
  // runs. If a host's focus handler for element A synchronously
  // redirects focus to B, B's focusin reaches this listener
  // first, then A's original event resumes bubbling and would
  // overwrite the tracked target with A — yet focus rests on
  // B, and a one-shot redirect means reopening from the
  // still-focused B emits no new focusin, so dismissal would
  // restore A instead of B. document.activeElement is the
  // ground truth at listener time in both orders (Copilot
  // review on PR #386, head d2abcf5).
  const currentTarget = document.activeElement as HTMLElement | null;
  // Intervening focus activity supersedes a pending deferred
  // re-assert from the last close: once focus has moved to a
  // different element than the one just restored, the retry
  // must not pull it back later if that element blurs to the
  // body inside the retry window. (The restore's own focus()
  // lands here with the restored element itself as the target
  // and does not invalidate.)
  if (lastRestoreTargetRef.current && currentTarget !== lastRestoreTargetRef.current) {
    restoreGenRef.current++;
    lastRestoreTargetRef.current = null;
  }
  // A focus event observed with focus on the body means no
  // control holds focus, so any saved candidate is stale:
  // focus moved A -> B and B's focus handler immediately
  // blurred B (B.blur() in onFocus). Neither focusout guard
  // catches that sequence — A's focusout names B as its
  // relatedTarget, and B's focusout does not name the tracked
  // target — so without this clear, a later programmatic
  // opening and dismissal would restore A even though focus
  // was on the body when the dialog opened (Copilot review
  // on PR #386, head 7ee1f4e).
  if (currentTarget === document.body) {
    restoreTargetRef.current = null;
  }
  trackRestoreTarget({ target: currentTarget, contentRef, restoreTargetRef, blurredTargetRef });
}

// Staleness: a tracked element that loses focus to nowhere
// (the body) while the dialog is closed stops being a restore
// candidate — focus history alone is not an opener (focus
// button A, blur it back to the body, then open the dialog
// programmatically, and a close has nothing it should return
// to). The check is deferred a tick and re-verified then, so
// it can never race an opening commit or the primitive's own
// focus move into the dialog: an earlier version validated
// the target inside the open effect itself, which runs after
// focus has already moved into the dialog, and cleared every
// legitimate opener (manual QA on PR #386, head 4d775a8: all
// dismissal paths in all stories left focus on the body).
// The blur itself is recorded synchronously, though: if the
// host blurs the opener and opens the dialog in the same task
// (`button.blur(); setOpen(true)`), the opening commits before
// the deferred check runs and the check's open guard would
// forgive a blur that genuinely preceded the open — dismissal
// would then focus an element focus had already left before
// the dialog ever appeared. The opening commit consumes the
// record instead (see the open-transition effect). This does
// not misfire on the primitive's own opening autofocus: that
// focus move out of the opener either carries a relatedTarget
// inside the dialog (rejected by the guard below) or happens
// while the dialog is already open (the handler above returns
// first), so it never records a blur (Copilot review on PR
// #386, head 39e9223).
function handleDialogFocusOut(
  event: FocusEvent,
  openRef: { current: boolean },
  restoreTargetRef: ElementRef,
  blurredTargetRef: ElementRef,
) {
  if (openRef.current) {
    return;
  }
  if (!restoreTargetRef.current || event.target !== restoreTargetRef.current) {
    return;
  }
  if (event.relatedTarget && event.relatedTarget !== document.body) {
    return;
  }
  const blurredTarget = restoreTargetRef.current;
  blurredTargetRef.current = blurredTarget;
  setTimeout(() => {
    if (blurredTargetRef.current === blurredTarget) {
      blurredTargetRef.current = null;
    }
    if (openRef.current) {
      return;
    }
    if (document.activeElement === document.body) {
      restoreTargetRef.current = null;
    }
  }, 0);
}

// A details element with no summary child gets a UA fallback
// summary that IS a Tab stop — but it is not in the DOM, so the
// details element itself must stand in for it here. With an
// explicit summary child, the summary is the stop (counted on
// its own candidate pass) and the details element is not
// (Copilot review on PR #392, head fbf5aea). An explicitly
// editable details is itself an editing host and a Tab stop
// even though it has a summary child — the summary exclusion
// must not reject it, or a <details contenteditable> whose
// summary carries tabindex="-1" would leave the editor
// unreachable (Copilot review on PR #392, head f0fd374).
function detailsRejectsCandidate(candidate: Element, editableHost: boolean): boolean {
  const hasOwnSummary = [...candidate.children].some((child) => child.tagName === "SUMMARY");
  return hasOwnSummary && !editableHost;
}

// Only the FIRST summary child of a details is its disclosure
// control and a native Tab stop; a later summary is plain
// content (Copilot review on PR #392, head 3bbf165). An
// explicitly editable summary is an editing host instead and
// still counts, as does one with a nonnegative tabindex (the
// caller only runs this check when the candidate carries no
// tabindex). A summary whose parent is not a details is not a
// disclosure control at all and is not a native Tab stop —
// counting it would let Tab escape through a plain <summary>
// element (Copilot review on PR #392, head f0fd374).
function summaryRejectsCandidate(candidate: Element, editableHost: boolean): boolean {
  if (editableHost) {
    return false;
  }
  const parent = candidate.parentElement;
  if (!(parent instanceof HTMLDetailsElement)) {
    return true;
  }
  const firstSummary = [...parent.children].find((child) => child.tagName === "SUMMARY");
  return firstSummary !== candidate;
}

function areaIsTabStop(candidate: HTMLAreaElement, content: HTMLElement): boolean {
  const mapName = candidate.closest("map")?.getAttribute("name");
  if (!mapName) {
    return false;
  }
  return [...content.querySelectorAll("img[usemap]")].some((image) => {
    if (image.getAttribute("usemap") !== `#${mapName}`) {
      return false;
    }
    if (image.closest("[inert]")) {
      return false;
    }
    // A visibility-hidden/collapsed image still has
    // client rects, but its map's areas are not Tab
    // stops (Copilot review on PR #392, head 3bbf165).
    const imageStyle = window.getComputedStyle(image);
    if (
      imageStyle.display === "none" ||
      imageStyle.visibility === "hidden" ||
      imageStyle.visibility === "collapse"
    ) {
      return false;
    }
    return image.getClientRects().length > 0;
  });
}

// Effective tabbability, not selector shape — a hidden input, a
// disabled or visibility-hidden control (the :disabled
// pseudo-class carries the fieldset semantics, first-legend
// exception included, and never matches links), a control
// inside an inert subtree, a negative-tabindex-only control,
// or an unrendered element is not a Tab stop, while native
// stops a naive selector misses (summary, iframe, media
// controls, genuinely editable content) are; an element marked
// contenteditable="false" is not a stop either, and an
// image-map area counts only when the image using its map is
// rendered (the area itself has no layout box).
function isTabbableCandidate(candidate: Element, content: HTMLElement): boolean {
  // :disabled only — the disabled ATTRIBUTE has no effect
  // on elements that are not disableable (an <a href
  // disabled> or a <div tabindex="0" disabled> is still a
  // Tab stop), so an attribute check would wrongly reject
  // them (Copilot review on PR #392, head 3bbf165).
  if (candidate.matches(":disabled") || candidate.closest("[inert]")) {
    return false;
  }
  if (candidate instanceof HTMLInputElement && candidate.type === "hidden") {
    return false;
  }
  const tabStopAttr = candidate.getAttribute("tabindex");
  if (tabStopAttr !== null && Number.parseInt(tabStopAttr, 10) < 0) {
    return false;
  }
  const editableAttr = candidate.getAttribute("contenteditable");
  const editableHost = editableAttr !== null && editableAttr !== "false";
  // An explicitly editable candidate (contenteditable "",
  // "true", or "plaintext-only") is its own editing host
  // and a Tab stop even inside a contenteditable="false"
  // ancestor — the false region only governs descendants
  // WITHOUT an explicit state of their own (Copilot review
  // on PR #392, head 3bbf165; this supersedes the ancestor
  // walk added at head a459ad8, which rejected exactly
  // those re-enabled descendants). Candidates with
  // contenteditable="false" or no attribute are never
  // counted via editability — only via the native/tabindex
  // paths, which need no ancestor check either.
  if (candidate instanceof HTMLDetailsElement && tabStopAttr === null && detailsRejectsCandidate(candidate, editableHost)) {
    return false;
  }
  if (candidate.tagName === "SUMMARY" && tabStopAttr === null && summaryRejectsCandidate(candidate, editableHost)) {
    return false;
  }
  if (candidate instanceof HTMLAreaElement) {
    return areaIsTabStop(candidate, content);
  }
  const style = window.getComputedStyle(candidate);
  if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse") {
    return false;
  }
  return candidate.getClientRects().length > 0;
}

function contentHasTabbable(content: HTMLElement): boolean {
  const candidates = content.querySelectorAll(
    'a[href], area[href], button, input, select, textarea, details, summary, iframe, audio[controls], video[controls], [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"], [tabindex]',
  );
  return [...candidates].some((candidate) => isTabbableCandidate(candidate, content));
}

// A FOREIGN modal layer that currently holds focus is
// the active layer, whatever this dialog's state: a
// host-built role="dialog" aria-modal element (not a DS
// layer, so the registry has no record of it, and not a
// native <dialog> element, so the frame scan cannot see it)
// mounted over this dialog holds the user's Tab, and the
// containment must not pull that focus back into the covered
// dialog (Copilot review on PR #392, head f32fd7d; retained
// for foreign modals at CodeRabbit review on PR #398). DS
// layers are exempt — the registry arbitrates them, and their
// roots are recognized through the registry. The host layer
// this dialog was opened FROM is exempt too (hostModalRef,
// recorded at the open transition): a DS host via its
// registered root, a foreign host via the record — focus
// sitting in the host never stands this dialog down.
// Layers that merely contain this dialog (or are
// contained by it) are likewise not foreign covers.
function foreignModalCoversDialog(
  content: HTMLElement,
  frame: Element | null,
  hostModalRef: { current: Element | null },
): boolean {
  const focusedElement = document.activeElement as HTMLElement | null;
  if (
    !focusedElement ||
    focusedElement === document.body ||
    content.contains(focusedElement) ||
    (frame?.contains(focusedElement)) ||
    typeof focusedElement.closest !== "function"
  ) {
    return false;
  }
  const foreignModal = focusedElement.closest('[role="dialog"][aria-modal="true"]');
  return Boolean(
    foreignModal &&
      foreignModal !== hostModalRef.current &&
      !foreignModal.contains(content) &&
      !content.contains(foreignModal) &&
      !registeredModalRoots().has(foreignModal),
  );
}

function otherFrameCovers(other: Element, frame: Element, dsFrames: Set<Element>): boolean {
  if (other === frame || frame.contains(other) || dsFrames.has(other)) {
    return false;
  }
  if ((frame.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING) === 0) {
    return false;
  }
  const isNativeModal = other.matches(":modal");
  const isOpenModal = other.getAttribute("aria-modal") === "true" || isNativeModal;
  if (!isOpenModal || other.getClientRects().length === 0) {
    return false;
  }
  // A native :modal dialog is the browser's top layer
  // and covers as before. An ARIA-only modal frame
  // (aria-modal without the :modal state) that is
  // invisible — display:none or visibility hidden /
  // collapse — still has client rects when merely
  // visibility-hidden, but it is not covering anything
  // the user can see, so it must not stand this dialog
  // down (Copilot review on PR #392, head f0fd374).
  if (isNativeModal) {
    return true;
  }
  const otherStyle = window.getComputedStyle(other);
  return (
    otherStyle.display !== "none" &&
    otherStyle.visibility !== "hidden" &&
    otherStyle.visibility !== "collapse"
  );
}

function isCoveredByForeignFrame(frame: Element): boolean {
  const dsFrames = registeredModalFrames();
  return [...document.querySelectorAll("dialog")].some((other) =>
    otherFrameCovers(other, frame, dsFrames),
  );
}

type TabContainmentRefs = {
  contentRef: ContentRef;
  layerRef: { current: ModalLayer | null };
  hostModalRef: { current: Element | null };
};

function pullFocusIntoDialog(content: HTMLElement, frame: Element | null) {
  const activeElement = document.activeElement as HTMLElement | null;
  const inside = Boolean(activeElement && (content.contains(activeElement) || (frame?.contains(activeElement))));
  if (inside) {
    return;
  }
  const wrapper = frame ? frame.querySelector<HTMLElement>('[tabindex="-1"]') : null;
  const landing = wrapper ?? content;
  if (typeof landing.focus === "function") {
    landing.focus();
  }
}

function handleDialogTabContainment(event: KeyboardEvent, refs: TabContainmentRefs) {
  const { contentRef, layerRef, hostModalRef } = refs;
  if (event.key !== "Tab") {
    return;
  }
  const content = contentRef.current as unknown as HTMLElement | null;
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- HTMLElement.querySelectorAll is the standard focusable-element query for focus containment; no replacement API exists
  if (!content || typeof content.querySelectorAll !== "function") {
    return;
  }
  // A covered dialog stands down: the modal registry
  // (#394) decides which presented DS layer is active from
  // recorded presentation — ancestry and presentation
  // order — never from the focused element. This subsumes
  // the arbitrations this handler used to make between DS
  // layers on its own: the open-dialog stack's registration
  // order (which inverted simultaneously-open nested
  // dialogs) and the focus-keyed stand-down as it applied
  // to StepOverlay (which misjudged both a Dialog mounted
  // inside a new StepOverlay and a covering StepOverlay
  // while focus rested on the body). StepOverlay registers
  // in the same registry, so DS layers are all arbitrated
  // here. What the registry cannot see stays in the helpers:
  // the focus-keyed stand-down for a FOREIGN aria-modal
  // element, and the frame scan for foreign native
  // <dialog> modals.
  const ownLayer = layerRef.current;
  if (ownLayer && !isActiveModalLayer(ownLayer)) {
    return;
  }
  const frame = typeof content.closest === "function" ? content.closest("dialog") : null;
  if (ownLayer) {
    ownLayer.frame = frame;
    ownLayer.root = content;
  }
  if (foreignModalCoversDialog(content, frame, hostModalRef)) {
    return;
  }
  if (frame && isCoveredByForeignFrame(frame)) {
    return;
  }
  if (contentHasTabbable(content)) {
    return;
  }
  event.preventDefault();
  pullFocusIntoDialog(content, frame);
}

export function Dialog({ open, onOpenChange, title, description, children, actions }: DialogProps) {
  const restoreTargetRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<TamaguiElement>(null);
  const wasOpenRef = useRef(false);
  const openRef = useRef(open);
  const restoreGenRef = useRef(0);
  const lastRestoreTargetRef = useRef<HTMLElement | null>(null);
  const pendingRestoreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reassertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reassertRafRef = useRef<number | null>(null);
  const unmountRestoreRef = useRef(false);
  const blurredTargetRef = useRef<HTMLElement | null>(null);
  // This dialog's identity and ancestry in the modal registry
  // (#394, see modalRegistry.ts): the token is stable for the
  // component's lifetime so layers composed inside this
  // dialog's children can record it as their parent layer;
  // the parent token is the layer this dialog was itself
  // composed inside, if any. The registered layer (while open)
  // lives in layerRef.
  const [layerToken] = useState(() => Symbol("dialogLayer"));
  const parentLayerToken = useContext(ModalLayerContext);
  const layerRef = useRef<ModalLayer | null>(null);
  // The modal layer this dialog was opened FROM, if the opener
  // sat inside an aria-modal element at the open transition —
  // the foreign-modal stand-down in the containment handler
  // must never stand down for it: this dialog is the active
  // layer above its host, even though its content is portalled
  // outside the host's subtree, so focus sitting in the host
  // (the state right after opening a text-only dialog from a
  // host control, when the primitive's autofocus has nowhere
  // to land) must not cost it containment (Copilot review on
  // PR #392, head 646fe94). A DS host is ALSO exempt through
  // its registered root (modalRegistry.ts); a foreign host has
  // no registry record, so this opener record is its only
  // signal — the registry round of #394 dropped it and
  // CodeRabbit review on PR #398 restored it for foreign
  // hosts.
  const hostModalRef = useRef<Element | null>(null);
  // The content ref is a callback, not an object ref: when an
  // initially open dialog hydrates, Tamagui's Portal mounts the
  // content in a later update than the open-transition effects,
  // so an effect-time read can store a null frame/root in the
  // registry layer that nothing later repairs. The callback
  // re-syncs the layer at attach time, whenever that happens
  // (CodeRabbit review on PR #392, head 646fe94).
  const setContentRef = useCallback((node: TamaguiElement | null) => {
    contentRef.current = node;
    const content = node as unknown as HTMLElement | null;
    const layer = layerRef.current;
    if (layer) {
      layer.frame =
        content && typeof content.closest === "function" ? content.closest("dialog") : null;
      layer.root = content;
    }
  }, []);

  // Restore helper (performRestoreFocus above): focus the
  // tracked element if it is still in the document and
  // focusable, and clear the target either way so a later
  // open tracks fresh.
  const restoreFocus = useCallback(() => {
    performRestoreFocus({ contentRef, restoreTargetRef, unmountRestoreRef, restoreGenRef, lastRestoreTargetRef, reassertRafRef, reassertTimerRef });
  }, []);

  // Track the restore target from real focus events (web):
  // while this component is mounted, a `focusin` anywhere
  // outside the dialog's own content names the element focus
  // would return to — see trackRestoreTarget / handleDialogFocusIn
  // / handleDialogFocusOut above. Because the target comes from
  // committed focus events, an abandoned or suspended render can
  // never leave a stale one behind, and effect replays
  // (StrictMode) only re-register the listener. Focus inside the
  // dialog (the trap moving it between the dialog's controls)
  // never updates the target.
  useEffect(() => {
    if (!isWeb || typeof document === "undefined") {
      return;
    }
    // Mount sample: if the opener already holds focus when this
    // dialog mounts already open, its focusin predates the
    // listener below, so sample the active element once here.
    // This setup runs in the same committed effect flush as the
    // primitive's own mount handling but before its idle-delayed
    // focus move into the dialog, so the sampled element is
    // still the opener.
    trackRestoreTarget({ target: document.activeElement as HTMLElement | null, contentRef, restoreTargetRef, blurredTargetRef });
    const handleFocusIn = () => {
      handleDialogFocusIn({ openRef, contentRef, restoreTargetRef, blurredTargetRef, lastRestoreTargetRef, restoreGenRef });
    };
    const handleFocusOut = (event: FocusEvent) => {
      handleDialogFocusOut(event, openRef, restoreTargetRef, blurredTargetRef);
    };
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
      // Teardown also cancels any deferred re-assert a close
      // scheduled: with the focus listener gone, nothing remains
      // to invalidate a stale retry, so it must not fire at all
      // after unmount (Copilot review on PR #386, head aeea1fb).
      if (reassertTimerRef.current !== null) {
        clearTimeout(reassertTimerRef.current);
        reassertTimerRef.current = null;
      }
      if (reassertRafRef.current !== null) {
        cancelAnimationFrame(reassertRafRef.current);
        reassertRafRef.current = null;
      }
    };
  }, []);

  // Register this dialog's layer in the modal registry while
  // open (#394, see modalRegistry.ts): the registry — not
  // registration order, not the focused element — arbitrates
  // which presented layer is the active one. The cleanup
  // removes exactly this registration, so a StrictMode replay
  // (cleanup + setup) nets a single layer.
  useEffect(() => {
    if (!open || !isWeb) {
      return;
    }
    const layer = registerModalLayer(layerToken, parentLayerToken);
    layerRef.current = layer;
    const content = contentRef.current as unknown as HTMLElement | null;
    layer.frame =
      content && typeof content.closest === "function" ? content.closest("dialog") : null;
    layer.root = content;
    return () => {
      unregisterModalLayer(layer);
      if (layerRef.current === layer) {
        layerRef.current = null;
      }
    };
  }, [open, layerToken, parentLayerToken]);

  // Focus containment for a dialog with nothing tabbable (#391):
  // the primitive's focus scope traps Tab between the dialog's
  // tabbable descendants, and when there are none its own landing
  // wrapper is the only stop — sequential navigation then escapes
  // to the page behind the overlay on the next Tab (and a first
  // Shift+Tab lands directly on the opener). While the dialog is
  // open on web, a capture-phase keydown listener therefore takes
  // over Tab handling ONLY when the content holds no effectively
  // tabbable element: the keypress's default traversal is
  // prevented so focus stays on the wrapper inside the dialog,
  // and if focus somehow sits outside the dialog it is pulled
  // back onto that wrapper. Propagation is deliberately NOT
  // stopped: a control inside the dialog that handles Tab itself
  // (an editor that indents, say) must still receive the key —
  // preventing the default is what keeps focus from escaping,
  // and with no tabbable candidates the scope has nowhere to
  // move focus either. Dialogs with
  // tabbable content are untouched — the primitive already wraps
  // Cancel <-> Delete correctly there (manual QA on PR #386).
  // Refinements from review rounds on PR #392: (1) tabbability
  // is effective, not selector-shaped — a hidden input, a
  // disabled or visibility-hidden control (the :disabled
  // pseudo-class carries the fieldset semantics, first-legend
  // exception included, and never matches links), a control
  // inside an inert subtree, a negative-tabindex-only control,
  // or an unrendered element is not a Tab stop, while native
  // stops a naive selector misses (summary, iframe, media
  // controls, genuinely editable content) are; an element marked
  // contenteditable="false" is not a stop either, and an
  // image-map area counts only when the image using its map is
  // rendered (the area itself has no layout box). (2) Only
  // the topmost modal intercepts — a covered dialog's listener
  // must not swallow Tab for the dialog above it. Among DS
  // dialogs, covered is decided by the modal registry (#394):
  // recorded presentation ancestry and order, never the
  // focused element; for foreign frames it means a LATER, still-modal
  // frame (aria-modal or the :modal state — a merely open,
  // modeless dialog covers nothing — and actually rendered): a closed
  // dialog element parked later in the document — or nested
  // inside this dialog — covers nothing. (3) A details
  // element with no summary child counts as a stop (its UA
  // fallback summary is tabbable but not in the DOM), and the
  // fallback landing itself must be focusable: the content
  // carries tabIndex={-1} on web so the pull-back focus()
  // actually lands inside the dialog when the frame has no
  // landing wrapper of its own (CodeRabbit review on PR #392,
  // head fbf5aea). (4) Disabled means :disabled only (the
  // attribute is inert on non-disableable elements), an
  // explicitly editable element is a stop even inside a
  // contenteditable="false" region, only a details' FIRST
  // summary child is a native stop, and an image map counts
  // only when its image is actually visible, not merely laid
  // out (Copilot review on PR #392, head 3bbf165). (5) A DS
  // modal layer presented above this dialog (a nested Dialog,
  // a covering StepOverlay) is the active layer — this
  // listener stands down for it instead of pulling focus back
  // into the covered dialog. The modal registry's arbitration
  // (#394) decides it for DS layers; the focus-keyed stand-down
  // added at Copilot review on PR #392, head f32fd7d survives
  // only for FOREIGN aria-modal elements (host-built modals
  // with no registry record), with DS layers exempt through
  // their registered roots. (6) An ARIA-only foreign modal frame that is
  // invisible does not cover (native :modal frames keep the
  // old behavior), an explicitly editable details element is
  // a stop even with a summary child, and a summary outside a
  // details is not a stop unless independently tabbable or
  // editable (Copilot review on PR #392, head f0fd374).
  useEffect(() => {
    if (!open || !isWeb || typeof document === "undefined") {
      return;
    }
    const handleTabContainment = (event: KeyboardEvent) => {
      handleDialogTabContainment(event, { contentRef, layerRef, hostModalRef });
    };
    document.addEventListener("keydown", handleTabContainment, true);
    return () => {
      document.removeEventListener("keydown", handleTabContainment, true);
    };
  }, [open]);

  // Restore on close: when `open` flips true -> false, return focus
  // to the tracked element. This effect is this component's own, so
  // it runs after the primitive's close-time focus handling in the
  // same commit — the restore is the last focus move.
  useEffect(() => {
    const wasOpen = wasOpenRef.current;
    wasOpenRef.current = open;
    openRef.current = open;
    if (!wasOpen && open) {
      // An explicit blur of the tracked element to the body that
      // landed before this opening (same-task blur + open) retires
      // that element: focus was on the body when the dialog
      // opened, so a close has nothing it should return to. The
      // record is consumed either way — a later opening starts
      // from whatever the tracker holds then.
      if (
        blurredTargetRef.current !== null &&
        blurredTargetRef.current === restoreTargetRef.current
      ) {
        restoreTargetRef.current = null;
      }
      blurredTargetRef.current = null;
      // Record the host layer from the tracked opener (see
      // hostModalRef above): the aria-modal element the opener
      // sits in at this opening is the layer this dialog was
      // opened from.
      const opener = restoreTargetRef.current;
      hostModalRef.current =
        opener && typeof opener.closest === "function"
          ? opener.closest('[role="dialog"][aria-modal="true"]')
          : null;
      // A (re)opening supersedes any deferred re-assert still
      // pending from the previous close.
      restoreGenRef.current++;
      return;
    }
    if (!wasOpen || open) {
      return;
    }
    restoreFocus();
  }, [open, restoreFocus]);

  // Unmount while open: the close effect above never sees a closed
  // state, so the restore is scheduled from this cleanup instead —
  // deferred by a tick, and the effect's own setup cancels a pending
  // schedule. That cancel is what a StrictMode effect replay runs
  // into: replay = cleanup (schedule) + setup (cancel), so the
  // opener is neither restored prematurely while the dialog is still
  // open nor lost; a real unmount has no following setup, so the
  // scheduled restore fires.
  useEffect(() => {
    if (pendingRestoreTimerRef.current !== null) {
      clearTimeout(pendingRestoreTimerRef.current);
      pendingRestoreTimerRef.current = null;
    }
    return () => {
      if (!isWeb || !wasOpenRef.current) {
        return;
      }
      // The unmount flag is set only when the timer actually
      // fires, never in this cleanup: a StrictMode replay runs
      // cleanup (schedule) + setup (cancel), and a flag set here
      // would survive that cancel — the first real close would
      // then read fromUnmount, skip its deferred re-asserts, and
      // an overlay dismissal (whose pointer sequence resets focus
      // to the body after the restore) would strand focus on the
      // body (Copilot + CodeRabbit review on PR #386, head
      // 8ac05f4).
      pendingRestoreTimerRef.current = setTimeout(() => {
        pendingRestoreTimerRef.current = null;
        unmountRestoreRef.current = true;
        restoreFocus();
      }, 0);
    };
  }, [restoreFocus]);

  return (
    // Provide this dialog's layer token to its children: a DS
    // modal layer composed inside the dialog (a nested Dialog,
    // a StepOverlay) records it as its parent layer, which is
    // what arbitrates it above this dialog however the two
    // mount (modalRegistry.ts, #394). React context reaches
    // the nested layer through Tamagui's portal even though
    // the DOM does not nest.
    <ModalLayerContext.Provider value={layerToken}>
      <TamaguiDialog open={open} onOpenChange={onOpenChange}>
        <TamaguiDialog.Portal>
          <StyledOverlay />
          <StyledContent ref={setContentRef} {...(isWeb ? { tabIndex: -1 } : {})}>
            <Col gap="m">
              <TamaguiDialog.Title
                fontSize={tokens.typography.fontSize.xl}
                fontWeight={tokens.typography.fontWeight.semibold}
                color="$color"
              >
                {title}
              </TamaguiDialog.Title>
              {description ? (
                <TamaguiDialog.Description>
                  <Text variant="hint">{description}</Text>
                </TamaguiDialog.Description>
              ) : null}
              <Col>{children}</Col>
              {actions ? (
                <Row gap="s" right>
                  {actions}
                </Row>
              ) : null}
            </Col>
          </StyledContent>
        </TamaguiDialog.Portal>
      </TamaguiDialog>
    </ModalLayerContext.Provider>
  );
}
