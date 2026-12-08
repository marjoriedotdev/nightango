/* ---------- Context and UI primitives ---------- */
var Ctx = React.createContext(null);
function useApp() { return useContext(Ctx); }
// The parts of the application context that stay the same object for the whole session.
var ApiCtx = React.createContext(null);
// Season whose decorations are shown, apart: an avatar reads it without rendering again on every state change.
var SeasonCtx = React.createContext(null);
/**
 * Returns the parts of the application context that never change: actions, ui, nav, update, drafts, the state store, the minute clock and keepUsers (useShownUsers).
 * A component that reads only them renders again for its own props and state only. Its state is the shown state at the time it is read, for handlers:
 * a render takes what it shows from its props or useStatePart.
 */
function useAppApi() { return useContext(ApiCtx); }
/**
 * Returns a part of the shown state and renders again only when that part changes.
 * @param {function(Object): *} part Reads the part: a value of the state, never an object built on each call.
 */
function useStatePart(part) {
  var store = useAppApi().store;
  return useSyncExternalStore(store.subscribe, function () { return part(store.shown()); });
}
/**
 * Clock that ticks every minute on a single timer, running while something listens to it.
 * @returns {{subscribe: function(Function): Function, now: function(): number}} Subscription, and time of the last tick.
 */
function minuteClock() {
  var listeners = [], timer = null, now = Date.now();
  return {
    now: function () { return now; },
    subscribe: function (l) {
      if (!listeners.length) timer = setInterval(function () { now = Date.now(); listeners.forEach(function (f) { f(); }); }, MIN);
      listeners.push(l);
      return function () {
        listeners = listeners.filter(function (x) { return x !== l; });
        if (!listeners.length) clearInterval(timer);
      };
    }
  };
}
/**
 * Renders again on each tick of the minute clock of the application, which all relative times share.
 */
function useMinute() {
  var clock = useAppApi().clock;
  useSyncExternalStore(clock.subscribe, clock.now);
}
/**
 * Keeps the members a component shows in the state while it shows them, even when nothing in the state refers to them (usePrunedUsers).
 * @param {string[]} names Members shown.
 */
function useShownUsers(names) {
  var keep = useAppApi().keepUsers;
  useEffect(function () { return keep(names); }, [names.join(',')]);
}
/**
 * Returns functions that keep their identity from one render to the next and call those of the latest render.
 * @param {Object<string, Function>} fns Functions of this render, always the same keys.
 */
function useLatestCalls(fns) {
  var latest = useRef(fns), calls = useRef(null);
  latest.current = fns;
  if (!calls.current) {
    calls.current = {};
    Object.keys(fns).forEach(function (k) { calls.current[k] = function () { return latest.current[k].apply(null, arguments); }; });
  }
  return calls.current;
}

/* Single layer for dialogs, menus and notifications: out of the flow, they no longer distort the layout. */
var LayerCtx = React.createContext(null);
function appMount() { return window.__TORCH_MOUNT__ || document.getElementById('app'); }
/**
 * Gives the interface inside it its layer node and its stack of open dialogs.
 * @param {{mount: ?Element, children: *}} p Mount point of this interface when it is not the application's, such as a floating window, and interface.
 */
function Layers(p) {
  var ref = useRef(null);
  if (!ref.current) ref.current = { node: null, dialogs: [], mount: p.mount || null };
  return h(LayerCtx.Provider, { value: ref.current }, p.children);
}
/**
 * Returns the layer node next to the mount point, created again once it has left the document.
 * @param {{node: ?Element}} layer Layer given by Layers.
 */
function layerRoot(layer) {
  if (layer.node && layer.node.isConnected) return layer.node;
  var mountEl = layer.mount || appMount(), doc = mountEl ? mountEl.ownerDocument : document;
  layer.node = doc.createElement('div');
  layer.node.id = 'layer';
  (mountEl && mountEl.parentNode ? mountEl.parentNode : doc.body).appendChild(layer.node);
  return layer.node;
}
function Portal(p) { return ReactDOM.createPortal(p.children, layerRoot(useContext(LayerCtx))); }

function useOutside(ref, open, onClose, extraRef) {
  useEffect(function () {
    if (!open) return;
    function onDown(e) {
      var path = e.composedPath ? e.composedPath() : [e.target];
      if (ref.current && path.indexOf(ref.current) < 0 && !(extraRef && extraRef.current && path.indexOf(extraRef.current) >= 0)) onClose(e);
    }
    function onKey(e) { if (e.key === 'Escape') onClose(e); }
    // The document of the trigger: a floating window has its own.
    var doc = ref.current ? ref.current.ownerDocument : document;
    doc.addEventListener('mousedown', onDown);
    doc.addEventListener('touchstart', onDown);
    doc.addEventListener('keydown', onKey);
    return function () { doc.removeEventListener('mousedown', onDown); doc.removeEventListener('touchstart', onDown); doc.removeEventListener('keydown', onKey); };
  }, [open]);
}

