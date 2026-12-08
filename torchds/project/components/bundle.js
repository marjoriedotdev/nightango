/* @ds-bundle: {"format":4,"namespace":"Torch","components":[{"name":"Icon"},{"name":"Button"},{"name":"IconButton"},{"name":"TextField"},{"name":"Toolbar"},{"name":"Switch"},{"name":"Checkbox"},{"name":"SegmentedControl"},{"name":"Badge"},{"name":"CountBadge"},{"name":"Avatar"},{"name":"NavItem"},{"name":"Message"},{"name":"DayDivider"},{"name":"Banner"},{"name":"SettingsSection"},{"name":"SettingRow"},{"name":"SaveBar"},{"name":"Composer"},{"name":"Skeleton"},{"name":"Spinner"},{"name":"Moon"}]} */
(function () {
  'use strict';
  var React = window.React;
  var h = React.createElement;

  function cx() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) if (arguments[i]) out.push(arguments[i]);
    return out.join(' ');
  }
  function omit(obj, keys) {
    var out = {};
    for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k) && keys.indexOf(k) < 0) out[k] = obj[k];
    return out;
  }

  var ICONS = {
    search: [['circle', { cx: 11, cy: 11, r: 8 }], ['path', { d: 'm21 21-4.3-4.3' }]],
    plus: [['path', { d: 'M5 12h14' }], ['path', { d: 'M12 5v14' }]],
    send: [['path', { d: 'm22 2-7 20-4-9-9-4Z' }], ['path', { d: 'M22 2 11 13' }]],
    reply: [['polyline', { points: '9 17 4 12 9 7' }], ['path', { d: 'M20 18v-2a4 4 0 0 0-4-4H4' }]],
    quote: [['path', { d: 'M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z' }], ['path', { d: 'M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z' }]],
    smile: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M8 14s1.5 2 4 2 4-2 4-2' }], ['line', { x1: 9, x2: 9.01, y1: 9, y2: 9 }], ['line', { x1: 15, x2: 15.01, y1: 9, y2: 9 }]],
    hash: [['line', { x1: 4, x2: 20, y1: 9, y2: 9 }], ['line', { x1: 4, x2: 20, y1: 15, y2: 15 }], ['line', { x1: 10, x2: 8, y1: 3, y2: 21 }], ['line', { x1: 16, x2: 14, y1: 3, y2: 21 }]],
    'at-sign': [['circle', { cx: 12, cy: 12, r: 4 }], ['path', { d: 'M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8' }]],
    users: [['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }], ['circle', { cx: 9, cy: 7, r: 4 }], ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }], ['path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }]],
    user: [['path', { d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2' }], ['circle', { cx: 12, cy: 7, r: 4 }]],
    'user-plus': [['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }], ['circle', { cx: 9, cy: 7, r: 4 }], ['path', { d: 'M19 8v6' }], ['path', { d: 'M22 11h-6' }]],
    'user-minus': [['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }], ['circle', { cx: 9, cy: 7, r: 4 }], ['path', { d: 'M22 11h-6' }]],
    'user-x': [['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }], ['circle', { cx: 9, cy: 7, r: 4 }], ['line', { x1: 17, x2: 22, y1: 8, y2: 13 }], ['line', { x1: 22, x2: 17, y1: 8, y2: 13 }]],
    bell: [['path', { d: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9' }], ['path', { d: 'M10.3 21a1.94 1.94 0 0 0 3.4 0' }]],
    more: [['circle', { cx: 12, cy: 12, r: 1 }], ['circle', { cx: 19, cy: 12, r: 1 }], ['circle', { cx: 5, cy: 12, r: 1 }]],
    pin: [['line', { x1: 12, x2: 12, y1: 17, y2: 22 }], ['path', { d: 'M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z' }]],
    lock: [['rect', { width: 18, height: 11, x: 3, y: 11, rx: 2, ry: 2 }], ['path', { d: 'M7 11V7a5 5 0 0 1 10 0v4' }]],
    check: [['path', { d: 'M20 6 9 17l-5-5' }]],
    x: [['path', { d: 'M18 6 6 18' }], ['path', { d: 'm6 6 12 12' }]],
    'chevron-down': [['path', { d: 'm6 9 6 6 6-6' }]],
    'chevron-right': [['path', { d: 'm9 18 6-6-6-6' }]],
    'chevron-left': [['path', { d: 'm15 18-6-6 6-6' }]],
    'arrow-left': [['path', { d: 'm12 19-7-7 7-7' }], ['path', { d: 'M19 12H5' }]],
    sliders: [['line', { x1: 4, x2: 4, y1: 21, y2: 14 }], ['line', { x1: 4, x2: 4, y1: 10, y2: 3 }], ['line', { x1: 12, x2: 12, y1: 21, y2: 12 }], ['line', { x1: 12, x2: 12, y1: 8, y2: 3 }], ['line', { x1: 20, x2: 20, y1: 21, y2: 16 }], ['line', { x1: 20, x2: 20, y1: 12, y2: 3 }], ['line', { x1: 2, x2: 6, y1: 14, y2: 14 }], ['line', { x1: 10, x2: 14, y1: 8, y2: 8 }], ['line', { x1: 18, x2: 22, y1: 16, y2: 16 }]],
    message: [['path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' }]],
    'message-square-x': [['path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' }], ['path', { d: 'm14.5 7.5-5 5' }], ['path', { d: 'm9.5 7.5 5 5' }]],
    compass: [['circle', { cx: 12, cy: 12, r: 10 }], ['polygon', { points: '16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76' }]],
    flame: [['path', { d: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z' }]],
    shield: [['path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10' }]],
    crown: [['path', { d: 'm2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14' }]],
    gem: [['path', { d: 'M6 3h12l4 6-10 13L2 9Z' }], ['path', { d: 'M11 3 8 9l4 13 4-13-3-6' }], ['path', { d: 'M2 9h20' }]],
    code: [['polyline', { points: '16 18 22 12 16 6' }], ['polyline', { points: '8 6 2 12 8 18' }]],
    image: [['rect', { width: 18, height: 18, x: 3, y: 3, rx: 2 }], ['circle', { cx: 9, cy: 9, r: 2 }], ['path', { d: 'm21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21' }]],
    play: [['polygon', { points: '6 3 20 12 6 21 6 3' }]],
    'rotate-cw': [['path', { d: 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8' }], ['path', { d: 'M21 3v5h-5' }]],
    'wifi-off': [['path', { d: 'M12 20h.01' }], ['path', { d: 'M8.5 16.429a5 5 0 0 1 7 0' }], ['path', { d: 'M5 12.859a10 10 0 0 1 5.17-2.69' }], ['path', { d: 'M19 12.859a10 10 0 0 0-2.007-1.523' }], ['path', { d: 'M2 8.82a15 15 0 0 1 4.177-2.643' }], ['path', { d: 'M22 8.82a15 15 0 0 0-11.288-3.764' }], ['path', { d: 'm2 2 20 20' }]],
    'monitor-smartphone': [['path', { d: 'M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8' }], ['path', { d: 'M10 19v-3.96 3.15' }], ['path', { d: 'M7 19h5' }], ['rect', { width: 6, height: 10, x: 16, y: 12, rx: 2 }]],
    unplug: [['path', { d: 'm19 5 3-3' }], ['path', { d: 'm2 22 3-3' }], ['path', { d: 'M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z' }], ['path', { d: 'M7.5 13.5 10 11' }], ['path', { d: 'M10.5 16.5 13 14' }], ['path', { d: 'm12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z' }]],
    paperclip: [['path', { d: 'm21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48' }]],
    bold: [['path', { d: 'M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8' }]],
    italic: [['line', { x1: 19, x2: 10, y1: 4, y2: 4 }], ['line', { x1: 14, x2: 5, y1: 20, y2: 20 }], ['line', { x1: 15, x2: 9, y1: 4, y2: 20 }]],
    underline: [['path', { d: 'M6 4v6a6 6 0 0 0 12 0V4' }], ['line', { x1: 4, x2: 20, y1: 20, y2: 20 }]],
    strikethrough: [['path', { d: 'M16 4H9a3 3 0 0 0-2.83 4' }], ['path', { d: 'M14 12a4 4 0 0 1 0 8H6' }], ['line', { x1: 4, x2: 20, y1: 12, y2: 12 }]],
    'text-size': [['path', { d: 'm15 16 2.54-7.33a1.02 1.02 0 0 1 1.93 0L22 16' }], ['path', { d: 'M15.7 14h5.6' }], ['path', { d: 'm2 16 4.04-9.69a.5.5 0 0 1 .92 0L11 16' }], ['path', { d: 'M3.3 13h6.4' }]],
    'align-left': [['line', { x1: 21, x2: 3, y1: 6, y2: 6 }], ['line', { x1: 15, x2: 3, y1: 12, y2: 12 }], ['line', { x1: 17, x2: 3, y1: 18, y2: 18 }]],
    'align-center': [['line', { x1: 21, x2: 3, y1: 6, y2: 6 }], ['line', { x1: 17, x2: 7, y1: 12, y2: 12 }], ['line', { x1: 19, x2: 5, y1: 18, y2: 18 }]],
    'align-right': [['line', { x1: 21, x2: 3, y1: 6, y2: 6 }], ['line', { x1: 21, x2: 9, y1: 12, y2: 12 }], ['line', { x1: 21, x2: 7, y1: 18, y2: 18 }]],
    palette: [['circle', { cx: 13.5, cy: 6.5, r: 0.5 }], ['circle', { cx: 17.5, cy: 10.5, r: 0.5 }], ['circle', { cx: 8.5, cy: 7.5, r: 0.5 }], ['circle', { cx: 6.5, cy: 12.5, r: 0.5 }], ['path', { d: 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.55-2.5 5.55-5.55C21.97 6.01 17.46 2 12 2z' }]],
    link: [['path', { d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' }], ['path', { d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' }]],
    copy: [['rect', { width: 14, height: 14, x: 8, y: 8, rx: 2, ry: 2 }], ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' }]],
    upload: [['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }], ['polyline', { points: '17 8 12 3 7 8' }], ['line', { x1: 12, x2: 12, y1: 3, y2: 15 }]],
    trash: [['path', { d: 'M3 6h18' }], ['path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6' }], ['path', { d: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }]],
    mic: [['path', { d: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z' }], ['path', { d: 'M19 10v2a7 7 0 0 1-14 0v-2' }], ['path', { d: 'M12 19v3' }]],
    volume: [['polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }], ['path', { d: 'M15.54 8.46a5 5 0 0 1 0 7.07' }]],
    'volume-x': [['polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }], ['line', { x1: 22, x2: 16, y1: 9, y2: 15 }], ['line', { x1: 16, x2: 22, y1: 9, y2: 15 }]],
    globe: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20' }], ['path', { d: 'M2 12h20' }]],
    'log-out': [['path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' }], ['polyline', { points: '16 17 21 12 16 7' }], ['line', { x1: 21, x2: 9, y1: 12, y2: 12 }]],
    edit: [['path', { d: 'M12 20h9' }], ['path', { d: 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z' }]],
    info: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M12 16v-4' }], ['path', { d: 'M12 8h.01' }]],
    'id-card': [['path', { d: 'M13 19a4 4 0 0 0-8 0' }], ['path', { d: 'M16 10h2' }], ['path', { d: 'M16 14h2' }], ['circle', { cx: 9, cy: 12, r: 3 }], ['rect', { x: 2, y: 5, width: 20, height: 14, rx: 2 }]],
    alert: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M12 8v4' }], ['path', { d: 'M12 16h.01' }]],
    ban: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'm4.9 4.9 14.2 14.2' }]],
    'eye-off': [['path', { d: 'M9.88 9.88a3 3 0 1 0 4.24 4.24' }], ['path', { d: 'M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68' }], ['path', { d: 'M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61' }], ['line', { x1: 2, x2: 22, y1: 2, y2: 22 }]],
    external: [['path', { d: 'M15 3h6v6' }], ['path', { d: 'M10 14 21 3' }], ['path', { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' }]],
    panel: [['rect', { width: 18, height: 18, x: 3, y: 3, rx: 2 }], ['path', { d: 'M15 3v18' }]],
    menu: [['line', { x1: 4, x2: 20, y1: 12, y2: 12 }], ['line', { x1: 4, x2: 20, y1: 6, y2: 6 }], ['line', { x1: 4, x2: 20, y1: 18, y2: 18 }]],
    star: [['polygon', { points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' }]],
    gift: [['rect', { x: 3, y: 8, width: 18, height: 4, rx: 1 }], ['path', { d: 'M12 8v13' }], ['path', { d: 'M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7' }], ['path', { d: 'M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5' }]],
    type: [['polyline', { points: '4 7 4 4 20 4 20 7' }], ['line', { x1: 9, x2: 15, y1: 20, y2: 20 }], ['line', { x1: 12, x2: 12, y1: 4, y2: 20 }]],
    list: [['line', { x1: 8, x2: 21, y1: 6, y2: 6 }], ['line', { x1: 8, x2: 21, y1: 12, y2: 12 }], ['line', { x1: 8, x2: 21, y1: 18, y2: 18 }], ['line', { x1: 3, x2: 3.01, y1: 6, y2: 6 }], ['line', { x1: 3, x2: 3.01, y1: 12, y2: 12 }], ['line', { x1: 3, x2: 3.01, y1: 18, y2: 18 }]],
    // Brand mark, filled: X logo from Simple Icons 15.22.0 (CC0-1.0).
    'x-logo': [['path', { d: 'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z', fill: 'currentColor', stroke: 'none' }]]
  };

  function Icon(props) {
    var parts = ICONS[props.name] || ICONS.info;
    var size = props.size || 16;
    var label = props.label;
    return h('svg', {
      className: cx('tc-icon', props.className), width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
      stroke: 'currentColor', strokeWidth: props.strokeWidth || 2, strokeLinecap: 'round', strokeLinejoin: 'round',
      'aria-hidden': label ? undefined : 'true', role: label ? 'img' : undefined, 'aria-label': label, style: props.style
    }, parts.map(function (p, i) { return h(p[0], Object.assign({ key: i }, p[1])); }));
  }

  function Button(props) {
    var variant = props.variant || 'secondary';
    var size = props.size || 'md';
    var rest = omit(props, ['variant', 'size', 'block', 'icon', 'iconRight', 'children', 'className', 'type']);
    return h('button', Object.assign({ type: props.type || 'button', className: cx('tc-btn', 'tc-btn-' + variant, size !== 'md' && 'tc-btn-' + size, props.block && 'tc-btn-block', props.className) }, rest),
      props.icon ? h(Icon, { name: props.icon, size: size === 'sm' ? 14 : 15 }) : null,
      props.children,
      props.iconRight ? h(Icon, { name: props.iconRight, size: 14 }) : null);
  }

  function IconButton(props) {
    var size = props.size || 32;
    var rest = omit(props, ['icon', 'label', 'size', 'iconSize', 'pressed', 'count', 'className', 'style']);
    return h('button', Object.assign({
      type: 'button', className: cx('tc-ib', props.count && 'tc-ib-counted', props.className),
      'aria-label': props.count ? props.label + ', ' + props.count + ' unread' : props.label, title: props.label,
      'aria-pressed': props.pressed == null ? undefined : String(!!props.pressed),
      style: Object.assign({ width: size, height: size }, props.style)
    }, rest), h(Icon, { name: props.icon, size: props.iconSize || (size >= 32 ? 17 : 15) }),
      props.count ? h('span', { className: 'tc-ib-count', 'aria-hidden': 'true' }, props.count > 99 ? '99+' : props.count) : null);
  }

  function TextField(props) {
    var autoId = React.useId();
    var id = props.id || autoId;
    var hintId = id + '-hint';
    var rest = omit(props, ['label', 'hint', 'error', 'multiline', 'id', 'className', 'labelAside', 'action', 'toolbar', 'inputRef']);
    var describedBy = props.error || props.hint ? hintId : undefined;
    var control = h(props.multiline ? 'textarea' : 'input', Object.assign({
      id: id, ref: props.inputRef, className: cx('tc-input', props.className), 'aria-invalid': props.error ? 'true' : undefined, 'aria-describedby': describedBy
    }, props.multiline ? { rows: props.rows || 4 } : { type: props.type || 'text' }, rest));
    return h('div', { className: 'tc-field' },
      props.label ? h('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 } },
        h('label', { className: 'tc-label', htmlFor: id }, props.label), props.labelAside || null) : null,
      props.toolbar || null,
      props.action ? h('div', { className: 'tc-field-row' }, control, props.action) : control,
      props.error ? h('span', { id: hintId, className: 'tc-error' }, props.error) : props.hint ? h('span', { id: hintId, className: 'tc-hint' }, props.hint) : null);
  }

  // A single Tab stop for the whole bar, the arrows move from one button to the next (WAI-ARIA Toolbar pattern).
  function Toolbar(props) {
    var ref = React.useRef(null), current = React.useRef(0);
    function items() { return Array.prototype.filter.call(ref.current.querySelectorAll('button'), function (b) { return !b.matches(':disabled'); }); }
    function rove(list, i) { list.forEach(function (b, k) { b.tabIndex = k === i ? 0 : -1; }); }
    React.useEffect(function () { var list = items(); rove(list, Math.min(current.current, list.length - 1)); });
    function onFocus(e) { var list = items(), i = list.indexOf(e.target); if (i >= 0) { current.current = i; rove(list, i); } }
    function onKeyDown(e) {
      var list = items(), i = list.indexOf(e.target);
      if (i < 0) return;
      var next = e.key === 'ArrowRight' ? (i + 1) % list.length : e.key === 'ArrowLeft' ? (i - 1 + list.length) % list.length : e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : -1;
      if (next < 0) return;
      e.preventDefault();
      list[next].focus();
    }
    return h('div', { role: 'toolbar', 'aria-label': props.label, 'aria-controls': props.controls, className: cx('tc-toolbar', props.className), ref: ref, onFocus: onFocus, onKeyDown: onKeyDown }, props.children);
  }

  function Switch(props) {
    var rest = omit(props, ['label', 'className']);
    return h('input', Object.assign({ type: 'checkbox', role: 'switch', className: cx('tc-switch', props.className), 'aria-label': props.label }, rest));
  }

  function Checkbox(props) {
    var rest = omit(props, ['label', 'className', 'ariaLabel']);
    var input = h('input', Object.assign({ type: 'checkbox', className: cx('tc-check', props.className), 'aria-label': props.ariaLabel }, rest));
    if (!props.label) return input;
    return h('label', { className: 'tc-checkline' }, input, h('span', null, props.label));
  }

  function SegmentedControl(props) {
    return h('div', { role: 'group', 'aria-label': props.label, className: cx('tc-seg', props.block && 'tc-seg-block', props.className) },
      props.options.map(function (o) {
        var value = typeof o === 'string' ? o : o.value;
        var text = typeof o === 'string' ? o : o.label;
        return h('button', {
          key: value, type: 'button', 'aria-pressed': String(value === props.value),
          onClick: function () { if (props.onChange) props.onChange(value); }
        }, text);
      }));
  }

  function Badge(props) {
    // Without children, the label names the icon for screen readers and on hover.
    var iconOnly = props.children == null && props.label;
    var tone = props.tone && props.tone !== 'neutral' ? 'tc-badge-' + props.tone : null;
    return h('span', iconOnly ? { className: cx('tc-badge', 'tc-badge-icon', tone, props.className), role: 'img', 'aria-label': props.label, title: props.label }
      : { className: cx('tc-badge', tone, props.className) },
      props.icon ? h(Icon, { name: props.icon, size: 11, strokeWidth: 2.4 }) : null, iconOnly ? null : props.children);
  }

  function CountBadge(props) {
    if (!props.count) return null;
    var text = (props.mention ? '@' : '') + (props.count > 99 ? '99+' : props.count);
    var label = props.count + (props.mention ? (props.count > 1 ? ' mentions' : ' mention') : ' unread');
    return h('span', { className: 'tc-count', 'aria-label': label }, text);
  }

  var AVATAR_COLORS = ['#7d4743', '#754f27', '#5b5c26', '#2d6549', '#0d646c', '#365b80', '#5b4f7e', '#744765'];
  function avatarColor(name) {
    var s = String(name || '');
    var n = 0;
    for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) >>> 0;
    return AVATAR_COLORS[n % AVATAR_COLORS.length];
  }
  function initials(name) {
    var s = String(name || '?').replace(/[^A-Za-z0-9]/g, '');
    return (s.slice(0, 2) || '?').toUpperCase();
  }

  // Failed images remembered for the whole page: an account without a picture is requested only once.
  var brokenAvatars = Object.create(null);
  // Images already loaded: shown without a fade on the next mount.
  var loadedAvatars = Object.create(null);

  function Avatar(props) {
    var size = props.size || 32;
    // Capped: past 22px the dot outweighs the face, and it moves in to stay on the edge of the disc.
    var dot = Math.min(22, Math.max(11, Math.round(size * 0.34)));
    var inset = size * 0.34 > 22 ? Math.round(size * 0.146 - dot / 2) : -2;
    var failed = React.useState(0)[1];
    var fade = React.useState(null), fadedSrc = fade[0], setFadedSrc = fade[1];
    var src = props.src && !brokenAvatars[props.src] ? props.src : null;
    var style = Object.assign({ width: size, height: size, background: props.color || avatarColor(props.name), fontSize: Math.round(size * (props.square ? 0.45 : 0.36)), '--dot': dot + 'px' }, props.ring ? { '--presence-ring': props.ring } : null, props.style);
    return h('span', { className: cx('tc-avatar', props.square && 'tc-avatar-square'), style: style, 'aria-hidden': 'true' },
      props.square ? String(props.name || '?').charAt(0).toUpperCase() : initials(props.name),
      src ? h('img', { className: cx('tc-avatar-img', fadedSrc === src ? 'tc-fade-in' : !loadedAvatars[src] && 'tc-avatar-img-wait'), src: src, alt: '', loading: 'lazy', decoding: 'async', draggable: false, referrerPolicy: props.referrerPolicy,
        onLoad: function (e) { loadedAvatars[src] = true; if (e.currentTarget.classList.contains('tc-avatar-img-wait')) setFadedSrc(src); if (props.onLoad) props.onLoad(); },
        onError: function () { brokenAvatars[src] = true; failed(function (n) { return n + 1; }); } }) : null,
      props.decor || null,
      props.status ? h('span', { className: 'tc-presence tc-presence-' + props.status, style: { width: dot, height: dot, right: inset, bottom: inset } }) : null);
  }

  function NavItem(props) {
    var leading = props.avatar ? props.avatar : props.icon ? h(Icon, { name: props.icon, size: 16 }) : null;
    var trailing = props.trailing != null ? props.trailing
      : props.count ? h(CountBadge, { count: props.count, mention: props.mention })
        : props.unread ? h('span', { className: 'tc-dot', 'aria-label': 'Unread messages' })
          : props.muted ? h(Icon, { name: 'volume-x', size: 14, label: 'Muted' }) : null;
    var cls = cx('tc-nav', !props.active && props.unread && 'tc-nav-unread', !props.active && props.muted && 'tc-nav-muted', props.className);
    var inner = [leading, h('span', { key: 'l', className: 'tc-nav-label' }, props.label), trailing];
    var common = { className: cls, 'aria-current': props.active ? 'page' : undefined, onClick: props.onClick, onContextMenu: props.onContextMenu, title: props.title };
    return props.href
      ? h.apply(null, ['a', Object.assign({ href: props.href }, common)].concat(inner))
      : h.apply(null, ['button', Object.assign({ type: 'button' }, common)].concat(inner));
  }

  function renderText(text) {
    return text.split(/(@[A-Za-z0-9_-]+)/g).map(function (p, i) {
      if (p.charAt(0) === '@' && p.length > 1) return h('span', { key: i, className: 'tc-mention' }, p);
      return p;
    });
  }

  function Message(props) {
    var body = typeof props.children === 'string' ? h('p', { className: 'tc-msg-text' }, renderText(props.children)) : props.children;
    var author = typeof props.author === 'string' ? h('span', { className: 'tc-msg-author' }, props.author) : props.author;
    var time = h('time', { className: 'tc-msg-time' }, props.time);
    var actions = props.actions ? h('div', { className: 'tc-msg-actions' }, props.actions) : null;
    var reply = props.reply ? h('div', { className: 'tc-msg-reply' },
      h(Icon, { name: 'reply', size: 14 }), props.reply.avatar,
      props.reply.author ? h('span', { className: 'tc-msg-reply-author' }, props.reply.author) : null,
      props.reply.onJump
        ? h('button', { type: 'button', className: 'tc-msg-reply-text tc-msg-reply-jump', title: 'Go to the original message', onClick: props.reply.onJump }, props.reply.text)
        : h('span', { className: 'tc-msg-reply-text' }, props.reply.text)) : null;
    // Background as an inline style: it must win over the row rules of a MessageFill and of the app.
    var highlight = props.highlight ? { background: 'var(--selected)' } : null;
    function row(base, style) { return { className: cx(base, props.className), style: Object.assign({}, style, props.style, highlight), 'data-msg-id': props.msgId }; }
    if (props.compact) {
      // 8em basis: on a narrow screen the text wraps to the next line instead of squeezing next to the role and the channel.
      return h('article', row('cmsg'),
        time, author, props.meta, h('div', { style: { flex: '1 1 8em', minWidth: 0 } }, reply, body), actions);
    }
    if (props.continued) {
      return h('article', row('tc-msg tc-msg-cont'),
        h('span', { className: 'tc-msg-gutter' }, props.time), h('div', { className: 'tc-msg-body' }, body), actions);
    }
    return h('article', row('tc-msg', reply ? { flexDirection: 'column' } : null),
      reply,
      // Full row width as in a continued message: right-to-left text ends at the same edge in every row.
      h('div', { style: { display: 'flex', flex: 1, gap: 12, minWidth: 0 } },
        props.avatar,
        h('div', { className: 'tc-msg-body' }, h('div', { className: 'tc-msg-head' }, author, props.meta, time), body)),
      actions);
  }

  function MessageFill(props) {
    var image = props.image ? h('div', { className: 'tc-msg-fill-image', 'aria-hidden': 'true' }, props.image) : null;
    // The image comes after the rows: the first row stays :first-child, which hands its top margin to the fill.
    return h('div', { className: cx('tc-msg-fill', props.compact && 'tc-msg-fill-compact', props.mention && 'tc-msg-fill-mention', props.className), style: props.style },
      props.children, image);
  }

  // Reference new moon of 6 January 2000 at 18:14 UTC and mean synodic month: a few hours off at most.
  var SYNODIC_DAYS = 29.530588853, NEW_MOON_REF = Date.UTC(2000, 0, 6, 18, 14);
  var MOON_NAMES = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
  function moonPhase(date) {
    var t = date == null ? Date.now() : +date;
    var age = ((t - NEW_MOON_REF) / 864e5) % SYNODIC_DAYS;
    if (age < 0) age += SYNODIC_DAYS;
    return moonInfo(age / SYNODIC_DAYS);
  }
  function moonInfo(phase) {
    return { phase: phase, lit: (1 - Math.cos(2 * Math.PI * phase)) / 2, name: MOON_NAMES[Math.round(phase * 8) % 8] };
  }
  function moonPath(phase, r) {
    return litPath(Math.cos(2 * Math.PI * phase), phase < 0.5, r);
  }
  // Lit part of a disc of radius r: the limb on one side, then the terminator, a half ellipse k wide (1 at new moon, -1 at full moon).
  function litPath(k, waxing, r) {
    var edge = waxing ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
    return 'M' + r + ' 0A' + r + ' ' + r + ' 0 0 ' + (waxing ? 1 : 0) + ' ' + r + ' ' + 2 * r +
      'A' + (Math.abs(k) * r).toFixed(3) + ' ' + r + ' 0 0 ' + edge + ' ' + r + ' 0Z';
  }

  // One path for a list of ellipses [cx, cy, rx, ry, rotation]: where they overlap they merge into one shape of one tone.
  function blobs(list) {
    return list.map(function (e) {
      var a = (e[4] || 0) * Math.PI / 180, dx = +(e[2] * Math.cos(a)).toFixed(2), dy = +(e[2] * Math.sin(a)).toFixed(2);
      var arc = 'A' + e[2] + ' ' + e[3] + ' ' + (e[4] || 0) + ' 1 1 ';
      return 'M' + +(e[0] - dx).toFixed(2) + ' ' + +(e[1] - dy).toFixed(2) + arc + +(e[0] + dx).toFixed(2) + ' ' + +(e[1] + dy).toFixed(2) + arc + +(e[0] - dx).toFixed(2) + ' ' + +(e[1] - dy).toFixed(2) + 'Z';
    }).join('');
  }
  // One smooth closed path through a list of points x0, y0, x1, y1…: a coastline drawn by its capes and bays.
  function coast(p) {
    var n = p.length / 2, d = '';
    function at(i, c) { return p[((i + n) % n) * 2 + c]; }
    function f(v) { return +v.toFixed(2) + ' '; }
    for (var i = 0; i < n; i++) {
      d += (i ? '' : 'M' + f(at(0, 0)) + f(at(0, 1))) + 'C' + f(at(i, 0) + (at(i + 1, 0) - at(i - 1, 0)) / 6) + f(at(i, 1) + (at(i + 1, 1) - at(i - 1, 1)) / 6) +
        f(at(i + 1, 0) - (at(i + 2, 0) - at(i, 0)) / 6) + f(at(i + 1, 1) - (at(i + 2, 1) - at(i, 1)) / 6) + f(at(i + 1, 0)) + f(at(i + 1, 1));
    }
    return d + 'Z';
  }
  // Near side as seen from the north, in a disc of 20: x = 10 + 10 cos(lat) sin(lon), y = 10 - 10 sin(lat).
  // West: Sinus Roris, Imbrium, Procellarum, Insularum, Cognitum and Nubium as one sea. East: Serenitatis, Tranquillitatis and Fecunditatis.
  // Then Frigoris, Humorum, Nectaris and Crisium.
  var MARIA = coast([5.6, 2.2, 7.6, 2.5, 9.6, 3.4, 10.4, 5, 9.8, 6.6, 8.6, 7.3, 7.6, 7.4, 7.4, 8.4, 7.8, 9.4, 7.3, 10.6, 7.4, 11.6, 8.7, 12.2, 9.5, 13.4, 8.9, 14.9, 7.2, 15.3, 6, 14.4, 5.5, 13.2,
    5.3, 12.4, 4.4, 12.2, 3, 12.6, 1.7, 11.2, 1, 8.8, 1.2, 6.4, 2.2, 4.2, 3.8, 2.9]) +
    coast([12.4, 3.7, 13.9, 4.2, 14.6, 5.4, 14.7, 6.4, 15.9, 6.9, 17, 8, 17, 9, 17.9, 9.6, 18.6, 11.2, 18.1, 13, 17.2, 13.6, 16.6, 12.4, 16.5, 11, 16, 10.2, 15.2, 10.8, 14.3, 10.4, 13.2, 9.9,
      12.6, 8.8, 13.2, 7.7, 12.6, 7.2, 11.3, 6.6, 10.9, 5.5, 11.3, 4.3]) +
    coast([6, 2.2, 8, 1.55, 10.5, 1.4, 12.8, 1.75, 13.9, 2.5, 12.6, 2.5, 10.4, 2.05, 8.2, 2.15]) +
    blobs([[4.3, 14.2, 1.05, 1], [15.4, 12.5, 0.95, 1], [18, 7, 0.85, 1.3, 12]]);
  // Their deeper floors, painted a second time: the tone varies inside a sea instead of one flat patch.
  var DEEPS = coast([2.8, 4.4, 4.8, 3.9, 5.9, 5.6, 4.4, 8.6, 3.7, 11.2, 2.4, 11, 1.6, 8.6, 1.8, 6.2]) + coast([5.8, 3.6, 7.8, 3.2, 9.4, 4.4, 9.2, 6, 7.6, 6.6, 6, 6]) +
    coast([11.6, 5, 12.8, 4.2, 14, 5.2, 14, 6.6, 15.6, 7.4, 16.4, 8.6, 15.4, 9.8, 13.6, 9.2, 13.4, 7.4, 12, 6.6]) +
    blobs([[18, 7, 0.6, 1, 12], [17.5, 11.3, 0.7, 1.5, -12], [7.6, 13.6, 1.2, 0.95], [4.3, 14.2, 0.75, 0.7]]);
  // Bright southern highlands around Tycho, and the halos of Tycho and Copernicus.
  var HIGHLANDS = blobs([[9.8, 16.4, 4.4, 2.4], [8.6, 16.8, 1.3, 1.2], [6.6, 8.3, 1, 1]]);
  // Bright craters [cx, cy, r]: Tycho and Copernicus at every size, then Kepler, Aristarchus and Proclus on a large moon.
  var CRATERS = [[8.6, 16.8, 0.36], [6.6, 8.3, 0.32], [3.9, 8.6, 0.2], [3.3, 5.9, 0.24], [17, 7.3, 0.18]];
  // Rays of Tycho as thin wedges [tip x, tip y, width at the crater].
  var RAYS = [[13.8, 7.6, 0.6], [6.2, 10.6, 0.55], [10.2, 11.4, 0.45], [14.8, 14.6, 0.5], [4.2, 15.4, 0.45], [11.6, 19, 0.4]].map(function (x) {
    var dx = x[0] - 8.6, dy = x[1] - 16.8, n = x[2] / 2 / Math.sqrt(dx * dx + dy * dy), ox = +(-dy * n).toFixed(2), oy = +(dx * n).toFixed(2);
    return 'M' + +(8.6 + ox).toFixed(2) + ' ' + +(16.8 + oy).toFixed(2) + 'L' + x[0] + ' ' + x[1] + 'L' + +(8.6 - ox).toFixed(2) + ' ' + +(16.8 - oy).toFixed(2) + 'Z';
  }).join('');
  // Below this size the rays and the small craters are less than a pixel: they are left out.
  var MOON_FINE = 40;
  function Moon(props) {
    var size = props.size || 16, m = props.phase == null ? moonPhase(props.date) : moonInfo(props.phase), lit = moonPath(m.phase, 10);
    var label = props.label === true ? m.name + ', ' + Math.round(m.lit * 100) + '% lit' : props.label;
    var fine = size >= MOON_FINE, k = Math.cos(2 * Math.PI * m.phase), waxing = m.phase < 0.5;
    // The colons of useId do not work inside url(#…).
    var id = 'tc-moon-' + React.useId().replace(/[^\w-]/g, '');
    // Night falls slowly at the terminator: the dark side reaches a little into the lit side, blurred, fainter on a thin crescent. None on a full disc.
    var dusk = m.lit > 0.97 ? null : h('path', { className: 'tc-moon-dusk', d: litPath(-Math.min(1, k + 0.14), !waxing, 10), filter: 'url(#' + id + 'd)', opacity: Math.min(1, 0.25 + m.lit * 1.5).toFixed(2) });
    return h('svg', { className: cx('tc-moon', props.className), width: size, height: size, viewBox: '0 0 20 20', style: props.style,
      role: label ? 'img' : undefined, 'aria-label': label || undefined, 'aria-hidden': label ? undefined : 'true' },
      h('defs', null,
        h('linearGradient', { id: id + 'g', x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, className: 'tc-moon-top' }), h('stop', { offset: 1, className: 'tc-moon-bottom' })),
        h('radialGradient', { id: id + 'l', cx: 0.47, cy: 0.45, r: 0.56 }, h('stop', { offset: 0.62, className: 'tc-moon-limb', stopOpacity: 0 }), h('stop', { offset: 1, className: 'tc-moon-limb' })),
        h('clipPath', { id: id + 'c' }, h('path', { d: lit })),
        h('filter', { id: id + 'b', filterUnits: 'userSpaceOnUse', x: -2, y: -2, width: 24, height: 24 }, h('feGaussianBlur', { stdDeviation: 0.32 })),
        dusk ? h('filter', { id: id + 'd', filterUnits: 'userSpaceOnUse', x: -4, y: -4, width: 28, height: 28 }, h('feGaussianBlur', { stdDeviation: 1.1 })) : null),
      h('circle', { className: 'tc-moon-shade', cx: 10, cy: 10, r: 10 }),
      h('path', { className: 'tc-moon-lit', d: lit, fill: 'url(#' + id + 'g)' }),
      h('g', { clipPath: 'url(#' + id + 'c)' },
        h('g', { className: 'tc-moon-face' },
          h('g', { filter: 'url(#' + id + 'b)' },
            h('path', { className: 'tc-moon-maria', d: MARIA }),
            h('path', { className: 'tc-moon-maria', d: DEEPS, opacity: 0.6 }),
            h('path', { className: 'tc-moon-crater', d: HIGHLANDS, opacity: 0.5 }),
            fine ? h('path', { className: 'tc-moon-crater', d: RAYS }) : null),
          CRATERS.slice(0, fine ? 5 : 2).map(function (x, i) { return h('circle', { key: i, className: 'tc-moon-crater', cx: x[0], cy: x[1], r: x[2] }); })),
        dusk,
        h('circle', { cx: 10, cy: 10, r: 10, fill: 'url(#' + id + 'l)' })));
  }

  function DayDivider(props) {
    var d = props.date == null ? null : new Date(props.date);
    // The moon of that day's night, taken at 22:00 local time.
    var night = d && new Date(d.getFullYear(), d.getMonth(), d.getDate(), 22);
    return h('div', { className: 'tc-day', role: 'separator' }, night ? h(Moon, { date: night, size: 12 }) : null, props.children);
  }

  function Banner(props) {
    var tone = props.tone || 'info';
    return h('div', { className: cx('tc-banner', 'tc-banner-' + tone, props.className), role: tone === 'warning' ? 'status' : undefined },
      h('span', { className: 'tc-banner-icon', style: { display: 'inline-flex' } }, props.icon && typeof props.icon !== 'string' ? props.icon : h(Icon, { name: props.icon || (tone === 'warning' ? 'alert' : 'pin'), size: 16 })),
      h('span', { className: 'tc-banner-body' },
        props.title ? h('span', { className: 'tc-banner-title' }, props.title) : null,
        h('span', { className: 'tc-banner-text' }, props.children)),
      props.action || null,
      props.onDismiss ? h(IconButton, { icon: 'x', label: 'Dismiss', size: 28, iconSize: 14, onClick: props.onDismiss }) : null);
  }

  function SettingsSection(props) {
    return h('section', { className: cx('tc-section', props.className), 'aria-label': props.title },
      props.title || props.description || props.headerAside ? h('div', { className: 'tc-section-head', style: props.headerAside ? { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 } : null },
        h('div', { style: { flex: '1 1 240px' } },
          props.title ? h('h2', { className: 'tc-section-title' }, props.title) : null,
          props.description ? h('p', { className: 'tc-section-desc' }, props.description) : null),
        props.headerAside || null) : null,
      props.padded ? h('div', { className: 'tc-section-pad' }, props.children) : props.children);
  }

  function SettingRow(props) {
    var asLabel = props.asLabel !== false;
    return h(asLabel ? 'label' : 'div', { className: cx('tc-row', props.className) },
      h('span', { className: 'tc-row-text' },
        h('span', { className: 'tc-row-title' }, props.title, props.badge || null),
        props.description ? h('span', { className: 'tc-row-desc' }, props.description) : null),
      props.control);
  }

  function SaveBar(props) {
    return h('div', { className: 'tc-savebar', role: 'status' },
      h('span', { className: 'tc-savebar-text' }, props.children),
      h(Button, { variant: 'ghost', onClick: props.onDiscard }, props.discardLabel || 'Discard'),
      h(Button, { variant: 'primary', onClick: props.onSave }, props.saveLabel || 'Save changes'));
  }

  function Composer(props) {
    var internal = React.useState('');
    var value = props.value != null ? props.value : internal[0];
    var setValue = props.onChange || internal[1];
    var own = React.useRef(null), ref = props.inputRef || own;
    var id = React.useId(), hintId = id + '-hint', noteId = id + '-note';
    var blocked = props.canSend === false;
    var file = props.attachment;
    function send() {
      var text = value.trim();
      if (!text && !file || blocked) return;
      // Cleared before onSend: the view can put back a draft it set aside.
      setValue('');
      if (props.onSend) props.onSend(text);
    }
    React.useEffect(function () {
      var el = ref.current;
      if (!el) return;
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, 160) + 'px';
    }, [value]);
    var ctx = props.context;
    // Text key: the view recreates the context object on every render, the cursor would jump on every keystroke.
    React.useEffect(function () {
      var el = ref.current;
      if (!ctx || !el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }, [ctx ? [ctx.verb, ctx.author, ctx.text].join('\n') : '']);
    function focusInput(e) {
      // Menus and dialogs rendered in a portal bubble their React events up to here without being inside the composer.
      if (!e.currentTarget.contains(e.target) || e.target.closest('button,a,input,select,textarea,[role=menu],[role=menuitem]')) return;
      e.preventDefault();
      ref.current.focus();
    }
    function hasFiles(dt) { return !!props.onFiles && !!dt && Array.prototype.indexOf.call(dt.types, 'Files') >= 0; }
    function takeFiles(e, dt) {
      // A text paste or drop keeps its native behaviour: only files are taken.
      if (!props.onFiles || !dt || !dt.files || !dt.files.length) return;
      e.preventDefault();
      props.onFiles(dt.files);
    }
    return h('div', {
      className: 'tc-composer', onMouseDown: focusInput,
      onDragOver: function (e) { if (hasFiles(e.dataTransfer)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } },
      onDrop: function (e) { takeFiles(e, e.dataTransfer); }
    },
      props.status ? h('div', { className: 'tc-composer-context', role: 'status' },
        h(Spinner, { size: 14 }),
        h('span', { className: 'tc-composer-context-text' }, props.status)) : null,
      ctx ? h('div', { className: cx('tc-composer-context', ctx.note && 'tc-composer-context-noted') },
        h(Icon, { name: ctx.icon, size: 14 }),
        h('span', { className: 'tc-composer-context-text' },
          ctx.verb, ' ', h('strong', { style: { color: 'var(--text-2)', fontWeight: 600 } }, ctx.author), ' ', ctx.text),
        h(IconButton, { icon: 'x', label: ctx.cancelLabel, size: 24, iconSize: 13, onClick: props.onCancelContext })) : null,
      ctx && ctx.note ? h('div', { id: noteId, className: 'tc-composer-note' }, h(Icon, { name: 'info', size: 14 }), ctx.note) : null,
      file ? h('div', { className: 'tc-composer-file' },
        h(ComposerThumb, { key: file.preview || '', src: file.preview, icon: file.icon }),
        h('span', { className: 'tc-composer-file-text' },
          h('span', { className: 'tc-composer-file-name' }, file.name),
          file.note ? h('span', { className: 'tc-composer-file-note' }, file.note) : null),
        file.onRemove ? h(IconButton, { icon: 'x', label: 'Remove ' + file.name, size: 24, iconSize: 13, onClick: file.onRemove }) : null) : null,
      h('label', { htmlFor: id, className: 'tc-sr' }, props.label || 'Message'),
      h('textarea', {
        id: id, ref: ref, rows: 1, placeholder: props.placeholder, value: value, 'aria-describedby': [ctx && ctx.note ? noteId : '', props.hint ? hintId : ''].join(' ').trim() || undefined,
        onChange: function (e) { setValue(e.target.value); if (props.onTyping) props.onTyping(); },
        onPaste: function (e) { takeFiles(e, e.clipboardData); },
        onKeyDown: function (e) {
          if (props.onKeyDown) props.onKeyDown(e);
          if (e.defaultPrevented) return;
          // On a touch screen the keyboard has no Shift+Enter: Enter adds a line and Send sends.
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && !window.matchMedia('(pointer: coarse)').matches) { e.preventDefault(); send(); }
          if (e.key === 'Escape' && ctx && props.onCancelContext) props.onCancelContext();
        }
      }),
      h('div', { className: 'tc-composer-bar' },
        props.onEmoji ? h(IconButton, { icon: 'smile', label: 'Emoji', onClick: props.onEmoji }) : null,
        props.attachMenu || (props.onAttach ? h(IconButton, { icon: 'paperclip', label: 'Attach media', onClick: props.onAttach }) : null),
        props.hint ? h('span', { id: hintId, className: cx('tc-composer-hint', props.hintTone === 'warning' && 'tc-composer-hint-warning') },
          props.hintTone === 'warning' ? h(Icon, { name: 'alert', size: 14 }) : null, props.hint) : h('span', { style: { flex: 1 } }),
        props.aside || null,
        props.beforeSend || null,
        h('button', { type: 'button', className: 'tc-send', 'aria-label': 'Send message', disabled: !value.trim() && !file || blocked, onClick: send }, h(Icon, { name: 'send', size: 16 }))));
  }

  function ComposerThumb(props) {
    var broken = React.useState(false);
    if (props.src && !broken[0]) return h('img', { className: 'tc-composer-file-thumb', src: props.src, alt: '', onError: function () { broken[1](true); } });
    return h('span', { className: 'tc-composer-file-thumb' }, h(Icon, { name: props.icon || 'paperclip', size: 18 }));
  }

  function Skeleton(props) {
    return h('span', { className: cx('tc-skeleton', props.circle && 'tc-skeleton-circle'), style: { width: props.width, height: props.height || 12 }, 'aria-hidden': 'true' });
  }

  function Spinner(props) {
    var size = props.size || 16;
    return h('span', { className: 'tc-spinner', style: { width: size, height: size }, 'aria-hidden': props.label ? undefined : 'true', role: props.label ? 'img' : undefined, 'aria-label': props.label },
      h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round' },
        h('circle', { cx: 12, cy: 12, r: 9, opacity: 0.25 }), h('path', { d: 'M21 12a9 9 0 0 0-9-9' })));
  }

  var api = {
    Icon: Icon, Button: Button, IconButton: IconButton, TextField: TextField, Toolbar: Toolbar, Switch: Switch, Checkbox: Checkbox,
    SegmentedControl: SegmentedControl, Badge: Badge, CountBadge: CountBadge, Avatar: Avatar, NavItem: NavItem,
    Message: Message, MessageFill: MessageFill, DayDivider: DayDivider, Banner: Banner, SettingsSection: SettingsSection, SettingRow: SettingRow,
    SaveBar: SaveBar, Composer: Composer, Skeleton: Skeleton, Spinner: Spinner, Moon: Moon,
    avatarColor: avatarColor, moonPhase: moonPhase, moonNames: MOON_NAMES.slice(), iconNames: Object.keys(ICONS)
  };
  window.Torch = Object.assign(window.Torch || {}, api);
})();
