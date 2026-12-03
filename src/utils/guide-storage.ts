// The student's Guide, kept in this browser as a few short ids: the app holds
// the art and assembles the Guide from them. A wiped browser designs a new one.

import { knownLook, type GuideLook } from '~/utils/guide-look';

export const GUIDE_KEY = 'chem.guide';
const VERSION = 1; // bump if the format changes, so old saves aren't misread

/** The saved Guide, or null if there's none to use (so the student designs one) */
export function loadGuide(): GuideLook | null {
  let saved: unknown;
  try {
    saved = JSON.parse(localStorage.getItem(GUIDE_KEY) ?? 'null');
  } catch {
    return null; // blocked storage or a broken value
  }
  if (typeof saved !== 'object' || saved === null || Array.isArray(saved))
    return null;
  const { v, ...look } = saved as Record<string, unknown>;
  // a part the app no longer has goes back to its default
  return v === VERSION ? knownLook(look as Partial<GuideLook>) : null;
}

export function saveGuide(look: GuideLook) {
  try {
    localStorage.setItem(
      GUIDE_KEY,
      JSON.stringify({ v: VERSION, ...knownLook(look) }),
    );
  } catch {
    // storage can be blocked; the Guide just won't last past this visit
  }
}

/**
 * A script for <head> that marks the page before the first paint when there's
 * no Guide to use, so globals.css keeps the app covered for the design screen.
 * It checks what loadGuide checks: a record, of this version.
 */
export function guideScript() {
  return `(function(){var s=null;try{s=JSON.parse(localStorage.getItem(${JSON.stringify(GUIDE_KEY)}))}catch(e){}if(!s||typeof s!=='object'||Array.isArray(s)||s.v!==${VERSION})document.documentElement.dataset.guide='new'})()`;
}