var LOAD_BELOW_MARGIN = '0px 0px 400px 0px';

/**
 * Requests the next page when a sentinel approaches the visible area.
 * @param {Object} rootRef Ref of the scrolling area.
 * @param {Object} sentinelRef Ref of the sentinel.
 * @param {*} enabled A next page can be requested when truthy. Another truthy value observes the sentinel again, which reports it at once if it is still in view.
 * @param {Function} onReach Request for the next page.
 * @param {string} margin Approach margin in rootMargin format.
 */
function useInfiniteScroll(rootRef, sentinelRef, enabled, onReach, margin) {
  useEffect(function () {
    if (!enabled) return;
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) onReach();
    }, { root: rootRef.current, rootMargin: margin });
    io.observe(sentinelRef.current);
    return function () { io.disconnect(); };
  }, [enabled]);
}

var ROW_BATCH = 100;
/**
 * Renders a long list in batches: the first rows, then one more batch each time the sentinel after them approaches the visible area.
 * A rendered row stays rendered when rows are added or removed around it, until the list is reset.
 * @param {Object} rootRef Ref of the scrolling area.
 * @param {Array<string>} keys Keys of the rows in list order, empty while the list is not rendered.
 * @param {string} reset Search, filter or tab of the list: a new value renders the first batch again.
 * @returns {{limit: number, sentinel: ?Object}} Rows to render, and the element to place after them while rows are left.
 */
function useRowBatches(rootRef, keys, reset) {
  var st = useState({ reset: reset, limit: ROW_BATCH }), batch = st[0], setBatch = st[1];
  var sentinelRef = useRef(null), lastRef = useRef(null);
  if (batch.reset !== reset) { batch = { reset: reset, limit: ROW_BATCH }; setBatch(batch); }
  var last = lastRef.current && lastRef.current.reset === reset ? lastRef.current : null, limit = batch.limit, i;
  if (last) {
    var added = 0, was;
    for (i = 0; i < keys.length; i++) if (last.at[keys[i]] === undefined) added++;
    // Rows added above a rendered row would push it past the batch limit, out of the DOM with its focus and swipe.
    for (i = keys.length - 1; i >= limit; i--) {
      was = last.at[keys[i]];
      // A row moved further down than rows were added, like a member gone offline, waits for its batch: following it would render every row above it.
      if (was !== undefined && was < last.limit && i - was <= added) { limit = i + 1; break; }
    }
  }
  useEffect(function () {
    var at = Object.create(null);
    keys.forEach(function (k, j) { at[k] = j; });
    lastRef.current = { reset: reset, at: at, limit: limit };
  });
  var more = keys.length > limit;
  // The limit as enabled: each batch observes the sentinel again, so a sentinel still in view loads the next batch.
  useInfiniteScroll(rootRef, sentinelRef, more && limit, function () {
    // Functional update: the observer keeps the callback of its limit, which can predate a reset to the same limit.
    setBatch(function (b) { return { reset: b.reset, limit: Math.max(b.limit, limit) + ROW_BATCH }; });
  }, LOAD_BELOW_MARGIN);
  return { limit: limit, sentinel: more ? h('div', { ref: sentinelRef, 'aria-hidden': 'true', style: { height: 1 } }) : null };
}

var FLOAT_UNPLACED = { position: 'fixed', visibility: 'hidden', top: 0, left: 0 };
/**
 * Anchors a floating layer to its trigger, closes it on an outside click, on Escape, on scroll of the page or of a trigger container and on resize, and focuses its first button.
 * @param {Object} anchorRef Ref of the trigger.
 * @param {Object} floatRef Ref of the layer.
 * @param {boolean} open The layer is open.
 * @param {function(Event)} onClose Closing, with the event that causes it.
 * @param {{up: boolean, align: string, at: ?{x: number, y: number}}} o Opening upward, alignment on the left edge of the trigger, anchor point that replaces the trigger.
 * @returns {Object} Position style, hidden until the layer is measured.
 */
