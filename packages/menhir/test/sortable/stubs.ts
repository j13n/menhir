// What jsdom lacks and a press or a key on a Handle calls: scrolling into
// view and pointer capture. No-ops there; Chromium keeps its own.
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.setPointerCapture ??= () => {};
