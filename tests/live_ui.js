// End-to-end test of live mode: fake BetterChatango client, interface driven like a user would.
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const S = process.argv[2];
const errors = [];
const vc = new VirtualConsole();
vc.on('error', e => errors.push(String(e && e.message || e)));
vc.on('jsdomError', e => errors.push('jsdom: ' + e.message));
// The bridge only logs an operation that throws: the steps read these logs.
const opFailures = [];
vc.on('warn', e => {
  if (/^\[torch-skin\] could not apply/.test(String(e))) opFailures.push(String(e));
  if (!/act\(|ReactDOM.render|useLayoutEffect|\[torch-skin\]/.test(String(e))) errors.push('warn: ' + String(e).slice(0, 300));
});

const dom = new JSDOM(`<!doctype html><html><head></head><body>
  <input data-text-field="age" value="34"><select data-text-field="gender"><option value="?">?</option><option value="M" selected>M</option><option value="F">F</option></select>
  <input data-text-field="location" value="Rouen"><textarea data-text-field="about">Hello there</textarea><textarea data-text-field="full">FULL PAGE</textarea>
  <div data-setting="show_profile"><input type="checkbox" checked></div>
  <div data-preload="fonts"><form data-form="msgstyles">
    <label><input type="checkbox" name="bold"><span class="fa-bold"></span></label><label><input type="checkbox" name="italics"><span class="fa-italic"></span></label>
    <label><input type="checkbox" name="underline"><span class="fa-underline"></span></label><label><input type="checkbox" name="strikethrough"><span class="fa-strikethrough"></span></label>
    <span class="text-field font-size"><select class="font-size text-input">${Array.from({ length: 14 }, (_, i) => `<option value="${i + 9}"${i + 9 === 11 ? ' selected' : ''}>${i + 9}</option>`).join('')}</select></span>
    <input type="color" value="#000000" data-color="fontColor"><input type="color" value="#000000" data-color="nameColor">
    <span class="text-field font-face"><select class="font-face text-input">${Array.from({ length: 9 }, (_, i) => `<option value="${i}">${i}</option>`).join('')}</select></span>
    <input type="checkbox" name="stylesOn">
  </form></div>
  <span data-sidebar="private"></span>
  <div id="app"></div></body></html>`, { runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc, url: 'https://st.chatango.com/' });
const w = dom.window, d = w.document;
w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
w.HTMLElement.prototype.scrollIntoView = function () {};
w.Element.prototype.setPointerCapture = function () {};
// jsdom has no IntersectionObserver: the test triggers the intersection itself.
const observers = [];
w.IntersectionObserver = function (cb, opts) {
  const o = { cb, opts, targets: [], observe(t) { o.targets.push(t); }, unobserve(t) { o.targets = o.targets.filter(x => x !== t); }, disconnect() { o.targets = []; } };
  observers.push(o);
  return o;
};

// jsdom has neither CSS.supports nor ResizeObserver: the message log takes the path without native anchoring or measuring.
w.CSS = { supports: () => false };
w.ResizeObserver = function () { return { observe() {}, disconnect() {} }; };
// The bridge polls BetterChatango's sockets every 2 s: the sign-in also runs a poll at a chosen moment.
let pollSockets = null;

/* ---------- Fake BetterChatango client ---------- */
const sent = [], posts = [], calls = [];
// Archive targets of the sent PMs, read by the bridge on reload.
const sentPmArchive = [];
// vissle response to a file upload (chatango/upload).
let uploadReply = () => Promise.resolve('data:abc/f.png');
let shown = 0;
w.__TORCH_LIVE__ = true;
w.__TORCH_SHOW__ = () => { shown++; };
w.__TORCH_MOUNT__ = d.getElementById('app');
function noop() {}
// Diagnostic journal of the page code: the bridge gives it the account at sign-in and notes its connections there.
const journal = [];
w.__TORCH_JOURNAL__ = { limit: 1000, add: (k, m) => { journal.push({ t: clock(), k, m: String(m) }); }, signIn: noop, entries: () => journal.slice(), clear: () => { journal.length = 0; }, subscribe: () => noop };
// Like a browser WebSocket: a frame reaches onmessage only while the socket is open.
const sockets = [];
w.WebSocket = function (url) { this.url = url; this.readyState = 0; sockets.push(this); };
w.WebSocket.prototype.close = function () { this.readyState = 3; };
w.WebSocket.prototype.receive = function (frame) { if (this.readyState === 1) this.onmessage({ data: frame }); };
// Held: client.connect opens a socket like socketEvent, whose ok registers the group and whose inited settles the attempt.
let connectHeld = false;
const groupHandlers = ['b', 'i', 'u', 'ok', 'mods', 'inited', 'groupflagsupdate', 'getannc', 'annc', 'bw', 'blocklist', 'unblocklist', 'blocked', 'unblocked', 'allunblocked', 'bansearchresult', 'badbansearchstring', 'modactions', 'nomore', 'delete', 'deleteall', 'clearall', 'g_participants', 'participant', 'n', 'denied', 'updgroupinfo', 'msglexceeded'];
const privHandlers = ['OK', 'presence', 'msg', 'msgoff', 'wl', 'wladd', 'wldelete', 'wlonline', 'wloffline', 'idleupdate', 'block_list', 'unblocked', 'show_fw', 'kickingoff', 'settings', 'premium'];
// Record of the BetterChatango history database (saveMessage): key ts, the frame timestamp.
const pmRecord = (target, data, unread) => ({ target, ts: parseFloat(data.split(':')[4]), data, unread });
const pmRecords = [
  // Archived unread before the update: the migration marks it read.
  pmRecord('dave', 'msg:dave:marjorie:unknown:1700000000.5:0:<n000/>Hello &amp; welcome', 1),
  pmRecord('dave', 'msg:marjorie:marjorie:unknown:1700000100.5:0:<n000/>Thanks', 0),
  pmRecord('fay', 'msg:fay:marjorie:unknown:1700000050.5:0:<n3366FF/><m v="1"><g x12s9900cc="4">Old styled</g></m>', 0)
];
// Like BetterChatango: a received PM is archived unread, since the bridge never gives BetterChatango the PM focus.
// Key already taken: BetterChatango retries one second later (ConstraintError), frame timestamp included.
function saveMessage(data) {
  while (pmRecords.some(r => r.ts === parseFloat(data[3]))) data[3] = String(parseFloat(data[3]) + 1);
  pmRecords.push(pmRecord(data[0], 'msg:' + data.join(':'), 1));
}
const { keyCmp, keyRange, fakePmDb } = require('./fake-pm-db.js');
w.IDBKeyRange = keyRange;
const migrationFlag = () => !!JSON.parse(w.localStorage.getItem('torch-skin:marjorie') || '{}').pmReadMigrated;
const pmTransaction = fakePmDb(pmRecords, () => calls.push(['written', migrationFlag()]));
// BetterChatango favorite_media database: media object store keyed by url, url and name indexes, writes applied at the end of the transaction.
const mediaRecords = [{ url: 'https://x.test/old.png', name: 'old' }];
function mediaTransaction() {
  const tx = {}, writes = [];
  // Like IndexedDB, a transaction without any request also completes.
  setTimeout(() => { if (!writes.length && tx.oncomplete) tx.oncomplete(); }, 0);
  const answer = value => { const req = {}; setTimeout(() => { req.result = value(); req.onsuccess({ target: req }); }, 0); return req; };
  const write = op => {
    if (!writes.length) setTimeout(() => { writes.forEach(f => f()); if (tx.oncomplete) tx.oncomplete(); }, 0);
    writes.push(op); return {};
  };
  const cursor = list => {
    const req = {}; let i = 0;
    const read = () => { const rec = list[i]; req.onsuccess({ target: { result: rec ? { value: Object.assign({}, rec), continue() { i++; setTimeout(read, 0); } } : null } }); };
    setTimeout(read, 0); return req;
  };
  const store = {
    transaction: tx,
    index: name => ({ openCursor: range => cursor(mediaRecords.filter(r => typeof r[name] === 'string' && (!range || keyCmp(r[name], range.lower) >= 0)).sort((a, b) => keyCmp([a[name], a.url], [b[name], b.url]))) }),
    get: url => answer(() => mediaRecords.find(r => r.url === url)),
    getAll: () => answer(() => mediaRecords.slice().sort((a, b) => keyCmp(a.url, b.url))),
    put: rec => write(() => { const i = mediaRecords.findIndex(r => r.url === rec.url); mediaRecords.splice(i >= 0 ? i : mediaRecords.length, i >= 0 ? 1 : 0, Object.assign({}, rec)); }),
    delete: url => write(() => { const i = mediaRecords.findIndex(r => r.url === url); if (i >= 0) mediaRecords.splice(i, 1); })
  };
  tx.objectStore = () => store;
  return tx;
}
// Snapshot of the BetterChatango style when it builds a message body (sendMessage with length).
let styleProbe = null;
// Like BetterChatango, each PM build draws a new <i…/> key: a second build would not give the key that was sent.
let pmBuilds = 0;
const styleAtBuild = [];
function fakeGroup() { return { socket: { readyState: 1 }, user: { badge: 0, channel: { select: 0 } }, room: { information: { title: 'Test group', description: 'A test room' } }, load: 5 }; }
const C = {
  // DENIED: BetterChatango shows a blocking alert().
  // msg and msgoff: BetterChatango archives the message in its history database (saveMessage), only once.
  // connect: BetterChatango opens its own PM screen.
  event: { group: Object.fromEntries(groupHandlers.map(n => [n, noop])), private: Object.assign(Object.fromEntries(privHandlers.map(n => [n, noop])), { DENIED() { calls.push(['alert']); }, msg(c, s, room, data) { saveMessage(data); }, msgoff(c, s, room, data) { calls.push(['archive', !!C.database.pm]); saveMessage(data); }, connect() { calls.push(['betterChatangoPmScreen']); } }) },
  user: { name: '', avatar: { x0: 50, y0: 50, ts: 50 }, style: false }, groups: {}, focus: 'test',
  settings: { privacy: { groups: { connect_own: false, connect_recent: false, connect_favorite: true, favorite: [] }, private_messages: { connect_start: true } }, notifications: { muted: { groups: [] }, sound: { play_mention: true, volume_mention: 30, play_online: false, volume_online: '45' } }, safety: { users: { ignore: [] }, whitelist: { enable: true, domain: ['i.imgur.com'] } } },
  on(ev, cb) { d.addEventListener('chatango_' + ev, cb); },
  emit(ev, data) { d.dispatchEvent(new w.CustomEvent('chatango_' + ev, { detail: data })); },
  // Like BetterChatango, a sent PM is archived under client.private.focus, and not at all while it is false (inject.js:4633-4645).
  socket(gid, frame) {
    sent.push([gid, frame]);
    if (gid === 'private_message' && frame.indexOf('msg:') === 0 && C.private.focus) sentPmArchive.push({ target: C.private.focus, frame });
  },
  sendMessage(data, length, group, user) {
    if (length && styleProbe) styleAtBuild.push({ group, style: styleProbe() });
    // Like BetterChatango, a PM body wraps the text in the emphasis of the style, uppercase, and replaces a YouTube link with its <i> tag.
    if (length && group === 'private_message') {
      const on = cls => C.user.style && d.querySelector('[data-preload="fonts"] ' + cls).previousElementSibling.checked;
      const open = (on('.fa-bold') ? '<B>' : '') + (on('.fa-italic') ? '<I>' : '') + (on('.fa-underline') ? '<U>' : '') + (on('.fa-strikethrough') ? '\u2593' : '');
      const close = (on('.fa-strikethrough') ? '\u2592' : '') + (on('.fa-underline') ? '</U>' : '') + (on('.fa-italic') ? '</I>' : '') + (on('.fa-bold') ? '</B>' : '');
      return '<n3366FF/><ipm' + String(++pmBuilds).padStart(5, '0') + '/><m v="1"><g x12s9900cc="4">' + open + data.replace(/https:\/\/youtu\.be\/([\w-]{11})\S*/, '<i s="vid://yt:$1" w="126" h="93"/>') + close + '</g></m>';
    }
    if (length) return '<n000/><f x11000="0">' + data;
    calls.push(['pm', group, user, data]);
  },
  // Like BetterChatango's socketEvent: a group still in cache.connect is ignored, its promise never settles.
  cache: { connect: [] },
  connect(gid) {
    if (C.cache.connect.includes(gid)) return new Promise(noop);
    C.cache.connect.push(gid);
    calls.push(['connect', gid, !!C.database.pm]);
    if (connectHeld) return new Promise(resolve => {
      const socket = new w.WebSocket('wss://s12.chatango.com:8080/');
      socket.onmessage = e => {
        const [name, ...data] = e.data.split(':');
        C.event.group[name](C, socket, gid, data);
        if (name === 'ok') C.groups[gid] = Object.assign(fakeGroup(), { socket });
        if (name === 'inited') resolve(socket);
      };
    });
    if (gid !== 'private_message' && !C.groups[gid]) C.groups[gid] = fakeGroup(); return Promise.resolve({});
  },
  setFocus(o) { calls.push(['focus', o.group]); }, disconnectFrom(gid) { calls.push(['disconnect', gid]); delete C.groups[gid]; },
  systemMessage() {}, setNotice() {}, setProfile(dt) { calls.push(['setProfile', dt]); },
  // Like BetterChatango, which fetches the oEmbed of a received YouTube link on its own (inject.js:7157).
  renderYouTube(link) { w.fetch('https://www.youtube.com/oembed?url=' + link + '&format=json'); },
  post(url, form, item) {
    const f = {}; form.forEach((v, k) => { f[k] = v; }); posts.push({ url, f, item });
    if (/chatango\/upload$/.test(url)) return uploadReply();
    // BetterChatango avatar and cropping forms: pix for the picture, full profile with the square for the cropping.
    if (f.action === 'fullpic') return Promise.resolve('pix:1');
    if (f.action === 'thumb') return Promise.resolve('x0=' + f.x0 + '&y0=' + f.y0 + '&ts=' + f.ts + '&age=40&sex=M&loc=Paris&eline=Hi&dir=checked');
    return Promise.resolve(/creategroup/.test(url) ? 'groupcreated' : 'age=40&sex=M&loc=Paris&eline=Hi&dir=checked');
  },
  private: { focus: false, socket: { readyState: 0 }, premium: {}, clearHistory(t) { calls.push(['clearHistory', t]); } },
  database: { pm: { transaction: pmTransaction } }
};
const CH = {
  // Like BetterChatango, which fetches the msgbg.xml of a Premium message author on its own (inject.js:504).
  getBackground(o) { w.fetch(CH.subdomain.msgbg(o.username, 'xml')); },
  getAnon() { return '!anon1234'; }, path(p, sub) { return 'https://' + (sub ? sub + '.' : '') + 'chatango.com/' + p; },
  subdomain: { mod1: n => 'https://ust.chatango.com/' + n + '/mod1.xml', mod2: n => 'https://ust.chatango.com/' + n + '/mod2.xml', custom_profile: n => 'https://ust.chatango.com/' + n + '/custom_profile.css', msgbg: (n, ext) => 'https://ust.chatango.com/' + n + '/msgbg.' + ext }, error: { creategroup: { groupexists: 'The group name is taken.' } }
};
const SB = { renderGroup(dt) { calls.push(['renderGroup', dt.group]); } };
// Like BetterChatango, its PM tab opens its own PM screen (inject.js:10601).
d.querySelector('[data-sidebar="private"]').onclick = () => { calls.push(['betterChatangoPmScreen']); };
w.__betterChatangoRefs = { client: C, chatango: CH, sidebar: SB, torch: { environment: 'betterchatangoenv' } };
const fetches = [];
let searchHold = null;
const SEARCH_BODY = 'h=zoe;1;2:yann;3:marjorie;9';
let searchBody = SEARCH_BODY;
// Full profile of the account: a non-XML 200 means a missing file, 500 a transient server error.
let ownMod2Status = 200;
const ABOUT = encodeURIComponent('<b>Bold</b> hi<script>alert(1)</script><img src="x" onerror="alert(2)"><a href="javascript:alert(3)">bad</a> <a href="https://example.com/p">good</a> <font color="#ff0000" size="5">red</font>');
// Chatango age, like BetterChatango: current year minus birth year.
const ZOE_BIRTH = '1995-04-02', ZOE_ASL = (new Date().getFullYear() - +ZOE_BIRTH.slice(0, 4)) + ' · F · Lyon';
// Links of the full profile: a repeated address, another scheme, a Chatango profile, a trusted host, SVG, an image map,
// a link that only a second parse of the serialized page creates (mutation XSS), and three shapes that make a link
// only in the frame: a declarative shadow root, a nested frame document and an SVG animation, none of them listed.
const FULL_LINKS = ['https://example.com/p', 'https://abe.chatango.com/', 'https://i.imgur.com/g', 'https://svg.example/', 'https://area.example/', 'https://smuggled.example/'];
const FULL = encodeURIComponent('<h1>Zoe page</h1><script>parent.alert(4)</script><img src="https://img.example/a.png">'
  + '<p><a href="https://example.com/p" target="_top">My site</a> <a href=" https://example.com/p ">again</a> <a href="javascript:alert(5)">Script link</a> <a href="https://abe.chatango.com/">abe</a> <a href="https://i.imgur.com/g">gallery</a></p>'
  + '<svg><a href="https://svg.example/"><text>S</text></a></svg><map name="m"><area href="https://area.example/" alt="Area"></map>'
  + '<div><template shadowrootmode="open"><a target="_self" href="https://shadow.example/">Shadow</a></template></div>'
  + '<iframe srcdoc="<a href=https://nested.example/>Nested</a>"></iframe>'
  + '<svg><a><animate attributeName="href" values="https://animated.example/" fill="freeze"/><text>Animated</text></a><a id="set-link"><text>Set</text></a><set href="#set-link" attributeName="xlink:href" to="https://set.example/"/></svg>'
  + '<math><mtext><table><mglyph><style><a href="https://smuggled.example/">Smuggled</a>');
// Premium background in the real custom_profile.css format (goddess account). Without a file, Chatango returns a JPEG image.
const PREMIUM_END = Math.floor(Date.now() / 1000) + 30 * 86400;
const GODDESS_CSS = 'body { background-color: #9e9ffc; background-image: url(https://cdn.donmai.us/a.png); background-repeat: no-repeat; color: #666564; }\n.profile_text { color: #666564; }\na, a:visited, a:active { color: #5c8a8a; text-decoration: none; }\na:hover { color: #5c8a8a; text-decoration: underline; }\n';
// Valid background past the size cap of the file: read as absent.
const BULKY_CSS = GODDESS_CSS + '/*' + ' '.repeat(5000) + '*/';
// Message background in the msgbg.xml format: attributes of the first element, fields of the BetterChatango background form. A response that is not text/xml means no background.
const MSGBG = {
  rosa: '<?xml version="1.0" ?><bgi bgc="FFCC99" bgalp="100" useimg="1" ialp="40" align="br" tile="0" hasrec="0" isvid="0"/>',
  trap: '<?xml version="1.0" ?><bgi bgc="red;background:url(https://evil.test/a.png)" bgalp="100" useimg="1" ialp="250" align="constructor" tile="1" url="https://evil.test/b.jpg" onload="alert(1)"/>',
  pale: '<?xml version="1.0" ?><bgi bgc="336699" bgalp="0" useimg="1" ialp="-20" align="tl" tile="0" hasrec="0" isvid="0"/>'
};
const RELEASES_GITHUB = 'https://api.github.com/repos/marjoriedotdev/nightango/releases/latest';
const RELEASES_GITLAB = 'https://gitlab.com/api/v4/projects/marjoriedotdev%2Fnightango/releases?order_by=released_at&sort=desc&per_page=20';
// vissle linked accounts: response body, null for a network failure, whoHold holds back the response.
let whoBody = '{}', whoHold = null;
w.fetch = (url, opts) => {
  const f = {}; if (opts && opts.body && opts.body.forEach) opts.body.forEach((v, k) => { f[k] = v; });
  fetches.push({ url, f, credentials: opts && opts.credentials });
  let body = '', type = null, status = 200;
  if (/\/search$/.test(url)) body = searchBody;
  else if (/zoe\/mod1\.xml/.test(url)) body = '<?xml version="1.0"?><mod><body>' + ABOUT + '</body><s>F</s><b>' + ZOE_BIRTH + '</b><l c="FR">Lyon</l></mod>';
  else if (/zoe\/mod2\.xml/.test(url)) body = '<?xml version="1.0"?><mod><body>' + FULL + '</body></mod>';
  else if (/marjorie\/mod1\.xml/.test(url)) {
    // Chatango serves the bio from the last save. Premium without custom_profile.css: the response is not CSS.
    const saved = posts.filter(p => /updateprofile/.test(p.url) && 'line' in p.f).pop();
    body = '<?xml version="1.0"?><mod><body>' + encodeURIComponent(saved ? saved.f.line : 'Old bio') + '</body><s>M</s><b>1990-01-01</b><l>Rouen</l><d>' + PREMIUM_END + '</d></mod>';
  }
  else if (/marjorie\/mod2\.xml/.test(url)) status = ownMod2Status;
  else if (/\/(goddess|expired|sith|lost|bulky)\/mod1\.xml/.test(url)) {
    const end = /expired/.test(url) ? PREMIUM_END - 60 * 86400 : PREMIUM_END;
    body = '<?xml version="1.0"?><mod><body>' + encodeURIComponent('Hi <a href="https://example.com/g">my page</a>') + '</body><s>F</s><b>1990-01-01</b><l>Paris</l><d>' + end + '</d></mod>';
  }
  else if (/goddess\/custom_profile\.css/.test(url)) { body = GODDESS_CSS; type = 'text/css'; }
  else if (/bulky\/custom_profile\.css/.test(url)) { body = BULKY_CSS; type = 'text/css'; }
  else if (/sith\/custom_profile\.css/.test(url)) { body = 'body { background-color: #123456; }'; type = 'image/jpeg'; }
  else if (/lost\/custom_profile\.css/.test(url)) { body = 'body { background-color: #123456; }'; type = 'text/css'; status = 404; }
  else if (/\/msgbg\.xml$/.test(url)) { const n = url.split('/').slice(-2)[0]; body = MSGBG[n] || 'JFIF'; type = MSGBG[n] ? 'text/xml' : 'image/jpeg'; }
  // GitHub is behind GitLab, whose newest release is a beta the update check must skip.
  else if (url === RELEASES_GITHUB) { body = '{"tag_name":"v98.0.0"}'; type = 'application/json'; }
  else if (url === RELEASES_GITLAB) { body = '[{"tag_name":"v100.0.0-beta.1"},{"tag_name":"v99.0.0"},{"tag_name":"v98.0.0"}]'; type = 'application/json'; }
  else if (/^https:\/\/api\.vissle\.me\/v1\/pmr\//.test(url)) { body = '{"pmr":true}'; type = 'application/json'; }
  else if (/^https:\/\/vissle\.me\/api\/v1\/who\//.test(url)) { if (whoBody === null) return Promise.reject(new w.TypeError('Failed to fetch')); body = whoBody; type = 'application/json'; }
  const res = { ok: status === 200, status, headers: { get: k => k.toLowerCase() === 'content-type' ? type : null }, text: () => Promise.resolve(body), json: () => Promise.resolve(body).then(JSON.parse) };
  if (whoHold && /\/who\//.test(url)) return whoHold.then(() => res);
  return searchHold && /\/search$/.test(url) ? searchHold.then(() => res) : Promise.resolve(res);
};

// vissle bridge of the simulated userscript: the response comes back by event, as from the sandbox. Without vissleReply, none comes back.
const vissleReqs = [];
let vissleReply = () => ({ action: 'activity', get: [] });
d.addEventListener('torch-skin:vissle-request', e => {
  const q = JSON.parse(e.detail), reply = vissleReply;
  vissleReqs.push(q);
  if (reply) setTimeout(() => d.dispatchEvent(new w.CustomEvent('torch-skin:vissle-response', { detail: JSON.stringify({ id: q.id, data: reply(q) }) })), 0);
});

// TikTok bridge of the simulated userscript: a post link or a short link ending in "ok" leads to a post with its cover, one ending in "odd" to a reply of another shape, any other one to an error.
const tiktokReqs = [];
const TIKTOK_THUMB = 'https://p16-sign.tiktokcdn.test/obj/';
d.addEventListener('torch-skin:tiktok-request', e => {
  const q = JSON.parse(e.detail);
  tiktokReqs.push(q.url);
  const link = /\/video\//.test(q.url) ? q.url : /ok\/$/.test(q.url) ? 'https://www.tiktok.com/@clown/video/7400000000000000001' : null;
  const out = link ? { post: link.split('/').pop(), link, thumb: TIKTOK_THUMB + link.split('/').pop() + '.jpg' }
    : /odd\/$/.test(q.url) ? { post: 'player', link: 'https://www.tiktok.com/@clown/video/player' } : { error: "Couldn't reach TikTok. Open the link instead." };
  setTimeout(() => d.dispatchEvent(new w.CustomEvent('torch-skin:tiktok-response', { detail: JSON.stringify(Object.assign({ id: q.id }, out)) })), 0);
});

// X bridge of the simulated userscript: post ...1 has a video, post ...2 a sensitive photo, any other one fails.
const xReqs = [];
const X_AVATAR = 'https://pbs.twimg.com/profile_images/1/clown_bigger.jpg', X_TIME = Date.UTC(2026, 9, 31, 12, 34);
const X_THUMB = 'https://pbs.twimg.com/media/', X_VIDEO = 'https://video.twimg.com/ext_tw_video/1/pu/vid/1280x720/a.mp4';
d.addEventListener('torch-skin:x-request', e => {
  const q = JSON.parse(e.detail), id = q.url.split('/status/')[1].split(/[?#]/)[0];
  xReqs.push(id);
  const media = id.endsWith('1') ? { kind: 'video', thumb: X_THUMB + id + '.jpg', video: X_VIDEO, width: 1280, height: 720, sensitive: false }
    : id.endsWith('2') ? { kind: 'photo', thumb: X_THUMB + id + '.jpg', width: 800, height: 600, sensitive: true } : null;
  const out = media ? { author: 'Clown', handle: 'clown', text: 'Post ' + id + '\nsecond line', date: 'Oct 31, 2026', link: 'https://x.com/clown/status/' + id, media, avatar: X_AVATAR, time: X_TIME } : { error: "Couldn't reach X. Open the link instead." };
  setTimeout(() => d.dispatchEvent(new w.CustomEvent('torch-skin:x-response', { detail: JSON.stringify(Object.assign({ id: q.id }, out)) })), 0);
});

// Stored by an older or broken version: values of another type than the default, next to a phase index that replaces "auto".
w.localStorage.setItem('torch-prototype-prefs', JSON.stringify({ notify: null, a11y: 'on', volume: '70', customThemes: { night: 1 }, sky: { calm: 'no', moon: 3 } }));
// The read position of #reads and the roles of #badges are valid values of the previous session, the others are of another type.
w.localStorage.setItem('torch-skin:marjorie', JSON.stringify({ fav: { test: true }, muted: 'test', ignored: null, hidden: null, channels: ['general'], unstyled: {}, style: 'bold', readTs: { reads: 1700000400000 }, badges: { badges: { ola: 'admin', kim: 'mod' } } }));

w.eval(fs.readFileSync('node_modules/react/umd/react.development.js', 'utf8'));
w.eval(fs.readFileSync('node_modules/react-dom/umd/react-dom.development.js', 'utf8'));

/* ---------- Clock ---------- */
// The app timers and Date.now follow real time on a clock that skip moves forward. React, loaded above, keeps the real timers.
// A time the test hands to the app is read on this clock too: Node's own Date.now falls behind it at each skip.
const nativeSetTimeout = w.setTimeout.bind(w), nativeClearTimeout = w.clearTimeout.bind(w);
const timers = new Map();
let ahead = 0, nextTimer = 1;
const clock = () => Date.now() + ahead;
/**
 * Hands a timer to the page for the time left until it is due.
 * @param {number} id Timer id.
 */
function arm(id) {
  const t = timers.get(id);
  t.native = nativeSetTimeout(() => {
    if (t.every === undefined) timers.delete(id); else { t.at = clock() + t.every; arm(id); }
    t.fn.apply(w, t.args);
  }, Math.max(0, t.at - clock()));
}
/**
 * Adds an app timer to the clock.
 * @param {Function} fn Callback of the app.
 * @param {number} ms Delay asked by the app.
 * @param {Array} args Arguments passed to the callback.
 * @param {number} [every] Period of an interval.
 * @returns {number} Timer id.
 */
function addTimer(fn, ms, args, every) {
  const id = nextTimer++;
  timers.set(id, { at: clock() + (+ms || 0), fn, args, every });
  arm(id);
  return id;
}
/**
 * Moves the clock forward to a time and hands the timers to the page again.
 * @param {number} to Clock time to reach.
 */
function jump(to) {
  if (to <= clock()) return;
  ahead += to - clock();
  [...timers.entries()].sort((a, b) => a[1].at - b[1].at || a[0] - b[0]).forEach(([id, t]) => { nativeClearTimeout(t.native); arm(id); });
}
w.Date.now = clock;
w.setTimeout = (fn, ms, ...args) => addTimer(fn, ms, args);
w.setInterval = (fn, ms, ...args) => { if (ms === 2000 && !pollSockets) pollSockets = fn; return addTimer(fn, ms, args, +ms || 0); };
w.clearTimeout = w.clearInterval = id => { const t = timers.get(id); if (t) { nativeClearTimeout(t.native); timers.delete(id); } };

w.eval(fs.readFileSync(S + '/torchds/project/components/bundle.js', 'utf8'));
w.eval(fs.readFileSync(S + '/dist/app.js', 'utf8'));

/* ---------- Helpers ---------- */
const wait = ms => new Promise(r => setTimeout(r, ms));
// At the limit, returns without an error: the next step judges and gives its detail.
const until = async (cond, ms = 5000) => { for (const end = Date.now() + ms; !cond() && Date.now() < end;) await wait(10); };
// Real time left to the page after a timer: an animation frame for the bridge operations, then the render and its effects.
const SETTLE = 50;
/**
 * Moves the clock to the next app timer due by a time and lets the page run it.
 * @param {number} end Clock time not to pass.
 * @returns {Promise<boolean>} False when no timer is due by then.
 */
async function runNextTimer(end) {
  const due = Math.min(...[...timers.values()].map(t => t.at));
  if (!(due <= end)) return false;
  jump(due);
  await wait(SETTLE);
  return true;
}
/**
 * Moves the clock forward and lets the page run the app timers due on the way.
 * @param {number} ms Time to skip.
 */
async function skip(ms) {
  const end = clock() + ms;
  while (await runNextTimer(end));
  jump(end);
  await wait(SETTLE);
}
// Like until on the clock: each app timer runs as soon as the one before has settled.
const skipUntil = async (cond, ms = 5000) => { for (const end = clock() + ms; !cond() && clock() < end;) if (!await runNextTimer(end)) await wait(10); };
const $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
function click(el) { if (!el) throw new Error('missing element'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); }
function byText(sel, txt) { return $$(sel).find(e => e.textContent.trim() === txt) || $$(sel).find(e => e.textContent.includes(txt)); }
function type(el, v) {
  if (!el) throw new Error('missing field');
  const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new w.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
}
function key(el, k) { el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true })); }
function row(title) { const r = $$('.tc-row').find(x => { const t = x.querySelector('.tc-row-title'); return t && t.firstChild && t.firstChild.textContent === title; }); return r && r.querySelector('input, select, button'); }
function menuItem(txt) { return byText('.menu button', txt); }
function frame(prefix) { return sent.map(x => x[1]).filter(f => f.indexOf(prefix) === 0); }
function g(name, room, data) { C.event.group[name](C, {}, room, data); }
function pm(name, data) { C.event.private[name](C, {}, 'private_message', data); }
const log = [];
/**
 * Returns a modactions reply of count actions from id top downwards, one minute apart.
 * @param {number} top Id of the newest action.
 * @param {number} count Number of actions.
 */
function modPage(top, count) {
  const entries = [];
  for (let id = top; id > top - count; id--) {
    const type = id === 149 ? 'chbw' : 'amod', target = id === 150 ? 'bob' : id === 149 ? '' : 'u' + id;
    entries.push(encodeURIComponent(id + ',' + type + ',marjorie,1.1.1.1,' + target + ',' + (1700000000 - (150 - id) * 60) + ','));
  }
  return [entries.join(';')];
}
function step(name, ok, detail) { log.push((ok ? 'ok   ' : 'FAIL ') + name + (ok || detail === undefined ? '' : ' -> ' + JSON.stringify(detail))); }
const MOD = 64 | 16384 | 128 | 256 | 65536;

(async () => {
  await wait(200);
  /* Sign-in and group */
  C.user.name = 'marjorie'; C.user.full = 'Marjorie';
  C.groups.test = fakeGroup();
  C.groups.edits = fakeGroup();
  C.groups.reads = fakeGroup();
  C.emit('clientLogin', C);
  // Before the first signed-in render: a message in a group opened later, then the connection changes of a socket poll.
  g('b', 'edits', ['1700000100.1', 'Alice', '', 'u1', 'UNID1', 'tmp0', '1.2.3.4', '0', '', '<n000/><f x11000="0">Sent before the first render']);
  pollSockets();
  await wait(100);
  const earlyFailures = opFailures.slice();
  step('overlay shown after login', shown === 1);
  const fetchesAtLogin = fetches.length;
  C.renderYouTube('https://youtu.be/dQw4w9WgXcQ', 'dQw4w9WgXcQ', d.createElement('div'));
  CH.getBackground({ username: 'alice', node: d.createElement('div') });
  await until(() => !!byText('.toast', 'Nightango 99.0.0 is available.'));
  const releaseAsks = fetches.filter(x => x.url === RELEASES_GITHUB || x.url === RELEASES_GITLAB);
  step('newest stable release of GitHub and GitLab announced once at sign-in, past a newer beta, each host asked once without credentials',
    !!byText('.toast', 'Nightango 99.0.0 is available.') && releaseAsks.length === 2 && releaseAsks[0].url !== releaseAsks[1].url && releaseAsks.every(x => !x.credentials), releaseAsks);
  step("BetterChatango's own oEmbed and message background requests muted", fetches.length === fetchesAtLogin, fetches.slice(fetchesAtLogin).map(x => x.url));
  // Like BetterChatango 6 s after sign-in, with PMs at startup on (inject.js:1365-1369).
  if (C.settings.privacy.private_messages.connect_start) d.querySelector('[data-sidebar="private"]').click();
  const pmAtStartup = { screen: calls.filter(c => c[0] === 'betterChatangoPmScreen').length, setting: C.settings.privacy.private_messages.connect_start, stored: w.localStorage.getItem('settings') };
  step("BetterChatango's PM screen stays closed after sign-in with PMs at startup on, and the setting keeps its value",
    JSON.stringify(pmAtStartup) === JSON.stringify({ screen: 0, setting: true, stored: null }), pmAtStartup);
  SB.renderGroup({ group: 'test', header: 'Test' });
  g('ok', 'test', ['marjorie', '', '', '', '1700000000', '', 'alice,' + MOD + ';bob,' + (MOD | 2 | 16), String(64)]);
  await until(() => !!$('.log .tc-skeleton'));
  const groupSkeleton = { beforeInit: !!$('.log .tc-skeleton') };
  g('inited', 'test', []);
  g('g_participants', 'test', ['S1:1700:U1:Alice:None;S2:1700:U2:Bob:None;S3:1700:U3:None:None']);
  await until(() => !$('.log .tc-skeleton'));
  groupSkeleton.afterInit = !!$('.log .tc-skeleton');
  step('group opens', !!byText('h1', 'test'));
  const storedPrefs = JSON.parse(w.localStorage.getItem('torch-prototype-prefs') || '{}');
  const storedAccount = JSON.parse(w.localStorage.getItem('torch-skin:marjorie') || '{}');
  step('stored values of another type load with their defaults, the others are kept, and sign-in completes',
    !!storedPrefs.notify && storedPrefs.notify.pm.app === true && storedPrefs.a11y.reduceMotion === false && storedPrefs.volume === 70
      && Array.isArray(storedPrefs.customThemes) && storedPrefs.sky.calm === false && storedPrefs.sky.moon === 3
      && !['fav', 'muted', 'ignored'].some(k => k in storedAccount) && [storedAccount.hidden, storedAccount.unstyled].every(x => x === undefined || Array.isArray(x))
      && !Array.isArray(storedAccount.channels) && storedAccount.style !== 'bold' && storedAccount.readTs.reads === 1700000400000 && !C.settings.privacy.groups.favorite.length && !C.settings.notifications.muted.groups.length,
    { storedPrefs, storedAccount });
  step('stored preferences without a version read as the current schema and saved with its version', storedPrefs.version === 1 && storedPrefs.sky.moon === 3, storedPrefs.version);
  step('announcement requested after init', frame('getannouncement').length >= 1);
  step('owner shown in staff', !!$$('.members .mrow').find(x => x.textContent.includes('Marjorie') && x.textContent.includes('Owner')));
  step('admin derived from flags', !!$$('.members .mrow').find(x => x.textContent.includes('Bob') && x.textContent.includes('Admin')));

  /* Guests: named by their name, anons counted, tracked by session timestamp */
  const guestView = () => ({
    label: ($$('.members .mlabel').find(x => x.textContent.indexOf('Guests') === 0) || {}).textContent || null,
    rows: $$('.members .mrow .grow').map(x => x.textContent).filter(t => t[0] === '#'),
    anon: ($$('.members .muted').find(x => /anonymous$/.test(x.textContent)) || {}).textContent || null
  });
  g('g_participants', 'test', ['S4:1701:U4:None:Dana;S5:1702:U5:None:None']); await wait(80);
  const guests1 = guestView();
  g('participant', 'test', ['2', 'S5', 'U5', 'None', 'Carl', '', '1702']); await wait(80);
  const guests2 = guestView();
  g('participant', 'test', ['0', 'S4', 'U4', 'None', 'Dana', '', '1701']); await wait(80);
  const guests3 = guestView();
  step('named guests listed by name, anonymous guests counted',
    guests1.label === 'Guests · 2' && JSON.stringify(guests1.rows) === '["#Dana"]' && guests1.anon === '1 anonymous'
      && JSON.stringify(guests2.rows) === '["#Carl","#Dana"]' && !guests2.anon
      && JSON.stringify(guests3.rows) === '["#Carl"]' && !guests3.anon,
    { guests1, guests2, guests3 });

  /* Sign-in, sign-out and account switch without leaving the group (participant, action 2), several sessions of one account */
  const sessionView = () => ({ members: $$('.members .mrow .grow').map(x => x.textContent).filter(t => t[0] !== '#'), anon: guestView().anon });
  const switches = [];
  g('g_participants', 'test', ['S6:1801:U6:None:None;S7:1802:U7:Dan:None;S8:1803:U8:Dan:None']); await wait(80);
  switches.push(sessionView());
  for (const data of [
    ['2', 'S6', 'U6', 'Eve', 'None', '', '1801'], ['2', 'S6', 'U6', 'None', 'None', '', '1801'], ['2', 'S6', 'U6', 'Finn', 'None', '', '1801'],
    ['2', 'S6', 'U6', 'Gus', 'None', '', '1801'], ['0', 'S7', 'U7', 'Dan', 'None', '', '1802'], ['0', 'S8', 'U8', 'Dan', 'None', '', '1803']
  ]) { g('participant', 'test', data); await wait(80); switches.push(sessionView()); }
  const has = (i, n) => switches[i].members.indexOf(n) >= 0;
  step('account sign in, sign out and switch keep the member list',
    has(0, 'Dan') && !has(0, 'Eve') && switches[0].anon === '1 anonymous'
      && has(1, 'Eve') && !switches[1].anon
      && !has(2, 'Eve') && switches[2].anon === '1 anonymous'
      && has(3, 'Finn') && !has(4, 'Finn') && has(4, 'Gus')
      && has(5, 'Dan') && !has(6, 'Dan') && has(6, 'Marjorie'),
    switches);
  g('g_participants', 'test', ['S1:1700:U1:Alice:None;S2:1700:U2:Bob:None;S3:1700:U3:None:None']); await wait(80);

  /* Messages, replies, edits */
  g('b', 'test', ['1700000200.1', 'Alice', '', 'u1', 'UNID1', 'tmp1', '1.2.3.4', '0', '', '<n000/><f x11000="0">Hi all']);
  g('u', 'test', ['tmp1', 'A-B_C=']);
  g('b', 'test', ['1700000210.1', 'Bob', '', 'u2', 'UNID2', 'tmp2', '5.6.7.8', '2048', '', '<n000/><f x11000="0"><rAhypheNBunderSC/>Welcome back']);
  g('u', 'test', ['tmp2', 'BOB1=']);
  await until(() => d.body.textContent.includes('Welcome back'));
  step('reply resolves original', !!$$('.tc-msg-reply').find(x => x.textContent.includes('Alice') && x.textContent.includes('Hi all')));
  g('b', 'test', ['1700000220.1', 'Alice', '', 'u1', 'UNID1', 'tmp3', '1.2.3.4', '0', '', '<n000/><f x11000="0"><eAhypheNBunderSC/>Hi everyone']);
  await until(() => d.body.textContent.includes('Hi everyone'));
  step('edit replaces original text', d.body.textContent.includes('Hi everyone') && !d.body.textContent.includes('Hi all') && d.body.textContent.includes('(edited)'));

  /* Member style: the one from their latest message, whatever the arrival order (face 4 = Impact) */
  const logFont = txt => { const p = $$('.log .tc-msg-text').find(x => x.textContent === txt); return p ? p.style.fontFamily : null; };
  g('b', 'test', ['1700000280.1', 'Hana', '', 'u8', 'UNID8', 'tmp20', '2.2.2.2', '0', '', '<n000/><f x11000="4">Hana new']);
  g('i', 'test', ['1700000150.1', 'Hana', '', 'u8', 'UNID8', 'H1=', '2.2.2.2', '0', '', '<n000/><f x11000="1">Hana old']);
  await until(() => logFont('Hana new') !== null);
  step('group history keeps newest style', /Impact/.test(logFont('Hana new') || ''), logFont('Hana new'));
  g('i', 'test', ['1700000190.1', 'Ivy', '', 'u9', 'UNID9', 'H2=', '3.3.3.3', '0', '', '<n000/><f x11000="4">Ivy newer']);
  g('i', 'test', ['1700000180.1', 'Ivy', '', 'u9', 'UNID9', 'H3=', '3.3.3.3', '0', '', '<n000/><f x11000="1">Ivy older']);
  await until(() => logFont('Ivy newer') !== null);
  step('group history batch keeps its newest style', /Impact/.test(logFont('Ivy newer') || ''), logFont('Ivy newer'));

  /* Read position kept in this browser: after a reload, the history replayed on join counts from it */
  const readsNav = () => $$('.tc-nav').find(x => { const l = x.querySelector('.tc-nav-label'); return l && l.textContent === 'reads'; });
  g('i', 'reads', ['1700000500.1', 'Kai', '', 'u10', 'UNID10', 'R1=', '4.4.4.4', '0', '', '<n000/><f x11000="0">@marjorie are you there']);
  g('i', 'reads', ['1700000450.1', 'Kai', '', 'u10', 'UNID10', 'R2=', '4.4.4.4', '0', '', '<n000/><f x11000="0">News since you left']);
  g('i', 'reads', ['1700000300.1', 'Kai', '', 'u10', 'UNID10', 'R3=', '4.4.4.4', '0', '', '<n000/><f x11000="0">@marjorie old ping']);
  await until(() => !!readsNav() && !!readsNav().querySelector('.tc-count'));
  const readsRow = readsNav();
  const readsView = { count: readsRow && (readsRow.querySelector('.tc-count') || {}).textContent, unread: !!readsRow && readsRow.classList.contains('tc-nav-unread'), alert: !!byText('.toast', 'mentioned you in #reads') };
  step('history newer than the kept read position counts as unread and mentions, the older history and alerts do not',
    readsView.count === '@1' && readsView.unread && !readsView.alert, readsView);

  /* Sending: escaping, reply, quote, channel */
  const ta = $('.tc-composer textarea');
  type(ta, 'a < b & c'); key(ta, 'Enter'); await wait(30);
  const plain = frame('bm:').pop() || '';
  step('message escaped for Chatango', /^bm:[a-z0-9]+:0:<n000\/><f x11000="0">a &lt; b &amp; c$/.test(plain), plain);
  const aliceMsg = $$('.tc-msg').find(x => x.textContent.includes('Hi everyone'));
  click(aliceMsg.querySelector('button[aria-label="Reply"]')); await wait(30);
  type($('.tc-composer textarea'), 'yes'); key($('.tc-composer textarea'), 'Enter'); await wait(30);
  const reply = frame('bm:').pop() || '';
  step('reply frame carries <r> after the style', /^bm:[a-z0-9]+:0:<n000\/><f x11000="0"><rAhypheNBunderSC\/>yes$/.test(reply), reply);
  click(aliceMsg.querySelector('button[aria-label="More actions"]')); await wait(30);
  click(menuItem('Quote message')); await wait(30);
  type($('.tc-composer textarea'), 'yes'); key($('.tc-composer textarea'), 'Enter'); await wait(30);
  const quote = frame('bm:').pop() || '';
  step('quote frame puts the BetterChatango quote before the text', /^bm:[a-z0-9]+:0:<n000\/><f x11000="0">@Alice: `Hi everyone` yes$/.test(quote), quote);

  /* Moderation from a message */
  click(aliceMsg.querySelector('button[aria-label="More actions"]')); await wait(30);
  const floating = $('#layer .menu.floating');
  step('menus float in the layer with a fixed position', !!floating && floating.style.position === 'fixed' && !$('#app .menu'));
  click(menuItem('Delete message')); await wait(30);
  const delBeforeConfirm = frame('delmsg:').length;
  click(byText('.dialog-foot button', 'Delete')); await wait(30);
  step('delete frame', delBeforeConfirm === 0 && frame('delmsg:').pop() === 'delmsg:A-B_C=', { delBeforeConfirm, frames: frame('delmsg:') });
  click(aliceMsg.querySelector('button[aria-label="More actions"]')); await wait(30);
  click(menuItem('Ban from #test')); await wait(50);
  step('dialogs render in the overlay layer, outside the layout', !!$('#layer .overlay .dialog') && !$('#app .overlay'));
  click(byText('.tc-checkline', 'Also delete their recent messages').querySelector('input')); await wait(20);
  click(byText('.dialog-foot button', 'Ban')); await wait(30);
  step('ban frame', frame('block:').pop() === 'block:UNID1:1.2.3.4:alice', frame('block:'));
  step('delete-all frame with ban', frame('delallmsg:').pop() === 'delallmsg:UNID1:1.2.3.4:alice', frame('delallmsg:'));
  g('blocked', 'test', ['UNID1', '1.2.3.4', 'alice', 'marjorie']); await until(() => d.body.textContent.includes('Alice was banned'));
  step('ban event shown', d.body.textContent.includes('Alice was banned'));
  g('delete', 'test', ['BOB1=']); await until(() => d.body.textContent.includes('Message deleted by staff'));
  step('server delete marks message', d.body.textContent.includes('Message deleted by staff'));

  /* Regressions found in review */
  g('u', 'test', ['tmp9', 'REAL9=']);
  g('b', 'test', ['1700000230.1', 'Carol', '', 'u3', 'UNID3', 'tmp9', '3.3.3.3', '0', '', '<n000/><f x11000="0">Early id']);
  await until(() => d.body.textContent.includes('Early id'));
  const early = $$('.tc-msg').find(x => x.textContent.includes('Early id'));
  click(early.querySelector('button[aria-label="More actions"]')); await wait(30);
  click(menuItem('Delete message')); await wait(30);
  click(byText('.dialog-foot button', 'Delete')); await wait(30);
  step('u before b keeps the real id', frame('delmsg:').pop() === 'delmsg:REAL9=', frame('delmsg:'));
  g('b', 'test', ['1700000240.1', '', 'foo', 'u4', 'GUEST1', 'tmp10', '7.7.7.7', '0', '', '<n000/><f x11000="0">First guest']);
  g('u', 'test', ['tmp10', 'G1=']);
  g('b', 'test', ['1700000250.1', '', 'foo', 'u5', 'GUEST2', 'tmp11', '8.8.8.8', '0', '', '<n000/><f x11000="0">Second guest']);
  g('u', 'test', ['tmp11', 'G2=']);
  await until(() => d.body.textContent.includes('Second guest'));
  const guest = $$('.tc-msg').find(x => x.textContent.includes('First guest'));
  click(guest.querySelector('button[aria-label="More actions"]')); await wait(30);
  click(menuItem('Ban from #test')); await wait(50);
  click(byText('.dialog-foot button', 'Ban')); await wait(30);
  step('ban targets the clicked message, not the latest same name', frame('block:').pop() === 'block:GUEST1:7.7.7.7:', frame('block:'));
  g('ok', 'betterchatangoenv', ['betterchatangobot', '', '', '', '1700000000', '', '', '0']);
  g('b', 'betterchatangoenv', ['1700000260.1', 'Bot', '', 'u6', 'X', 'tmp12', '1.1.1.1', '0', '', 'env']);
  await wait(60);
  step("BetterChatango's environment room stays hidden", !byText('.tc-nav', 'betterchatangoenv'));

  /* Linked accounts: one call per click, without credential, names as text, five levels only, nothing kept */
  const whoAsked = () => fetches.filter(x => /vissle\.me\/api\/v1\/who\//.test(x.url));
  const whoDialog = () => $$('#layer .dialog').find(x => /^Who is /.test(x.getAttribute('aria-label') || ''));
  const askWho = async txt => {
    const more = () => $$('.tc-msg').find(x => x.textContent.includes(txt)).querySelector('button[aria-label="More actions"]');
    click(more()); await wait(30);
    const it = menuItem('Who is this');
    click(it || more()); await wait(30);
    return !!it;
  };
  const whoAnswer = async body => {
    whoBody = body;
    await askWho('Hi everyone'); await until(() => !!whoDialog() && !whoDialog().querySelector('.tc-spinner'));
    const text = whoDialog() ? whoDialog().textContent : null;
    if (whoDialog()) click(byText('#layer .dialog-foot button', 'Close'));
    await wait(30);
    return text;
  };
  const guestOffers = await askWho('First guest');
  let releaseWho; whoHold = new Promise(r => { releaseWho = r; });
  whoBody = JSON.stringify({ target: 'alice', definite: ['alice2', '<img src="x" onerror="alert(5)">'], linked: [], strong: ['Zoe', 42, { name: 'evil' }], medium: 'carl', weak: ['dave'], extra: ['zed'] });
  const accountOffers = await askWho('Hi everyone');
  const pendingWho = { title: whoDialog() && whoDialog().getAttribute('aria-label'), spinner: !!(whoDialog() && whoDialog().querySelector('.tc-spinner')) };
  releaseWho(); whoHold = null;
  await until(() => !!whoDialog() && !whoDialog().querySelector('.tc-spinner'));
  await until(() => !!whoDialog() && !whoDialog().querySelector('.tc-skeleton'));
  const whoCard = n => whoDialog() && [...whoDialog().querySelectorAll('.conv.person')].find(x => x.querySelector('.conv-name').textContent === n);
  const whoShown = whoDialog() ? {
    text: whoDialog().textContent, levels: [...whoDialog().querySelectorAll('h3')].map(x => x.textContent), injected: !!whoDialog().querySelector('img[onerror]'),
    cards: [...whoDialog().querySelectorAll('.conv.person .conv-name')].map(x => x.textContent), texts: [...whoDialog().querySelectorAll('.who-text')].map(x => x.textContent),
    zoe: whoCard('zoe') && whoCard('zoe').querySelector('.conv-meta').textContent
  } : null;
  if (whoCard('zoe')) { click(whoCard('zoe')); await wait(50); }
  const dialogsOpen = () => $$('#layer .dialog').map(x => x.getAttribute('aria-label'));
  const onTop = dialogsOpen();
  key(d, 'Escape'); await wait(30);
  const backToList = dialogsOpen();
  const firstCall = whoAsked()[0] || {};
  if (whoDialog()) { click(byText('#layer .dialog-foot button', 'Close')); await wait(30); }
  const stored = Array.from({ length: w.localStorage.length }, (_, i) => w.localStorage.getItem(w.localStorage.key(i))).join('\n');
  step('who is this asks vissle once per click, for accounts only, without credentials',
    !guestOffers && accountOffers && whoAsked().length === 1 && firstCall.url === 'https://vissle.me/api/v1/who/alice' && (!firstCall.credentials || firstCall.credentials === 'omit'),
    { guestOffers, accountOffers, calls: whoAsked() });
  step('who is this shows the five levels as text and keeps nothing',
    pendingWho.title === 'Who is Alice' && pendingWho.spinner && !!whoShown && JSON.stringify(whoShown.levels) === '["Definite · 2","Strong · 1","Weak · 1"]'
      && whoShown.text.includes('4 linked accounts for Alice.') && JSON.stringify(whoShown.cards) === '["alice2","zoe","dave"]'
      && JSON.stringify(whoShown.texts) === '["<img src=\\"x\\" onerror=\\"alert(5)\\">"]' && !whoShown.injected
      && !/42|evil|object|carl|zed/.test(whoShown.text) && /vissle's estimate/.test(whoShown.text)
      && !whoDialog() && !/alice2|dave/.test(stored),
    { pendingWho, whoShown, open: !!whoDialog() });
  step("who is this shows each account's mini profile and opens its profile over the list",
    !!whoShown && whoShown.zoe === ZOE_ASL && onTop[onTop.length - 1] === 'Profile of zoe' && backToList[backToList.length - 1] === 'Who is Alice' && whoAsked().length === 1,
    { zoe: whoShown && whoShown.zoe, onTop, backToList, calls: whoAsked().length });
  const whoReplies = [await whoAnswer(JSON.stringify({ target: 'alice', definite: [], weak: [7] })), await whoAnswer('{"definite":["x"]}'), await whoAnswer('<html>'), await whoAnswer(null)];
  step('who is this says when vissle has nothing, an unreadable answer or no answer',
    /vissle has no linked accounts for Alice\./.test(whoReplies[0]) && /vissle sent an answer Nightango can't read\./.test(whoReplies[1]) && /can't read/.test(whoReplies[2])
      && /Couldn't reach vissle\. Try again later\./.test(whoReplies[3]) && whoAsked().length === 5,
    { whoReplies, calls: whoAsked().length });

  /* Message edit, like BetterChatango: <e…/> frame, history merge, deletion of edits */
  SB.renderGroup({ group: 'edits', header: 'Edits' });
  g('ok', 'edits', ['marjorie', '', '', '', '1700000000', '', '', '0']);
  g('inited', 'edits', []);
  await wait(50);
  click(byText('.tc-nav', 'edits')); await wait(50);
  step('message and connection changes received before the first signed-in render applied without an error',
    !!$$('.log .tc-msg-text').find(x => x.textContent === 'Sent before the first render') && !earlyFailures.length, earlyFailures);
  g('b', 'edits', ['1700000300.1', 'Marjorie', '', 'u0', 'UNID0', 'tmp30', '9.9.9.9', '0', '', '<n000/><f x11000="0">Mine typo']);
  g('u', 'edits', ['tmp30', 'A-B_C=']);
  await wait(50);
  const editBox = () => $('.tc-composer textarea');
  const openMenu = async txt => { click($$('.tc-msg').find(x => x.textContent.includes(txt)).querySelector('button[aria-label="More actions"]')); await wait(30); };
  type(editBox(), 'my draft');
  await openMenu('Mine typo'); click(menuItem('Edit message')); await wait(30);
  const editing = { value: editBox().value, focused: d.activeElement === editBox(), caret: editBox().selectionStart, context: !!byText('.tc-composer', 'Editing') };
  const bmBefore = frame('bm:').length;
  key(editBox(), 'Enter'); await wait(30);
  const unchanged = { sent: frame('bm:').length - bmBefore, draft: editBox().value };
  await openMenu('Mine typo'); click(menuItem('Edit message')); await wait(30);
  type(editBox(), 'Mine fixed'); key(editBox(), 'Enter'); await wait(30);
  const editFrame = frame('bm:').pop() || '';
  step('edit frame carries <e> after the style, unchanged text sends nothing',
    editing.value === 'Mine typo' && editing.focused && editing.caret === 9 && editing.context && unchanged.sent === 0 && unchanged.draft === 'my draft'
      && /^bm:[a-z0-9]+:0:<n000\/><f x11000="0"><eAhypheNBunderSC\/>Mine fixed$/.test(editFrame) && frame('bm:').length === bmBefore + 1 && editBox().value === 'my draft',
    { editing, unchanged, editFrame, draft: editBox().value });
  await openMenu('Mine typo'); click(menuItem('Edit message')); await wait(30);
  click(byText('.tc-nav', 'test')); await wait(50);
  const otherDraft = editBox().value;
  click(byText('.tc-nav', 'edits')); await wait(50);
  step('leaving a group keeps its draft, not the message being edited',
    otherDraft === '' && editBox().value === 'my draft' && !byText('.tc-composer', 'Editing'), { otherDraft, draft: editBox().value });
  g('i', 'edits', ['1700000290.1', 'Dana', '', 'u7', 'UNID7', 'E-1=', '4.4.4.4', '0', '', '<n000/><f x11000="0"><eHhypheN1/>Dana fixed']);
  g('i', 'edits', ['1700000280.1', 'Dana', '', 'u7', 'UNID7', 'H-1=', '4.4.4.4', '0', '', '<n000/><f x11000="0">Dana typo']);
  await wait(50);
  const danaRows = $$('.log .tc-msg').filter(x => /Dana (fixed|typo)/.test(x.textContent)).map(x => x.textContent);
  step('history edit before its original gives one edited message', danaRows.length === 1 && danaRows[0].includes('Dana fixed') && danaRows[0].includes('(edited)'), danaRows);
  const delBefore = frame('delmsg:').length;
  await openMenu('Dana fixed'); click(menuItem('Delete message')); await wait(30);
  click(byText('.dialog-foot button', 'Delete')); await wait(30);
  step('delete also deletes the edits, like BetterChatango', JSON.stringify(frame('delmsg:').slice(delBefore)) === JSON.stringify(['delmsg:H-1=', 'delmsg:E-1=']), frame('delmsg:').slice(delBefore));

  /* File upload through vissle: the picked file waits in the composer, then leaves with the typed text and the reply, in the group it was picked in, never in client.focus */
  // jsdom has no object URLs: the composer preview reads the file through one.
  w.URL.createObjectURL = () => 'blob:preview';
  w.URL.revokeObjectURL = () => {};
  const pickFile = async name => {
    const btn = $('button[aria-label="Attach media"]'), input = $('.composer-wrap input[type="file"]');
    if (!btn || !input) return;
    click(btn);
    Object.defineProperty(input, 'files', { configurable: true, value: [new w.File(['x'], name, { type: 'image/png' })] });
    input.dispatchEvent(new w.Event('change', { bubbles: true })); await wait(30);
  };
  const linkFrames = from => sent.slice(from).filter(x => /^bm:/.test(x[1]));
  const sendButton = () => $('.composer-wrap .tc-send');
  let releaseUpload = null;
  uploadReply = () => new Promise(resolve => { releaseUpload = () => resolve('data:abc/f.png'); });
  const uploadFrom = { focus: C.focus, sent: sent.length, posts: posts.length };
  await pickFile('f.png');
  const staged = {
    dialog: !!$('#layer .dialog'), chip: !!byText('.tc-composer', 'f.png') && !!byText('.tc-composer', 'Anyone with the link can open it.'),
    preview: ($('.tc-composer img') || { getAttribute: () => null }).getAttribute('src'), sendable: !!sendButton() && !sendButton().disabled,
    posts: posts.length - uploadFrom.posts, sent: linkFrames(uploadFrom.sent).length
  };
  click($$('.tc-msg').find(x => x.textContent.includes('Mine')).querySelector('button[aria-label="Reply"]')); await wait(30);
  type(editBox(), 'Look'); key(editBox(), 'Enter'); await wait(30);
  const uploadPost = posts[uploadFrom.posts] || {};
  const uploading = { status: !!byText('.tc-composer', 'Uploading f.png'), blocked: !!sendButton() && sendButton().disabled, sent: linkFrames(uploadFrom.sent).length };
  click(byText('.tc-nav', 'test')); await wait(50);
  if (releaseUpload) releaseUpload();
  await until(() => !!byText('.toast', 'File sent.'));
  const uploadLinks = linkFrames(uploadFrom.sent);
  step('picked file waits in the composer, then its link leaves with the text and the reply in the group it was picked in, not client.focus',
    uploadFrom.focus === 'test' && JSON.stringify(staged) === JSON.stringify({ dialog: false, chip: true, preview: 'blob:preview', sendable: true, posts: 0, sent: 0 })
      && posts.length === uploadFrom.posts + 1 && uploadPost.url === 'https://vissle.me/chatango/upload'
      && JSON.stringify(uploadPost.item) === '{"key":true}' && JSON.stringify(Object.keys(uploadPost.f || {})) === '["filedata"]' && uploadPost.f.filedata.name === 'f.png'
      && JSON.stringify(uploading) === JSON.stringify({ status: true, blocked: true, sent: 0 })
      && uploadLinks.length === 1 && uploadLinks[0][0] === 'edits' && /^bm:[a-z0-9]+:0:<n000\/><f x11000="0"><rAhypheNBunderSC\/>Look https:\/\/vissle\.me\/abc\/f\.png$/.test(uploadLinks[0][1]) && !!byText('.toast', 'File sent.'),
    { uploadFrom, staged, uploadPost: { url: uploadPost.url, item: uploadPost.item, fields: Object.keys(uploadPost.f || {}) }, uploading, uploadLinks });
  uploadReply = () => Promise.resolve('error:x');
  const failFrom = sent.length;
  await pickFile('g.png');
  type(editBox(), 'Again'); key(editBox(), 'Enter');
  await until(() => !!byText('.toast', "Couldn't upload the file. Try again."));
  await wait(30);
  const failKept = { draft: editBox().value, chip: !!byText('.tc-composer', 'g.png') };
  const removeFile = $('.tc-composer button[aria-label="Remove g.png"]');
  if (removeFile) { click(removeFile); await wait(30); }
  type(editBox(), '');
  step('rejected upload sends nothing and keeps the text and the file',
    !!byText('.toast', "Couldn't upload the file. Try again.") && !linkFrames(failFrom).length && failKept.draft === 'Again' && failKept.chip && !!removeFile && !byText('.tc-composer', 'g.png'),
    { sent: linkFrames(failFrom), failKept, removed: !!removeFile });

  /* Full group: at 500 messages each new one trims the oldest, so the count no longer changes */
  click(byText('.tc-nav', 'edits')); await wait(50);
  const fill = (i, text) => g('b', 'edits', [(1700000400 + i) + '.1', 'Dana', '', 'u7', 'UNID7', 'full' + i, '4.4.4.4', '0', '', '<n000/><f x11000="0">' + text]);
  for (let i = 0; i < 500; i++) fill(i, 'Filler ' + i);
  const logText = txt => !!$$('.log .tc-msg-text').find(x => x.textContent === txt);
  await until(() => logText('Filler 499'));
  const fullLog = $('.log');
  const fullStart = { capped: logText('Filler 0') && !logText('Mine fixed') && !logText('Sent before the first render'), button: !!$('.jump') };
  // jsdom has no layout: the test scrolls the column-reverse log itself, 0 is the bottom and a reader 10 px above it still counts as there.
  const scrollLog = y => { const el = $('.log'); el.scrollTop = y; el.dispatchEvent(new w.Event('scroll')); };
  scrollLog(-10);
  fill(500, 'Arrives at the bottom'); await until(() => logText('Arrives at the bottom'));
  const atBottom = { top: fullLog.scrollTop, button: !!$('.jump') };
  scrollLog(-2000);
  fill(501, 'Arrives below the reader'); await until(() => logText('Arrives below the reader'));
  const scrolledUp = { top: fullLog.scrollTop, button: !!$('.jump'), trimmed: !logText('Filler 1') };
  if ($('.jump')) { click($('.jump')); await wait(30); }
  step('full group keeps a reader at the bottom there and shows New messages to a reader who scrolled up',
    fullStart.capped && !fullStart.button && atBottom.top === 0 && !atBottom.button
      && scrolledUp.top === -2000 && scrolledUp.button && scrolledUp.trimmed && fullLog.scrollTop === 0 && !$('.jump'),
    { fullStart, atBottom, scrolledUp, after: fullLog.scrollTop });
  click(byText('.tc-nav', 'test')); await wait(50);

  /* Warnings and connection */
  C.systemMessage({ content: 'Your message exceeded the character limit.', group: 'test' }); await until(() => !!byText('.toast', 'exceeded the character limit'));
  step('BetterChatango notice shown as a toast, not in the thread', !!byText('.toast', 'exceeded the character limit') && !$$('.log .ev').some(x => x.textContent.includes('exceeded the character limit')));
  /* Journal: a notice that carries a linked accounts result or the arguments of a Chatango frame is noted without its text */
  const noticesFrom = journal.length;
  C.systemMessage({ content: '2 total records for <b>zoe</b>.\r\r<b>Definite</b>\rkim, ola', avatar: 'eye', unique: 'who' });
  await wait(30);
  C.systemMessage({ username: 'Chatango', content: 'maintenance:in:5' });
  await wait(30);
  const keptNotes = journal.slice(noticesFrom).map(e => e.m);
  step('journal notes a linked accounts result and a Chatango broadcast without their text', keptNotes.length === 2 && !keptNotes.some(m => /zoe|kim|ola|maintenance/.test(m)), keptNotes);
  let reloads = 0;
  C.setNotice({ icon: 'warning', content: 'Relogin required.', button: 'Reload', action: () => { reloads++; } }); await until(() => !!byText('.toast', 'Relogin required.'));
  const t = byText('.toast', 'Relogin required.');
  step('BetterChatango warning becomes a toast with its action', !!t && !!byText('.toast button', 'Reload'));
  click(byText('.toast button', 'Reload'));
  step('toast action calls BetterChatango', reloads === 1);
  /* Notices whose button leaves the bridge: registration posts to vissle, Continue connects outside the bridge */
  let outside = 0;
  C.setNotice({ icon: 'warning', content: '#test is not a registered group.', button: 'Register', action: () => { outside++; } });
  C.setNotice({ icon: 'warning', content: '#test has a lot of users', button: 'Continue', action: () => { outside++; } });
  await until(() => !!byText('.toast', 'has a lot of users'));
  const offBridge = { register: !!byText('.toast', 'not a registered group'), crowded: !!byText('.toast', 'has a lot of users'), buttons: $$('.toast button').map(b => b.textContent).filter(x => x === 'Register' || x === 'Continue') };
  step('BetterChatango notices that register a group or reconnect outside the bridge give no button', !offBridge.register && offBridge.crowded && !offBridge.buttons.length, offBridge);
  /* Hidden tab: a mention in the group in front counts in the title, and is read once the tab is back in front */
  const tabCount = () => +((/^\((\d+)\) /.exec(d.title) || [])[1] || 0);
  const tabBefore = tabCount();
  Object.defineProperty(d, 'visibilityState', { configurable: true, get: () => 'hidden' });
  g('b', 'test', ['1700009200.1', 'Alice', '', 'u1', 'UNIDH', 'tmp92', '1.2.3.4', '0', '', '<n000/><f x11000="0">@marjorie while you were away']);
  g('u', 'test', ['tmp92', 'H-I_D=']);
  await wait(80);
  const tabAway = tabCount();
  delete d.visibilityState;
  d.dispatchEvent(new w.Event('visibilitychange')); await wait(80);
  step('a mention received in the group in front while the tab is hidden counts in the title, and is read when the tab comes back',
    tabAway === tabBefore + 1 && tabCount() === tabBefore, { tabBefore, tabAway, back: tabCount(), title: d.title });
  const connBanner = () => { const el = $('.conn-banner'); return el ? { phase: el.dataset.phase, text: el.textContent, buttons: [...el.querySelectorAll('button')].map(b => b.textContent) } : null; };
  C.groups.test.socket.readyState = 3; await skip(2300);
  const lostBanner = connBanner();
  // The bridge sees the socket at its next 2 s poll, and Reconnected only stays 2 s: a fixed delay can read it already gone.
  C.groups.test.socket.readyState = 1; await skipUntil(() => (connBanner() || {}).phase === 'done');
  const backBanner = connBanner();
  await skipUntil(() => !connBanner());
  step('connection banner goes from reconnecting to reconnected, then away',
    lostBanner && lostBanner.phase === 'trying' && lostBanner.text.includes('Reconnecting to #test') && !lostBanner.buttons.length
      && backBanner && backBanner.phase === 'done' && backBanner.text.includes('Reconnected to #test') && !connBanner(),
    { lostBanner, backBanner, after: connBanner() });
  // A loss while the page is hidden starts no attempt: the same state as a spent sequence, which takes 40 s.
  Object.defineProperty(d, 'visibilityState', { configurable: true, get: () => 'hidden' });
  C.groups.test.socket.readyState = 3; await skip(2300);
  delete d.visibilityState;
  const failedBanner = connBanner();
  const testConnects = calls.filter(c => c[0] === 'connect' && c[1] === 'test').length;
  click(byText('.conn-banner button', 'Try again')); await wait(30);
  const retried = { connects: calls.filter(c => c[0] === 'connect' && c[1] === 'test').length - testConnects, cached: C.cache.connect.includes('test'), banner: connBanner() };
  step('connection banner without attempts left offers Try again and Reload',
    failedBanner && failedBanner.phase === 'failed' && failedBanner.text.includes("Couldn't reconnect to #test") && JSON.stringify(failedBanner.buttons) === '["Try again","Reload"]'
      && retried.connects === 1 && !retried.cached && retried.banner && retried.banner.phase === 'trying',
    { failedBanner, retried });
  C.groups.test.socket.readyState = 1; await skip(2300);

  /* History */
  const historyWatcher = () => observers.find(x => x.targets.some(t => t.closest('.log')));
  await until(historyWatcher);
  const historyTop = historyWatcher();
  if (historyTop) historyTop.cb(historyTop.targets.map(target => ({ isIntersecting: true, target })), historyTop);
  await wait(30);
  step('get_more uses BetterChatango counter', frame('get_more:').pop() === 'get_more:20:5', { observed: !!historyTop, frames: frame('get_more:') });
  // The page reaches a reader scrolled up, and its sort brings the ban above, stamped with the local clock, to the end of the thread.
  scrollLog(-2000);
  const lastRow = () => $('.log .log-inner').lastElementChild.textContent;
  g('i', 'test', ['1600000010.1', 'Ivy', '', 'u9', 'UNID9', 'O1=', '3.3.3.3', '0', '', '<n000/><f x11000="0">Older page']);
  await until(() => logText('Older page'));
  const olderPage = { top: $('.log').scrollTop, button: !!$('.jump'), last: lastRow() };
  g('i', 'test', ['1600000000.1', 'Ivy', '', 'u9', 'UNID9', 'O2=', '3.3.3.3', '0', '', '<n000/><f x11000="0">Oldest page']);
  await until(() => logText('Oldest page'));
  const oldestPage = { top: $('.log').scrollTop, button: !!$('.jump'), last: lastRow() };
  g('b', 'test', ['1700000260.1', 'Bob', '', 'u2', 'UNID2', 'tmp12', '5.6.7.8', '0', '', '<n000/><f x11000="0">After the older pages']);
  await until(() => logText('After the older pages'));
  const next = { top: $('.log').scrollTop, button: !!$('.jump') };
  if ($('.jump')) { click($('.jump')); await wait(30); }
  step('older history keeps a scrolled-up reader in place without New messages, the next message shows it',
    olderPage.top === -2000 && !olderPage.button && olderPage.last === 'Alice was banned'
      && oldestPage.top === -2000 && !oldestPage.button && oldestPage.last === 'Alice was banned'
      && next.top === -2000 && next.button && $('.log').scrollTop === 0 && !$('.jump'),
    { olderPage, oldestPage, next, after: $('.log').scrollTop });
  g('nomore', 'test', []); await until(() => d.body.textContent.includes('beginning of the history'));
  step('history end shown', d.body.textContent.includes('beginning of the history'));

  /* Group settings */
  click($('button[aria-label="Group options"]')); await wait(30);
  click(menuItem('Group settings')); await wait(80);
  step('settings requested', ['getannouncement', 'getbannedwords', 'getratelimit', 'getmodactions:prev:0:50'].every(f => frame(f).length));
  g('getannc', 'test', ['1', 'test', '5', '900', '<nF00/><f x12F00="1">Be kind']);
  g('bw', 'test', ['spam%2Cscam', 'idiot']);
  g('getratelimit', 'test', ['0', '0']);
  g('modactions', 'test', modPage(150, 50));
  await wait(80);
  click(byText('.tc-nav', 'Media and links')); await wait(50);
  const links = row('Allow links');
  step('links off from flags', links && links.checked === false);
  click(links); await wait(30);
  click($('.tc-savebar .tc-btn-primary')); await wait(30);
  step('flag update frame', frame('updategroupflags:').pop() === 'updategroupflags:0:64', frame('updategroupflags:'));
  step('pending state while waiting', !!byText('.tc-banner', 'Waiting for Chatango'));
  g('groupflagsupdate', 'test', ['0']); await until(() => !byText('.tc-banner', 'Waiting for Chatango'));
  step('confirmed by server', !byText('.tc-banner', 'Waiting for Chatango') && row('Allow links').checked === true);

  click(byText('.tc-nav', 'AutoMod')); await wait(50);
  step('banned words loaded', $('#bw-part') && $('#bw-part').value === 'spam,scam');
  type($('#bw-part'), 'spam, scam, fraud'); await wait(20);
  type($('#slow'), '10'); await wait(20);
  click($('.tc-savebar .tc-btn-primary')); await wait(30);
  step('banned words frame', frame('setbannedwords:').pop() === 'setbannedwords:spam%2Cscam%2Cfraud:idiot', frame('setbannedwords:'));
  step('slow mode frame', frame('setratelimit:').pop() === 'setratelimit:10', frame('setratelimit:'));
  g('bw', 'test', ['spam%2Cscam%2Cfraud', 'idiot']); g('ratelimitset', 'test', ['10']); await wait(80);

  click(byText('.tc-nav', 'Announcement')); await wait(50);
  step('announcement loaded', $('#ann-text') && $('#ann-text').value === 'Be kind' && $('#ann-int').value === '15');
  type($('#ann-text'), 'Be kind <3\nThanks'); await wait(20);
  click($('.tc-savebar .tc-btn-primary')); await wait(30);
  step('announcement keeps style, escapes, keeps line breaks', frame('updateannouncement:').pop() === 'updateannouncement:1:900:<nF00/><f x12F00="1">Be kind &lt;3\rThanks', frame('updateannouncement:'));
  g('getannc', 'test', ['1', 'test', '5', '900', '<nF00/><f x12F00="1">Be kind &lt;3\rThanks']); await wait(80);
  g('getannc', 'test', ['3', 'test', '5', '900', '<nF00/><f x12F00="1"><b><i>Be kind</i></b>']); await until(() => $('#ann-text').value === 'Be kind' && !byText('.tc-banner', 'Waiting for Chatango'));
  type($('#ann-int'), '30'); await wait(20);
  click($('.tc-savebar .tc-btn-primary')); await wait(30);
  step('announcement keeps background mode and emphasis', frame('updateannouncement:').pop() === 'updateannouncement:3:1800:<nF00/><f x12F00="1"><b><i>Be kind</i></b>', frame('updateannouncement:'));
  g('getannc', 'test', ['3', 'test', '5', '1800', '<nF00/><f x12F00="1"><b><i>Be kind</i></b>']); await wait(80);

  click(byText('.tc-nav', 'Staff and roles')); await wait(50);
  step('staff list from mods frame', !!byText('.role-btn', 'Alice') && !!byText('.role-btn', 'Bob'));
  click(byText('.role-btn', 'Alice')); await wait(30);
  click(row('See IP addresses')); await wait(20);
  type($('#add-mod'), 'Carol'); click(byText('button', 'Add')); await wait(30);
  click(byText('.role-btn', 'Bob')); await wait(30);
  click(byText('.btnrow button', 'Remove')); await wait(30);
  click($('.tc-savebar .tc-btn-primary')); await wait(30);
  step('permission change frame keeps other bits', frame('addmod:alice:').pop() === 'addmod:alice:' + (MOD & ~16384), frame('addmod:'));
  step('new moderator frame', frame('addmod:carol:').pop() === 'addmod:carol:' + MOD, frame('addmod:'));
  step('remove moderator frame', frame('removemod:').pop() === 'removemod:bob');
  g('mods', 'test', ['alice,' + (MOD & ~16384), 'carol,' + MOD]); await wait(80);

  click(byText('.tc-nav', 'Bans')); await wait(50);
  step('ban list requested', frame('blocklist:block:0:next:50:anons:1').length >= 1, frame('blocklist:'));
  /* Bans in pages of 50 like BetterChatango: the next page starts from the timestamp of the last row */
  const banTitle = () => ($$('.tc-section-title').find(x => x.textContent.indexOf('Banned') === 0) || {}).textContent || null;
  const banObserver = () => observers.find(x => x.targets.some(t => t.closest('.spage')));
  g('blocklist', 'test', [Array.from({ length: 50 }, (_, i) => 'PB' + i + ':10.0.0.' + i + ':user' + i + ':' + (1700001000 - i) + ':marjorie').join(';')]);
  await until(() => banTitle() === 'Banned · 50+' && banObserver());
  const banFirst = { title: banTitle(), observer: banObserver() };
  if (banFirst.observer) banFirst.observer.cb(banFirst.observer.targets.map(target => ({ isIntersecting: true, target })), banFirst.observer);
  await until(() => !!$('.spage [aria-label="Loading more bans"]'));
  const banNext = { frame: frame('blocklist:block:').pop(), rows: $$('.spage .lrow').length, spinner: !!$('.spage [aria-label="Loading more bans"]'), root: banFirst.observer && banFirst.observer.opts.root && banFirst.observer.opts.root.className };
  g('blocklist', 'test', ['PB49:10.0.0.49:user49:1700000951:marjorie;PB50:10.0.0.50:user50:1700000950:marjorie;PB51:10.0.0.51::1700000949:bob']);
  await until(() => banTitle() === 'Banned · 52');
  const banEnd = { title: banTitle(), rows: $$('.spage .lrow').length, observer: !!banObserver(), spinner: !!$('.spage [aria-label="Loading more bans"]') };
  step('ban list loads the next page from its last row and ends on a short page',
    banFirst.title === 'Banned · 50+' && banNext.frame === 'blocklist:block:1700000951:next:50:anons:1' && banNext.rows === 50 && banNext.spinner && banNext.root === 'spage'
      && banEnd.title === 'Banned · 52' && banEnd.rows === 52 && !banEnd.observer && !banEnd.spinner,
    { title: banFirst.title, banNext, banEnd });
  g('blocklist', 'test', ['UNID1:1.2.3.4:alice:1700000300:marjorie;UNID9:9.9.9.9::1700000000:bob']);
  await until(() => banTitle() === 'Banned · 2');
  step('unrequested ban list replaces the loaded pages', banTitle() === 'Banned · 2' && !byText('.lrow', 'user0'), banTitle());
  step('ban list shown', !!byText('.lrow', 'Alice') && !!byText('.lrow', '!anon'));
  click(byText('.lrow', 'Alice').querySelector('.tc-btn')); await wait(20);
  step('unban frame', frame('removeblock:').pop() === 'removeblock:UNID1:1.2.3.4');
  /* Ban search like BetterChatango: searchban, then bansearchresult (date in Pacific time, with its colons) or badbansearchstring */
  type($('#ban-search'), ' spamking '); key($('#ban-search'), 'Enter'); await wait(30);
  const banSearch = { frame: frame('searchban:').pop() };
  g('bansearchresult', 'test', ['alt1;alt2', 'spamking', '1.2.3.4', 'UNID7', 'marjorie', 'Oct 20 2026 10', '00', '00']);
  await until(() => !!byText('.lrow', 'spamking'));
  const banFound = byText('.lrow', 'spamking');
  banSearch.found = banFound ? banFound.textContent : null;
  banSearch.list = !!byText('.lrow', '!anon');
  if (banFound) click(banFound.querySelector('.tc-btn'));
  await wait(20);
  banSearch.unban = frame('removeblock:').pop();
  type($('#ban-search'), 'nobody'); click(byText('.spage button', 'Search')); await wait(30);
  g('bansearchresult', 'test', ['', '', '', '', '', '']);
  await until(() => d.body.textContent.includes('No ban found for nobody.'));
  banSearch.none = d.body.textContent.includes('No ban found for nobody.');
  click(byText('.spage button', 'Clear search')); await wait(30);
  banSearch.cleared = !!byText('.lrow', '!anon') && !byText('.spage button', 'Clear search');
  type($('#ban-search'), 'bad name'); key($('#ban-search'), 'Enter'); await wait(30);
  g('badbansearchstring', 'test', ['2']);
  await until(() => ($('#ban-search-hint') || {}).textContent === "That's not a valid username.");
  banSearch.error = ($('#ban-search-hint') || {}).textContent || null;
  step('ban search frame, result, unban and refusals',
    banSearch.frame === 'searchban:spamking' && /spamking/.test(banSearch.found) && /by Marjorie/.test(banSearch.found) && /Includes alt1, alt2\./.test(banSearch.found) && !banSearch.list
      && banSearch.unban === 'removeblock:UNID7:1.2.3.4' && banSearch.none && banSearch.cleared && banSearch.error === "That's not a valid username.",
    banSearch);
  /* Unbans: Unbanned tab loaded in pages like BetterChatango, kept up to date by unblocked (author in the second-to-last field) */
  const unbanTab = { before: frame('blocklist:unblock:').length };
  click(byText('.spage .tc-seg button', 'Unbanned'));
  await until(() => frame('blocklist:unblock:').length > unbanTab.before);
  unbanTab.frame = frame('blocklist:unblock:').pop();
  g('unblocklist', 'test', ['UNID2:5.6.7.8:carl:1700000200:marjorie']);
  await until(() => !!byText('.spage .lrow', 'carl'));
  unbanTab.carl = (byText('.spage .lrow', 'carl') || {}).textContent || null;
  g('unblocked', 'test', ['UNID1', '1.2.3.4', 'alice', 'marjorie', '1700000400']);
  await until(() => $$('.spage .lrow').length === 2);
  unbanTab.rows = $$('.spage .lrow').map(x => x.textContent);
  unbanTab.buttons = $$('.spage .lrow .tc-btn').length;
  click(byText('.spage .tc-seg button', 'Banned')); await wait(30);
  unbanTab.aliceBanned = !!byText('.spage .lrow', 'Alice');
  step('unbanned tab loads from BetterChatango and follows unblocked',
    unbanTab.frame === 'blocklist:unblock:0:next:50:anons:1' && /by Marjorie/.test(unbanTab.carl) && unbanTab.rows.length === 2 && /Alice/.test(unbanTab.rows[0]) && /by Marjorie/.test(unbanTab.rows[0])
      && /carl/.test(unbanTab.rows[1]) && unbanTab.buttons === 0 && !unbanTab.aliceBanned,
    unbanTab);

  click(byText('.tc-nav', 'Audit log')); await wait(50);
  step('audit entries', !!byText('.lrow', 'made Bob a moderator') && !!byText('.lrow', 'changed banned words'));
  // Chadango GetModActions: the offset of the prev direction is the id of the oldest loaded action minus 1.
  const auditTail = () => $$('.spage .lrow').slice(-1)[0].textContent;
  const loadOlder = () => byText('.spage .tc-btn', 'Load older');
  const audit = { button: !!loadOlder() };
  click(loadOlder()); await wait(30);
  audit.second = frame('getmodactions:prev:').pop();
  audit.pending = !loadOlder() && !!$('.spage .list-more .tc-spinner');
  g('modactions', 'test', modPage(100, 50)); await wait(50);
  audit.secondRows = $$('.spage .lrow').length;
  audit.secondTail = auditTail();
  click(loadOlder()); await wait(30);
  audit.third = frame('getmodactions:prev:').pop();
  g('modactions', 'test', modPage(50, 3)); await wait(50);
  audit.thirdRows = $$('.spage .lrow').length;
  audit.thirdTail = auditTail();
  audit.ended = !loadOlder() && !$('.spage .list-more');
  step('audit log loads older pages until a short page',
    audit.button && audit.second === 'getmodactions:prev:100:50' && audit.pending && audit.secondRows === 100 && /made u51 a moderator/.test(audit.secondTail)
      && audit.third === 'getmodactions:prev:50:50' && audit.thirdRows === 103 && /made u48 a moderator/.test(audit.thirdTail) && audit.ended,
    audit);

  click(byText('.tc-nav', 'Media and links')); await wait(50);
  click(row('Allow videos')); await wait(20);
  const addmodBefore = frame('addmod:').length;
  g('mods', 'test', ['alice,' + (MOD & ~16384), 'carol,' + MOD, 'zed,' + MOD]);
  g('groupflagsupdate', 'test', [String(16)]);
  await wait(80);
  click($('.tc-savebar .tc-btn-primary')); await wait(30);
  step('save sends only what the user changed', frame('updategroupflags:').pop() === 'updategroupflags:128:0', frame('updategroupflags:'));
  step("another admin's new moderator is kept", frame('removemod:zed').length === 0 && frame('addmod:').length === addmodBefore, frame('addmod:'));
  g('groupflagsupdate', 'test', [String(16 | 128)]); await wait(80);

  click(byText('.tc-nav', 'Close group')); await wait(30);
  click(byText('.dialog-foot button', 'Close group')); await wait(30);
  step('close frame', frame('updategroupflags:262144:0').length === 1);
  click(byText('.tc-nav', 'Back to chat')); await wait(50);

  /* Favorite written to the BetterChatango settings */
  click($('button[aria-label="Group options"]')); await wait(30);
  click(menuItem('Add to favorites')); await wait(50);
  const betterChatangoSettings = JSON.parse(w.localStorage.getItem('settings') || '{}');
  step('favorite persisted in BetterChatango settings', C.settings.privacy.groups.favorite.indexOf('test') >= 0 && betterChatangoSettings.privacy.groups.favorite.indexOf('test') >= 0, betterChatangoSettings);

  /* Unread migration: the database opened at startup becomes read before the private connection, the flag follows the end of the transaction */
  const pmConnectAt = calls.findIndex(c => c[0] === 'connect' && c[1] === 'private_message'), migratedAt = calls.findIndex(c => c[0] === 'written');
  step('old history unread cleared once before the private connection', migratedAt >= 0 && migratedAt < pmConnectAt && calls[migratedAt][1] === false && migrationFlag() && pmRecords.every(r => !r.unread),
    { pmConnectAt, migratedAt, written: calls[migratedAt], flag: migrationFlag(), unread: pmRecords.filter(r => r.unread) });

  /* PM restriction of one's own account: requested before the private connection, read from vissle only once after it */
  C.settings.privacy.private_messages = { check_pmr: true };
  const pmrRow = () => $$('section[aria-label="Private messages"] .tc-row').find(x => x.querySelector('.tc-row-title').textContent === 'Check your private message status');
  const pmrView = () => { const r = pmrRow(); return r && { on: r.querySelector('[role=switch]').checked, status: (r.querySelector('.tc-row-desc') || {}).textContent || null, asked: fetches.filter(x => /api\.vissle\.me/.test(x.url)).map(x => x.url) }; };
  click($('button[aria-label="Settings"]')); await until(() => !!byText('.tc-nav', 'Privacy'));
  click(byText('.tc-nav', 'Privacy')); await until(() => !!pmrRow()); await wait(50);
  const pmrSeen = [pmrView()];
  click(byText('.tc-nav', 'Back to chat')); await until(() => !!$('.log'));

  /* Private messages: BetterChatango history database opened by the bridge, with its schema */
  const fakeDb = C.database.pm, schema = [];
  C.database.pm = false;
  w.indexedDB = { open(name, version) {
    const req = {};
    setTimeout(() => {
      schema.push(['open', name, version]);
      req.onupgradeneeded({ target: { result: { createObjectStore(n, o) { schema.push(['store', n, o.keyPath]); return { createIndex(i, k) { schema.push(['index', i, JSON.stringify(k)]); } }; } } } });
      req.onsuccess({ target: { result: fakeDb } });
    }, 0);
    return req;
  } };
  click(byText('.tc-nav', 'Private messages')); await wait(50);
  const pmSkeleton = { beforeReady: !!$('.convs .tc-skeleton') };
  C.private.socket.readyState = 1;
  pm('OK', []); await until(() => !$('.convs .tc-skeleton'));
  pmSkeleton.afterHistory = !!$('.convs .tc-skeleton');
  step('loading skeletons', groupSkeleton.beforeInit && !groupSkeleton.afterInit && pmSkeleton.beforeReady && !pmSkeleton.afterHistory, { groupSkeleton, pmSkeleton });
  step("BetterChatango's history base opened with its exact schema", JSON.stringify(schema) === JSON.stringify([['open', 'marjorie_history', 1], ['store', 'messages', 'ts'], ['index', 'target_idx', '"target"'], ['index', 'target_read_idx', '["target","unread"]'], ['index', 'target_ts_idx', '["target","ts"]']]), schema);
  step('base handed to BetterChatango for archiving', C.database.pm === fakeDb);
  click(byText('.tc-nav', 'Private messages')); await wait(50);
  step('pm history loaded from BetterChatango', !!byText('.conv', 'dave'));
  click(byText('.conv', 'dave')); await wait(50);
  step('history text decoded', d.body.textContent.includes('Hello & welcome'));
  step('BetterChatango pm focus follows the open conversation', C.private.focus === 'dave');
  type($('.thread .tc-composer textarea'), 'x < y'); key($('.thread .tc-composer textarea'), 'Enter'); await wait(30);
  const escapedPm = frame('msg:dave:').pop() || '';
  step('pm escaped and sent as BetterChatango built it', /^msg:dave:<n3366FF\/><ipm\d{5}\/><m v="1"><g x12s9900cc="4">x &lt; y<\/g><\/m>$/.test(escapedPm) && !calls.some(c => c[0] === 'pm'), escapedPm);
  click(byText('.profile .mrow', 'Add friend')); await wait(30);
  step('add friend frame', frame('wladd:dave').length === 1);
  pm('wladd', ['nobody', 'invalid']); await until(() => !!byText('.toast', 'Nobody on Chatango is named nobody.'));
  step('unknown friend reported', !!byText('.toast', 'Nobody on Chatango is named nobody.'));
  click(byText('.profile .mrow', 'Block')); await wait(30);
  click(byText('.dialog-foot button', 'Block')); await wait(30);
  step('pm block frame', frame('block:dave:dave:S').length === 1);
  const presenceBeforeFriends = frame('getpresence:').length;
  pm('wl', ['erin', '0', 'off', '0']); await wait(30);
  step('presence of the listed correspondents asked once the history and the friends are loaded, except the shown one', presenceBeforeFriends === 0 && JSON.stringify(frame('getpresence:')) === JSON.stringify(['getpresence:fay']), frame('getpresence:'));
  pm('wlonline', ['erin']); await until(() => !!byText('.toast', 'erin is online.'));
  step('friend online notification', !!byText('.toast', 'erin is online.'));

  /* Chatango styles and media, with the settings turned on as in Appearance */
  click($('button[aria-label="Settings"]')); await wait(50);
  click(byText('.pick', 'Light')); await wait(30);
  click(byText('.tc-nav', 'Back to chat')); await wait(50);
  const styled = txt => { const p = $$('.thread .tc-msg-text').find(x => x.textContent === txt); const a = p && p.closest('.tc-msg'); return { p, name: a && a.querySelector('.tc-msg-author') }; };
  const styleOk = r => !!r.p && r.p.style.fontFamily.includes('Impact') && r.p.style.color === 'rgb(153, 0, 204)' && !!r.name && r.name.style.color === 'rgb(51, 102, 255)';
  pm('msg', ['dave', 'marjorie', 'unknown', '1700000300.5', '0', '<n3366FF/><m v="1"><g x12s9900cc="4">Hi</g></m>']); await until(() => !!styled('Hi').p);
  const live = styled('Hi');
  step('pm style rendered', styleOk(live), live.p && [live.p.style.cssText, live.name && live.name.style.cssText]);
  const hiRead = () => pmRecords.find(r => r.target === 'dave' && r.ts === 1700000300.5);
  // The row can show before the read reaches the archive.
  await until(() => !!hiRead() && hiRead().unread === 0);
  const hiRecord = hiRead();
  step('pm received in the open conversation marked read after BetterChatango archives it', !!hiRecord && hiRecord.unread === 0, hiRecord);
  const sentBeforeFay = sent.length;
  click(byText('.conv', 'fay')); await wait(50);
  const fayFrames = sent.slice(sentBeforeFay);
  pm('connect', ['fay', '1700000000', 'offline']);
  await until(() => !!$('.thread .topbar .tc-presence-offline'));
  const fayHead = { topic: ($('.thread .topbar .topic') || {}).textContent || '', offline: !!$('.thread .topbar .tc-presence-offline') };
  const fayYears = +((/^Last online (\d+) years? ago$/.exec(fayHead.topic) || [])[1]);
  step('opening a pm asks Chatango for the presence', JSON.stringify(fayFrames) === JSON.stringify([['private_message', 'connect:fay']]) && fayHead.offline
    && Math.abs(fayYears - (Date.now() - 1700000000000) / (365.25 * 86400000)) <= 0.5 + 1 / 365.25 && !calls.some(c => c[0] === 'betterChatangoPmScreen'), { fayFrames, fayHead, betterChatango: calls.filter(c => c[0] === 'betterChatangoPmScreen').length });
  // Private connection back: BetterChatango builds a new client.private after its OK handler, and Chatango forgets the previous connect.
  const sentBeforeOk = sent.length;
  pm('OK', []); C.private.focus = false;
  await until(() => C.private.focus === 'fay' && frame('getpresence:').length > 1);
  const okFrames = sent.slice(sentBeforeOk).map(x => x[1]);
  step('reconnection follows the shown conversation again', C.private.focus === 'fay' && okFrames.includes('connect:fay') && okFrames.includes('getpresence:dave'), { focus: C.private.focus, okFrames });
  const realNow = w.Date.now, presenceAsks = () => frame('getpresence:').length, askedBefore = presenceAsks();
  d.dispatchEvent(new w.Event('visibilitychange'));
  const askedRecent = presenceAsks() - askedBefore;
  w.Date.now = () => realNow.call(w.Date) + 6 * 60000;
  try { d.dispatchEvent(new w.Event('visibilitychange')); } finally { w.Date.now = realNow; }
  step('presence asked again when the page comes back after five minutes', askedRecent === 0 && presenceAsks() - askedBefore === 1, { askedRecent, asked: presenceAsks() - askedBefore });
  const old = styled('Old styled');
  step('pm history keeps style', styleOk(old), old.p && [old.p.style.cssText, old.name && old.name.style.cssText]);
  type($('.thread .tc-composer textarea'), 'Mine'); key($('.thread .tc-composer textarea'), 'Enter'); await wait(50);
  const mine = styled('Mine');
  const minePms = frame('msg:fay:').filter(f => f.endsWith('>Mine</g></m>')).length;
  step('own pm carries own style', styleOk(mine) && minePms === 1, { minePms, style: mine.p && [mine.p.style.cssText, mine.name && mine.name.style.cssText] });

  /* Connection not open: no frame leaves, nothing is added, the state stays and the failure shows */
  const pmBox = () => $('.thread .tc-composer textarea'), fayTexts = () => $$('.thread .tc-msg-text').map(x => x.textContent);
  const closedFrom = sent.length, fayShown = fayTexts(), statusBefore = $('.me-btn').getAttribute('aria-label');
  C.private.socket.readyState = 3;
  uploadReply = () => Promise.resolve('data:abc/f.png');
  await pickFile('h.png');
  type(pmBox(), 'Caption'); key(pmBox(), 'Enter');
  await until(() => !!byText('.toast', "The file was uploaded, but the message wasn't sent."));
  const lostUpload = { toast: !!byText('.toast', "The file was uploaded, but the message wasn't sent."), copy: !!byText('.toast button', 'Copy link'), draft: pmBox().value, otherToast: !!byText('.toast', 'Private message not sent') };
  type(pmBox(), 'Lost words'); key(pmBox(), 'Enter'); await wait(30);
  const lostPm = { draft: pmBox().value, toast: !!byText('.toast', "Private message not sent. Try again once you're reconnected to private messages.") };
  type(pmBox(), '');
  click(byText('.profile .mrow', 'Block')); await wait(30);
  click(byText('.dialog-foot button', 'Block')); await wait(30);
  const lostBlock = { toast: !!byText('.toast', "The block didn't go through. Try again once you're reconnected to private messages."), done: !!byText('.toast', 'fay blocked.'), composer: !!pmBox() };
  click($('.me-btn')); await wait(30);
  click(menuItem('Idle')); await wait(30);
  const lostStatus = { toast: !!byText('.toast', "Couldn't change your status."), label: $('.me-btn').getAttribute('aria-label') };
  const fayStill = fayTexts();
  C.private.socket.readyState = 1;
  click(byText('.tc-nav', 'test')); await wait(50);
  C.groups.test.socket.readyState = 3;
  type(editBox(), 'Lost in test'); key(editBox(), 'Enter'); await wait(30);
  const lostGroup = { toast: !!byText('.toast', "Message not sent. Try again once you're reconnected to #test."), draft: editBox().value };
  type(editBox(), '');
  /* Focus on a closed group: BetterChatango would start its own join there (inject.js:5988) */
  const focusFrom = calls.length;
  click(byText('.tc-nav', 'edits')); await wait(50);
  click(byText('.tc-nav', 'test')); await wait(50);
  const closedFocus = calls.slice(focusFrom).filter(c => c[0] === 'focus').map(c => c[1]);
  step('showing a group whose connection is not open leaves the BetterChatango focus alone', closedFocus.indexOf('test') < 0 && closedFocus.indexOf('edits') >= 0, closedFocus);
  C.groups.test.socket.readyState = 1;
  step('pm, upload, block, status and group message on a connection that is not open send nothing, keep the text and the state, and say so',
    !sent.slice(closedFrom).length && JSON.stringify(fayStill) === JSON.stringify(fayShown)
      && lostUpload.toast && lostUpload.copy && lostUpload.draft === 'Caption https://vissle.me/abc/f.png' && !lostUpload.otherToast
      && lostPm.draft === 'Lost words' && lostPm.toast
      && lostBlock.toast && !lostBlock.done && lostBlock.composer
      && lostStatus.toast && statusBefore === 'Your status: Online' && lostStatus.label === statusBefore && lostGroup.toast && lostGroup.draft === 'Lost in test',
    { sent: sent.slice(closedFrom), fayShown, fayStill, lostUpload, lostPm, lostBlock, statusBefore, lostStatus, lostGroup });

  /* Sent PM archived under its recipient: an upload lets the user switch to another PM or to a group before its link leaves */
  const archivedUnder = text => sentPmArchive.filter(x => x.frame.includes(text)).map(x => x.target);
  const pmLeft = text => frame('msg:fay:').some(f => f.includes(text));
  const uploadThenShow = async (text, show) => {
    uploadReply = () => new Promise(resolve => { releaseUpload = () => resolve('data:abc/f.png'); });
    await pickFile('late.png');
    type(pmBox(), text); key(pmBox(), 'Enter'); await wait(30);
    click(show()); await wait(50);
    const shownFocus = C.private.focus;
    if (releaseUpload) releaseUpload();
    await until(() => pmLeft(text));
    return { left: pmLeft(text), archived: archivedUnder(text), shownFocus, focus: C.private.focus };
  };
  click(byText('.tc-nav', 'Private messages')); await wait(50);
  click(byText('.conv', 'fay')); await wait(50);
  const toOtherPm = await uploadThenShow('Late for fay', () => byText('.conv', 'dave'));
  click(byText('.conv', 'fay')); await wait(50);
  /* No history database: BetterChatango's send would throw on its archive once the frame has left and announce a failure, so the PM leaves without its focus */
  const historyDb = C.database.pm; C.database.pm = false;
  type(pmBox(), 'No archive'); key(pmBox(), 'Enter'); await until(() => pmLeft('No archive'));
  C.database.pm = historyDb;
  const noArchive = { left: pmLeft('No archive'), under: archivedUnder('No archive'), focus: C.private.focus };
  step('a pm sent without a history database leaves without the focus BetterChatango archives under, which comes back after the send',
    noArchive.left && !noArchive.under.length && noArchive.focus === 'fay', noArchive);
  const toGroup = await uploadThenShow('Late again', () => byText('.tc-nav', 'test'));
  step('a pm that leaves after a switch to another pm or to a group is archived under its recipient, then BetterChatango gets back the shown conversation',
    JSON.stringify(toOtherPm) === JSON.stringify({ left: true, archived: ['fay'], shownFocus: 'dave', focus: 'dave' })
      && JSON.stringify(toGroup) === JSON.stringify({ left: true, archived: ['fay'], shownFocus: false, focus: false }),
    { toOtherPm, toGroup });

  /* Own message from another device, in a group that is not shown: neither unread nor a mention */
  const editsNav = () => { const el = byText('.tc-nav', 'edits'); return { count: (el.querySelector('.tc-count') || {}).textContent || '', unread: el.classList.contains('tc-nav-unread') }; };
  const editsBefore = editsNav();
  g('b', 'edits', ['1700009300.1', 'Marjorie', '', 'u0', 'UNIDO', 'tmp93', '9.9.9.9', '0', '', '<n000/><f x11000="0">@marjorie note from my phone']);
  g('u', 'edits', ['tmp93', 'O-W_N=']);
  await wait(80);
  const ownElsewhere = { before: editsBefore, after: editsNav(), toast: !!byText('.toast', 'mentioned you in #edits') };
  step('own message received from another device counts neither as unread nor as a mention',
    JSON.stringify(ownElsewhere.after) === JSON.stringify(ownElsewhere.before) && !ownElsewhere.toast, ownElsewhere);
  click(byText('.tc-nav', 'test')); await wait(50);
  g('b', 'test', ['1700000270.1', 'Eve', '', 'u7', 'UNID7', 'tmp13', '9.9.9.9', '0', '', '<n000/><f x11000="2">Look at this']);
  g('b', 'test', ['1700000271.1', 'Eve', '', 'u7', 'UNID7', 'tmp14', '9.9.9.9', '0', '', '<n000/><f x11000="0"><i s="vid://yt:PLe_UgXBBCU" w="126" h="93"/>']);
  await until(() => !!$('.log .embed-video'));
  const yt = $('.log .embed-video'), eveText = $$('.log .tc-msg-text').find(x => x.textContent === 'Look at this');
  const ytBefore = { raw: d.body.textContent.includes('vid://'), card: !!yt, media: !!yt && !!yt.querySelector('iframe, img'), font: eveText && eveText.style.fontFamily };
  if (yt) { click(yt); await wait(30); }
  const ytFrame = $('.log iframe');
  step('youtube embed loads on click', !ytBefore.raw && ytBefore.card && !ytBefore.media && !!ytFrame && ytFrame.getAttribute('src').indexOf('https://www.youtube-nocookie.com/embed/PLe_UgXBBCU') === 0 && ytBefore.font === '', [ytBefore, ytFrame && ytFrame.getAttribute('src')]);

  /* Premium message background: msgbg.xml read once per member under "Message backgrounds", filtered values, image tiled per msgbg.xml only when external media are not blocked */
  const BG_PREMIUM = String(4 | 8), BG_TEXTS = ['Rosa first', 'Rosa again', 'Trap says hi', 'Pale says hi', 'Plain says hi', 'Nobg says hi', 'Guest says hi'];
  [['Rosa', BG_PREMIUM], ['Rosa', BG_PREMIUM], ['Trap', BG_PREMIUM], ['Pale', BG_PREMIUM], ['Plain', BG_PREMIUM], ['Nobg', '8'], ['', BG_PREMIUM]].forEach((x, i) =>
    g('b', 'test', [String(1700000290.1 + i), x[0], x[0] ? '' : 'visitor', 'u2' + i, 'UNIDBG' + i, 'tmpbg' + i, '4.4.4.' + i, x[1], '', '<n000/><f x11000="0">' + BG_TEXTS[i]]));
  await until(() => d.body.textContent.includes('Guest says hi'));
  const bgAsked = n => fetches.filter(x => x.url === 'https://ust.chatango.com/' + n + '/msgbg.xml').length;
  const toggle = async (page, title) => {
    click($('button[aria-label="Settings"]')); await until(() => !!byText('.tc-nav', page));
    click(byText('.tc-nav', page)); await until(() => !!row(title));
    const was = row(title).checked;
    click(row(title)); await until(() => row(title).checked !== was);
    click(byText('.tc-nav', 'Back to chat')); await until(() => !!$('.log'));
  };
  const bgFill = txt => { const p = $$('.log .tc-msg-text').find(x => x.textContent === txt); return p && p.closest('.tc-msg-fill'); };
  const bgLook = txt => {
    const p = $$('.log .tc-msg-text').find(x => x.textContent === txt), f = bgFill(txt), layer = f && f.querySelector('.tc-msg-fill-image > *');
    return p ? [f ? f.style.backgroundColor : '', layer ? [layer.style.backgroundImage, layer.style.opacity, layer.style.backgroundPosition, layer.style.backgroundRepeat] : null] : null;
  };
  // Two messages in a row from the same member share one fill: the image spans both instead of repeating.
  const rosaFill = () => { const f = bgFill('Rosa first'); return !!f && f === bgFill('Rosa again') && f.querySelectorAll('.tc-msg-fill-image').length === 1 && f.querySelectorAll('article').length === 2; };
  const askedOff = ['rosa', 'trap', 'pale', 'plain'].map(bgAsked), ROSA = 'rgb(255, 246, 237)';
  await toggle('Appearance', 'Message backgrounds');
  await until(() => (bgLook('Rosa first') || [])[0] === ROSA);
  const blockedBg = BG_TEXTS.slice(0, 4).map(bgLook);
  await toggle('Safety', 'Block external media until you click');
  await until(() => !!(bgLook('Pale says hi') || [])[1]);
  const shownBg = BG_TEXTS.map(bgLook), oneFill = rosaFill(), askedBg = ['rosa', 'trap', 'pale', 'plain', 'nobg'].map(bgAsked).concat(fetches.filter(x => /visitor\/msgbg/.test(x.url)).length), leaked = /evil\.test|onload/.test($('.log').innerHTML);
  await toggle('Safety', 'Block external media until you click');
  await toggle('Appearance', 'Message backgrounds');
  const bgImg = (n, opacity, position, repeat) => ['url("https://ust.chatango.com/' + n + '/msgbg.jpg")', opacity, position, repeat];
  step('premium message backgrounds', JSON.stringify(askedOff) === '[0,0,0,0]'
    && JSON.stringify(blockedBg) === JSON.stringify([[ROSA, null], [ROSA, null], ['', null], ['', null]])
    && JSON.stringify(shownBg) === JSON.stringify([[ROSA, bgImg('rosa', '0.4', 'right bottom', 'no-repeat')], [ROSA, bgImg('rosa', '0.4', 'right bottom', 'no-repeat')], ['', bgImg('trap', '1', 'left top', 'repeat')], ['', bgImg('pale', '0', 'left top', 'no-repeat')], ['', null], ['', null], ['', null]])
    && oneFill && JSON.stringify(askedBg) === '[1,1,1,1,0,0]' && !leaked, { askedOff, blockedBg, shownBg, oneFill, askedBg, leaked });

  /* Media typed as text: YouTube without a duplicate of its tag, link hidden behind its media, video and audio created only on click, http loaded as https, other extensions as links, failed player turned back into a link */
  const MEDIA_LINKS = ['https://youtu.be/dQw4w9WgXcQ', 'https://x.test/clip.MP4?t=3', 'https://x.test/song.mp3#end', 'http://x.test/old.webm', 'https://x.test/old.wmv', 'https://www.youtube.com/watch?v=jNQXAC9IVRw'];
  g('b', 'test', ['1700000300.1', 'Eve', '', 'u7', 'UNID7', 'tmpmedia', '9.9.9.9', '0', '', '<n000/><f x11000="0">Media ' + MEDIA_LINKS.join(' ') + ' <i s="vid://yt:dQw4w9WgXcQ" w="126" h="93"/>']);
  const mediaRow = () => { const p = $$('.log .tc-msg-text').find(x => x.textContent.indexOf('Media ') === 0); return p && p.closest('article'); };
  await until(() => !!mediaRow());
  const mediaLook = () => { const r = mediaRow(); return r && { links: [...r.querySelectorAll('.tc-msg-text a')].map(a => a.getAttribute('href')), embeds: [...r.querySelectorAll('.embeds > *')].map(x => x.className + ':' + x.textContent), players: r.querySelectorAll('video, audio, iframe').length }; };
  const mediaBlocked = mediaLook();
  await toggle('Safety', 'Block external media until you click');
  const mediaOpen = mediaLook();
  await toggle('Safety', 'Block external media until you click');
  [...mediaRow().querySelectorAll('.embed-video, .embed-reveal')].forEach(click);
  await until(() => mediaRow().querySelectorAll('video, audio, iframe').length === 5);
  const player = el => [el.getAttribute('src'), el.hasAttribute('controls'), el.hasAttribute('autoplay')];
  const played = { frames: [...mediaRow().querySelectorAll('iframe')].map(x => x.getAttribute('src')), files: [...mediaRow().querySelectorAll('video, audio')].map(x => [x.tagName].concat(player(x))) };
  if (mediaRow().querySelector('audio')) mediaRow().querySelector('audio').dispatchEvent(new w.Event('error'));
  await until(() => !mediaRow().querySelector('audio'));
  const failed = { audio: !!mediaRow().querySelector('audio'), link: !!mediaRow().querySelector('.embeds a.msg-link[href="https://x.test/song.mp3#end"]') };
  // Links shown as a media leave the text.
  const TEXT_LINKS = ['https://x.test/old.wmv'];
  const MEDIA_EMBEDS = ['embed-video:', 'embed-reveal:Play videox.test', 'embed-reveal:Play audiox.test', 'embed-reveal:Play videox.test', 'embed-video:'];
  step('media links in text embed and load only on click', !!mediaBlocked && JSON.stringify(mediaBlocked) === JSON.stringify({ links: TEXT_LINKS, embeds: MEDIA_EMBEDS, players: 0 })
    && !!mediaOpen && JSON.stringify(mediaOpen) === JSON.stringify({ links: TEXT_LINKS, embeds: MEDIA_EMBEDS, players: 0 })
    && JSON.stringify(played.frames) === JSON.stringify(['dQw4w9WgXcQ', 'jNQXAC9IVRw'].map(id => 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1'))
    && JSON.stringify(played.files) === JSON.stringify([['VIDEO', 'https://x.test/clip.MP4?t=3', true, true], ['AUDIO', 'https://x.test/song.mp3#end', true, true], ['VIDEO', 'https://x.test/old.webm', true, true]])
    && !failed.audio && failed.link, { mediaBlocked, mediaOpen, played, failed });

  /* TikTok: compact button until a cover has loaded, link read through the userscript when shown only if external media are not blocked, read once and reused at the click, failure asked again at the click then turned back into a link */
  const TIKTOK_LINKS = ['https://www.tiktok.com/@clown/video/7400000000000000000?lang=en', 'https://www.tiktok.com/t/ZPLok/....', 'https://vm.tiktok.com/ZMbad/', 'https://www.tiktok.com/@clown'];
  g('b', 'test', ['1700000300.5', 'Eve', '', 'u7', 'UNID7', 'tmptiktok', '9.9.9.9', '0', '', '<n000/><f x11000="0">Kitties ' + TIKTOK_LINKS.join(' ')]);
  const tiktokRow = () => { const p = $$('.log .tc-msg-text').find(x => x.textContent.indexOf('Kitties') === 0); return p && p.closest('article'); };
  await until(() => !!tiktokRow());
  const tiktokThumbs = () => [...tiktokRow().querySelectorAll('.embed-tiktok img')].map(x => x.getAttribute('src'));
  const tiktokEmbeds = () => [...tiktokRow().querySelectorAll('.embeds > *')].map(x => x.className + (x.style.display === 'none' ? ':hidden' : ''));
  const tiktokBefore = { asked: tiktokReqs.slice(), links: [...tiktokRow().querySelectorAll('.tc-msg-text a')].map(a => a.getAttribute('href')), embeds: tiktokEmbeds(), thumbs: tiktokThumbs() };
  await toggle('Safety', 'Block external media until you click');
  await until(() => tiktokRow().querySelectorAll('.embeds img').length === 2);
  const tiktokLoading = tiktokEmbeds();
  // jsdom loads no image: the test fires their load event.
  [...tiktokRow().querySelectorAll('.embeds img')].forEach(x => x.dispatchEvent(new w.Event('load')));
  await until(() => tiktokThumbs().length === 2);
  const tiktokOpen = { asked: tiktokReqs.slice().sort(), thumbs: tiktokThumbs(), embeds: tiktokEmbeds() };
  await toggle('Safety', 'Block external media until you click');
  const tiktokBlocked = tiktokThumbs();
  const tiktokBlockedEmbeds = tiktokEmbeds();
  [...tiktokRow().querySelectorAll('.embed-reveal')].forEach(click);
  await until(() => tiktokRow().querySelectorAll('iframe').length === 2 && !!tiktokRow().querySelector('.embeds a.msg-link'));
  const tiktokAfter = { asked: tiktokReqs.length, frames: [...tiktokRow().querySelectorAll('iframe')].map(x => x.getAttribute('src')), link: [...tiktokRow().querySelectorAll('.embeds a.msg-link')].map(a => a.getAttribute('href')) };
  const tiktokToast = !!byText('.toast', "Couldn't reach TikTok. Open the link instead.");
  const TIKTOK_POST0 = 'https://www.tiktok.com/@clown/video/7400000000000000000';
  const REVEALS = Array(3).fill('embed-reveal');
  step('tiktok cards: thumbnail only when media are not blocked and loaded, short links resolved once, player on click',
    JSON.stringify(tiktokBefore) === JSON.stringify({ asked: [], links: ['https://www.tiktok.com/@clown'], embeds: REVEALS, thumbs: [] })
      && JSON.stringify(tiktokLoading) === JSON.stringify(['embed-reveal', ':hidden', 'embed-reveal', ':hidden', 'embed-reveal'])
      && JSON.stringify(tiktokOpen) === JSON.stringify({ asked: ['https://vm.tiktok.com/ZMbad/', TIKTOK_POST0, 'https://www.tiktok.com/t/ZPLok/'], thumbs: [TIKTOK_THUMB + '7400000000000000000.jpg', TIKTOK_THUMB + '7400000000000000001.jpg'], embeds: ['embed-video embed-tiktok', 'embed-video embed-tiktok', 'embed-reveal'] })
      && tiktokBlocked.length === 0 && JSON.stringify(tiktokBlockedEmbeds) === JSON.stringify(REVEALS) && tiktokAfter.asked === 4 && tiktokReqs[3] === 'https://vm.tiktok.com/ZMbad/'
      && JSON.stringify(tiktokAfter.frames) === JSON.stringify(['7400000000000000000', '7400000000000000001'].map(id => 'https://www.tiktok.com/player/v1/' + id + '?autoplay=1&rel=0'))
      && JSON.stringify(tiktokAfter.link) === JSON.stringify(['https://vm.tiktok.com/ZMbad/']) && tiktokToast,
    { tiktokBefore, tiktokLoading, tiktokOpen, tiktokBlocked, tiktokBlockedEmbeds, tiktokAfter, tiktokReqs, tiktokToast });
  g('b', 'test', ['1700000300.6', 'Eve', '', 'u7', 'UNID7', 'tmptiktokodd', '9.9.9.9', '0', '', '<n000/><f x11000="0">Puppies https://vm.tiktok.com/ZModd/']);
  const oddTikTokRow = () => { const p = $$('.log .tc-msg-text').find(x => x.textContent.indexOf('Puppies') === 0); return p && p.closest('article'); };
  await until(() => !!oddTikTokRow());
  click(oddTikTokRow().querySelector('.embed-reveal'));
  await until(() => !!oddTikTokRow().querySelector('.embeds a.msg-link, iframe'));
  const oddTikTok = { frames: [...oddTikTokRow().querySelectorAll('iframe')].map(x => x.getAttribute('src')), link: !!oddTikTokRow().querySelector('.embeds a.msg-link'), toast: !!byText('.toast', "TikTok didn't say which video this link leads to. Open the link instead.") };
  step('a TikTok reply without a numeric post id turns back into a link', !oddTikTok.frames.length && oddTikTok.link && oddTikTok.toast, oddTikTok);

  /* X: buttons under proxyMedia, cards read once when media are not blocked, video and sensitive photo on click, failure asked again at the click then turned back into a link */
  const X_IDS = ['1700000000000000001', '1700000000000000002', '1700000000000000009'];
  const X_LINKS = ['https://fxtwitter.com/clown/status/' + X_IDS[0] + '?a=lAo9&s=19', 'https://twitter.com/clown/status/' + X_IDS[1] + '?s=20', 'https://mobile.twitter.com/clown/status/' + X_IDS[2]];
  g('b', 'test', ['1700000300.7', 'Eve', '', 'u7', 'UNID7', 'tmpx', '9.9.9.9', '0', '', '<n000/><f x11000="0">Posts ' + X_LINKS.join(' ')]);
  const xRow = () => { const p = $$('.log .tc-msg-text').find(x => x.textContent === 'Posts'); return p && p.closest('article'); };
  await until(() => !!xRow());
  const xEmbeds = () => [...xRow().querySelectorAll('.embeds > *')].map(x => x.className);
  const xBefore = { asked: xReqs.slice(), embeds: xEmbeds() };
  await toggle('Safety', 'Block external media until you click');
  await until(() => xRow().querySelectorAll('.embed-x').length === 2);
  const xOpen = {
    asked: xReqs.slice().sort(), embeds: xEmbeds(),
    text: [...xRow().querySelectorAll('.embed-x-text')].map(x => x.textContent),
    poster: [...xRow().querySelectorAll('.embed-x-poster img')].map(x => x.getAttribute('src')), videos: xRow().querySelectorAll('video').length,
    photos: xRow().querySelectorAll('a.embed-x-media img').length, sensitive: !!byText('.embed-reveal', 'Show sensitive media'),
    avatars: [...xRow().querySelectorAll('.embed-x-head .tc-avatar-img')].map(x => x.getAttribute('src') + ' ' + x.getAttribute('referrerpolicy')),
    logos: [...xRow().querySelectorAll('a.embed-x-logo')].map(a => a.getAttribute('href') + ' ' + a.querySelector('svg').getAttribute('aria-label')),
    times: [...xRow().querySelectorAll('a.embed-x-date time')].map(t => t.getAttribute('datetime') + ' ' + / \u00b7 31 Oct 2026$/.test(t.textContent))
  };
  click(xRow().querySelector('.embed-x-poster'));
  click(byText('.embed-reveal', 'Show sensitive media'));
  await until(() => !!xRow().querySelector('video') && !!xRow().querySelector('a.embed-x-media img'));
  const xVideo = xRow().querySelector('video'), xPhoto = xRow().querySelector('a.embed-x-media');
  const xPlayed = { video: xVideo && [xVideo.getAttribute('src'), xVideo.autoplay, xVideo.controls], photo: xPhoto && [xPhoto.getAttribute('href'), xPhoto.querySelector('img').getAttribute('src')] };
  await toggle('Safety', 'Block external media until you click');
  const xBlocked = xEmbeds();
  [...xRow().querySelectorAll('.embed-reveal')].forEach(click);
  await until(() => xRow().querySelectorAll('.embed-x').length === 2 && !!xRow().querySelector('.embeds a.msg-link'));
  const xAfter = { asked: xReqs.slice(), embeds: xEmbeds(), toast: !!byText('.toast', "Couldn't reach X. Open the link instead.") };
  await toggle('Safety', 'Embed X posts');
  const xOff = [...xRow().querySelectorAll('.embeds > a')].map(a => a.getAttribute('href'));
  await toggle('Safety', 'Embed X posts');
  const X_REVEALS = Array(3).fill('embed-reveal');
  step('x cards: mirrors included, read once when media are not blocked, video and sensitive photo on click, failure turned back into a link',
    JSON.stringify(xBefore) === JSON.stringify({ asked: [], embeds: X_REVEALS })
      && JSON.stringify(xOpen) === JSON.stringify({ asked: X_IDS, embeds: ['embed-x', 'embed-x', 'embed-reveal'], text: X_IDS.slice(0, 2).map(id => 'Post ' + id + '\nsecond line'), poster: [X_THUMB + X_IDS[0] + '.jpg'], videos: 0, photos: 0, sensitive: true, avatars: Array(2).fill(X_AVATAR + ' no-referrer'), logos: X_IDS.slice(0, 2).map(id => 'https://x.com/clown/status/' + id + ' Open on X'), times: Array(2).fill(new Date(X_TIME).toISOString() + ' true') })
      && JSON.stringify(xPlayed) === JSON.stringify({ video: [X_VIDEO, true, true], photo: ['https://x.com/clown/status/' + X_IDS[1], X_THUMB + X_IDS[1] + '.jpg'] })
      && JSON.stringify(xBlocked) === JSON.stringify(X_REVEALS)
      && JSON.stringify(xAfter) === JSON.stringify({ asked: X_IDS.concat(X_IDS[2]), embeds: ['embed-x', 'embed-x', 'msg-link'], toast: true })
      && JSON.stringify(xOff) === JSON.stringify(['https://fxtwitter.com/clown/status/' + X_IDS[0], 'https://twitter.com/clown/status/' + X_IDS[1], 'https://mobile.twitter.com/clown/status/' + X_IDS[2]]),
    { xBefore, xOpen, xPlayed, xBlocked, xAfter, xOff, xReqs });

  /* Trusted host (BetterChatango list): under proxyMedia, only its image shows without a click, the host parsed like the browser does */
  const TRUST_LINKS = ['https://i.imgur.com/a.png', 'https://evil.example/b.png', 'https://i.imgur.com@evil.example/c.png'];
  g('b', 'test', ['1700000301.1', 'Eve', '', 'u7', 'UNID7', 'tmptrust', '9.9.9.9', '0', '', '<n000/><f x11000="0">Trusted ' + TRUST_LINKS.join(' ')]);
  const trustRow = () => { const p = $$('.log .tc-msg-text').find(x => x.textContent === 'Trusted'); return p && p.closest('article'); };
  await until(() => !!trustRow() && trustRow().querySelectorAll('.embeds > *').length === 3);
  const trustImgs = trustRow() && [...trustRow().querySelectorAll('.embeds img')].map(x => x.getAttribute('src'));
  const trustText = trustRow() && trustRow().querySelectorAll('.tc-msg-text a').length;
  step('trusted host images load without a click, their links out of the text', JSON.stringify(trustImgs) === JSON.stringify(['https://i.imgur.com/a.png']) && trustText === 0, { trustImgs, trustText });

  /* Received emphasis: BetterChatango allowlist rebuilt as elements, neither media nor PM id in italics, tags outside the list without an element */
  const EMPH = '<b>Bold @alice</b> <I>Ital</I> <u>Under</u> <s>Gone</s> \u2593Struck\u2592 <iabc1234/>plain <i s="https://x.test/e.png"/>tail<script>alert(1)</script><img src="x" onerror="alert(2)">';
  const emphOf = scope => {
    const p = $$(scope + ' .tc-msg-text').find(x => x.textContent.includes('Struck'));
    return p && { els: [...p.querySelectorAll('*')].map(x => x.tagName.toLowerCase() + ':' + x.textContent), text: p.textContent, unsafe: !!p.closest('article').querySelector('script, [onerror]') };
  };
  const emphOk = r => !!r && JSON.stringify(r.els) === JSON.stringify(['b:Bold @alice', 'button:@alice', 'i:Ital', 'u:Under', 's:Gone', 's:Struck']) && !/[\u2592\u2593]/.test(r.text) && r.text.includes('plain') && r.text.includes('tail') && !r.unsafe;
  g('b', 'test', ['1700000272.1', 'Eve', '', 'u7', 'UNID7', 'tmp15', '9.9.9.9', '0', '', '<n000/><f x11000="0">' + EMPH]); await until(() => !!emphOf('.log'));
  const groupEmph = emphOf('.log');
  click(byText('.tc-nav', 'Private messages')); await wait(50);
  pm('msg', ['nell', 'marjorie', 'unknown', '1700000350.5', '0', '<n000/><iabc1234/><m v="1"><g x12s000="0">' + EMPH + '</g></m>']); await until(() => !!byText('.conv', 'nell'));
  click(byText('.conv', 'nell')); await wait(50);
  const pmEmph = emphOf('.thread');
  step('received emphasis rebuilt from the whitelist', emphOk(groupEmph) && emphOk(pmEmph), { groupEmph, pmEmph });

  click(byText('.tc-nav', 'Private messages')); await wait(50);
  const convPrev = n => { const c = $$('.conv').find(x => x.querySelector('.conv-name') && x.querySelector('.conv-name').textContent === n); return c ? c.querySelector('.conv-prev').textContent : null; };
  pm('msg', ['gus', 'marjorie', 'unknown', '1700000400.5', '0', '<n000/><m v="1"><g x12s000="0"><i s="https://x.test/a.png"/></g></m>']); await until(() => convPrev('Gus') !== null);
  const prevImage = convPrev('Gus');
  pm('msg', ['gus', 'marjorie', 'unknown', '1700000401.5', '0', '<n000/><m v="1"><g x12s000="0"><i s="img://cam:abc123"/></g></m>']); await until(() => convPrev('Gus') !== prevImage);
  const prevPhoto = convPrev('Gus');
  click(byText('.conv', 'Gus')); await wait(50);
  const imgsBefore = $$('.thread .embeds img').length;
  $$('.thread .embeds button').filter(x => x.textContent.includes('Show image')).forEach(click); await wait(30);
  const imgs = $$('.thread .embeds img').map(x => [x.getAttribute('src'), x.getAttribute('referrerpolicy')]);
  click($('button[aria-label="Settings"]')); await wait(50);
  click(byText('.tc-nav', 'Safety')); await wait(30);
  click(row('Embed images')); await wait(30);
  click(byText('.tc-nav', 'Back to chat')); await wait(50);
  const linksOnly = !$('.thread .embeds img') && !!$('.thread a[href="https://x.test/a.png"]') && !!$('.thread a[href="https://chatango.com/pmmessageimg?i=abc123"]');
  click($('button[aria-label="Settings"]')); await wait(50);
  click(byText('.tc-nav', 'Safety')); await wait(30);
  click(row('Embed images')); await wait(30);
  click(byText('.tc-nav', 'Back to chat')); await wait(50);
  step('pm image embed and settings', prevImage === 'Image' && prevPhoto === 'Photo' && imgsBefore === 0 && JSON.stringify(imgs) === JSON.stringify([['https://x.test/a.png', 'no-referrer'], ['https://chatango.com/pmmessageimg?i=abc123', 'no-referrer']]) && linksOnly, { prevImage, prevPhoto, imgsBefore, imgs, linksOnly });

  /* Emoticons: a tag and a typed shortcut are drawn, a Premium one only with the flag, an unknown tag keeps its bare name, a tag stuck to a word gets its space */
  const EMO = 'Emo <i s="sm://smile" w="16" h="16"/> <i w="16" h="16" s="sm://cat"/> <i s="sm://stripes" w="16" h="16"/> <i s="sm://inconnu" w="16" h="16"/> :) *dog* constructor x<i s="sm://wink" w="16" h="16"/>';
  const EMO_TEXT = 'Emo :) *cat* *stripes* inconnu :) *dog* constructor x ;)';
  const EMO_PLAIN = 'smile smile wink', EMO_PREMIUM = 'smile cat stripes smile dog wink';
  const emoRead = el => el ? { text: el.textContent, drawn: [...el.querySelectorAll('.emoticon')].map(x => x.getAttribute('aria-label')).join(' ') } : null;
  const emoShown = (scope, start) => emoRead($$(scope + ' .tc-msg-text').find(x => x.textContent.indexOf(start || 'Emo ') === 0));
  const convPrevEl = n => { const c = $$('.conv').find(x => x.querySelector('.conv-name') && x.querySelector('.conv-name').textContent === n); return c ? c.querySelector('.conv-prev') : null; };
  click(byText('.tc-nav', 'test')); await wait(50);
  g('b', 'test', ['1700000273.1', 'Eve', '', 'u7', 'UNID7', 'tmp16', '9.9.9.9', '0', '', '<n000/><f x11000="0">' + EMO]);
  g('u', 'test', ['tmp16', 'EMO1=']);
  g('b', 'test', ['1700000274.1', 'Alice', '', 'u1', 'UNID1', 'tmp17', '1.2.3.4', '0', '', '<n000/><f x11000="0"><rEMO1/>So cute']);
  g('b', 'test', ['1700000275.1', 'Eve', '', 'u7', 'UNID7', 'tmp18', '9.9.9.9', '4', '', '<n000/><f x11000="0">Pre' + EMO]); await wait(60);
  const groupEmo = { shown: emoShown('.log'), preview: emoRead($$('.log .tc-msg-reply-text').find(x => x.textContent.indexOf('Emo ') === 0)) };
  const groupPremium = emoShown('.log', 'PreEmo ');
  click(byText('.tc-nav', 'Private messages')); await wait(50);
  pm('msg', ['quinn', 'marjorie', 'unknown', '1700000402.5', '0', '<n000/><m v="1"><g x12s000="0">' + EMO + '</g></m>']); await wait(50);
  pm('msg', ['pia', 'marjorie', 'unknown', '1700000403.5', '4', '<n000/><m v="1"><g x12s000="0">' + EMO + '</g></m>']); await wait(50);
  click(byText('.conv', 'quinn')); await wait(50);
  const pmEmo = { shown: emoShown('.thread'), preview: emoRead(convPrevEl('quinn')) };
  click(byText('.conv', 'pia')); await wait(50);
  const premiumEmo = { shown: emoShown('.thread'), preview: emoRead(convPrevEl('pia')) };
  const emoIs = (r, drawn) => !!r && r.text === EMO_TEXT && r.drawn === drawn;
  const emoOk = (r, drawn) => emoIs(r.shown, drawn) && emoIs(r.preview, drawn);
  step('emoticons are drawn from tags and typed shortcuts, Premium ones only with the flag', emoOk(groupEmo, EMO_PLAIN) && !!groupPremium && groupPremium.drawn === EMO_PREMIUM && emoOk(pmEmo, EMO_PLAIN) && emoOk(premiumEmo, EMO_PREMIUM), { groupEmo, groupPremium, pmEmo, premiumEmo });

  /* Close or delete a conversation */
  const listed = n => $$('.convs .conv-name').some(x => x.textContent === n);
  const hiddenStored = () => JSON.parse(w.localStorage.getItem('torch-skin:marjorie') || '{}').hidden || [];
  const closeConv = async n => {
    const r = $$('.conv-row').find(x => x.querySelector('.conv-name') && x.querySelector('.conv-name').textContent === n);
    const b = r && r.querySelector('button[aria-label="Options for ' + n + '"]');
    if (b) { click(b); await wait(30); }
    if (menuItem('Close conversation')) { click(menuItem('Close conversation')); await wait(50); }
  };
  await closeConv('dave');
  const closed = { listed: listed('dave'), cleared: calls.some(c => c[0] === 'clearHistory'), hidden: hiddenStored().includes('dave') };
  pm('msg', ['dave', 'marjorie', 'unknown', '1700000500.5', '0', '<n000/>Back again']); await until(() => listed('dave'));
  const back = listed('dave');
  await closeConv('dave');
  click($('.convs button[aria-label="New message"]')); await wait(50);
  type($('#newdm'), 'dave'); click(byText('.dialog-foot button', 'Start conversation')); await wait(50);
  pm('connect', ['dave', '0', 'online']);
  await until(() => !$('.dialog') && !hiddenStored().includes('dave'));
  const reopened = { hidden: hiddenStored().includes('dave'), listed: listed('dave'), history: !!$('.thread') && $('.thread').textContent.includes('Hello & welcome') };
  step('close keeps history and reopens', !closed.listed && !closed.cleared && closed.hidden && back && !reopened.hidden && reopened.listed && reopened.history, { closed, back, reopened });
  // Like BetterChatango's clearHistory before the private connection opens: client.database.pm is not set yet.
  const clearHistory = C.private.clearHistory;
  C.private.clearHistory = () => { throw new w.TypeError("Cannot read properties of undefined (reading 'transaction')"); };
  const daveShown = () => (($('.thread') || {}).textContent || '').includes('Hello & welcome');
  click($('.thread button[aria-label="Conversation options"]')); await wait(30);
  click(menuItem('Delete conversation')); await wait(30);
  click(byText('.dialog-foot button', 'Delete')); await wait(50);
  const keptOne = { listed: listed('dave'), shown: daveShown(), toast: !!byText('.toast', "BetterChatango couldn't delete this conversation. Try again in a moment.") };
  click($('button[aria-label="Settings"]')); await until(() => !!byText('.tc-nav', 'Privacy'));
  click(byText('.tc-nav', 'Privacy')); await until(() => !!byText('button', 'Delete all'));
  click(byText('button', 'Delete all')); await wait(30);
  click(byText('.dialog-foot button', 'Delete all')); await wait(50);
  const keptAll = { toast: !!byText('.toast', "BetterChatango couldn't delete your saved conversations. Try again in a moment.") };
  click(byText('.tc-nav', 'Back to chat')); await until(daveShown);
  Object.assign(keptAll, { dave: listed('dave'), fay: listed('fay'), shown: daveShown() });
  C.private.clearHistory = clearHistory;
  step('delete and delete all keep a conversation whose BetterChatango history was not cleared, and say so',
    keptOne.listed && keptOne.shown && keptOne.toast && keptAll.toast && keptAll.dave && keptAll.fay && keptAll.shown, { keptOne, keptAll });
  click($('.thread button[aria-label="Conversation options"]')); await wait(30);
  click(menuItem('Delete conversation')); await wait(30);
  click(byText('.dialog-foot button', 'Delete')); await wait(50);
  step('delete clears BetterChatango history', calls.some(c => c[0] === 'clearHistory' && c[1] === 'dave') && !listed('dave'), calls.filter(c => c[0] === 'clearHistory'));
  click($('.convs button[aria-label="New message"]')); await wait(50);
  const sentBeforeGhost = sent.length;
  type($('#newdm'), 'ghost'); click(byText('.dialog-foot button', 'Start conversation'));
  await until(() => !!byText('.dialog-foot button', 'Checking'));
  const checking = byText('.dialog-foot button', 'Checking');
  const ghostAsk = { frames: sent.slice(sentBeforeGhost), waiting: !!checking && checking.disabled };
  pm('connect', ['ghost', '0', 'invalid']);
  await until(() => !!$('.dialog') && $('.dialog').textContent.includes('Nobody on Chatango is named ghost.'));
  const ghost = { error: !!$('.dialog') && $('.dialog').textContent.includes('Nobody on Chatango is named ghost.'), listed: listed('ghost'), head: ($('.thread .topbar h2 .namebtn') || {}).textContent || '' };
  if ($('.dialog')) { click(byText('.dialog-foot button', 'Cancel')); await wait(30); }
  step('new pm checks the name with Chatango', JSON.stringify(ghostAsk.frames) === JSON.stringify([['private_message', 'connect:ghost']]) && ghostAsk.waiting && ghost.error && !ghost.listed && ghost.head !== 'ghost', { ghostAsk, ghost });
  click($('.convs button[aria-label="New message"]')); await wait(50);
  type($('#newdm'), 'hank'); key($('#newdm'), 'Enter'); await wait(50);
  pm('connect', ['hank', '0', 'online']);
  await until(() => !$('.dialog') && !!$('.thread .topbar h2 .namebtn'));
  const convRow = n => $$('.conv-row').find(x => x.querySelector('.conv-name') && x.querySelector('.conv-name').textContent === n);
  const menuLabels = () => $$('.menu button').map(x => x.textContent);
  const hasRowItems = l => l.includes('Close conversation') && l.some(x => x.indexOf('Delete conversation') === 0);
  const hankRow = convRow('hank');
  if (hankRow) hankRow.querySelector('.conv').dispatchEvent(new w.MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 60, clientY: 80 }));
  await wait(30);
  const ctxItems = menuLabels();
  key(d, 'Escape'); await wait(30);
  const hankMore = hankRow && hankRow.querySelector('button[aria-label="Options for hank"]');
  if (hankMore) { click(hankMore); await wait(30); }
  const moreItems = menuLabels();
  if (menuItem('Delete conversation')) { click(menuItem('Delete conversation')); await wait(30); }
  const asked = !!$('.dialog') && !calls.some(c => c[0] === 'clearHistory' && c[1] === 'hank');
  if (asked) { click(byText('.dialog-foot button', 'Delete')); await wait(50); }
  const hankDeleted = calls.some(c => c[0] === 'clearHistory' && c[1] === 'hank') && !listed('hank');
  const gusRow = convRow('Gus');
  const pointer = (type, x) => {
    const e = new w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 100 });
    Object.defineProperties(e, { pointerId: { value: 1 }, pointerType: { value: 'touch' } });
    gusRow.querySelector('.conv').dispatchEvent(e);
  };
  pointer('pointerdown', 250); pointer('pointermove', 240); pointer('pointermove', 120); pointer('pointerup', 120);
  click(gusRow.querySelector('.conv')); await wait(30);
  const swipeButtons = [...gusRow.querySelectorAll('button')].filter(b => !b.closest('.conv')).map(b => b.textContent);
  const gusOpened = !!$('.thread .topbar h2 .namebtn') && $('.thread .topbar h2 .namebtn').textContent === 'Gus';
  step('chat row actions', hasRowItems(ctxItems) && hasRowItems(moreItems) && asked && hankDeleted && swipeButtons.includes('Close') && swipeButtons.includes('Delete') && !gusOpened, { ctxItems, moreItems, asked, hankDeleted, swipeButtons, gusOpened });

  /* Friends and Meet people */
  click(byText('.tc-nav', 'Friends')); await wait(60);
  const friendRows = $$('.convs .conv').map(x => x.querySelector('.conv-name').textContent);
  step('friends list shown with online first', friendRows[0] === 'erin', friendRows);
  type($('#add-friend'), 'Newbie'); click(byText('.convs button', 'Add')); await wait(30);
  step('add friend from the list', frame('wladd:newbie').length === 1);
  pm('wladd', ['zoe', 'on', '0']);
  pm('msg', ['zoe', 'marjorie', 'unknown', '1700000600.5', '0', '<n000/><m v="1"><g x12s000="0">See you at 8</g></m>']); await until(() => !!convRow('zoe') && !convRow('zoe').querySelector('.tc-skeleton'));
  const zoeRow = $$('.convs .conv').find(x => x.querySelector('.conv-name') && x.querySelector('.conv-name').textContent === 'zoe');
  const zoeText = zoeRow ? zoeRow.textContent : '';
  step('friends rows show ASL and last message', zoeText.includes(ZOE_ASL) && zoeText.includes('See you at 8') && !zoeText.includes('Bold'), zoeText);
  const nowS = clock() / 1000;
  pm('wl', ['zoe', String(nowS), 'on', '0', 'erin', String(nowS - 3 * 86400), 'off', '0', 'frank', String(nowS - 600), 'off', '0', 'abe', 'None', 'off', '0']); await until(() => !!convRow('frank') && !!convRow('abe'));
  const friendMeta = () => $$('.convs .conv').map(x => [x.querySelector('.conv-name').textContent, x.querySelector('.conv-meta').textContent, (x.querySelector('.conv-time') || {}).textContent || '']);
  const seen = friendMeta(), metaOf = n => (seen.find(x => x[0] === n) || [])[1] || '', timeOf = n => (seen.find(x => x[0] === n) || [])[2] || '';
  pm('presence', ['frank', '30', 'offline']); await wait(60);
  const frankRow = $$('.convs .conv').find(x => x.querySelector('.conv-name').textContent === 'frank');
  const frankOffline = !!frankRow && !!frankRow.querySelector('.tc-presence-offline');
  step('friends last online and order', JSON.stringify(seen.map(x => x[0])) === JSON.stringify(['zoe', 'frank', 'erin', 'abe']) && timeOf('erin') === '3 d ago' && timeOf('frank') === '10 min ago' && !timeOf('abe') && !timeOf('zoe')
    && seen.every(x => !/\b(Online|Idle|Offline|ago)\b/.test(x[1])) && frankOffline, { seen, frankOffline });
  // Idle shown only after 3 minutes: kim reaches it during the test, through the switch timer, which fires a little early as timers can.
  const setTimeout0 = w.setTimeout;
  w.setTimeout = (fn, ms, ...args) => setTimeout0.call(w, fn, ms >= 20 ? ms - 20 : ms, ...args);
  pm('wladd', ['ivy', 'on', '5']); pm('wladd', ['jade', 'on', '1']); pm('wladd', ['kim', 'on', '2.99']); pm('idleupdate', ['zoe', '0']); await until(() => !!convRow('kim'));
  const presenceRow = n => { const r = $$('.convs .conv').find(x => x.querySelector('.conv-name').textContent === n); return r ? [(r.querySelector('.tc-presence') || {}).className || '', (r.querySelector('.conv-time') || {}).textContent || ''] : []; };
  const before3 = { ivy: presenceRow('Ivy'), jade: presenceRow('jade'), kim: presenceRow('kim'), zoe: presenceRow('zoe') };
  await until(() => /tc-presence-idle/.test(presenceRow('kim')[0]));
  w.setTimeout = setTimeout0;
  const after3 = presenceRow('kim');
  step('idle shown after three minutes with its duration', /tc-presence-idle/.test(before3.ivy[0]) && before3.ivy[1] === 'Idle 5 min'
    && /tc-presence-online/.test(before3.jade[0]) && !before3.jade[1] && /tc-presence-online/.test(before3.kim[0]) && /tc-presence-online/.test(before3.zoe[0]) && !before3.zoe[1]
    && /tc-presence-idle/.test(after3[0]) && after3[1] === 'Idle 3 min', { before3, after3 });
  click(byText('.tc-nav', 'Meet people')); await wait(120);
  const search = fetches.find(x => /\/search$/.test(x.url));
  step('meet search uses BetterChatango parameters and the browser session', !!search && search.credentials === 'include' && search.f.s === 'B' && String(search.f.o) === '1' && String(search.f.ami) === '13' && String(search.f.ama) === '99' && String(search.f.f) === '0' && String(search.f.t) === '40', search);
  step('presence requested for results', frame('getpresence:').pop() === 'getpresence:zoe;yann;marjorie');
  pm('presence', ['zoe', '0', 'online', 'yann', '5', 'online']); await until(() => !!$('.convs .conv .tc-presence-idle'));
  const meetRows = $$('.convs .conv').map(x => [x.textContent, (x.querySelector('.tc-presence') || {}).className]);
  step('meet results with status', meetRows.length === 3 && meetRows[0][0].includes('zoe') && /tc-presence-online/.test(meetRows[0][1]) && /tc-presence-idle/.test(meetRows[1][1]), meetRows);

  /* Meet people filters in a dialog */
  const searchesBefore = fetches.filter(x => /\/search$/.test(x.url)).length;
  click(byText('.convs button', 'Filters')); await wait(50);
  click(byText('.dialog .tc-seg button', 'F')); await wait(20);
  click(byText('.dialog-foot button', 'Show results')); await wait(80);
  const fs2 = fetches.filter(x => /\/search$/.test(x.url));
  step('filters dialog applies the search', fs2.length === searchesBefore + 1 && fs2[fs2.length - 1].f.s === 'F', fs2[fs2.length - 1]);
  click(byText('.filter-chip', 'F').querySelector('button')); await wait(80);
  const fs3 = fetches.filter(x => /\/search$/.test(x.url));
  step('removing the chip searches again without it', fs3[fs3.length - 1].f.s === 'B' && !$('.filter-chip'));
  pm('presence', ['zoe', '0', 'online', 'yann', '5', 'online']); await until(() => $$('.conv.person').some(x => x.textContent.includes('zoe')));
  step('meet cards show the mini profile', !!$$('.conv.person').find(x => x.textContent.includes('zoe') && x.textContent.includes('Lyon') && x.textContent.includes('Bold hi')));

  /* Profiles */
  click(byText('.convs .conv', 'zoe')); await wait(120);
  const card = $('.dialog');
  const rich = card && card.querySelector('.about.rich');
  step('mini profile loaded (age, gender, location)', !!card && card.textContent.includes(ZOE_ASL), card && card.textContent);
  step('mini profile keeps formatting', !!rich && !!rich.querySelector('b') && rich.querySelector('b').textContent === 'Bold' && !!rich.querySelector('span[style*="color"]'));
  step('mini profile drops scripts and handlers', !!rich && !rich.querySelector('script') && !rich.innerHTML.includes('onerror') && !rich.innerHTML.includes('javascript:') && !rich.innerHTML.includes('alert'));
  step('mini profile keeps safe links only', !!rich && $$('.about.rich a').length === 1 && rich.querySelector('a').getAttribute('href') === 'https://example.com/p');
  click(byText('.dialog button', 'Full profile')); await until(() => !!$('iframe.fullprofile'));
  const frameEl = $('iframe.fullprofile');
  const sd = frameEl ? frameEl.getAttribute('srcdoc') : '';
  step('full profile in an isolated frame', !!frameEl && !/allow-scripts|allow-same-origin/.test(frameEl.getAttribute('sandbox')) && sd.includes("default-src 'none'") && sd.includes('Zoe page'));
  // Parsed like the frame parses its srcdoc: no element may keep an address, in any namespace.
  const frameDoc = new w.DOMParser().parseFromString(sd, 'text/html');
  const frameLinks = [...frameDoc.querySelectorAll('*')].filter(el => [...el.attributes].some(a => a.localName === 'href')).map(el => el.outerHTML);
  // jsdom attaches no declarative shadow root, loads no nested srcdoc and runs no SVG animation: the browser would, so none may reach the frame.
  const frameLate = [...frameDoc.querySelectorAll('template, iframe, [srcdoc], animate, set')].map(el => el.outerHTML);
  step('full profile frame keeps the link text but can open nothing', !!frameEl && frameEl.getAttribute('sandbox') === '' && !frameLinks.length && !frameLate.length
    && frameDoc.body.textContent.includes('My site again Script link abe gallery') && frameDoc.body.textContent.includes('AnimatedSet'),
    { sandbox: frameEl && frameEl.getAttribute('sandbox'), frameLinks, frameLate });
  const profileLinks = $$('.profile-links a').map(a => a.getAttribute('href'));
  step('each http(s) link of the full profile listed once below the frame', !!byText('.profile-links h3', 'Links in this profile') && JSON.stringify(profileLinks) === JSON.stringify(FULL_LINKS), profileLinks);
  const loadImages = byText('.dialog-foot button', 'Load images');
  if (loadImages) { click(loadImages); await wait(30); }
  const sdLoaded = $('iframe.fullprofile') ? $('iframe.fullprofile').getAttribute('srcdoc') : '';
  step('full profile blocks external media until asked', sd.includes('img-src data:;') && !!loadImages && sdLoaded.includes('img-src https:'),
    { blocked: sd.includes('img-src data:;'), button: !!loadImages, loaded: sdLoaded.includes('img-src https:') });
  // Cancelable click, like the browser's: opens tells whether the browser would follow the link.
  const followListed = async url => {
    const a = $$('.profile-links a').find(x => x.getAttribute('href') === url);
    const opens = !!a && a.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
    await wait(30);
    const top = $$('.dialog').pop();
    return { found: !!a, opens, top: top && top.getAttribute('aria-label'), text: top && top.textContent };
  };
  const warned = await followListed('https://example.com/p');
  if (warned.top === 'This link leaves Nightango') { click(byText('.dialog-foot button', 'Cancel')); await wait(30); }
  const trusted = await followListed('https://i.imgur.com/g');
  step('full profile links go through the link warning, a trusted host opens directly',
    warned.found && !warned.opens && warned.top === 'This link leaves Nightango' && warned.text.includes('https://example.com/p')
      && trusted.found && trusted.opens && trusted.top === "zoe's profile", { warned: Object.assign({}, warned, { text: undefined }), trusted: Object.assign({}, trusted, { text: undefined }) });
  const profileLink = await followListed('https://abe.chatango.com/');
  const viewProfile = profileLink.top === 'abe.chatango.com' && byText('.dialog-foot button', 'View profile');
  if (viewProfile) { click(viewProfile); await wait(60); }
  const dialogsAfter = $$('.dialog').map(x => x.getAttribute('aria-label'));
  step('a Chatango profile link of the full profile offers the profile, shown on top', profileLink.found && !profileLink.opens && !!viewProfile && JSON.stringify(dialogsAfter) === JSON.stringify(['Profile of abe']),
    { profileLink: Object.assign({}, profileLink, { text: undefined }), dialogsAfter });
  key(d, 'Escape'); await wait(30);

  /* Refresh Meet people with the current filters */
  const searches = () => fetches.filter(x => /\/search$/.test(x.url));
  const refreshBtn = () => $('.convs button[aria-label="Refresh"]');
  click(byText('.convs button', 'Filters')); await wait(50);
  click(byText('.dialog .tc-seg button', 'F')); await wait(20);
  click(byText('.dialog-foot button', 'Show results')); await until(() => !!byText('.filter-chip', 'F') && !!refreshBtn() && !refreshBtn().disabled);
  const searchesBeforeRefresh = searches().length;
  let releaseSearch;
  searchHold = new Promise(r => { releaseSearch = r; });
  if (refreshBtn()) { click(refreshBtn()); await wait(30); }
  const during = { count: searches().length - searchesBeforeRefresh, disabled: !!refreshBtn() && refreshBtn().disabled };
  releaseSearch(); searchHold = null; await until(() => !!refreshBtn() && !refreshBtn().disabled);
  const lastSearch = searches().pop();
  step('meet refresh', during.count === 1 && during.disabled && lastSearch.f.s === 'F' && String(lastSearch.f.o) === '1' && String(lastSearch.f.f) === '0' && !!refreshBtn() && !refreshBtn().disabled, { during, f: lastSearch.f });

  /* Meet people infinite scroll: two full pages of 40 names, the second repeats a name already shown, the third partial page ends the list, the sentinel enters the visible area twice */
  const meetPage = (start, n) => Array.from({ length: n }, (_, i) => 'p' + (start + i) + ';1').join(':');
  const cardCount = () => $$('.conv.person').length;
  const watcher = () => observers.find(x => x.targets.length);
  const reachBottom = () => {
    const o = watcher();
    if (o) o.cb(o.targets.map(target => ({ isIntersecting: true, target })), o);
    return !!o;
  };
  searchBody = 'h=' + meetPage(0, 40);
  click(refreshBtn());
  await until(() => cardCount() === 40 && !!watcher());
  const searchesBeforeScroll = searches().length;
  searchBody = 'h=p0;1:' + meetPage(40, 39);
  const observed = [reachBottom()];
  await until(() => cardCount() === 79 && !!watcher());
  const cards = cardCount();
  searchBody = 'h=' + meetPage(79, 1);
  observed.push(reachBottom());
  await until(() => searches().length - searchesBeforeScroll === 2 && !watcher() && !refreshBtn().disabled);
  const scrollSearches = searches().slice(searchesBeforeScroll);
  step('meet infinite scroll', scrollSearches.length === 2 && String(scrollSearches[0].f.f) === '40' && String(scrollSearches[0].f.t) === '80' && cards === 79
    && String(scrollSearches[1].f.f) === '80' && String(scrollSearches[1].f.t) === '120' && !byText('.convs button', 'Load more'),
    { observed, cards, requests: scrollSearches.map(x => [x.f.f, x.f.t]), loadMore: !!byText('.convs button', 'Load more') });

  /* Mini profile Premium background: active Premium read from custom_profile.css, expired Premium never requested, JPEG, 404 or oversized file without a background */
  const PREMIUM = ['goddess', 'expired', 'sith', 'lost', 'bulky'];
  searchBody = 'h=' + PREMIUM.map(n => n + ';1').join(':');
  const personOf = n => $$('.conv.person').find(x => x.querySelector('.conv-name').textContent === n);
  click(refreshBtn()); await until(() => PREMIUM.every(n => !!personOf(n) && !personOf(n).querySelector('.tc-skeleton')));
  const cssAsked = n => fetches.some(x => x.url.indexOf('/' + n + '/custom_profile.css') >= 0);
  const premiumCards = PREMIUM.map(n => [n, personOf(n) ? personOf(n).style.backgroundColor : null]);
  if (personOf('goddess')) { click(personOf('goddess')); await wait(120); }
  const profileDialog = $('.dialog.profile-dialog');
  const aboutLink = profileDialog && profileDialog.querySelector('.about.rich a');
  const premiumAbout = profileDialog ? { bg: profileDialog.style.backgroundColor, text: profileDialog.style.color, link: aboutLink && aboutLink.style.color } : null;
  key(d, 'Escape'); await wait(30);
  if (personOf('bulky')) { click(personOf('bulky')); await wait(120); }
  const bulkyDialog = $('.dialog.profile-dialog');
  const bulkyAbout = bulkyDialog ? { bg: bulkyDialog.style.backgroundColor, about: (bulkyDialog.querySelector('.about.rich') || {}).textContent } : null;
  key(d, 'Escape'); await wait(30);
  step('premium profile background', JSON.stringify(premiumCards) === JSON.stringify([['goddess', 'rgb(158, 159, 252)'], ['expired', ''], ['sith', ''], ['lost', ''], ['bulky', '']])
    && cssAsked('goddess') && !cssAsked('expired') && cssAsked('sith') && cssAsked('lost') && cssAsked('bulky')
    && !!premiumAbout && premiumAbout.bg === 'rgb(158, 159, 252)' && premiumAbout.text === 'rgb(61, 61, 60)' && premiumAbout.link === 'rgb(41, 62, 62)'
    && !!bulkyAbout && bulkyAbout.bg === '' && bulkyAbout.about === 'Hi my page',
    { premiumCards, css: PREMIUM.map(cssAsked), premiumAbout, bulkyAbout });
  searchBody = SEARCH_BODY;

  /* Status */
  click($('.me-btn')); await wait(30);
  click(menuItem('Idle')); await wait(30);
  step('idle status frame', frame('idle:0').length === 1);

  /* Profile */
  const NOW = clock() / 1000, KINDS = ['log', 'like', 'dislike', 'msg', 'refer'];
  const firstPage = Array.from({ length: 16 }, (_, i) => ({ user: i === 15 ? 'sentinel' : i === 5 ? '!anon5681' : 'visitor' + i, action: KINDS[i % 5], time: NOW - 600 * i - 0.25, msg: i % 5 === 3 ? 'Nice page' : undefined }));
  vissleReply = q => ({ action: 'activity', get: q.page === 1 ? firstPage : firstPage.slice(0, 3).map((x, i) => ({ user: 'older' + i, action: 'log', time: NOW - 86400 - i })) });
  const visitors = () => $('section[aria-label="Visitors"]') || d.createElement('section'), visitorRows = () => [...visitors().querySelectorAll('.lrow')].map(x => x.textContent);
  click($('button[aria-label="Settings"]')); await until(() => !!byText('.tc-nav', 'Profile'));
  click(byText('.tc-nav', 'Profile')); await until(() => visitorRows().length > 0);
  const rows1 = visitorRows();
  step('own visitors list: first page shows 15 rows with vissle labels',
    vissleReqs.length === 1 && vissleReqs[0].page === 1 && vissleReqs[0].get === 'all' && rows1.length === 15 && !visitors().textContent.includes('sentinel')
      && rows1[0].includes('visitor0 visited') && rows1[1].includes('visitor1 liked profile') && rows1[2].includes('visitor2 disliked profile')
      && rows1[3].includes('visitor3 commented on') && rows1[3].includes('Nice page') && rows1[4].includes('visitor4 referred by'), { reqs: vissleReqs, rows1 });
  click(byText('section[aria-label="Visitors"] button', 'Load more')); await until(() => visitorRows().length > 15);
  step('own visitors list: load more sends the time of the 15th row',
    vissleReqs[1].page === firstPage[14].time && vissleReqs[1].get === 'all' && visitorRows().length === 18 && !byText('section[aria-label="Visitors"] button', 'Load more'), { req: vissleReqs[1], rows: visitorRows().length });
  vissleReply = () => ({ action: 'activity', get: [{ user: 'liker', time: NOW - 30 }] });
  click(byText('section[aria-label="Visitors"] button', 'Likes')); await until(() => vissleReqs.length > 2 && visitorRows().length === 1);
  step('own visitors list: likes filter', vissleReqs[2].get === 'like' && vissleReqs[2].page === 1 && visitorRows().length === 1 && visitorRows()[0].includes('liker liked profile'), { req: vissleReqs[2], rows: visitorRows() });
  vissleReply = () => ({ error: 'This profile has tracking turned off.' });
  click(visitors().querySelector('button[aria-label="Refresh"]')); await until(() => visitors().textContent.includes('This profile has tracking turned off.'));
  step('own visitors list: vissle error shown as sent', vissleReqs[3].page === 1 && vissleReqs[3].get === 'like' && visitors().textContent.includes('This profile has tracking turned off.'), visitors().textContent);
  // Each request starts by clearing the previous error: the shown text belongs to this reply.
  const refreshVisitors = async reply => {
    vissleReply = reply;
    const refresh = () => visitors().querySelector('button[aria-label="Refresh"]');
    click(refresh()); await wait(30); await until(() => !refresh().disabled);
    return { text: visitors().textContent, rows: visitorRows().length };
  };
  const UNREADABLE = "vissle sent an answer Nightango can't read.", oddReplies = [];
  for (const data of [null, 42, { action: 'activity' }, { get: [{ user: 'zoe' }] }, { get: [{ user: 'zoe', time: NOW, msg: { text: 'Hi' } }] }]) oddReplies.push(await refreshVisitors(() => data));
  step('own visitors list: a reply of another shape shows the unreadable reply error', oddReplies.every(x => x.text.includes(UNREADABLE) && x.rows === 0), oddReplies);
  // No reply, as without the sandbox half of the userscript: the bridge gives up on its own timer, which the test runs at once.
  // The bridge sets this timer right before it sends the request.
  const pageSetTimeout = w.setTimeout, pageTimers = [];
  let giveUp = null;
  const takeTimer = () => { giveUp = pageTimers[pageTimers.length - 1] || null; };
  w.setTimeout = function () { const id = pageSetTimeout.apply(w, arguments); pageTimers.push({ id, fn: arguments[0] }); return id; };
  d.addEventListener('torch-skin:vissle-request', takeTimer);
  vissleReply = null;
  const silentFrom = vissleReqs.length, visitorsRefresh = () => visitors().querySelector('button[aria-label="Refresh"]');
  click(visitorsRefresh()); await wait(30);
  w.setTimeout = pageSetTimeout;
  d.removeEventListener('torch-skin:vissle-request', takeTimer);
  // Replies the page cannot match to its request are ignored.
  d.dispatchEvent(new w.CustomEvent('torch-skin:vissle-response', { detail: 'activity' }));
  d.dispatchEvent(new w.CustomEvent('torch-skin:vissle-response', { detail: JSON.stringify({ id: 'constructor', data: { get: [] } }) }));
  await wait(30);
  const silent = { asked: vissleReqs.length - silentFrom, loading: visitorsRefresh().disabled, timer: !!giveUp };
  if (giveUp) { w.clearTimeout(giveUp.id); giveUp.fn(); }
  await until(() => !visitorsRefresh().disabled);
  silent.text = visitors().textContent;
  step('own visitors list: a request without a reply ends on an error', silent.asked === 1 && silent.loading && silent.text.includes("vissle didn't answer in time."), silent);
  vissleReply = () => ({ action: 'activity', get: [] });
  /* Unreadable full profile (server error): saving another field sends nothing, never an empty full profile */
  const betterChatangoFull = d.querySelector('[data-text-field="full"]'), profileUpdates = () => posts.filter(p => /updateprofile/.test(p.url));
  betterChatangoFull.value = ''; ownMod2Status = 500;
  click(byText('.tc-nav', 'Password and email')); await until(() => !$('#pf-loc'));
  click(byText('.tc-nav', 'Profile')); await until(() => !!byText('.tc-hint', "Couldn't load your full profile from Chatango"));
  const fullDown = { failed: !!byText('.tc-hint', "Couldn't load your full profile from Chatango") };
  type($('#pf-loc'), 'Lille'); await until(() => !!$('.tc-savebar'));
  click($('.tc-savebar .tc-btn-primary')); await until(() => !!byText('.toast', 'Nothing was saved') || profileUpdates().length > 0);
  fullDown.toast = !!byText('.toast', "Couldn't read your full profile. Nothing was saved"); fullDown.sent = profileUpdates().map(p => p.f.full_profile);
  step('full profile server error: saving another field sends nothing', fullDown.failed && fullDown.toast && fullDown.sent.length === 0, fullDown);
  /* Refused or rate-limited read: the same, a 4xx other than 404 is not a missing file */
  ownMod2Status = 429;
  const refusedFrom = profileUpdates().length;
  click(byText('.tc-nav', 'Password and email')); await until(() => !$('#pf-loc'));
  click(byText('.tc-nav', 'Profile')); await until(() => !!$('#pf-loc'));
  type($('#pf-loc'), 'Nantes'); await until(() => !!$('.tc-savebar'));
  // The toast of the case above is still shown: only a post tells that this save went out.
  click($('.tc-savebar .tc-btn-primary')); await until(() => profileUpdates().length > refusedFrom, 1500);
  const fullRefused = { sent: profileUpdates().slice(refusedFrom).map(p => p.f.full_profile) };
  step('full profile refused (429): saving another field sends nothing', fullRefused.sent.length === 0, fullRefused);
  betterChatangoFull.value = 'FULL PAGE'; ownMod2Status = 200;
  click(byText('.tc-nav', 'Password and email')); await until(() => !$('#pf-loc'));
  click(byText('.tc-nav', 'Profile')); await until(() => !!$('#pf-loc') && $('#pf-loc').value === 'Rouen');
  step('profile read from BetterChatango fields', $('#pf-age').value === '34' && $('#pf-gender').value === 'Male' && $('#pf-loc').value === 'Rouen');
  type($('#pf-loc'), 'Paris'); await wait(20);
  click($('.tc-savebar .tc-btn-primary')); await wait(80);
  const pp = posts.find(p => /updateprofile/.test(p.url));
  step('profile posted through BetterChatango', !!pp && pp.f.location === 'Paris' && pp.f.gender === 'M' && pp.f.full_profile === 'FULL PAGE' && pp.f.dir === 'checked' && pp.f.line === 'Hello there' && !('p' in pp.f), pp);
  /* Full profile: sent as is, empty string included, without reading mod2.xml again */
  const lastFull = () => posts.filter(p => /updateprofile/.test(p.url)).pop().f.full_profile;
  const ownFullReads = () => fetches.filter(x => /\/marjorie\/mod2\.xml/.test(x.url)).length;
  const fullEdit = {};
  if ($('#pf-full')) {
    type($('#pf-full'), '<h1>New page</h1>'); await until(() => !!$('.tc-savebar'));
    fullEdit.bar = !!$('.tc-savebar');
    if (fullEdit.bar) { click($('.tc-savebar .tc-btn-primary')); await until(() => !$('.tc-savebar')); }
    fullEdit.saved = lastFull();
    fullEdit.reads = ownFullReads();
    type($('#pf-full'), ''); await until(() => !!$('.tc-savebar'));
    if ($('.tc-savebar')) { click($('.tc-savebar .tc-btn-primary')); await until(() => !$('.tc-savebar')); }
    fullEdit.cleared = lastFull();
    fullEdit.readsAfter = ownFullReads();
  }
  step('full profile edited then cleared', fullEdit.bar && fullEdit.saved === '<h1>New page</h1>' && fullEdit.cleared === '' && fullEdit.readsAfter === fullEdit.reads, fullEdit);
  step('no password field anywhere in requests', posts.every(p => !('p' in p.f) && !('pwd' in p.f) && !('password' in p.f)));
  click(byText('.tc-nav', 'Password and email')); await wait(50);
  step('account page has no password form', !$('input[type=password]') && !!byText('.tc-banner', 'never handles your password'));
  click(byText('.tc-nav', 'Chatango Premium')); await wait(50);
  step('premium page has no purchase form', !!byText('.tc-banner', "doesn't take payments"));
  /* Premium expiry: premium frame of the private connection, reminder at most once per day per account */
  const DAY = 86400000, later = clock() + 40 * DAY, soon = clock() + 2 * DAY;
  const reminders = () => $$('.toast').map(x => x.textContent).filter(t => t.indexOf('Your Chatango Premium ends on') === 0);
  const premiumView = () => ({
    status: ($$('.tc-row-title').find(x => /^(Premium until|No Premium)/.test(x.textContent)) || {}).textContent || null,
    reminders: reminders(), link: !!byText('.toast button', 'Open chatango.com'),
    marker: JSON.parse(w.localStorage.getItem('torch-skin:marjorie') || '{}').premiumReminded || null
  });
  const longDate = ts => new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const today = new Date(), todayKey = today.getFullYear() + '-' + today.getMonth() + '-' + today.getDate();
  const premiumSeen = [premiumView()];
  pm('premium', ['200', String(later / 1000)]); await until(() => !!premiumView().status);
  premiumSeen.push(premiumView());
  pm('premium', ['210', String(soon / 1000)]); await until(() => reminders().length > 0);
  // Chatango sends the frame again on each private connection.
  pm('premium', ['210', String(soon / 1000)]); await wait(100);
  premiumSeen.push(premiumView());
  const remind = 'Your Chatango Premium ends on ' + new Date(soon).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '.';
  step('premium page shows the expiry of the premium frame, reminder at most once per day with a link to chatango.com', JSON.stringify(premiumSeen) === JSON.stringify([
    { status: null, reminders: [], link: false, marker: null },
    { status: 'Premium until ' + longDate(later), reminders: [], link: false, marker: null },
    { status: 'Premium until ' + longDate(soon), reminders: [remind + 'Open chatango.com'], link: true, marker: todayKey }
  ]), premiumSeen);
  click(byText('.tc-nav', 'Notifications')); await wait(50);
  const soundRow = title => { const r = $$('section[aria-label="Sounds"] .tc-row').find(x => x.querySelector('.tc-row-title').textContent === title); return r && { on: r.querySelector('[role=switch]').checked, range: r.querySelector('input[type=range]').disabled ? 'off' : r.querySelector('input[type=range]').value, value: r.textContent.match(/\d+%/)[0], play: !r.querySelector('button[aria-label="Play test sound"]').disabled }; };
  const sounds = { mention: soundRow('Mention sound'), online: soundRow('Friend online sound') };
  step('notifications: no sound column', !byText('th', 'Sound') && !byText('.tc-banner', 'BetterChatango plays alert sounds')
    && JSON.stringify(sounds) === JSON.stringify({ mention: { on: true, range: '30', value: '30%', play: true }, online: { on: false, range: 'off', value: '45%', play: false } }), sounds);
  click(byText('.tc-nav', 'Privacy')); await until(() => !!pmrRow() && !!pmrView().status);
  pmrSeen.push(pmrView());
  if (pmrRow()) {
    click(pmrRow().querySelector('[role=switch]')); await until(() => !pmrView().on);
    pmrSeen.push(Object.assign(pmrView(), { betterChatango: C.settings.privacy.private_messages.check_pmr, saved: JSON.parse(w.localStorage.getItem('settings')).privacy.private_messages.check_pmr }));
    click(pmrRow().querySelector('[role=switch]')); await until(() => !!pmrView().status);
    pmrSeen.push(pmrView());
  }
  const PMR_URL = ['https://api.vissle.me/v1/pmr/marjorie'], PMR_TEXT = 'vissle thinks your private messages are restricted.';
  step('own private message restriction read once from vissle after the private connection', JSON.stringify(pmrSeen) === JSON.stringify([
    { on: true, status: null, asked: [] }, { on: true, status: PMR_TEXT, asked: PMR_URL },
    { on: false, status: null, asked: PMR_URL, betterChatango: false, saved: false }, { on: true, status: PMR_TEXT, asked: PMR_URL }
  ]), pmrSeen);

  /* Chatango account PM settings: a switch follows the settings reply only, setsettings in chadango's format */
  const ACCOUNT_ROWS = ['Hide your idle time', 'Allow anonymous messages', 'Email messages you get while offline'];
  const accountRow = title => $$('section[aria-label="Chatango account"] .tc-row').find(x => x.querySelector('.tc-row-title').textContent === title);
  const accountView = () => ACCOUNT_ROWS.map(t => {
    const r = accountRow(t), sw = r && r.querySelector('[role=switch]');
    return r ? (sw.checked ? 'on' : 'off') + (sw.disabled ? ' pending' : '') + ((r.querySelector('.tc-row-desc') || {}).textContent === "Chatango didn't confirm this change. Try again." ? ' failed' : '') : null;
  });
  const accountSeen = [accountView()];
  pm('settings', ['disable_idle_time', 'off', 'allow_anon', 'on', 'email_offline_msg', 'off']); await wait(50);
  accountSeen.push(accountView());
  const sentBeforeAccount = sent.length;
  if (accountRow(ACCOUNT_ROWS[0])) { click(accountRow(ACCOUNT_ROWS[0]).querySelector('[role=switch]')); await wait(50); }
  const accountFrames = sent.slice(sentBeforeAccount).map(x => x[0] + ' ' + x[1]);
  accountSeen.push(accountView());
  pm('settings', ['disable_idle_time', 'on', 'allow_anon', 'on', 'email_offline_msg', 'off']); await wait(50);
  accountSeen.push(accountView());
  if (accountRow(ACCOUNT_ROWS[2])) { click(accountRow(ACCOUNT_ROWS[2]).querySelector('[role=switch]')); await wait(50); }
  pm('settings', ['disable_idle_time', 'on', 'allow_anon', 'on', 'email_offline_msg', 'off']); await wait(50);
  accountSeen.push(accountView());
  step('Chatango PM settings change only once the settings reply confirms them', JSON.stringify(accountFrames) === JSON.stringify(['private_message setsettings:disable_idle_time:on', 'private_message settings'])
    && JSON.stringify(accountSeen) === JSON.stringify([[null, null, null], ['off', 'on', 'off'], ['off pending', 'on pending', 'off pending'], ['on', 'on', 'off'], ['on', 'on', 'off failed']]), { accountFrames, accountSeen });
  click(byText('.tc-nav', 'Back to chat')); await wait(50);
  click(byText('.tc-nav', 'Private messages')); await wait(50);
  const pmrBanner = () => { const b = $('.convs .tc-banner'); return b && b.textContent; };
  const pmrBannerSeen = [pmrBanner()];
  if (pmrBanner()) { click($('.convs .tc-banner button[aria-label="Dismiss"]')); await wait(30); }
  pmrBannerSeen.push(pmrBanner());
  step('own private message restriction shown above the private messages until dismissed', JSON.stringify(pmrBannerSeen) === JSON.stringify([
    'Your private messages are restrictedPeople might not receive your messages.', null
  ]) && fetches.filter(x => /api\.vissle\.me/.test(x.url)).length === 1, pmrBannerSeen);

  /* Bio: raw Chatango line in the field, rendered in the preview */
  const ownCard = async () => {
    click(byText('.tc-nav', 'test')); await wait(50);
    click($$('.members .mrow').find(x => [...x.querySelectorAll('.tc-badge')].some(b => b.textContent === 'You'))); await wait(120);
    const r = $('.dialog .about.rich'), out = { text: r ? r.textContent : null, br: !!(r && r.querySelector('br')) };
    key(d, 'Escape'); await wait(30);
    return out;
  };
  const cardBefore = await ownCard();
  d.querySelector('[data-text-field="about"]').value = 'a<br/>b';
  click($('button[aria-label="Settings"]')); await wait(50);
  click(byText('.tc-nav', 'Profile')); await wait(50);
  const side = $('aside.side'), preview = side && side.querySelector('.about');
  const bioPage = { field: $('#pf-bio').value, br: !!(preview && preview.querySelector('br')), literal: !!side && side.textContent.includes('<br') };
  type($('#pf-loc'), 'Nantes'); await wait(20);
  click($('.tc-savebar .tc-btn-primary')); await wait(80);
  const bioPost = posts.filter(p => /updateprofile/.test(p.url)).pop().f.line;
  click(byText('.tc-nav', 'Back to chat')); await wait(50);
  const cardAfter = await ownCard();
  step('own bio raw in field', cardBefore.text === 'Hello there' && bioPage.field === 'a<br/>b' && bioPage.br && !bioPage.literal && bioPost === 'a<br/>b' && cardAfter.br && cardAfter.text === 'ab', { cardBefore, bioPage, bioPost, cardAfter });

  /* Profile picture: BetterChatango avatar form then cropping on full.jpg, square bounded to the image */
  click($('button[aria-label="Settings"]')); await wait(50);
  click(byText('.tc-nav', 'Profile')); await until(() => !!$('#pf-mini-bg'));
  const avatarInput = $('input[type="file"][accept="image/jpeg,image/png,image/gif"]'), avatarFrom = posts.length;
  Object.defineProperty(avatarInput, 'files', { configurable: true, value: [new w.File(['x'], 'me.png', { type: 'image/png' })] });
  avatarInput.dispatchEvent(new w.Event('change', { bubbles: true })); await until(() => !!$('.crop-stage img'));
  // jsdom does not load images: natural size set by hand, then load.
  const loadCrop = (w0, h0) => { const img = $('.crop-stage img'); Object.defineProperty(img, 'naturalWidth', { configurable: true, value: w0 }); Object.defineProperty(img, 'naturalHeight', { configurable: true, value: h0 }); img.dispatchEvent(new w.Event('load')); };
  const cropBox = () => { const b = $('.crop-box'); return b && [b.style.left, b.style.top, b.style.width, b.style.height].join(' '); };
  const avatarPost = posts[avatarFrom] || { f: {} };
  const fresh = { src: $('.crop-stage img').getAttribute('src') };
  loadCrop(400, 300); await until(() => !!$('.crop-box'));
  fresh.box = cropBox();
  click(byText('.dialog-foot button', 'Cancel')); await until(() => !$('.crop-stage'));
  step('profile picture: avatar form sent, then a centered crop on the new full.jpg',
    JSON.stringify(Object.keys(avatarPost.f)) === JSON.stringify(['auth', 'arch', 'src', 'action', 'Filedata']) && avatarPost.f.action === 'fullpic' && avatarPost.f.Filedata.name === 'me.png'
    && JSON.stringify(avatarPost.item) === '{}' && posts.length === avatarFrom + 1
    && /\/m\/a\/marjorie\/full\.jpg\?v=\d+$/.test(fresh.src) && fresh.box === '12.5% 0% 75% 100%', { f: Object.keys(avatarPost.f), item: avatarPost.item, fresh });
  const ownAvatar = $('section[aria-label="Profile picture"] .tc-avatar-img');
  if (ownAvatar) ownAvatar.dispatchEvent(new w.Event('load'));
  await until(() => !!byText('button', 'Adjust crop'));
  click(byText('button', 'Adjust crop')); await until(() => !!$('.crop-stage img'));
  // Cropping known to BetterChatango (client.user.avatar): 50, 50, 50 on a 400 by 300 image.
  loadCrop(400, 300); await until(() => !!$('.crop-box'));
  const cropSteps = [cropBox()];
  key($('.crop-box'), 'ArrowRight'); await wait(10); cropSteps.push(cropBox());
  key($('.crop-box'), '+'); await wait(10); cropSteps.push(cropBox());
  for (let i = 0; i < 8; i++) { $('.crop-box').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: true, bubbles: true })); await wait(5); }
  cropSteps.push(cropBox());
  const thumbFrom = posts.length;
  click(byText('.dialog-foot button', 'Save crop')); await until(() => !$('.crop-stage'));
  const thumbPost = posts[thumbFrom] || { f: {} };
  step('profile picture: crop moved and resized with the keyboard, kept inside the image, sent as thumb',
    JSON.stringify(cropSteps) === JSON.stringify(['12.5% 16.666666666666664% 12.5% 16.666666666666664%', '13.25% 16.666666666666664% 12.5% 16.666666666666664%', '11.5% 14.333333333333334% 16.25% 21.666666666666668%', '11.5% 78.33333333333333% 16.25% 21.666666666666668%'])
    && JSON.stringify(thumbPost.f) === JSON.stringify({ auth: 'token', arch: 'h5', src: 'group', action: 'thumb', x0: '46', y0: '235', ts: '65' })
    && calls.some(c => c[0] === 'setProfile' && c[1].x0 === '46') && !!byText('.toast', 'Picture crop saved to Chatango.'), { cropSteps, f: thumbPost.f });

  /* Premium background: BetterChatango background form, sent after the profile, image pasted or uploaded to vissle */
  const miniForm = () => ({ bg: $('#pf-mini-bg').value, text: $('#pf-mini-text').value, link: $('#pf-mini-link').value, image: $('#pf-mini-img').value });
  const miniStart = miniForm();
  type($('#pf-mini-bg'), '#112233');
  type($('#pf-mini-img'), 'https://img.example/a b.png'); await wait(20);
  const badLink = { error: !!byText('.tc-error', 'starts with https://'), from: posts.length };
  click($('.tc-savebar .tc-btn-primary')); await wait(50);
  badLink.toast = !!byText('.toast', 'Fix the background image link'); badLink.sent = posts.length - badLink.from;
  uploadReply = () => Promise.resolve('data:abc/banner.png');
  const bannerInput = $('input[type="file"][accept=".png, .apng, .jpg, .jpeg, .gif, .bmp, .webp"]');
  click(byText('button', 'Upload to vissle'));
  Object.defineProperty(bannerInput, 'files', { configurable: true, value: [new w.File(['x'], 'banner.png', { type: 'image/png' })] });
  bannerInput.dispatchEvent(new w.Event('change', { bubbles: true })); await until(() => !!byText('.dialog-foot button', 'Upload'));
  const bannerAsk = $('#layer .dialog').textContent;
  click(byText('.dialog-foot button', 'Upload')); await until(() => $('#pf-mini-img').value === 'https://vissle.me/abc/banner.png');
  const bannerPost = posts[posts.length - 1];
  click(byText('.tc-checkline', 'Tile down').querySelector('input'));
  type($('#pf-loc'), 'Brest'); await wait(20);
  const previewBg = $('aside.side > div').style.background;
  const styleFrom = posts.length;
  click($('.tc-savebar .tc-btn-primary')); await until(() => !$('.tc-savebar'));
  const [profilePost, cssPost] = posts.slice(styleFrom);
  step('premium background: BetterChatango defaults without custom_profile.css, bad link refused, vissle upload fills the link',
    JSON.stringify(miniStart) === JSON.stringify({ bg: '#ffffff', text: '#222222', link: '#0084ef', image: '' }) && badLink.error && badLink.toast && badLink.sent === 0
    && bannerAsk.includes('Upload banner.png?') && bannerPost.url === 'https://vissle.me/chatango/upload' && JSON.stringify(bannerPost.item) === '{"key":true}' && previewBg === 'rgb(17, 34, 51)', { miniStart, badLink, bannerAsk, bannerPost: bannerPost && bannerPost.url, previewBg });
  step('premium background: sent after the profile with the fields of the BetterChatango form',
    posts.length === styleFrom + 2 && profilePost.f.location === 'Brest' && !/\?css$/.test(profilePost.url)
    && cssPost.url === 'https://chatango.com/updateprofile?css' && JSON.stringify(cssPost.item) === '{}'
    && JSON.stringify(cssPost.f) === JSON.stringify({ auth: 'token', arch: 'h5', src: 'group', action: 'update', body_bg_col: '112233', body_col: '222222', body_a_col: '0084ef', body_bg_img: 'https://vissle.me/abc/banner.png', body_tile_d: '1', body_tile_a: '0', dir: 'checked' })
    && !!byText('.toast', 'Profile saved to Chatango.'), { urls: posts.slice(styleFrom).map(p => p.url), f: cssPost && cssPost.f });
  step('no password field in profile picture and background requests', posts.slice(avatarFrom).every(p => !('p' in p.f) && !('pwd' in p.f) && !('password' in p.f)));
  click(byText('.tc-nav', 'Back to chat')); await wait(50);

  /* Group creation */
  click(byText('.tc-nav', 'Discover groups')); await wait(50);
  click(byText('button', 'Create a group')); await wait(50);
  type($('#cg-name'), 'newroom'); type($('#cg-title'), 'New room'); await wait(20);
  click(byText('.dialog-foot button', 'Create group')); await wait(100);
  const cp = posts.find(p => /creategrouploginjs/.test(p.url));
  step('group creation posted through BetterChatango', !!cp && cp.f.u === 'newroom' && cp.f.n === 'New room' && cp.f.owner === 'marjorie' && cp.f.authType === 'cookie', cp);
  step('new group joined', calls.some(c => c[0] === 'connect' && c[1] === 'newroom'));

  /* Own style: BetterChatango fields written before sending, never saved to Chatango */
  const fontsEl = d.querySelector('[data-preload="fonts"]'), emph = cls => fontsEl.querySelector(cls).previousElementSibling;
  let submits = 0;
  fontsEl.querySelector('form').addEventListener('submit', e => { submits++; e.preventDefault(); });
  const betterChatangoStyle = () => JSON.stringify({
    face: d.querySelector('.font-face').firstElementChild.value, size: d.querySelector('.font-size .text-input').value,
    text: fontsEl.querySelector('[data-color="fontColor"]').value, name: fontsEl.querySelector('[data-color="nameColor"]').value,
    bold: emph('.fa-bold').checked, italic: emph('.fa-italic').checked, underline: emph('.fa-underline').checked, strike: emph('.fa-strikethrough').checked, on: fontsEl.querySelector('[name="stylesOn"]').checked, user: C.user.style
  });
  const WANT = JSON.stringify({ face: '4', size: '14', text: '#9900cc', name: '#3366ff', bold: true, italic: false, underline: false, strike: true, on: true, user: true });
  // BetterChatango reloads the account style on reconnection: its fields return to the Chatango values.
  const resetBetterChatangoStyle = () => {
    d.querySelector('.font-face').firstElementChild.value = '0'; d.querySelector('.font-size .text-input').value = '11';
    fontsEl.querySelector('[data-color="fontColor"]').value = '#000000'; fontsEl.querySelector('[data-color="nameColor"]').value = '#000000';
    emph('.fa-bold').checked = false; emph('.fa-strikethrough').checked = false; fontsEl.querySelector('[name="stylesOn"]').checked = false; C.user.style = false;
  };
  const postsBeforeStyle = posts.length;
  styleProbe = betterChatangoStyle;
  click(byText('.tc-nav', 'test')); await wait(50);
  const styleBtn = $('.tc-composer button[aria-label="Message style"]');
  if (styleBtn) {
    click(styleBtn); await wait(50);
    type($('#ms-face'), '4'); type($('#ms-size'), '14'); type($('#ms-text'), '#9900cc'); type($('#ms-name'), '#3366ff');
    click(byText('.dialog .tc-checkline', 'Bold').querySelector('input'));
    const strikeBox = byText('.dialog .tc-checkline', 'Strikethrough');
    if (strikeBox) click(strikeBox.querySelector('input'));
    await wait(20);
    click(byText('.dialog-foot button', 'Save')); await wait(50);
    resetBetterChatangoStyle();
    type($('.tc-composer textarea'), 'Styled'); key($('.tc-composer textarea'), 'Enter'); await wait(30);
  }
  const storedStyle = JSON.stringify(JSON.parse(w.localStorage.getItem('torch-skin:marjorie') || '{}'));
  resetBetterChatangoStyle();
  click(byText('.tc-nav', 'Private messages')); await wait(50);
  click(byText('.conv', 'fay')); await wait(50);
  type($('.thread .tc-composer textarea'), 'Styled pm'); key($('.thread .tc-composer textarea'), 'Enter'); await wait(30);
  styleProbe = null;
  const atGroup = styleAtBuild.filter(x => x.group === 'test').map(x => x.style), atPm = styleAtBuild.filter(x => x.group === 'private_message').map(x => x.style);
  step('own style applied locally', !!styleBtn && atGroup.length >= 1 && atGroup.every(x => x === WANT) && frame('bm:').some(f => /Styled$/.test(f)) && storedStyle.includes('#9900cc') && storedStyle.includes('#3366ff') && atPm.length === 1 && atPm[0] === WANT && posts.length === postsBeforeStyle && submits === 0,
    { button: !!styleBtn, atGroup, storedStyle, atPm, posts: posts.slice(postsBeforeStyle), submits });

  /* PM style: the private history replayed at OK does not overwrite the style of a newer message received live */
  const threadFont = txt => { const p = $$('.thread .tc-msg-text').find(x => x.textContent === txt); return p ? p.style.fontFamily : null; };
  pmRecords.push(pmRecord('kim', 'msg:kim:marjorie:unknown:1700000700.5:0:<n000/><m v="1"><g x12s000="1">Older kim</g></m>', 0));
  pm('msg', ['kim', 'marjorie', 'unknown', '1700000800.5', '0', '<n000/><m v="1"><g x12s000="4">Newer kim</g></m>']); await wait(50);
  pm('OK', []); await wait(150);
  click(byText('.conv', 'kim')); await wait(50);
  step('pm history does not override live style', /Impact/.test(threadFont('Newer kim') || ''), threadFont('Newer kim'));

  /* Media of a sent PM: shown as soon as it is sent, without a duplicate when OK replays the BetterChatango archive */
  type($('.thread .tc-composer textarea'), 'Watch https://youtu.be/PLe_UgXBBCU'); key($('.thread .tc-composer textarea'), 'Enter'); await wait(50);
  const sentVideo = $$('.thread .embed-video').length;
  pmRecords.push(pmRecord('kim', 'msg:marjorie:marjorie:unknown:' + (clock() / 1000 + 20).toFixed(1) + ':0:<n3366FF/><m v="1"><g x12s9900cc="4">Watch <i s="vid://yt:PLe_UgXBBCU" w="126" h="93"/></g></m>', 0));
  pm('OK', []); await wait(150);
  const watch = { sentVideo, videos: $$('.thread .embed-video').length, texts: $$('.thread .tc-msg-text').filter(x => x.textContent.indexOf('Watch') === 0).length };
  step('own pm media shows at once and is not duplicated by history', watch.sentVideo === 1 && watch.videos === 1 && watch.texts === 1, watch);

  /* PM edited by its author: the original changes in place, live and then when OK replays the archive that holds both entries */
  const ORIG = '<n000/><iabc1234/><m v="1"><g x12s000="0">First draft</g></m>', EDIT = '<n000/><iedit5678/><m v="1"><g x12s000="0"><eabc1234/>Final text</g></m>';
  pm('msg', ['olga', 'marjorie', 'unknown', '1700000900.5', '0', ORIG]); await wait(50);
  pm('msg', ['olga', 'marjorie', 'unknown', '1700000960.5', '0', EDIT]); await until(() => (convPrev('olga') || '').includes('Final text'));
  click(byText('.conv', 'olga')); await wait(50);
  const olgaThread = () => ({ texts: $$('.thread .tc-msg-text').map(x => x.textContent), edited: $$('.thread .tc-msg').filter(x => x.textContent.includes('(edited)')).length });
  const editLive = olgaThread();
  pm('OK', []); await wait(150);
  const editHist = olgaThread();
  const editOk = r => JSON.stringify(r) === JSON.stringify({ texts: ['Final text'], edited: 1 });
  step('pm edit replaces the original, live and after history', editOk(editLive) && editOk(editHist), { editLive, editHist });

  /* PM reply: <r…/> right after the <g …> head like BetterChatango (inject.js:5253-5258), to a received PM or to one's own PM just sent, resolved live and from the history */
  pmRecords.push(
    pmRecord('rex', 'msg:rex:marjorie:unknown:1700001500.5:0:<n000/><iqst00001/><m v="1"><g x12s000="0">Old question</g></m>', 0),
    pmRecord('rex', 'msg:rex:marjorie:unknown:1700001510.5:0:<n000/><iqst00002/><m v="1"><g x12s000="0"><rqst00001/>Archived reply</g></m>', 0));
  pm('OK', []); await until(() => listed('rex'));
  click($$('.convs .conv-name').find(x => x.textContent === 'rex').closest('.conv')); await wait(50);
  const rexRow = txt => $$('.thread .tc-msg').find(x => { const t = x.querySelector('.tc-msg-text'); return t && t.textContent === txt; });
  const replyLine = txt => { const q = rexRow(txt) && rexRow(txt).querySelector('.tc-msg-reply'); return q ? q.textContent : null; };
  const replyTo = async (orig, txt) => {
    click(rexRow(orig).querySelector('button[aria-label="Reply"]')); await wait(30);
    const context = ($('.thread .tc-composer-context') || {}).textContent || '';
    type($('.thread .tc-composer textarea'), txt); key($('.thread .tc-composer textarea'), 'Enter'); await until(() => !!rexRow(txt));
    return { context, frame: frame('msg:rex:').pop() || '' };
  };
  const fromHistory = replyLine('Archived reply');
  const answer = await replyTo('Old question', 'Answer');
  const answerKey = (/<i(pm\d{5})\/>/.exec(answer.frame) || [])[1];
  const followUp = await replyTo('Answer', 'Follow-up');
  pm('msg', ['rex', 'marjorie', 'unknown', '1700001600.5', '0', '<n000/><iqst00003/><m v="1"><g x12s000="0"><rgone0001/>About something old</g></m>']);
  pm('msg', ['rex', 'marjorie', 'unknown', '1700001610.5', '0', '<n000/>From the official client']);
  await until(() => !!rexRow('From the official client'));
  const rex = {
    fromHistory, answer, answerKey, followUp, answerLine: replyLine('Answer'), followLine: replyLine('Follow-up'), missing: replyLine('About something old'),
    officialReply: !!rexRow('From the official client').querySelector('button[aria-label="Reply"]'), contextLeft: !!$('.thread .tc-composer-context')
  };
  const PM_HEAD = '^msg:rex:<n3366FF\\/><ipm\\d{5}\\/><m v="1"><g x12s9900cc="4">';
  // The own style is bold and struck: BetterChatango wraps the text in <B>▓…▒</B> (inject.js:5182-5187, 5207).
  const PM_TEXT = t => '<B>\u2593' + t + '\u2592<\\/B><\\/g><\\/m>$';
  step('pm reply carries <r> after the <g> head, resolves live and from the history, and only targets a PM key',
    (rex.fromHistory || '').includes('Old question') && rex.answer.context.includes('Replying to') && rex.answer.context.includes('Old question')
      && new RegExp(PM_HEAD + '<rqst00001\\/>' + PM_TEXT('Answer')).test(rex.answer.frame)
      && !!rex.answerKey && new RegExp(PM_HEAD + '<r' + rex.answerKey + '\\/>' + PM_TEXT('Follow-up')).test(rex.followUp.frame)
      && (rex.answerLine || '').includes('Old question') && (rex.followLine || '').includes('Answer') && rex.missing === 'Original message not loaded'
      && !rex.officialReply && !rex.contextLeft,
    rex);

  /* PM edit and quote: <e…/> at the place of <r…/> (inject.js:5236-5241), the quote before the typed text (inject.js:5245-5252), edit only on one's own keyed PM */
  const rexMenu = async txt => { click(rexRow(txt).querySelector('button[aria-label="More actions"]')); await wait(30); };
  const rexMenuItems = async txt => { await rexMenu(txt); const items = $$('.menu button').map(b => b.textContent); await rexMenu(txt); return items; };
  const composeIn = async txt => {
    const box = $('.thread .tc-composer textarea'), shown = { context: ($('.thread .tc-composer-context') || {}).textContent || '', note: ($('.thread .tc-composer-note') || {}).textContent || '', value: box.value };
    type(box, txt); key(box, 'Enter'); await wait(50);
    return shown;
  };
  const pmMenus = { otherOld: await rexMenuItems('Old question'), official: await rexMenuItems('From the official client') };
  const pmBeforeEdit = frame('msg:rex:').length;
  type($('.thread .tc-composer textarea'), 'kept draft');
  await rexMenu('Answer'); click(menuItem('Edit message')); await wait(30);
  const editShown = await composeIn('Answer fixed');
  await until(() => !!rexRow('Answer fixed'));
  const pmEdit = { frame: frame('msg:rex:').pop() || '', sentOnce: frame('msg:rex:').length === pmBeforeEdit + 1, rows: $$('.thread .tc-msg-text').filter(x => x.textContent.indexOf('Answer') === 0).map(x => x.textContent), edited: !!rexRow('Answer fixed') && rexRow('Answer fixed').textContent.includes('(edited)'), draftBack: $('.thread .tc-composer textarea').value };
  type($('.thread .tc-composer textarea'), '');
  await rexMenu('Old question'); click(menuItem('Quote message')); await wait(30);
  const quoteShown = await composeIn('Yes');
  const pmQuote = { frame: frame('msg:rex:').pop() || '' };
  step('pm edit carries <e> after the <g> head and changes its original in place, pm quote goes before the text, edit only on own keyed pms',
    pmMenus.otherOld.includes('Quote message') && !pmMenus.otherOld.includes('Edit message') && pmMenus.official.includes('Quote message')
      && editShown.value === 'Answer' && editShown.context.includes('Editing') && editShown.note === 'Only people on Nightango or BetterChatango see this.'
      && new RegExp(PM_HEAD + '<e' + rex.answerKey + '\\/>' + PM_TEXT('Answer fixed')).test(pmEdit.frame) && pmEdit.sentOnce
      && JSON.stringify(pmEdit.rows) === JSON.stringify(['Answer fixed']) && pmEdit.edited && pmEdit.draftBack === 'kept draft'
      && quoteShown.context.includes('Quoting') && !quoteShown.note && new RegExp(PM_HEAD + PM_TEXT('@rex: `Old question` Yes')).test(pmQuote.frame),
    { pmMenus, editShown, pmEdit, quoteShown, pmQuote });

  /* PMs received offline: database opened before the private connection, msgoff right after OK, two identical "ok" 10 s apart in the history */
  pmRecords.push(
    pmRecord('gus', 'msg:gus:marjorie:unknown:1700000405.5:0:<n000/>ok', 1),
    pmRecord('gus', 'msg:gus:marjorie:unknown:1700000415.5:0:<n000/>ok', 1));
  C.database.pm = false;
  C.private.socket.readyState = 3; await skip(2300);
  w.dispatchEvent(new w.Event('online')); await wait(50);
  pm('OK', []);
  pm('msgoff', ['gus', 'marjorie', 'unknown', '1700000420.5', '0', '<n000/>Missed you']); await wait(150);
  const pmConnect = calls.filter(c => c[0] === 'connect' && c[1] === 'private_message').pop();
  const archived = calls.filter(c => c[0] === 'archive');
  click(byText('.tc-nav', 'Private messages')); await wait(50);

  /* Database unreads: the two "ok" archived unread count, the msgoff shown and archived unread counts only once */
  const gusUnreadRecords = () => pmRecords.filter(r => r.target === 'gus' && r.unread).length;
  const unreadOf = n => { const r = convRow(n), b = r && r.querySelector('.tc-count'); return r ? (b ? +b.textContent : 0) : null; };
  // One migration write without a stored flag: a single one for the whole page, despite Nightango writes to the same storage.
  const kept = gusUnreadRecords(), resumed = unreadOf('Gus'), migrations = calls.filter(c => c[0] === 'written' && !c[1]).length;
  pm('OK', []); await wait(150);
  const again = unreadOf('Gus');
  step('unread migration not redone once flagged', kept === 3 && migrations === 1, { kept, migrations });
  step('history unread resumed once, not doubled by a second OK', resumed === 3 && again === 3, { resumed, again });
  click(byText('.conv', 'Gus')); await until(() => $$('.thread .tc-msg-text').some(x => x.textContent === 'ok') && !gusUnreadRecords());
  step('opening a conversation marks its history read', gusUnreadRecords() === 0, pmRecords.filter(r => r.target === 'gus'));
  const oks = $$('.thread .tc-msg-text').filter(x => x.textContent === 'ok').length;
  step('offline messages archived', !!pmConnect && pmConnect[2] === true && archived.length === 1 && archived[0][1] === true && oks === 2, { pmConnect, archived, oks });
  C.private.socket.readyState = 1; await skip(2300);

  /* Private history in pages: the last 100 entries at OK, the 30 older ones on scroll, then the start of the history */
  for (let i = 1; i <= 130; i++) pmRecords.push(pmRecord('rhea', 'msg:rhea:marjorie:unknown:' + (1700001000 + i * 10) + '.5:0:<n000/>Page ' + i, 0));
  pm('OK', []); await until(() => !!byText('.conv', 'rhea'));
  click(byText('.conv', 'rhea')); await until(() => $$('.thread .tc-msg-text').length >= 100);
  const rheaTexts = () => $$('.thread .tc-msg-text').map(x => x.textContent);
  const pages = n => Array.from({ length: n }, (_, i) => 'Page ' + (131 - n + i));
  const PM_START = 'This is the start of the messages saved in this browser.';
  const rheaFirst = { texts: rheaTexts(), start: d.body.textContent.includes(PM_START) };
  const olderWatcher = () => observers.find(x => x.targets.some(t => t.closest('.thread')));
  await until(olderWatcher);
  const rheaTop = olderWatcher();
  if (rheaTop) rheaTop.cb(rheaTop.targets.map(target => ({ isIntersecting: true, target })), rheaTop);
  await until(() => d.body.textContent.includes(PM_START));
  const rheaAll = { texts: rheaTexts(), start: d.body.textContent.includes(PM_START) };
  step('older private history loads by pages', JSON.stringify(rheaFirst.texts) === JSON.stringify(pages(100)) && !rheaFirst.start && !!rheaTop
    && JSON.stringify(rheaAll.texts) === JSON.stringify(pages(130)) && rheaAll.start, { first: rheaFirst.texts.length, firstStart: rheaFirst.start, observed: !!rheaTop, all: rheaAll.texts.length, head: rheaAll.texts.slice(0, 3), allStart: rheaAll.start });

  /* Message log at the 500 cap: a new message keeps the length, yet a PM still brings a scrolled-up reader back and a group still shows New messages */
  const capTexts = () => $$('.log .tc-msg-text').map(x => x.textContent);
  // jsdom does not scroll: the log reads a reader scrolled up and records each scrollTop it sets.
  const scrollReaderUp = () => {
    const el = $('.log'), at = { top: -2000, writes: [] };
    Object.defineProperty(el, 'scrollTop', { configurable: true, get: () => at.top, set: v => { at.writes.push(v); at.top = v; } });
    el.dispatchEvent(new w.Event('scroll'));
    return at;
  };
  const capPm = i => pm('msg', ['tess', 'marjorie', 'unknown', (1700020000 + i) + '.5', '0', '<n000/>Cap ' + i]);
  capPm(0); await until(() => !!byText('.conv', 'tess'));
  click(byText('.conv', 'tess')); await until(() => capTexts().length === 1);
  for (let i = 1; i < 500; i++) capPm(i);
  await until(() => capTexts().length === 500, 30000);
  let reader = scrollReaderUp();
  capPm(500); await until(() => capTexts().includes('Cap 500'));
  const capReceived = { rows: capTexts().length, first: capTexts()[0], writes: reader.writes };
  reader = scrollReaderUp();
  type($('.thread .tc-composer textarea'), 'Cap reply'); key($('.thread .tc-composer textarea'), 'Enter'); await until(() => capTexts().includes('Cap reply'));
  const capSent = { rows: capTexts().length, first: capTexts()[0], writes: reader.writes };
  C.groups.capped = fakeGroup();
  SB.renderGroup({ group: 'capped', header: 'Capped' });
  g('ok', 'capped', ['dana', '', '', '', '1700000000', '', '', '0']);
  for (let i = 0; i < 500; i++) g('i', 'capped', [(1700030000 + i) + '.1', 'Dana', '', 'u7', 'UNID7', 'C' + i + '=', '4.4.4.4', '0', '', '<n000/><f x11000="0">Full ' + i]);
  g('inited', 'capped', []);
  await until(() => !!byText('.tc-nav', 'capped'), 30000);
  click(byText('.tc-nav', 'capped')); await until(() => capTexts().length === 500);
  reader = scrollReaderUp();
  g('b', 'capped', ['1700030500.1', 'Dana', '', 'u7', 'UNID7', 'tmp500', '4.4.4.4', '0', '', '<n000/><f x11000="0">Full 500']);
  await until(() => capTexts().includes('Full 500'));
  const capGroup = { rows: capTexts().length, first: capTexts()[0], button: !!byText('.jump', 'New messages'), writes: reader.writes };
  step('a message log at the cap follows a new PM for a scrolled-up reader and announces a new group message',
    JSON.stringify(capReceived) === JSON.stringify({ rows: 500, first: 'Cap 1', writes: [0] }) && JSON.stringify(capSent) === JSON.stringify({ rows: 500, first: 'Cap 2', writes: [0] })
      && JSON.stringify(capGroup) === JSON.stringify({ rows: 500, first: 'Full 1', button: true, writes: [] }),
    { capReceived, capSent, capGroup });

  /* Roles seen by a member who is not staff: Chatango sends no moderator list, the message badges tell them */
  C.groups.badges = fakeGroup();
  SB.renderGroup({ group: 'badges', header: 'Badges' });
  g('ok', 'badges', ['dana', '', '', '', '1700000000', '', '', '0']);
  g('i', 'badges', ['1700040002.1', 'Kim', '', 'u9', 'UNID9', 'K2=', '9.9.9.9', '128', '', '<n000/><f x11000="0">Newer']);
  g('i', 'badges', ['1700040001.1', 'Kim', '', 'u9', 'UNID9', 'K1=', '9.9.9.9', '64', '', '<n000/><f x11000="0">Older']);
  g('inited', 'badges', []);
  g('g_participants', 'badges', ['S1:1700:U1:Kim:None;S2:1700:U2:Lee:None;S3:1700:U3:Dana:None;S4:1700:U4:Ola:None']);
  await until(() => !!byText('.tc-nav', 'badges'));
  click(byText('.tc-nav', 'badges'));
  g('b', 'badges', ['1700040003.1', 'Lee', '', 'u10', 'UNID10', 'tmp600', '8.8.8.8', '64', '', '<n000/><f x11000="0">Hello']);
  const roleRow = n => ($$('.members .mrow').find(x => x.textContent.includes(n)) || {}).textContent || '';
  await until(() => roleRow('Lee').includes('Mod'));
  const fromBadges = { kim: roleRow('Kim'), lee: roleRow('Lee'), dana: roleRow('Dana'), ola: roleRow('Ola') };
  const storedRoles = () => (JSON.parse(w.localStorage.getItem('torch-skin:marjorie') || '{}').badges || {}).badges;
  const rolesKept = storedRoles();
  const msgBadge = t => { const r = $$('.tc-msg').find(x => x.textContent.includes(t)); return r ? [...r.querySelectorAll('.tc-badge')].map(b => b.textContent).join(',') : null; };
  // Kim hides the badge: the newest message carries none, an older one arriving later changes nothing.
  g('b', 'badges', ['1700040004.1', 'Kim', '', 'u9', 'UNID9', 'tmp601', '9.9.9.9', '0', '', '<n000/><f x11000="0">Hidden']);
  g('i', 'badges', ['1700039999.1', 'Kim', '', 'u9', 'UNID9', 'K0=', '9.9.9.9', '128', '', '<n000/><f x11000="0">Oldest']);
  await until(() => !roleRow('Kim').includes('Admin'));
  const hidden = { kim: roleRow('Kim'), stored: storedRoles(), rows: { oldest: msgBadge('Oldest'), hidden: msgBadge('Hidden'), hello: msgBadge('Hello') } };
  g('mods', 'badges', ['lee,' + MOD]);
  await until(() => !roleRow('Ola').includes('Admin'));
  const fromList = { kim: roleRow('Kim'), lee: roleRow('Lee'), ola: roleRow('Ola') };
  step("roles come from message badges without a moderator list, the highest one stays, and Chatango's list replaces them",
    fromBadges.kim.includes('Admin') && fromBadges.lee.includes('Mod') && fromBadges.dana.includes('Owner') && !/Admin|Mod/.test(fromList.kim) && fromList.lee.includes('Mod'),
    { fromBadges, fromList });
  step('roles seen in an earlier session show before the member speaks, a badge of this session replaces them, and both are kept in this browser',
    fromBadges.ola.includes('Admin') && JSON.stringify(rolesKept) === JSON.stringify({ ola: 'admin', kim: 'admin', lee: 'mod' })
      && !/Admin|Mod/.test(fromList.ola) && JSON.stringify(storedRoles()) === JSON.stringify({ lee: 'mod' }),
    { ola: fromBadges.ola, rolesKept, afterList: storedRoles() });
  step('a member whose latest message carries no badge loses the role, in this browser too, and each message shows the badge it carries',
    !/Admin|Mod/.test(hidden.kim) && JSON.stringify(hidden.stored) === JSON.stringify({ ola: 'admin', lee: 'mod' })
      && JSON.stringify(hidden.rows) === JSON.stringify({ oldest: 'Admin', hidden: '', hello: 'Mod' }),
    hidden);

  /* Own badge: picked where the group lets moderators choose, sent in the flag of each message */
  C.groups.mybadge = fakeGroup();
  SB.renderGroup({ group: 'mybadge', header: 'My badge' });
  g('ok', 'mybadge', ['dana', '', '', '', '1700000000', '', 'marjorie,' + MOD, String(1 << 20)]);
  g('inited', 'mybadge', []);
  await until(() => !!byText('.tc-nav', 'mybadge'));
  click(byText('.tc-nav', 'mybadge')); await wait(50);
  click($('button[aria-label="Group options"]')); await wait(30);
  click(menuItem('Your badge')); await wait(50);
  const badgePicks = $$('.dialog .tc-seg button').map(b => b.textContent);
  click(byText('.dialog .tc-seg button', 'Moderator')); await wait(30);
  click(byText('.dialog button', 'Done')); await wait(30);
  const badgeTa = $('.tc-composer textarea');
  type(badgeTa, 'With badge'); key(badgeTa, 'Enter'); await wait(30);
  const withBadge = frame('bm:').pop() || '';
  const keptBadge = (JSON.parse(w.localStorage.getItem('torch-skin:marjorie') || '{}').ownBadges || {}).mybadge;
  g('groupflagsupdate', 'mybadge', ['0']); await wait(30);
  type(badgeTa, 'No choice'); key(badgeTa, 'Enter'); await wait(30);
  const noChoice = frame('bm:').pop() || '';
  step('a moderator picks a badge the group lets them carry, kept in this browser, and it rides on the flag of each message until the group stops letting moderators choose',
    JSON.stringify(badgePicks) === JSON.stringify(['Hidden', 'Moderator']) && /^bm:[a-z0-9]+:64:.*With badge$/.test(withBadge) && keptBadge === 'mod' && /^bm:[a-z0-9]+:0:.*No choice$/.test(noChoice),
    { badgePicks, withBadge, keptBadge, noChoice });

  /* Posting limits: slow mode read on join, a message refused as too fast, a temporary ban, the bypass right */
  C.groups.slow = fakeGroup();
  SB.renderGroup({ group: 'slow', header: 'Slow' });
  g('ok', 'slow', ['dana', '', '', '', '1700000000', '', '', '0']);
  const limitFrom = sent.length;
  g('inited', 'slow', []);
  await until(() => !!byText('.tc-nav', 'slow'));
  click(byText('.tc-nav', 'slow')); await wait(50);
  const slowAsked = sent.slice(limitFrom).filter(x => x[0] === 'slow').map(x => x[1]);
  const limitHint = () => ($('.composer-wrap .tc-composer-hint') || {}).textContent || '';
  g('getratelimit', 'slow', ['10', '4']);
  await until(() => /Slow mode: wait/.test(limitHint()));
  const onJoin = limitHint();
  const slowBox = () => $('.tc-composer textarea');
  type(slowBox(), 'Too quick'); key(slowBox(), 'Enter'); await wait(30);
  const draftAfterSend = slowBox().value;
  g('ratelimited', 'slow', ['5']);
  await until(() => slowBox().value === 'Too quick');
  const refusedShown = { draft: slowBox().value, hint: limitHint() };
  g('show_nlp_tb', 'slow', ['3', '900']);
  await until(() => /posting ban/.test(limitHint()));
  const banShown = { hint: limitHint(), canSend: !$('.composer-wrap .tc-send').disabled };
  g('b', 'slow', ['1700050000.1', 'Marjorie', '', 'u0', 'UNID0', 'tmp700', '9.9.9.9', '0', '', '<n000/><f x11000="0">Through']);
  await until(() => !/posting ban/.test(limitHint()));
  const banLifted = limitHint();
  g('getratelimit', 'test', ['10', '4']);
  click(byText('.tc-nav', 'test')); await wait(80);
  const ownerHint = limitHint();
  step('getratelimit sent on join, slow mode counted down, a refused message back in the composer, a posting ban shown without a duration and with Send enabled, no countdown with the bypass right',
    slowAsked.includes('getratelimit') && /^Slow mode: wait [34] seconds\.$/.test(onJoin) && draftAfterSend === ''
      && refusedShown.draft === 'Too quick' && /^Too fast\. Try again in [45] seconds\.$/.test(refusedShown.hint)
      && banShown.hint === 'Temporary posting ban. Try again later.' && banShown.canSend
      && !/posting ban/.test(banLifted) && !/Slow mode/.test(ownerHint),
    { slowAsked, onJoin, draftAfterSend, refusedShown, banShown, banLifted, ownerHint });

  /* Private history import: only valid records of this account are written, as read, without overwriting an existing key */
  const chooseFile = (text, sel = 'input[type="file"]') => {
    const input = $(sel);
    if (!input) return;
    Object.defineProperty(input, 'files', { configurable: true, value: [new w.File([text], 'history.json', { type: 'application/json' })] });
    input.dispatchEvent(new w.Event('change', { bubbles: true }));
  };
  const fayBefore = JSON.stringify(pmRecords.filter(r => r.target === 'fay')), countBefore = pmRecords.length;
  click($('button[aria-label="Settings"]')); await until(() => !!byText('.tc-nav', 'Privacy'));
  click(byText('.tc-nav', 'Privacy')); await until(() => !!$('input[type="file"]'));
  chooseFile('{"messages":[]}'); await until(() => !!byText('.toast', "This file isn't a BetterChatango message history."));
  const notHistory = { toast: !!byText('.toast', "This file isn't a BetterChatango message history."), written: pmRecords.length - countBefore };
  const RECEIVED = 'msg:ivan:marjorie:unknown:1700003000.5:0:<n000/>Kept from my old browser', SENT = 'msg:marjorie:marjorie:unknown:1700003010.5:0:<n000/>My old reply';
  chooseFile(JSON.stringify([
    { target: 'ivan', ts: 1700003000.5, data: RECEIVED, unread: 1 },
    { target: 'ivan', ts: 1700003010.5, data: SENT, unread: 0 },
    { target: 'ivan', ts: 1700003020.5, data: 'msg:zed:zed:unknown:1700003020.5:0:<n000/>Not my account', unread: 0 },
    { target: 'ivan', ts: 1700003030.5, data: 'wl:ivan:marjorie:unknown:1700003030.5:0:<n000/>Not a message', unread: 0 },
    { target: 'fay', ts: 1700000050.5, data: 'msg:fay:marjorie:unknown:1700000050.5:0:<n000/>Rewritten', unread: 1 }
  ]));
  await until(() => !!byText('.toast .grow', 'Imported'));
  const importToast = (byText('.toast .grow', 'Imported') || {}).textContent || null;
  const imported = pmRecords.slice(countBefore), fayAfter = JSON.stringify(pmRecords.filter(r => r.target === 'fay'));
  // File from another account: its received PM would pass the filter alone, its sent PM gives the account away.
  chooseFile(JSON.stringify([
    { target: 'ivan', ts: 1700003040.5, data: 'msg:ivan:zed:unknown:1700003040.5:0:<n000/>Meant for zed', unread: 1 },
    { target: 'ivan', ts: 1700003050.5, data: 'msg:zed:zed:unknown:1700003050.5:0:<n000/>Sent by zed', unread: 0 }
  ]));
  await until(() => !!byText('.toast .grow', "another account's messages"));
  const foreignFile = { toast: (byText('.toast .grow', "another account's messages") || {}).textContent || null, written: pmRecords.length - countBefore - imported.length };
  click(byText('.tc-nav', 'Back to chat')); await wait(50);
  click(byText('.tc-nav', 'Private messages')); await until(() => listed('ivan'));
  if (listed('ivan')) { click(byText('.conv', 'ivan')); await wait(50); }
  const ivanThread = $$('.thread .tc-msg-text').map(x => x.textContent);
  step('pm history import writes only valid records of this account',
    notHistory.toast && !notHistory.written && importToast === 'Imported 2 messages. 1 already saved, 2 skipped.'
      && JSON.stringify(imported) === JSON.stringify([{ target: 'ivan', ts: 1700003000.5, data: RECEIVED, unread: 0 }, { target: 'ivan', ts: 1700003010.5, data: SENT, unread: 0 }])
      && fayAfter === fayBefore && JSON.stringify(ivanThread) === JSON.stringify(['Kept from my old browser', 'My old reply'])
      && foreignFile.toast === "This file holds another account's messages. Nothing was imported." && !foreignFile.written,
    { notHistory, importToast, imported, fayBefore, fayAfter, foreignFile, ivanThread });

  /* Import of entries older than the last 100: a conversation whose history fit entirely goes back to reading in pages */
  const ivanOlder = Array.from({ length: 120 }, (_, i) => ({ target: 'ivan', ts: 1690000000.5 + i, data: 'msg:ivan:marjorie:unknown:' + (1690000000.5 + i) + ':0:<n000/>Older ivan ' + i, unread: 0 }));
  click($('button[aria-label="Settings"]')); await until(() => !!byText('.tc-nav', 'Privacy'));
  click(byText('.tc-nav', 'Privacy')); await until(() => !!$('input[type="file"]'));
  chooseFile(JSON.stringify(ivanOlder)); await until(() => !!byText('.toast .grow', 'Imported 120'));
  click(byText('.tc-nav', 'Back to chat')); await wait(50);
  click(byText('.tc-nav', 'Private messages')); await until(() => listed('ivan'));
  click(byText('.conv', 'ivan')); await until(() => !!$('.thread .history-more'));
  const ivanSentinel = !!$('.thread .history-more'), ivanStart = d.body.textContent.includes(PM_START);
  const ivanTop = observers.filter(x => x.targets.some(t => t.isConnected && t.closest('.thread'))).pop();
  if (ivanTop) ivanTop.cb(ivanTop.targets.map(target => ({ isIntersecting: true, target })), ivanTop);
  await until(() => $$('.thread .tc-msg-text').some(x => x.textContent === 'Older ivan 0'));
  const ivanTexts = $$('.thread .tc-msg-text').map(x => x.textContent);
  step('pm history import reopens older pages', ivanSentinel && !ivanStart && ivanTexts.length === 122 && ivanTexts[0] === 'Older ivan 0',
    { ivanSentinel, ivanStart, observed: !!ivanTop, count: ivanTexts.length, head: ivanTexts.slice(0, 3) });

  /* Media library import: only entries whose URL is an https image and whose name is text are written to the BetterChatango database */
  C.database.media = { transaction: mediaTransaction };
  const mediaNames = () => $$('.emoji-picker .media-name').map(x => x.textContent);
  const emojiButton = $('.thread .tc-composer button[aria-label="Emoji"]');
  if (emojiButton) { click(emojiButton); await until(() => !!$('.emoji-picker')); }
  const mediaTab = byText('.emoji-picker .tc-seg button', 'Media');
  if (mediaTab) { click(mediaTab); await until(() => mediaNames().includes('old')); }
  const mediaBefore = mediaRecords.length;
  chooseFile(JSON.stringify([
    { url: 'https://x.test/cat.gif', name: 'cat' },
    { url: 'javascript:alert(1)//x.test/a.png', name: 'script' },
    { url: 'http://x.test/dog.png', name: 'dog' },
    { url: 'https://x.test/bird.png', name: 42 }
  ]), '.emoji-picker input[type="file"]');
  await until(() => !!byText('.toast .grow', 'Imported 1 image'));
  const mediaToast = (byText('.toast .grow', 'Imported 1 image') || {}).textContent || null;
  await until(() => mediaNames().includes('cat'));
  const mediaImport = { picker: !!emojiButton, tab: !!mediaTab, toast: mediaToast, written: mediaRecords.slice(mediaBefore), listed: mediaNames() };
  if (d.activeElement) key(d.activeElement, 'Escape');
  await until(() => !$('.emoji-picker'));
  step('media import writes only https images with a text name',
    mediaImport.toast === 'Imported 1 image. 3 skipped.' && JSON.stringify(mediaImport.written) === JSON.stringify([{ url: 'https://x.test/cat.gif', name: 'cat' }])
      && JSON.stringify(mediaImport.listed) === '["cat","old"]', mediaImport);

  /* Removing a PM from the BetterChatango database: the record is read again before deletion, another member's record stays intact */
  const recordAt = ts => pmRecords.find(r => r.ts === ts);
  const pmRow = txt => { const p = $$('.thread .tc-msg-text').find(x => x.textContent === txt); return p && p.closest('.tc-msg'); };
  const removeFromBrowser = async txt => {
    const r = pmRow(txt), more = r && r.querySelector('button[aria-label="More actions"]');
    if (more) { click(more); await wait(30); }
    const item = menuItem('Remove from this browser');
    if (item) { click(item); await wait(30); }
    const dialog = $('.dialog') ? $('.dialog').textContent : '';
    if (dialog) click(byText('.dialog-foot button', 'Remove'));
    return { item: !!item, dialog };
  };
  // Key already taken by a PM from walt: BetterChatango archives the one from vera one second later, the bridge keeps the frame key.
  pmRecords.push(pmRecord('walt', 'msg:walt:marjorie:unknown:1700004000.5:0:<n000/>Not yours', 0));
  pm('msg', ['vera', 'marjorie', 'unknown', '1700003900.5', '0', '<n000/>Remove me']);
  pm('msg', ['vera', 'marjorie', 'unknown', '1700004000.5', '0', '<n000/>Keep me']);
  await until(() => !!byText('.conv', 'vera'));
  click(byText('.conv', 'vera')); await until(() => !!pmRow('Keep me'));
  const removeAsk = await removeFromBrowser('Remove me');
  // The toast renders after the message log: the state and the toasts are separate updates.
  await until(() => !pmRow('Remove me') && !!byText('.toast', 'Message removed from this browser.'));
  const removed = { ask: removeAsk, record: !!recordAt(1700003900.5), shown: !!pmRow('Remove me'), toast: !!byText('.toast', 'Message removed from this browser.') };
  await removeFromBrowser('Keep me');
  await until(() => !!byText('.toast', "Couldn't remove this message."));
  const refused = { walt: (recordAt(1700004000.5) || {}).target, vera: (recordAt(1700004001.5) || {}).target, shown: !!pmRow('Keep me'), toast: !!byText('.toast', "Couldn't remove this message. Reload the page and try again.") };
  // Edited original: read again by its key, it goes with its edit, but not the PM from nell that has the same key.
  click(byText('.conv', 'olga')); await until(() => !!pmRow('Final text'));
  await removeFromBrowser('Final text');
  await until(() => !pmRow('Final text'));
  const edited = { original: !!recordAt(1700000900.5), edit: !!recordAt(1700000960.5), nell: !!recordAt(1700000350.5), shown: !!pmRow('Final text') };
  // Edit shown without its original, which is archived outside the message log: the original goes too, otherwise it would come back on reload.
  pmRecords.push(pmRecord('pia', 'msg:pia:marjorie:unknown:1700004100.5:0:<n000/><iorig9876/><m v="1"><g x12s000="0">Old draft</g></m>', 0));
  pm('msg', ['pia', 'marjorie', 'unknown', '1700004200.5', '0', '<n000/><iedit4321/><m v="1"><g x12s000="0"><eorig9876/>Only the edit</g></m>']);
  await until(() => !!byText('.conv', 'pia'));
  click(byText('.conv', 'pia')); await until(() => !!pmRow('Only the edit'));
  await removeFromBrowser('Only the edit');
  await until(() => !pmRow('Only the edit'));
  const editOnly = { original: !!recordAt(1700004100.5), edit: !!recordAt(1700004200.5), shown: !!pmRow('Only the edit') };
  step('remove a private message from this browser',
    removed.ask.item && /Remove this message from this browser\?/.test(removed.ask.dialog) && removed.ask.dialog.includes("Removes the copy BetterChatango keeps in this browser. Chatango doesn't store private messages, and vera keeps their copy.")
      && !removed.record && !removed.shown && removed.toast
      && refused.walt === 'walt' && refused.vera === 'vera' && refused.shown && refused.toast
      && !edited.original && !edited.edit && edited.nell && !edited.shown
      && !editOnly.original && !editOnly.edit && !editOnly.shown,
    { removed, refused, edited, editOnly });

  /* Long PM list in batches of 100: the next batch when the sentinel nears the visible area, again at once while it stays in view, kept by a new message, back to the first batch on another filter, rendered rows kept when conversations arrive above them */
  const batchRows = () => $$('.convs .conv-row').length;
  const batchWatcher = () => observers.filter(x => x.targets.some(t => t.isConnected && t.closest('.convs'))).pop();
  const reachEnd = o => { if (o) o.cb(o.targets.map(target => ({ isIntersecting: true, target })), o); };
  const listedBefore = batchRows();
  // Received while the list is closed: while it shows, they would arrive above rendered rows, which keep them all rendered.
  click(byText('.tc-nav', 'test')); await until(() => !$('.convs'));
  for (let i = 0; i < 250; i++) pm('msgoff', ['crowd' + i, 'marjorie', 'unknown', (1700005000 + i) + '.5', '0', '<n000/>Hi ' + i]);
  await wait(50);
  click(byText('.tc-nav', 'Private messages'));
  await until(() => $$('.convs .conv-name').some(x => x.textContent === 'crowd249') && !!batchWatcher());
  const batches = { total: listedBefore + 250, first: batchRows() };
  const nearEnd = batchWatcher();
  reachEnd(nearEnd); await until(() => batchRows() > 100);
  batches.second = batchRows();
  // Sentinel still in view: the observer of the new batch reports it at once, like the browser does.
  await until(() => batchWatcher() !== nearEnd, 1000);
  const stillInView = batchWatcher();
  if (stillInView !== nearEnd) { reachEnd(stillInView); await until(() => batchRows() > 200); }
  batches.all = batchRows(); batches.sentinel = !!batchWatcher();
  pm('msgoff', ['crowd0', 'marjorie', 'unknown', '1700006000.5', '0', '<n000/>Still here']);
  await until(() => $$('.convs .conv-prev').some(x => x.textContent === 'Still here'));
  batches.afterMessage = batchRows();
  await until(() => $$('.convs .conv-row .tc-count').length >= 200);
  click(byText('.convs .chip', 'Unread')); await wait(50);
  batches.unread = batchRows();
  // Back to All: the observer can predate this filter, its batch must still apply.
  click(byText('.convs .chip', 'All')); await wait(50);
  batches.backToAll = batchRows();
  reachEnd(batchWatcher()); await until(() => batchRows() > 100);
  batches.backToAllNext = batchRows();
  // Every row rendered, then enough new conversations above them to pass the batch limit: no rendered row leaves.
  while (batchWatcher() && batchRows() < batches.total) { const rendered = batchRows(); reachEnd(batchWatcher()); await until(() => batchRows() > rendered); }
  const oldestRow = $$('.convs .conv-row').pop();
  batches.late = 100 * Math.ceil(batches.total / 100) - batches.total + 5;
  for (let i = 0; i < batches.late; i++) pm('msgoff', ['late' + i, 'marjorie', 'unknown', (1700007000 + i) + '.5', '0', '<n000/>Late ' + i]);
  await until(() => $$('.convs .conv-name').some(x => x.textContent === 'late' + (batches.late - 1)));
  batches.grown = batchRows(); batches.oldestKept = oldestRow.isConnected; batches.grownSentinel = !!batchWatcher();
  step('long pm list rendered in batches of 100',
    batches.first === 100 && batches.second === 200 && batches.all === batches.total && !batches.sentinel && batches.afterMessage === batches.total
      && batches.unread === 100 && batches.backToAll === 100 && batches.backToAllNext === 200
      && batches.grown === batches.total + batches.late && batches.oldestKept && !batches.grownSentinel, batches);

  /* Automatic reconnection: dropped by the server, page visible, network up, group not shown */
  const connectsOf = gid => calls.filter(c => c[0] === 'connect' && c[1] === gid).length;
  const focusesOf = gid => calls.filter(c => c[0] === 'focus' && c[1] === gid).length;
  click(byText('.tc-nav', 'Private messages')); await wait(50);
  const auto0 = { test: connectsOf('test'), pm: connectsOf('private_message'), focus: focusesOf('test') };
  C.groups.test.socket.readyState = 3; C.private.socket.readyState = 3; await skip(5500);
  const auto1 = { test: connectsOf('test') - auto0.test, pm: connectsOf('private_message') - auto0.pm, focus: focusesOf('test') - auto0.focus };
  C.private.socket.readyState = 1; await skip(13500);
  const auto2 = { test: connectsOf('test') - auto0.test, pm: connectsOf('private_message') - auto0.pm };
  C.groups.test.socket.readyState = 1; await skip(2300);
  step('automatic reconnect after a server drop, then after a failed attempt',
    auto1.test === 1 && auto1.pm === 1 && auto1.focus === 0 && auto2.test === 2 && auto2.pm === 1, { auto1, auto2 });

  /* Slow inited: the socket registered on ok outlives the bridge timeout, and no new attempt starts */
  // A hidden page starts no automatic attempt: a loss or a failure leaves the banner on Try again.
  const hidePage = () => Object.defineProperty(d, 'visibilityState', { configurable: true, get: () => 'hidden' });
  const showPage = () => { delete d.visibilityState; };
  const failedPhase = () => (connBanner() || {}).phase === 'failed';
  click(byText('.tc-nav', 'test')); await wait(50);
  connectHeld = true;
  hidePage();
  C.groups.test.socket.readyState = 3; await skipUntil(failedPhase, 3000);
  showPage();
  const slowFrom = { connects: connectsOf('test'), sockets: sockets.length, notes: journal.length };
  const slowNotes = () => journal.slice(slowFrom.notes).map(e => e.m);
  click(byText('.conn-banner button', 'Try again')); await wait(30);
  const slowSocket = sockets[slowFrom.sockets];
  if (slowSocket) { slowSocket.readyState = 1; slowSocket.receive('ok:marjorie::::1700000000:::0'); }
  await skipUntil(() => slowNotes().some(m => m.startsWith('Could not connect to #test')), 15000);
  // Past the next 2 s poll, which would start an immediate automatic attempt.
  await skip(5500);
  const slow = { connects: connectsOf('test') - slowFrom.connects, socket: slowSocket ? slowSocket.readyState : null, cached: C.cache.connect.includes('test'), notes: slowNotes(), banner: connBanner() };
  connectHeld = false;
  step('a socket registered on ok stays open when its inited misses the bridge timeout, and no new attempt starts',
    slow.connects === 1 && slow.socket === 1 && !slow.cached && slow.notes.some(m => m.startsWith('Could not connect to #test')) && !slow.notes.some(m => m.startsWith('Reconnecting to #test')) && !slow.banner,
    slow);

  /* Hung attempt: without an answer, the bridge gives up after its timeout, and Try again starts a new attempt */
  click(byText('.tc-nav', 'test')); await wait(50);
  connectHeld = true;
  hidePage();
  C.groups.test.socket.readyState = 3; await skipUntil(failedPhase, 3000);
  showPage();
  const hungFrom = { connects: connectsOf('test'), sockets: sockets.length, notes: journal.length };
  click(byText('.conn-banner button', 'Try again')); await wait(30);
  const hungSocket = sockets[hungFrom.sockets];
  hidePage();
  await skipUntil(failedPhase, 15000);
  showPage();
  const hung = { connects: connectsOf('test') - hungFrom.connects, socket: hungSocket ? hungSocket.readyState : null, cached: C.cache.connect.includes('test'), notes: journal.slice(hungFrom.notes).map(e => e.m), banner: connBanner() };
  connectHeld = false;
  const tryAgain = byText('.conn-banner button', 'Try again');
  if (tryAgain) { click(tryAgain); await wait(30); }
  hung.retried = connectsOf('test') - hungFrom.connects;
  C.groups.test.socket.readyState = 1; await skipUntil(() => !connBanner());
  step('an attempt without an answer fails after the bridge timeout, closes its socket and is noted, then Try again starts a new one',
    hung.connects === 1 && hung.socket === 3 && !hung.cached && hung.notes.includes('Could not connect to #test: no answer after 10 s') && hung.banner && hung.banner.phase === 'failed' && hung.retried === 2,
    hung);

  /* Leave during a reconnect: the socket still connecting closes, its frames stay out of the state, the BetterChatango focus stays off the group */
  click(byText('.tc-nav', 'newroom')); await wait(50);
  connectHeld = true;
  hidePage();
  C.groups.newroom.socket.readyState = 3; await skipUntil(failedPhase, 3000);
  showPage();
  const leaveFrom = { sockets: sockets.length, calls: calls.length };
  click(byText('.conn-banner button', 'Try again')); await wait(30);
  // Open and authenticated: Chatango has not answered yet.
  const joining = sockets[leaveFrom.sockets];
  if (joining) joining.readyState = 1;
  click($('button[aria-label="Group options"]')); await wait(30);
  click(menuItem('Leave group')); await wait(30);
  click(byText('.dialog-foot button', 'Leave group')); await wait(50);
  connectHeld = false;
  if (joining) {
    joining.receive('ok:marjorie::::1700000000:::0');
    joining.receive('b:1700009000.1:Ivy::u9:UNID9:tmp90:9.9.9.9:0::<n000/><f x11000="0">@marjorie ghost of newroom');
    joining.receive('inited');
  }
  await wait(100);
  click(byText('.tc-nav', 'Mentions')); await wait(50);
  const leftDuring = { socket: joining ? joining.readyState : null, focus: calls.slice(leaveFrom.calls).filter(c => c[0] === 'focus' && c[1] === 'newroom').length, ghost: d.body.textContent.includes('ghost of newroom'), listed: !!byText('.tc-nav', 'newroom') };
  step('leaving a group during a reconnect closes its socket, keeps its later frames out of the state and the BetterChatango focus off it',
    leftDuring.socket === 3 && !leftDuring.ghost && !leftDuring.focus && !leftDuring.listed, leftDuring);

  /* A group BetterChatango never connects at startup: disconnected once the connection delay has passed, with Try again and no automatic attempt */
  SB.renderGroup({ group: 'lagroom', header: 'Lagroom' });
  await skip(12500);
  click(byText('.tc-nav', 'lagroom')); await wait(50);
  const neverUp = { banner: connBanner(), connects: calls.filter(c => c[0] === 'connect' && c[1] === 'lagroom').length };
  step('a group whose startup connection never opens shows as disconnected with Try again, without an automatic attempt',
    !!neverUp.banner && neverUp.banner.buttons.includes('Try again') && neverUp.connects === 0, neverUp);
  click($('button[aria-label="Group options"]')); await wait(30);
  click(menuItem('Leave group')); await wait(30);
  click(byText('.dialog-foot button', 'Leave group')); await wait(50);
  click(byText('.tc-nav', 'Mentions')); await wait(50);

  /* Names that are also keys of every object: constructor and __proto__ as an author and as mentions */
  C.groups.names = fakeGroup();
  SB.renderGroup({ group: 'names', header: 'Names' });
  g('ok', 'names', ['marjorie', '', '', '', '1700000000', '', '', '0']);
  g('inited', 'names', []);
  await wait(50);
  click(byText('.tc-nav', 'names')); await wait(50);
  const opsBefore = opFailures.length;
  g('b', 'names', ['1700009100.1', 'constructor', '', 'u7', 'UNID7', 'tmp97', '7.7.7.7', '0', '', '<n000/><f x11000="0">hello @__proto__ and @constructor']);
  g('u', 'names', ['tmp97', 'N-A_M=']);
  await wait(80);
  const reserved = { shown: !!$$('.log .tc-msg-text').find(x => x.textContent.includes('hello @__proto__')), ops: opFailures.slice(opsBefore) };
  const mention = $$('.log button.tc-mention').find(x => x.textContent === '@constructor');
  if (mention) { click(mention); await wait(80); }
  reserved.dialog = !!$('.profile-dialog'); reserved.recovery = !!$('.recovery');
  reserved.polluted = ['status', 'about', 'style', 'spelling', 'ignored'].filter(k => k in w.Object || k in w.Object.prototype);
  if (reserved.dialog) { key(d, 'Escape'); await wait(50); }
  step('a member named constructor and mentions of constructor and __proto__ write nothing on Object and open a profile, not the recovery screen',
    reserved.shown && !reserved.ops.length && reserved.dialog && !reserved.recovery && !reserved.polluted.length, reserved);
  click(byText('.tc-nav', 'Mentions')); await wait(50);

  /* Session loss: signed in elsewhere, offline, connection lost, session expired. A lost connection is a banner on the page in view, here Mentions. */
  const overlay = () => { const el = $('#layer [role="alertdialog"]'); return el ? { text: el.textContent, buttons: [...el.querySelectorAll('button')].map(b => b.textContent) } : null; };
  const connects = gid => calls.filter(c => c[0] === 'connect' && c[1] === gid).length;
  C.private.socket.readyState = 3;
  pm('kickingoff', []); await skip(2300);
  const kicked = overlay();
  const pmConnects = connects('private_message');
  if (kicked) { click(byText('[role="alertdialog"] button', 'Reconnect here')); await wait(30); }
  const hereAsked = connects('private_message') === pmConnects + 1;
  C.private.socket.readyState = 1; await skip(2300);
  const afterHere = overlay();
  w.dispatchEvent(new w.Event('offline')); await wait(50);
  const offline = overlay();
  C.groups.test.socket.readyState = 3; await skip(2300);
  const testConnects2 = connects('test');
  w.dispatchEvent(new w.Event('online')); await wait(50);
  const onlineReconnects = connects('test') - testConnects2;
  Object.keys(C.groups).forEach(k => { C.groups[k].socket.readyState = 3; }); C.private.socket.readyState = 3; await skip(2300);
  const banner = () => { const el = $('.session-banner'); return el ? el.textContent : null; };
  const lost = { dialog: overlay(), banner: banner(), inert: d.getElementById('app').hasAttribute('inert') };
  // The first attempt starts right away and fails on the closed sockets: the banner then counts down to the second one.
  await skipUntil(() => /Reconnecting in \d+ s/.test(banner() || ''), 5000);
  const lostWaiting = banner();
  pm('DENIED', []); await wait(50);
  const denied = overlay();
  step('session overlay',
    !!kicked && kicked.text.includes("You're logged in somewhere else") && kicked.buttons.includes('Reload') && kicked.buttons.includes('Reconnect here') && hereAsked && !afterHere
      && !!offline && offline.text.includes("You're offline") && onlineReconnects === 1
      && !lost.dialog && !lost.inert && !!lost.banner && lost.banner.includes('Connection lost') && lost.banner.includes('Reconnecting…') && lost.banner.includes('Attempt 1 of 3')
      && !!lostWaiting && /Reconnecting in \d+ s/.test(lostWaiting) && lostWaiting.includes('Attempt 2 of 3')
      && !!denied && denied.text.includes('Your session expired') && !calls.some(c => c[0] === 'alert'),
    { kicked, hereAsked, afterHere, offline, onlineReconnects, lost, lostWaiting, denied, alerts: calls.filter(c => c[0] === 'alert').length });

  step('no bridge operation failed to apply during the scenario', opFailures.length === 0, opFailures);
  console.log(log.join('\n'));
  console.log('ERRORS: ' + (errors.length ? '\n' + errors.join('\n') : 'none'));
  process.exit(log.some(l => l.indexOf('FAIL') === 0) || errors.length ? 1 : 0);
})().catch(e => { console.log(log.join('\n')); console.error('CRASH', e); process.exit(2); });