function useFloating(anchorRef, floatRef, open, onClose, o) {
  useOutside(anchorRef, open, onClose, floatRef);
  var ps = useState(null), place = ps[0], setPlace = ps[1];
  // Fixed position computed from the trigger, flipped up or down if the layer would leave the screen.
  useLayoutEffect(function () {
    if (!open) { setPlace(null); return; }
    if (!anchorRef.current) return;
    var doc = anchorRef.current.ownerDocument;
    var r = o.at ? { top: o.at.y, bottom: o.at.y, left: o.at.x, right: o.at.x } : anchorRef.current.getBoundingClientRect(), vw = doc.documentElement.clientWidth, vh = doc.defaultView.innerHeight;
    var mh = floatRef.current ? floatRef.current.offsetHeight : 0, up = o.up ? r.top - mh - 4 >= 8 || r.bottom + mh + 4 > vh : r.bottom + mh + 4 > vh - 8 && r.top - mh - 4 >= 8;
    var mw = floatRef.current ? floatRef.current.offsetWidth : 0;
    var st = { position: 'fixed' };
    if (up) st.bottom = (vh - r.top + 4) + 'px'; else st.top = (r.bottom + 4) + 'px';
    // Slid along the screen edge rather than flipped to the other side of the trigger: on a phone, the flip pushed a wide layer off screen.
    if (o.align === 'left') st.left = Math.max(8, Math.min(r.left, vw - 8 - mw)) + 'px'; else st.right = Math.max(8, Math.min(vw - r.right, vw - 8 - mw)) + 'px';
    setPlace(st);
  }, [open, o.at]);
  useEffect(function () {
    if (!open) return;
    // Only the scroll of a trigger container moves the layer, not the scroll of the message log receiving a message.
    var doc = anchorRef.current ? anchorRef.current.ownerDocument : document, win = doc.defaultView;
    function onMove(e) { if (e.type === 'scroll' && e.target !== doc && !e.target.contains(anchorRef.current)) return; onClose(e); }
    win.addEventListener('resize', onMove);
    doc.addEventListener('scroll', onMove, true);
    return function () { win.removeEventListener('resize', onMove); doc.removeEventListener('scroll', onMove, true); };
  }, [open]);
  // After placement: a layer still in visibility hidden refuses focus in a real browser.
  useEffect(function () {
    if (place && floatRef.current) { var first = floatRef.current.querySelector('button:not(:disabled)'); if (first) first.focus(); }
  }, [!!place]);
  return place || FLOAT_UNPLACED;
}

// Only breakpoint of the right column: app.css does not repeat it, the column is only rendered above it.
var NARROW_LAYOUT = '(max-width:1180px)';
/**
 * Tells whether the window is wide enough for a right column or two conversations side by side, and follows its changes.
 */
function useWideLayout() {
  var a = useState(function () { return !window.matchMedia(NARROW_LAYOUT).matches; }), wide = a[0], setWide = a[1];
  useEffect(function () {
    var mq = window.matchMedia(NARROW_LAYOUT);
    function onChange() { setWide(!mq.matches); }
    mq.addEventListener('change', onChange);
    return function () { mq.removeEventListener('change', onChange); };
  }, []);
  return wide;
}
/**
 * Toggles the right column when the window leaves room for it and otherwise opens its content full screen.
 * @param {Function} openFull Opens the same content full screen.
 */
function useRightColumn(openFull) {
  var fits = useWideLayout();
  var b = useState(true), shown = b[0], setShown = b[1];
  return { open: fits && shown, pressed: fits ? shown : null, toggle: function () { if (fits) setShown(!shown); else openFull(); } };
}

/**
 * Composer drafts by conversation.
 * marked lists the conversations with a draft and changes only when one gains or loses its draft, not on each keystroke.
 * @returns {{current: Object, marked: Object, subscribe: function(Function): Function, keep: function(string, string), clear: Function}} Texts by key, keys with a draft,
 *   subscription to marked, saving of a text on leaving, and emptying.
 */
function draftStore() {
  var listeners = [];
  function changed() { listeners.forEach(function (l) { l(); }); }
  var s = {
    current: {}, marked: {},
    subscribe: function (l) {
      listeners.push(l);
      return function () { listeners = listeners.filter(function (x) { return x !== l; }); };
    },
    keep: function (key, text) {
      if (text) s.current[key] = text; else delete s.current[key];
      if (!!text === !!s.marked[key]) return;
      s.marked = Object.assign({}, s.marked);
      if (text) s.marked[key] = true; else delete s.marked[key];
      changed();
    },
    clear: function () { s.current = {}; s.marked = {}; changed(); }
  };
  return s;
}
/**
 * Composer text kept when leaving the conversation and given back on return.
 * The drafts belong to Root, which gives them through the context.
 * @param {string} key Conversation, as group:<id> or dm:<name>.
 * @returns {Array} Text, its setter, and a ref to the text saved on leaving, which the view may replace after the call.
 */
function useDraft(key) {
  var drafts = useApp().drafts;
  var a = useState(function () { return drafts.current[key] || ''; }), kept = useRef('');
  kept.current = a[0];
  useEffect(function () {
    return function () { drafts.keep(key, kept.current); };
  }, [key]);
  return [a[0], a[1], kept];
}
function groupDraftKey(id) { return 'group:' + id; }
function dmDraftKey(name) { return 'dm:' + name; }
/**
 * Returns a part of the conversations that keep a draft and renders again only when that part changes.
 * @param {function(Object): *} part Reads the part from the keys of the conversations with a draft.
 */
function useDraftMarks(part) {
  var drafts = useAppApi().drafts;
  return useSyncExternalStore(drafts.subscribe, function () { return part(drafts.marked); });
}
/**
 * Tells whether a conversation row shows the draft marker.
 * @param {Object} marked Keys of the conversations with a draft.
 * @param {string} key Draft key of the conversation.
 * @param {boolean} active The conversation is in view.
 */
