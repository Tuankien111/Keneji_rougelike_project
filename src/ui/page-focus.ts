/** Tablets count as touch devices. iPadOS reports itself as a Mac, and some Android browsers report a fine pointer. */
export function isTouchDevice(view: Window) {
  const { maxTouchPoints, userAgent } = view.navigator ?? {};
  return view.matchMedia('(pointer: coarse)').matches ||
    (maxTouchPoints > 1 && /Macintosh|iPad|iPhone|Android/.test(userAgent));
}

// A web app opened from the iPhone home screen can report no focus while the player is tapping it.
// Phones show one page at a time, so a visible page is enough there.
export function acceptsInput(doc: Document) {
  return !doc.hidden && (doc.hasFocus() || !!doc.defaultView && isTouchDevice(doc.defaultView));
}
