// Keeps your place in the book between visits. Nothing leaves this browser.
const WHERE = 'twelvemonth.bookmark.1';
export function readBookmark() { try { return JSON.parse(localStorage.getItem(WHERE)); } catch { return null; } }
export function leaveBookmark(kept) { try { localStorage.setItem(WHERE, JSON.stringify(kept)); } catch { /* a private window keeps no bookmarks */ } }
export function takeBookmarkOut() { try { localStorage.removeItem(WHERE); } catch { /* nothing was there */ } }