function showsDraft(marked, key, active) {
  // The conversation in view still holds the draft it opened with until it is left.
  return !!marked[key] && !active;
}
/**
 * Draft marker of a conversation row.
 */
function DraftMark() {
  // Isolated: dir="auto" on the preview reads the direction of the message, not of this label.
  return h('bdi', { className: 'draft-mark' }, h('span', { className: 'tc-sr' }, ', '), h(T.Icon, { name: 'edit', size: 12 }), 'Draft');
}

/**
 * Joins groups of menu entries with a divider between them, without the missing entries or the empty groups.
 * @param {Array<Array>} groups Entries of each group, null for a missing one.
 */
function menuGroups(groups) {
  var out = [];
  groups.forEach(function (g) {
    var items = g.filter(Boolean);
    if (items.length) out = out.concat(out.length ? [{ divider: true }] : [], items);
  });
  return out;
}

/* Button that opens an action menu. items: {label, icon, onSelect, danger, disabled, checked, divider, swatch, presence}. open and onOpenChange make it controlled, at {x, y} anchors it to a point */
function MenuButton(p) {
  var st = useState(false), open = p.open != null ? p.open : st[0];
  var ref = useRef(null), menuRef = useRef(null);
  function setOpen(n) { if (p.open == null) st[1](n); if (p.onOpenChange) p.onOpenChange(n); }
  function close() {
    var trigger = ref.current && ref.current.querySelector('button');
    var held = menuRef.current && menuRef.current.contains(menuRef.current.getRootNode().activeElement);
    setOpen(false);
    if (!trigger || !held) return;
    // Before the menu leaves: its focused item would take the focus with it, to the page body.
    trigger.focus({ preventScroll: true });
    // A press on a spot that takes no focus clears it once the event is over: the button takes it back then.
    setTimeout(function () { var a = trigger.getRootNode().activeElement; if (!a || a === document.body) trigger.focus({ preventScroll: true }); }, 0);
  }
  var place = useFloating(ref, menuRef, open, close, { up: p.up, align: p.align, at: p.at });
  function toggle() { if (open) close(); else setOpen(true); }
  function onKey(e) {
    if (!menuRef.current) return;
    var items = Array.prototype.slice.call(menuRef.current.querySelectorAll('button:not(:disabled)'));
    var i = items.indexOf(menuRef.current.getRootNode().activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  }
  var trigger = p.renderTrigger
    ? p.renderTrigger({ onClick: toggle, 'aria-expanded': String(open), 'aria-haspopup': 'menu' })
    : h(T.IconButton, { icon: p.icon || 'more', label: p.label, size: p.size, iconSize: p.iconSize, onClick: toggle, 'aria-expanded': String(open), 'aria-haspopup': 'menu' });
  return h('div', { className: 'menu-anchor', ref: ref },
    trigger,
    open ? h(Portal, null, h('div', { className: 'menu floating', role: 'menu', ref: menuRef, onKeyDown: onKey, style: place },
      p.items.filter(Boolean).map(function (it, i) {
        if (it.divider) return h('hr', { key: 'd' + i });
        return h('button', {
          key: i, type: 'button', role: it.checked != null ? 'menuitemradio' : 'menuitem', 'aria-checked': it.checked != null ? String(!!it.checked) : undefined,
          className: it.danger ? 'danger' : undefined, disabled: it.disabled,
          onClick: function () { close(); it.onSelect(); }
        },
          it.presence ? h('span', { className: 'tc-presence tc-presence-' + it.presence + ' menu-presence' }) : it.swatch ? h('span', { className: 'swatch', style: { background: it.swatch } }) : it.icon ? h(T.Icon, { name: it.icon, size: 16 }) : null,
          h('span', { className: 'grow' }, it.label),
          it.checked ? h(T.Icon, { name: 'check', size: 14 }) : null);
      }))) : null);
}

/**
 * Color field with its hex value.
 * @param {{id: string, label: string, value: string, onChange: function(string)}} p Id, label, #rrggbb color and change callback.
 */
function ColorField(p) {
  return h('div', { className: 'tc-field' },
    h('label', { className: 'tc-label', htmlFor: p.id }, p.label),
    h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
      h('input', { id: p.id, type: 'color', className: 'color-in', style: { borderRadius: 7 }, value: p.value, onChange: function (e) { p.onChange(e.target.value); } }),
      h('span', { className: 'tnum', style: { fontSize: 'var(--font-size-caption)', color: 'var(--text-2)' } }, p.value)));
}

/**
 * Accent color swatches followed by a custom color.
 * @param {{label: string, value: ?string, fallback: string, onChange: function(string)}} p Group label, chosen #rrggbb color or null for none, color of the custom field without a choice, and change callback.
 */
