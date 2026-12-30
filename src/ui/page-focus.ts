const touchOnly = '(pointer: coarse) and (hover: none)';

// A web app opened from the iPhone home screen can report no focus while the player is tapping it.
// Phones show one page at a time, so a visible page is enough there.
export function acceptsInput(doc: Document) {
  return !doc.hidden && (doc.hasFocus() || !!doc.defaultView?.matchMedia(touchOnly).matches);
}