function AccentSwatches(p) {
  var custom = p.value != null && !ACCENTS.some(function (a) { return a[1] === p.value; });
  return h('div', { className: 'swatches', role: 'radiogroup', 'aria-label': p.label },
    ACCENTS.map(function (a) {
      var on = p.value === a[1];
      return h('button', { key: a[1], type: 'button', role: 'radio', className: 'sw-dot', 'aria-checked': String(on), 'aria-label': a[0], title: a[0], style: { background: a[1] }, onClick: function () { p.onChange(a[1]); } },
        on ? h(T.Icon, { name: 'check', size: 16, strokeWidth: 2.6, style: { color: onAccentOf(a[1]) } }) : null);
    }),
    h('span', { className: 'vsep', style: { margin: '0 4px' } }),
    h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 'var(--font-size-body-sm)', color: 'var(--text-2)' } },
      h('input', { type: 'color', className: 'color-in', value: p.value || p.fallback, 'aria-label': 'Custom ' + p.label.toLowerCase(), onChange: function (e) { p.onChange(e.target.value); }, style: custom ? { boxShadow: '0 0 0 2px var(--bg), 0 0 0 4px var(--text)' } : null }),
      'Custom'));
}

/**
 * Button that opens the JSON file picker.
 * @param {{onFile: function(File), icon: ?string, size: ?string, children: *}} p Callback for the chosen file, icon, size and button label.
 */
function JsonFileButton(p) {
  var ref = useRef(null);
  function change(e) {
    var file = e.target.files && e.target.files[0];
    // Picker cleared: choosing the same file again must read it again.
    e.target.value = '';
    if (file) p.onFile(file);
  }
  return h(Frag, null,
    h('input', { ref: ref, type: 'file', accept: '.json,application/json', hidden: true, onChange: change }),
    h(T.Button, { icon: p.icon, size: p.size, onClick: function () { ref.current.click(); } }, p.children));
}

var SKELETON_WIDTHS = ['62%', '44%', '70%', '52%', '66%', '40%'];
/**
 * Placeholder rows shaped like a list, line for line, so that the list keeps its height when the data arrives.
 * A line is a type style whose line height it takes, or a height in pixels for a line built around an avatar.
 * @param {{count: number, avatar: number, square: boolean, lines: Array, heading: boolean, label: string}} p Row count, avatar size, group avatar, text lines of a row (one body line by default),
 *   section label above the rows and announcement read by screen readers.
 */
function SkeletonRows(p) {
  var lines = p.lines || ['body'];
  var rows = [];
  for (var i = 0; i < p.count; i++) {
    rows.push(h('div', { key: i, className: 'skel-row' },
      h(T.Skeleton, { circle: !p.square, width: p.avatar, height: p.avatar }),
      h('span', { className: 'skel-lines' }, lines.map(function (line, j) {
        return h('span', { key: j, className: 'skel-line', style: { height: typeof line === 'number' ? line : 'var(--line-height-' + line + ')' } },
          h(T.Skeleton, { width: j ? '85%' : SKELETON_WIDTHS[i % SKELETON_WIDTHS.length], height: j ? 10 : 12 }));
      }))));
  }
  return skeletonList(p, rows);
}

/**
 * Placeholder rows of the Chats, Friends and Meet people lists, built on the markup of their rows so that every line keeps its height.
 * @param {{count: number, about: boolean, heading: boolean, label: string}} p Row count, two lines of profile text as in Meet people in place of the last message,
 *   section label above the rows and announcement read by screen readers.
 */
function ConvSkeletons(p) {
  var rows = [];
  for (var i = 0; i < p.count; i++) {
    rows.push(h('div', { key: i, className: cx('conv skel-conv', p.about && 'person') },
      h(T.Skeleton, { circle: true, width: p.about ? 44 : 32, height: p.about ? 44 : 32 }),
      h('span', { className: cx('conv-main', !p.about && 'conv-grid') },
        h('span', { className: 'conv-name' }, h(T.Skeleton, { width: SKELETON_WIDTHS[i % SKELETON_WIDTHS.length], height: 12 })),
        h('span', { className: 'conv-meta' }, h(T.Skeleton, { width: 72, height: 10 })),
        p.about ? h('span', { className: 'conv-about skel-about' }, h(T.Skeleton, { width: '90%', height: 10 }), h(T.Skeleton, { width: '55%', height: 10 }))
          : h('span', { className: 'conv-prev' }, h(T.Skeleton, { width: '85%', height: 10 })))));
  }
  return skeletonList(p, rows);
}

/**
 * Live region that holds placeholder rows, with the section label the loaded list starts with.
 * @param {{heading: boolean, label: string}} p Section label above the rows and announcement read by screen readers.
 * @param {Array} rows Placeholder rows.
 */
function skeletonList(p, rows) {
  return h('div', { role: 'status', className: 'skel-list' },
    p.heading ? h('div', { className: 'mlabel' }, h(T.Skeleton, { width: 64, height: 10 })) : null,
    h('span', { className: 'tc-sr' }, p.label), rows);
}

/**
 * Makes the interface behind the top dialog inert so that Tab and screen readers stay in it.
 * The app and the dialogs under the top one become inert. Menus and toasts, above the dialogs, stay reachable, except the toasts during a session loss (Toasts, under).
 * @param {{dialogs: Array}} layer Layer given by Layers.
 */
function syncInert(layer) {
  // Dialogs that close in the same render have already lost their node: they no longer keep the app inert.
  var layers = layer.dialogs.filter(function (r) { return r.current; }).map(function (r) { return r.current.closest('.overlay'); });
  (layer.mount || appMount()).toggleAttribute('inert', layers.length > 0);
  layers.forEach(function (el, i) { el.toggleAttribute('inert', i < layers.length - 1); });
}
/**
 * Puts a modal layer on top of the open dialogs.
 * @param {{dialogs: Array}} layer Layer given by Layers.
 * @param {Object} ref Ref of the layer overlay or of an element inside it.
 */
function openModal(layer, ref) { layer.dialogs.push(ref); syncInert(layer); }
/**
 * Takes a modal layer out of the open dialogs.
 * It comes before the focus goes back to where it was, since an element in an inert app takes no focus.
 * @param {{dialogs: Array}} layer Layer given by Layers.
 * @param {Object} ref Ref given to openModal.
 */
function closeModal(layer, ref) { layer.dialogs.splice(layer.dialogs.indexOf(ref), 1); syncInert(layer); }
function Dialog(p) {
  var ref = useRef(null), layer = useContext(LayerCtx);
  useEffect(function () {
    var rootNode = ref.current ? ref.current.getRootNode() : document;
    var prev = rootNode.activeElement;
    var el = ref.current && ref.current.querySelector('[data-autofocus], input, textarea, select, button');
    if (el) el.focus();
    openModal(layer, ref);
    function onKey(e) {
      // Every dialog listens on document: only the top one reacts.
      if (layer.dialogs[layer.dialogs.length - 1] !== ref) return;
      if (e.key === 'Escape' && p.onClose) { e.stopPropagation(); p.onClose(); }
      if (e.key === 'Tab' && ref.current) {
        // A disabled control takes no focus: at either end of the list, Tab would leave the dialog past it.
        var f = ref.current.querySelectorAll('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        var active = rootNode.activeElement;
        if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
      }
    }
    // Dialog that cannot be closed: Escape is stopped in the capture phase, before the dialogs and menus open below that listen on document.
    function onEscape(e) { if (e.key === 'Escape') e.stopPropagation(); }
    var blocking = !p.onClose, doc = ref.current ? ref.current.ownerDocument : document;
    doc.addEventListener('keydown', onKey);
    if (blocking) doc.addEventListener('keydown', onEscape, true);
    return function () {
      closeModal(layer, ref);
      doc.removeEventListener('keydown', onKey);
      if (blocking) doc.removeEventListener('keydown', onEscape, true);
      if (prev && prev.focus) prev.focus();
    };
  }, []);
  return h(Portal, null, h('div', { className: cx('overlay', p.sheet && 'sheet', p.center && 'center'), onMouseDown: function (e) { if (e.target === e.currentTarget && p.onClose) p.onClose(); } },
    h('div', { className: cx('dialog', p.wide && 'wide', p.sheet && 'sheet', p.className), role: p.role || 'dialog', 'aria-modal': 'true', 'aria-label': p.label || p.title, style: p.style, ref: ref },
      p.title ? h('div', { className: 'dialog-head' }, h('h2', p.focusTitle ? { tabIndex: -1, 'data-autofocus': true } : null, p.title), p.description ? h('p', null, p.description) : null) : null,
      p.children,
      p.footer ? h('div', { className: 'dialog-foot' }, p.footer) : null)));
}

function ConfirmDialog(p) {
  var c = p.confirm;
  return h(Dialog, {
    title: c.title, description: c.body, onClose: p.onClose,
    footer: [
      h(T.Button, { key: 'c', variant: 'ghost', onClick: p.onClose }, 'Cancel'),
      h(T.Button, { key: 'o', variant: c.danger ? 'danger' : 'primary', 'data-autofocus': true, onClick: function () { p.onClose(); c.onConfirm(); } }, c.confirmLabel || 'Confirm')
    ]
  });
}

var TOAST_MS = 4500, TOAST_BASE_MS = 2500, TOAST_CHAR_MS = 55, TOAST_ERROR_MS = 8000, TOAST_ACTION_MS = 2500, TOAST_MAX_MS = 10000, TOAST_LEAVE_MS = 200;
var TOAST_ICON = { success: 'check', info: 'info', error: 'alert' };
/**
 * Returns how long a notification stays: longer for a long text, for a failure and for an action to reach.
 * @param {{text: string, tone: string=, action: Object=}} t Notification.
 * @returns {number} Delay in milliseconds.
 */
function toastDelay(t) {
  var ms = Math.max(TOAST_MS, TOAST_BASE_MS + String(t.text).length * TOAST_CHAR_MS);
  if (t.tone === 'error') ms = Math.max(ms, TOAST_ERROR_MS);
  return Math.min(TOAST_MAX_MS, ms + (t.action ? TOAST_ACTION_MS : 0));
}
/**
 * Stack of notifications.
 * @param {{toasts: Array, dismiss: function(string), under: boolean=}} p Notifications, their closing by id, and true to put them under the dialogs.
 */
function Toasts(p) {
  return h(Portal, null, h('div', { className: cx('toasts', p.under && 'toasts-under'), role: 'status', 'aria-live': 'polite' },
    p.toasts.map(function (t) { return h(Toast, { key: t.id, toast: t, dismiss: p.dismiss }); })));
}
/**
 * Notification that folds away once its delay has run.
 * The delay waits while the toast is hovered or holds the focus, and while the page is hidden. A toast shown again (rev) starts it over.
 * @param {{toast: Object, dismiss: function(string)}} p Notification and its closing by id.
 */
function Toast(p) {
  var t = p.toast, tone = t.tone || 'info', ref = useRef(null);
  var a = useState(false), hovered = a[0], setHovered = a[1];
  var b = useState(false), focused = b[0], setFocused = b[1];
  var c = useState(document.visibilityState !== 'visible'), hidden = c[0], setHidden = c[1];
  var e = useState(false), leaving = e[0], setLeaving = e[1];
  var left = useRef(0);
  var held = hovered || focused || hidden;
  useEffect(function () {
    function onVisibility() { setHidden(document.visibilityState !== 'visible'); }
    document.addEventListener('visibilitychange', onVisibility);
    return function () { document.removeEventListener('visibilitychange', onVisibility); };
  }, []);
  // Declared before the timer: on a new rev, the timer stops on what was left, then starts on the full delay set here.
  useEffect(function () { left.current = toastDelay(t); setLeaving(false); }, [t.rev]);
  useEffect(function () {
    if (held || leaving) return;
    var start = Date.now(), timer = setTimeout(function () { setLeaving(true); }, left.current);
    return function () { clearTimeout(timer); left.current -= Date.now() - start; };
  }, [held, leaving, t.rev]);
  useLayoutEffect(function () {
    if (!leaving) return;
    var el = ref.current;
    // Height set in pixels and read back before it goes to zero: a transition has no start on an automatic height.
    el.style.height = el.offsetHeight + 'px';
    el.getBoundingClientRect();
    el.style.height = '0';
    var timer = setTimeout(function () { p.dismiss(t.id); }, TOAST_LEAVE_MS);
    return function () { clearTimeout(timer); el.style.height = ''; };
  }, [leaving]);
  return h('div', {
    ref: ref, className: cx('toast', leaving && 'toast-leaving'), 'data-tone': tone,
    onMouseEnter: function () { setHovered(true); }, onMouseLeave: function () { setHovered(false); },
    onFocus: function () { setFocused(true); },
    // The focus moving from one of its buttons to the other keeps the toast held.
    onBlur: function (ev) { if (!ev.currentTarget.contains(ev.relatedTarget)) setFocused(false); }
  },
    h('span', { key: t.rev || 0, className: 'toast-icon' }, h(T.Icon, { name: t.icon || TOAST_ICON[tone], size: 16 })),
    h('span', { className: cx('grow', t.clamp && 'toast-clamp') }, t.text),
    t.action ? h(T.Button, { size: 'sm', variant: 'ghost', className: 'toast-action', onClick: function () { setLeaving(true); t.action.run(); } }, t.action.label) : null,
    h(T.IconButton, { icon: 'x', label: 'Dismiss', size: 28, iconSize: 14, className: 'toast-close', onClick: function () { setLeaving(true); } }));
}

var CONN_DONE_MS = 2000, CONN_LEAVE_MS = 150;
var CONN_COPY = {
  trying: { title: 'Reconnecting to ', text: 'Messages you send now may not arrive.' },
  done: { title: 'Reconnected to ', text: null },
  failed: { title: "Couldn't reconnect to ", text: 'Try again, or reload the page if it keeps failing.' }
};
/**
 * Returns the phase the connection banner moves to from the one it shows.
 * A first connection has no sequence of attempts and shows nothing.
 * @param {{conn: string, retrying: boolean}} p Connection state and sequence of automatic attempts in progress.
 * @param {?string} phase Phase shown: trying, done, failed, leaving or null.
 * @returns {?string}
 */
function connPhase(p, phase) {
  if (p.conn === 'open') return phase === 'trying' || phase === 'failed' ? 'done' : phase;
  if (p.retrying) return 'trying';
  if (p.conn === 'closed') return 'failed';
  return phase ? 'trying' : null;
}
/**
 * Banner of a lost live connection: one block whose icon and text change in place from reconnecting to reconnected, then folds away, or to failed.
 * @param {{name: string, conn: string, retrying: boolean, onRetry: Function, inset: number=}} p Named connection (#group or private messages), its state, its automatic attempts, a new sequence of attempts and the side margin.
 */
function ConnectionBanner(p) {
  var st = useState(function () { return connPhase(p, null); }), phase = st[0], setPhase = st[1];
  var next = connPhase(p, phase);
  if (next !== phase) setPhase(next);
  useEffect(function () {
    if (phase !== 'done' && phase !== 'leaving') return;
    var t = setTimeout(function () { setPhase(phase === 'done' ? 'leaving' : null); }, phase === 'done' ? CONN_DONE_MS : CONN_LEAVE_MS);
    return function () { clearTimeout(t); };
  }, [phase]);
  if (!next) return null;
  var shown = next === 'leaving' ? 'done' : next, copy = CONN_COPY[shown];
  return h('div', { className: cx('conn-banner', next === 'leaving' && 'conn-banner-leaving'), 'data-phase': shown, role: 'status', style: p.inset != null ? { marginLeft: p.inset, marginRight: p.inset } : null },
    h('div', { className: 'conn-banner-clip' }, h(T.Banner, {
      icon: h(ConnectionIcon),
      title: h('span', { key: shown, className: 'conn-fade' }, copy.title + p.name),
      action: shown === 'failed' ? h('span', { className: 'conn-banner-actions conn-fade' },
        h(T.Button, { size: 'sm', variant: 'ghost', onClick: p.onRetry }, 'Try again'),
        h(T.Button, { size: 'sm', onClick: function () { location.reload(); } }, 'Reload')) : null
    }, copy.text ? h('span', { key: shown, className: 'conn-fade' }, copy.text) : null)));
}
/**
 * Icon of the connection banner. The three icons stay stacked so that the phase cross-fades them in CSS.
 */
function ConnectionIcon() {
  return h('span', { className: 'conn-icon' },
    h('span', { className: 'conn-icon-spin' }, h(T.Spinner, { size: 16 })),
    h('span', { className: 'conn-icon-check' }, h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
      h('path', { d: 'M20 6 9 17l-5-5', pathLength: 1 }))),
    h('span', { className: 'conn-icon-alert' }, h(T.Icon, { name: 'alert', size: 16 })));
}

// -- People -------------------------------------------------------------------
/**
 * Shows the short role of a member as a badge next to their name.
 * @param {?string} role Role of the member in the group.
 */
function roleBadge(role) { return role ? h(T.Badge, role === 'owner' ? { tone: 'moon', icon: 'crown' } : { tone: 'moon-quiet', icon: 'shield' }, ROLE_LABEL[role]) : null; }
/**
 * Marks the user's own row in a list.
 * @param {boolean} isMe Row of the signed-in user.
 */
function youBadge(isMe) { return isMe ? h(T.Badge, null, 'You') : null; }
// Registered accounts only: a guest carries a # before their name and cannot impersonate it.
var DEVELOPERS = ['marjorie'];
/**
 * Marks a Nightango developer next to their name, as an icon in lists and messages.
 * @param {string} name Member name, in lowercase.
 * @param {boolean} [full] Shows the text, in the open profile.
 */
function developerBadge(name, full) { return DEVELOPERS.indexOf(name) !== -1 ? traitBadge('code', 'Nightango developer', full) : null; }
/**
 * Marks a Chatango Premium account next to its name, as an icon in lists.
 * @param {boolean} premium Premium active according to the mini profile.
 * @param {boolean} [full] Shows the text, in the open profile.
 */
function premiumBadge(premium, full) { return premium ? traitBadge('gem', 'Premium', full) : null; }
/**
 * Badge of a trait of a person, icon only unless the text is asked for.
 * @param {string} icon Icon name.
 * @param {string} label Trait name.
 * @param {boolean} [full] Shows the text.
 */
function traitBadge(icon, label, full) { return full ? h(T.Badge, { tone: 'moon', icon: icon }, label) : h(T.Badge, { tone: 'moon', icon: icon, label: label }); }
/**
 * Gives the presence of a list row to screen readers while the avatar dot stays visual only.
 * @param {string} status Member presence.
 */
function presenceSr(status) { return h('span', { className: 'tc-sr' }, ', ' + statusLabel(status)); }
/**
 * Avatar and name of a person in a single button that opens their profile card.
 * @param {{name: string, label: string, gid: string, size: number, status: string, ring: string, avatarOnly: boolean, inert: boolean}} p Account name, name to show instead of the member's spelling, group the card opens from, avatar size, presence and outline of its dot, avatar without the name, plain text for someone without an account.
 */
function Person(p) {
  var app = useAppApi(), shown = useStatePart(function (s) { return shownName(s, p.name); }), label = p.label || shown;
  var avatar = h(T.Avatar, { name: p.name, size: p.size, status: p.status, ring: p.ring }), text = p.avatarOnly ? null : h('span', { className: 'namebtn' }, label);
  if (p.inert) return h('span', { className: 'person-tag' }, avatar, text);
  return h('button', { type: 'button', className: p.avatarOnly ? 'avatar-btn' : 'person-tag', 'aria-label': 'View ' + label + "'s profile", onClick: function () { app.ui.openProfile(p.name, p.gid || null); } }, avatar, text);
}
