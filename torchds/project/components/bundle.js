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
    var fails = React.useState(0), failed = fails[1];
    var fade = React.useState(null), fadedSrc = fade[0], setFadedSrc = fade[1];
    var src = props.src && !brokenAvatars[props.src] ? props.src : null;
    // A picture on its way keeps the skeleton look, so the initials never flash between the skeleton and the picture.
    var wait = src && !loadedAvatars[src];
    var style = Object.assign({ width: size, height: size, background: src ? 'var(--selected)' : props.color || avatarColor(props.name), fontSize: Math.round(size * (props.square ? 0.45 : 0.36)), '--dot': dot + 'px' }, props.ring ? { '--presence-ring': props.ring } : null, props.style);
    return h('span', { className: cx('tc-avatar', props.square && 'tc-avatar-square'), style: style, 'aria-hidden': 'true' },
      src ? null : h('span', { className: fails[0] ? 'tc-fade-in' : undefined }, props.square ? String(props.name || '?').charAt(0).toUpperCase() : initials(props.name)),
      wait ? h('span', { className: 'tc-avatar-skel' }) : null,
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
  // Lit part of a disc of radius r: the limb on one side, then the terminator, a half ellipse k wide (1 at new moon, -1 at full moon).
  function litPath(k, waxing, r) {
    var edge = waxing ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
    return 'M' + r + ' 0A' + r + ' ' + r + ' 0 0 ' + (waxing ? 1 : 0) + ' ' + r + ' ' + 2 * r +
      'A' + (Math.abs(k) * r).toFixed(3) + ' ' + r + ' 0 0 ' + edge + ' ' + r + ' 0Z';
  }

  // Near side of the Moon, from "The Near Side of the Moon", NASA/GSFC/Arizona State University (Lunar Reconnaissance Orbiter), science.nasa.gov/resource/the-near-side-of-the-moon/.
  // The picture never paints: grey 128 is the highland level, darker is sea, brighter is ray or crater, and it only masks layers filled with moon-maria and moon-crater.
  var MOON_RELIEF = 'data:image/webp;base64,UklGRrImAABXRUJQVlA4IKYmAABQqgCdASoAAQABPqlEm0mmI6KhNRWegMAVCWkA2Muzbxk/j+CvoWBHtJ7LXZzwF8Xu0PAZ3Nc7P6a/ya/gLv9UX3UwvU9Evq/RukRlCL7ocFsubRa5I8x6qQ+NCmaiek0G3M+9hp6qQLhH4JFc6CakTxGVJ0EZJitJR3BRKikvXhE4gahEI3/r7Lnj+uOKTO4ZFrmgouGBVwEiea4hmFKq44HZSdp+ZXK4CMznlv8UTWR4t8rU2T23HZOzfnqXUgNVJFfb/oiHpQ/gYU96FCe1lxEwjNDkRcV0bZUgE8VOdoEjsZPDcSwhtken+dDwLmowbhEz61XVsHAb3sPbnrQXbCIluSFCW5asskzz0+/tX8uO+fEDLDkKQGcwGVcLcGPoWYSzMcDmAIGDvZ5P0NjkS42imFFut3D303wJ8k+LRUl3cQhxmn+g/qZP7jEnD8EXYFXPDPw+K/2w5e+QPS/tleVRJPzMXxmcYuBfajJq4Sn8qLf+jwLyuo5MObXf2OgxIC2i40ztE+HGwjMx9l1jIsi6+tKR/9WbOKqA/baGxoRkmp0CYF6gUDEDkv1d4w1w99bIsHrfxeAkv8XjiPwLGLSa//laxFCM7d2W4I3Wb63kWqglV7dkmh3xHAJr7izle7vo3XkQ43Dy55nn7OFXUnhzZydjL3V2SKIv5u+hYacKdOAuy2CYEIjvueTfsJDgw+Mj1iCPgOvYjplZw7uFcOGhwnXzaYBnmkfmjstT9W4WZ+ZpyMN9D4WJmq+tY0TkxI2Mb6ey8dAj4fE6NGWKQJHVwdQ8SnmUJfgBRXpPFV9IouHhdhVtYa052i4zNMhwNYp+HBtUP07DFKFxRJ82MypH41hUnvMktrQTYxInV743jEbtLgq2JadnxTVT8j3oSD6SRR1oysQe0Jy3ES1VN9e6u8cjrmgpU8GfN0qrImSy9pL4syrBkQwYvES9fe+hjjSpiFrByN3BJ5UCAmEzBUdohFJBbGOi6xrmMOiR5mVUwJYVhr6ScvsTzlSdZmpSpAsxKtqwpdq2DWceGOElDW1FtdUwbdUOQKXs324S7xVMjYh+s5agwu/wZNuvQz/aAvj6/RGscWCmahDQzbaDHDas4Oogdii7N+UGgidLnnyO9hhmyTMUcaIs6Bt0CbE55zZvPLDhna31txcajF7trlYltAmZjHhuDgnwmS6th/XvskasJE/7QgpZ47U9Hc3Hx52+PoXZToi9dpll7575ZAPRV560pLAQvesJQcPEUQyqxP1xjrfcxfltQ9SyKJN3Dy/FT2dSbMI3A1wfrVj/7arDYuZn23z8ytotfRVBu45QyGIPdvrjGx0dcenXq7DRKBJm1MRx7Zmg5DE/w+gl85i87p81ax0wvHs05toHt9IHavtEEhmYOfdGCcBt03rxdm8dVCOcUX1/sk7/JN9JgsR20ab+4xRZsYl97dU8hrlbu/hzI9yU+aXT/2Mh693YL4xExjZ0m1oTOBsXYhqOtxOt3phthB26GGSR/I9HciJ1U2j61HW583azHrd88qtxGJMc0UPWlkHpSoxA7cGs5pfMoJZek1sILhuln1ryqK8cB2inrm7W3sXlxdfvD9WKiM7iGlORv2EhcgT2PHZo94i4ASD2pKSUpsqiKqn7xci6mm/jnSV+WpM6VYrQd/WJa/0G+dPxn3dtmILSjOFHxWpbOk+JuXsdQOdktjvEnKVHKffE+WW/mDxrH2yCsyaF860MSBWPw+01xODlJqa6tQn1WRYVaa0yYeX0HF0qSC3JefEzSp29EHEFSmUcIk/GixmHQY8ayjal+UD8KvNEYx74ZXvwFfXSMQAA/v8qoU5ImallyASx8XUXiPYAaQ7swIracLek7VZau0H5fTNwrYpu+3iSiTL3UOeRlNl5qu9Sn2OBhNEJd5UPkQ0qrZlxhk8l7p5I/q1jpzYoS2YMI0FpB5nFkY5VPZL6hZRpKr6uRkxBKu1z0w9o7lGSaVBTil45L340d2WAtpoXXJouMcbAWXGm5wAKF2h8X7qL+R9MWbT+/qb4c0jA7hLpXtJCMMhsNUCiQlJFE0E9VJbKmJY6k2JaTqu4Qway2AzB4DTn98zkNEOAVUox3ipqXs5eLm96Dza7rKlB5p/+tJ7jlaFhCGRJqKzNiN9mENUVT8FlUK+MBA3TxPMG5Hu6jr6OsWXzNUX/Qj7ofgGByapCb7UWD6wk/kKDgv+EpTX6IlLXo+F/ux4QjSaIwZWfmbRg6CLsLbVM2c7+mBXzVAEdBQWNacG0ymyw6uX7RoTMtaUornrdfBVdccc6rvF/Gh0NYEj8fX1bSfocT7JEPrw9zcnoyCKCKUasWC37+Zx6xRLx2OKM/V2W1PhJHtHVYE55DvG8xEsylnqILIpOFdLEi1LbTM+VUkBcwj3XIQ7AfpZjtWG9MND+35BPAuiuW85ckp7K/OOH2aS1+TY4J9suz6sUd9mkJbKrHVnye2Y0ZeYMWcB/RZ8gy3iFuoYLWDFUsvLcF0srrRC26qjZqeLKhiN6CS1oA02ehYTArq9gnartBt25wTo73u+3ydsutW2EQrHC7+5HpxmcM++cyo+AxgtQLh7fxSh/06J/cV4IQXLGPwn5x0TuzSntXO2S8GdrdFhNV4a78J8B1Um/Xh6Lg1o6Ib+bXgd/yTpZOUbNzHocNl2w4p05jT9NrIx414doMwPdca7fXqlWmhDtvWuZOU7LIMOCDqYBGJslC+svqvpDLRHkX/FCT8ZSnrYuCrqe+0rhptTWf3AA2X9ddE1TEq8IR+qIADqoSjp+GKH31IHeGstlA5hZMycHuh/KC50KCqdEwxA6NooP2FII+JiqbGiH8Ulmv4tLNZ/VWf3TKoQBzHhS9ZqNzEMgNzzMcuwjOyqHaZseGKdyeO6yIGYKxe7+5KERz/mZsvL0+X+/6J3C5ADlPzajYAOeDpOQxzKFreoAc+MvfImKQmy17M7fjKhB7LPxxgnzojxc+oQVqzQBcHpOTifXLmrd5f7vCDsH2gW8vns6/rubvi5rnSBD9+FkLCpkpPbC6JkK3KQAAuQq8QZoasRXabDynNorEYLph6x01ftpU9bozp0LdzMWdCJ6mndpOR1uFiEzxsG3Ta8h4sHY2Hg44txYaf7s1ZlNWxYUi1YX9JnYekFw9VVbWAhhZL7zDIHK6QDiPnsl37/Takn3gLLwTu0oVp2Tr4SsqRyak8OJeQpQSFfsJNoyDzdwrdBH9SivF7wvJRAuBuQkOn9e23S+RNqTxqMS/2sL2W9DNbxkyRFZl3RN9uTpP0a5Y2UAd04cTa/no5GKrkBcibL2T7oH74v9lJeZqiR999BmhUf0Q7ikiqQU2QhHamVtgNWU1oV/IdP0gVmD4xxa5wkq0Tfel5Ls0I1cDfqfnG9YIrjxO1ikMJInHDUkaDjUlCbK/s6CFeJCSC/MsWYf4zpaGykSETErJD/uQVxL5nk1KUumJ+Ud5EDQPMLw+DGUObCmrO0sixkVlzbpL7aPNQBSVz+JFaYnQdOynkj0kB9A6FIQ7Q5lyjO3DKprvnpFXg/wlWo07rfwYqDCHePD/NyVazvAHNb/XeFNbNkLWbX8d0Q0vvqflEjI0ZfqoyBZJIIxfGk1KJCCOoPJOcUlXRO2rNIPLMZrUDCeLVkv4xpsldTojGWt02Q2e1fDXi+obnUJ1ownWbZtBbmwTi4FbbDXb6L00g8bw9F8DUStTPJUnyP781SWDef57Nroz/qtutjofEYSV7uz5nx7zB2MkHFhiBKXJPMjNIhusybFAnFfQEpq2/GKkseRf0tB1cM4G5R/wP2CIsbSBi6iET5YtVIr6psny5cjc36hbqvMHAnf/so8TgEts7/MwQFMQi1w4ferzv3qeB4YcBC8piDmCNs67gG2MVyYTdgucLsoDgSimqivHdNx0iP5QBvWYwuFXhZtFTlbN9nLaz3XxvQL0gRW/syhoHgHdrPlg8GpHbjiVoNFP/hELvI5dakWbLe1Xm7jwcY5tCQL4dpq8m1wgMasFtcl06eBQuu4Vy/SjiCHibSI0Je//xNDN6H9eczCxmg+RS5XvKeKrc4j2XfzHFQVv+X44hIG69feekPRh2V1gS4DqDmVNKXJ4KYQEdyUvxXlFwjibM/+BfkGX4nDcQwM2sX2Zx4MEtQzo5KuWcwd7cPXpSg7nmG0spWYrlUu61ocfnfGvrYsYKIzHdG+LolWsyOTbCuYEehNKk2MBib24xlpAdpgwqjZsfK1cGXBC8kCu3tQSXLAmeaPlogZQPjiXh5zlkh4N9wgpkZm3TpGEJJBUbPtp9eJwWQVa6gTFAw2wzW9GWcderkT9mkeb8cmNgMc5ApbODFLILddcveTdxUPKYZbIAgLzPGEjw6kQcrp8I60c8RGp47gWtiWoI03djasQHibIfDfa4wO4mUdgYZpVmfL04wzuf3StOlXO/HZ8iBzJQ7fUmMlvoBogXe1e4my+4SELSnZ7YK5HXC+Re76NRaVhdci8Fw/HRPOfA0MMwr/sDCtnBo7dZUGxjAn1h5ER0qGUZq2EsNDseukerhjPjLgdB/rdunoTlsaLbMOPGch8eDs7ENb//UALeC5s6vtabgzkAhFN4/25f2Pc/51+sCM/oiMckhrv5f80e3Dgzsr/pOcl7lDnfpJd88OnYIWZpn7dyo8jzQeHflrSU3N6vmghPktWer5iPeBIxrEy82osIHKgSICQCzQ90IIblkIwyv6ikHRHyKJ3bLDMJcZtyssnISqd3Rk/NQ/dxk/q74Oqg9kR+BI57zktzrxAoTzsiKcR0x5ihF+Tmk7UXqDLwn/8wkvAdjYD5+ffiIUmLlfq+J9FkQR1rfQb7/PwrvSp308N5MamaYGzRaRuKXXwWoo2eLSeC3YM+Lxc3d4Zu++9P+5BUVEfp2UejVyxJyn8+lYYLlXtsEExjjpTXG1CxTy9JHD7WUv4ZwvlUuaBTOo5cO+KsDYXfBK3UtST/y0KhxiEEDPNGzO+yHUBrcZq7wRsJrP3asVcfPXE1Ga8WW5qAXCrYME2Wz54eWFwtKh+PoqnKSdZFOESA3SQ2qQhXlrV60tpglUl76TxtiS1cX83IiYiF84N87bg1iX2vTLODBPTDy/vlVTZ4BlyezaTWDSSoLxn6iBY9m7aTW5DvUWV8O51RftcFgt9S+00HLTa1MmnMFtevPBmVeU3+TYN8h+4njmw7S8cvueGJXqt0XTTR7SeKDmGPaFpExgFNXwwHIbfnwBmMQqrjx4eD6fBm9Tg0ptfkI1Y7IEmJHr14uOo7gF5pH+b2gaWTcB1AIWog1TtKVe94fqA9PXO6LTNEJAFyq/jaPgw3wkCcNdeWyxU/epHJR6Q3OxqO3xJxAdBcuAvnDNHmtNlkwx7gwqHYuogsUhr1162Q+6j2s2yPkEwcbVKg4zh4vcUWt4G/d3FfQSR3JF108NpVzIfwv/pEgc3idf+yVXzmpjham6cDpX0CmjMnP8pwjNGLCEMgiFt4aroE9TcpOpkP/HJsNx9HWRexB6Ep33kHcPk72nc8ea1rWJGyqu9Hh3aDXd3WCmIi5h6iSut8oeuVMMm2StmREEQQX5HUphOes3wfsoqzuqmgGnZ87JO7RkDeGmL5nKn04nMUb1sooabRcFiNk6t4S5YSTyYGCUzuAPk6uThbzBYGHjT6KogwP2WVerZ0PoRPxf7T8nQ5PnrXiTSz+iwmJ/Pqf1NoZqHYEeEtaIACrADbbzy6+VTyBABotU6VE6S7j6HHtdT5WVt2kheTecKvVcwJwAbCD3lYP+L8vwFSdtV6kFHR8BOlPzn29oarlHTuDeU+mmBDIUAJnht5HoVEflO1P5xrofsDHtSJGP0JFH61iDnaP4VIXh1b0K2U7RjAtMAeljk7U3p16JDefiEXQ07gqS/EbKVtbFMN2aw9ewCX9LaZL/FufLNrSPKepaEitjCwt0ZLDc0X29RWZajJiGZyAl0jC+4gTD4pt6blT8CYjqtd1GKvGkVTzvY6i/7xSx0h8ezpFDv34KnkkR1iqVmgQZY7nhDoDTZ3LXV3/k+EB6BaOsc5udKxsSI64QzxmWvKKPATuVVPx0P4TYbBHMRzv4c+wSH+Z26UG8bxuogmxPqTDQyDkjb+EZ3NkgT2TfvXQPrN5atdLFaXN4BIfkYyYdRG5CZxh8AABXgxVJtkmhzR/AF5C8sXTmHQc2pW87wLCyLEH94qLLsgSr0G0Z3d9cDpvYYr3G+ufYBbxGK0y5pz+yBN9p47NkyyNIW+PzckU8uV2kvrP77MfJ6wRcCWez6sc4HlXB08gXbkeIPt1UomvZrIH6IGH38xA4hHdIzdw3cpajLGu71KUH3dLqI03CHaMnJ/pAwylKhUnGTlOhc2S15w9MKqplZM72DUY61m5ynv1JlHykXXnZ4MKPVIxqd3k3ZP5NINLVKvtfNG00LIIKuf465wKUWu6QN67IgYt0/s4NDKsX/6im3rWdhYJKqxWSmjl1ShywcHEBrW8Kpx9+fVsKukZkngQfYP7hlJTDZ/wB2/nkZqRr86Jikug95QVgUZY3+z2KOpjw7DZkaWK9OMac3eUy16Rh9de4LgHcDND3gSToNoBpBrSfzUXmiH8S8148ic2qvHbjY9pFe9jYo7EmNppjBUeojH8QXgkozjdVOq3AIxYSUrTjKecsPDbp/vAdVOxU207NdRPjmOL7XWoRGq5WB8pcyvmDpYzeOOiuAfAaJT3h42OR8MIpdpndcxJH5A5dDEpS4IEudRA2KelkMbYUlUl8YJpn4GUXemlPcWoAJWpFNGdNukiSMfj6rWGNZC71V/iKvljtiiagqvTpJY7yiJScNl4njkcaP3OITUn9pQtr+3eMOkG+xeNu/hQRzzWfESkTg/SJj19C05iuDVHsh/3qi+ba7xfx7dRUjCfvzBWqPm/Ee6K67XeNt9x7SPMFdh0KqNJ4zGWR65VCaywVWj0UXLn9Stn/cEk/9/E3A6naLRNE/OTQP7w2PNdZWV8yHT4ddgw8XUYriTdDH9GOb1emlEjH9l3SsRNnEgNRFztC8C5FbeoGTGOqakpH/BXSxDiy4+mEjt8lbkf8R9x/yT3BJq5KbXjOEc5UwgYLXGgOw9tsaTEphCqnl6T0m30J/PMyOuy+b8mN2iuofiPbCl06J7BDUXO6HTpLtc8hkdIQTVdILHowkCJuGzvWqsoBLHqWAcqPsKQpGjgVOL2KKXWvZq3KPsVIC6kghzfc5LaY/BFZVOHh3sE4wvl+JrhbzUFU69R7R/1hLNckx96YNgbK3GH6wjiUKjs0c+r7AONemq/asaDc+24RtaTPY08W6KnlatEWQspMDfe7MrvY82KUZ1LOhevXr3ojb4Mk2GKzF+mZ+16PHhXYZPm/FTIrY8GxqqJhVXWwFwQYTjPLpwAq/gItwR2uCjs+L5GQ+DHURqcSKkDUkD8z5TehYVGY3TBd97Aae1I+M2o+uWMU/qmkqJYOl0Z6OIIcffJO30j2oqDErXnpHxHzp2bXBRf5oWkhMC2h2TIVRka8SRLWBIAAUKLWZol04PvGeytwvouiJyaSmzb9hNqaL3yO1KwSp0bCQ82mVjazaEYj2OSf+h8CJXiNeeASjSbOYsG1780B6UTieoxa2uOCGpozK97JNZA6zij/tU+FI1xB2T83vKqdNelj4D5Q1Jw9j2VhcGmixlfckoScSQp265eLwJpXJj4w01L/I15SCJ/FDxCjUYs8ptl3Z5jeg8+kz4Xj5h57PXBG9f2dBG8vUw+mY5l2PqDsx5HEX2D6NJ0lIE+iaM11KrxPAcpe/7aic8DiCXnZOSugKbrOJc8KwlMx6HTYnCUn4e3ztuzJWEy+ytkeMsImxWR8i7WJZWTMqXhCwjXYrFfC+lRIh7RCFa44+thU1ArqXPH8oY0OnPvGzvIeGQOgjrA2PU1cGE8zml6gQLpB4MWWd7IBbv4ebJYYdqB7jYOzJDFjOdKouyg8OtZ5U2f/SmQls9PsKPcAfD3FEipey7wDy5jF8dQrQv4ffok9WfzXXKHzEUhFlh3uhUosARlJ2M9ZZ9d7V8NX77Q6K5p4mstEy8IgtIFzEHgCdKNBkRqisv4uz0xw2K5S5KMhnoIq04r6nH8l6U6b1R8u980VJYMKyf6PtoG/hoArQ1/tO1IhE+XLyGVw6y4QXt8jiLYOBv8KEDDrul7RwOd+OZbykUqCml0933CJGXGFbEkViHmo+/hbW8OqgBEyFXci2VItJRN0n1lTDXrE3FD7x5L9xvvdYoDesbSXHHUM6tfjru5cY8BRJvhIuat28L2oWFOouWqYzjiGsDrOtu5MmXy4gSC5eTOullhkBn8JOjhN61p4iXLf9IEHbt9rW3fpsQLeQ00edh0e8nMD/QDHvl5FJWTr3FZVptvfo/WwnACCB22ZkPtO12BXtB85cTsWS38DX2Iy42RG885EQYXVXc0lq8kJo/1is5DUm9J3m+059i7sJKpUpExz0LR+Ibtwr48X/0YzWSSrRUhjxpRhqaQYjREAb3ijRbN8gwkSD4x+VAVkR//C8LNNHDEFEKW6UqlqexWi/yWpV02NZRizGyQ59DapJ9xKtb+t2SiTGxEI+tnk6zEtlhYBXjwG9BkkuDzlVUh4/fnoBEm4I5FK2ube8EZTBpUZ9sq2kLxPQjCD9M6u3fTohK6AcqlKyAIwBzRh5l6uWhjPq5/uoiN6dnNUi1mvxYSzQPW1wjFjaePLAcuRj4l4JlxA9nBikh83X854OX81x/f2cYtNvU+V69D4S8wBgKd1RJ4T6YVpBVYWVWnhq3DQ8RPo2rGBczWWUNyKIe2Uif/Dj60m6ifE8Lb9mbopgISCCOtTaNlxdIpzDW4QiUI/oh+NsngKnG8VE4opjOFqia66iHHj3d2OUKiyTckPzNnC5Vcugoy285/LmrNU3Q3v40qoHZdZHPJAE7dUGngLLx2vLwnRCj4128RRVwzIvb0i2TXVmUjATUKnFSf+FrpC/opEHpL6XROo/OIetE6cfGZispx5bPltZ0VUHIj+LHx7/OmiZOQzEtubpxmG3c4iR7jb7fpjLw+JHpo9rSOEgoDhVqNpUNGxqGHFXHOjDx57EGn52uaBg+X3JNt7q+xUMSzSwK7D5O3CYeiMMY9sFauJnbleKU5JNU0qitY+ahI2DjmqBuC3O6rS5mfiLp5DkDH1OkaXvYq8LBJ3UGkw49VUgrsR4QBPRNwe3X4CDbubn22iy7iDscwMJZ8eQ/GaPBjKQATPHSurtSN8nD2ygweW55unSKg25adFbeeOJJuM3c53dsKk1p2IWo4E9JlBECu4KPBSddiraymkK6dXgqTD5ukFGQRq8xZbXT49W1V0PQTv050ts62ddhyW+wz5nnPBevUxAS209TN0ECfqrH//B2tv54BLQGavi7VHkhDyhsl5wGbSrUf0ObLPBga8n/VHKnefMUURwEREutFvPTriZFVcTrDS1AVqiLpDswax4TKwMLzE2BPsOMu7lRguyqZC5a7s9vVUQ+QsO+V+GhpSLQKpsmESZxvffXp4KEfK/I8Y5vRLMFkaAue5Phkv0ISJrXjCVRMyWS9PN6dB3NzAD6+txdDRhcaK/52sFMNnww+CEL2VXpI0+s/74xwkt3e9UtVZGHB0Ytbws5uBmV08Lgd0h/aSDPyE+VAqUP3Mt5ByQoFNVKF2NMZb2t4Pf9mUsvPOZ724wpW2HvvWKyh/tQ9vJZja2HaZDkXG3BPN8yfG9A/e9sgihtA1lGEx9X+KunuOQIi3PSR5WSJ8ySZUOQbgHPi8MD4HpP24fv5y80bJedXBcZybBOAHZcxcCJIROlMYJzo26Cd29lr0zI5gWLC6+i2dsCKO6TDynXXPsJ7ZaVX7fHUUg8RalaTXghK7YlQsfi6cXSSo5rXv302QZDjLQ4TsrIXtXjyv3QjYNyoqt0/DDPwkemARGjdDCb6GzmDBLy8gVeuFHo3zrGQ1nwiSsjxp9WQfRBEFj4udkrT89/bB7ZhsdKf7YnI029wrRdgEVaHuY4NnU5I+UWlrql8r1QBDYHNtpWVNzVRaOZbC058mmRZAI9EGSPSI2Ne0Eea/3XAgZnWBrjPBUey4mTi3SpwjfI/T5vXABBaZsIT9vspvBAKAmxAlBzwqGynTiKBorHr4I6QAjoJcLzRQdLyfMKOUeYsbspUR9CFC9Em6LOIHJBA16aUFzfPnd5sVYcVDB/3sNgaUAB5FUC97tZi5Jt6SmLmJS0LBuV0n5iSRymQ9RkqGIRO1C4BKtak0yKI1/KzFpycg8VAB1FE0AfsguZMQwKGZL5IyYun7wW4mrE1hY1l1wZbGtVURIlpjZQR9FfNwbyD7JKiBaO1nHxlZl8EO+1QF5MgkUrDXzZqmo0BiZ4hbIMB5Syn91QGV9Xnl+D1bBrJUpnti/fEr0FMQdLkfVtX2DF903vGLmVXNqoY/CteyPYKpt/Vm+l61n+CKJhQ/oCqcIpGIg6Bz98I/PuBIQ4bX2cJKtPAqOnRp+l1UZp+ZwPJUzS54bdF3tWgwwMFFvMtMhM/RwceyIZYli8w5bguhRKY9YcUp9wSdLOJ/pCLxAYepDYWnk7H1MZhxl+ruDMB7dPMwuoztwxDY6Eh8GZdUB8FrKwFVC0POn1T0MQ+te6t3Er1jQ1HdbmT7lO6MDlZHqyODG5CvZ6XPauOBSYjREL8bfxsXT/WGJ/fhrC74ELURt67ndX2nsvt1JPZ++g/JIWcdtfTfFxF0XfteKCnnDelUaWc7Q/yhaZOxnEVrTdhSKBpxk9ZFfKePkOadNZjBZTkesf/s0856uX8ZbjkGxonYzfnLoz3u/G/NR9u7zGXujMy9g4LbJXUtponA9WgzazZRukl9btdwJgTkT0age+cQbRHNPdI4lm+v+suyNsYxmt5OI9VnjD2+ccBBXDaMyr98pWVoSzEWxnIWu/CuZWWybJZznitFHjXpYRyvfzB4VRc2HDbuGctdeH83LjYRjzfbCHzsymmV7qV08y3mAaGqmsJTVr1WsBJEz3XYrz7iO6A6qBn/vrMLThtgcgM25X+8HLlk0q9cyF5FI0idMJeVwo4zSWG+j9kkdeDxybXqg+7x6/+p9U/gZPWYSiqQaVt5XTn7RR6u9IEe5N6r2ILsfyD/v+efOzBc9Ff+u2e/+cq+sP8wDdbJNtnCjxN5lBfvbpeJhtDzlRlQGFTaftzEoTAhefloR7K2JQcrukiSfeEcq+2V1R5zB2Qti2Wm4nCMmriaDa9STLHpf/Ehe4wWNbj03x/6YpvqcvmIjWdkMKySP3WLgnRP6XaN9BnnbPQvphzWfshbjDXYCrkV2y/cqyUUZi+iwk4hvc5av3dd0wR5AggP6I/9VjH85OOGmYaxuCSwRN64t3fAuDN6yPImZIdIN4fY8cF6FXGxycjIgMaqNsX7EWWsQftjItFr6DfW3j6SKGHYc4bYzDjf7fV7akq/upZJmufjbsqNcONQDDHMdDlH7z6mNzsq/9IGq9kOEJ19KeHQCKSbRvONIc+2yyUO3U4Ac7WEPOSrhGXuIdgrbWgwbReXlPxn3Lu388hP8HjaMR9YImuP8XeD0nCNS7chnRxZzkBfPV2rsTimvlJO2vbogWLSqT0qRtWeiqOmtnLn9TjG1Nl6aD1345qmMsZHIlnKP8Shkkji4d8kmI4PiOAOjXnTRPw4zYw2ooqfLVY338oxaWhKTRmnovPwcRZNhjogCA9e4wPK2stDxZVHzet4tZWWkfCq2qCOCsWreJ3jqX0NIruquYFkjW94xdl2At0+gDRQJCzBFhVmFijFUYnN9KlvLbHs6+U+6IrCSztBS6PRLta5aFCRXkl4deCj1eHw6o1qErHGnxIb7/EAX1BOfv9Ra3IRZCspH4PV6G6o8UafTDntqglj5/VJDns6g/lCY4nY5kCdq8ADaGjDhlZceAzb/B7RIBzjcBmWvm8hhA/xixLFubRtj7f6UfjKGYLBZdtNgDJMW/7lvu4te12GA+Q0pwOGb/LWivxKqh6DR/+mutziTdlPgUs+cmMjFyBJTgNmm5jyLIGo0UqhQkwpEjsQFgDUGsnQgZLAb8MM+aKQd7XoShUFc9HISBAsC6SlXQ4ISr3SkNXfDch5EdWGz3VscV6Wzc/C1j+fkFPvaBxkMiGkP2r4l8tFQeBVhpdryfo0YkDEwVQRWOCTkM4r3lb5BzyfxcfSOqjrbJ0XeX2CYPo+tTLLjK5OBdwvsRCPfIZK7BD8tg43FQ3nqb0M/MB2kBzGboEt4Rc7F0kSpSlR1CmnLqm0y4ayy53wGcswxPiO8iEfTI2VEZNe5BFFyKmyRY6qGdm4+u6nSBcnkFwspL1o0pSH+ApFZwSwkKAWtgaIIc5b4powJ1jMbkNUzyGDDQCxl+WqrxUxwhdQvLukTt03sbSYPLkfXeQiBIHVDOjB3RMyB2s2muMDqIyV5ngwROD7Luh8/iJBYjweL2kZ9jTiQHeS0haB4lhtEaXFqosHRAdToWtu34ab9xeWvgW/0IilSApoNJcf5G+lQ1bBF6wICymDX5euUWVxzjtw2Go39/lW67MDtDs2EPv7ObBxRQHsZxSo2XTGyB2kM+LfTK+7+d39HfLenYE6iWuLyOOGdd4hFZeyeKIgIT99RromH02Cx+9cs0F3YKTYpQONDXE4TWCby+t58lh252MjQgqLx0Eews06qbib938G27KYqakO++vKOkv1TjxBWFR2Uvwvhnyvr2La+OpEHdmPuzmcj3dgusR6Ij+yKeA0A1JtTgi66mt6G4HRsj89+4x109skBxvf+hB1Q6AzVkBq8HSIRUdFxkAKPnqgm94Dv61yvqkuocmKEjY2CeASaglBwHcj0cLf4kz34fqec8yl8Tc5mcCeCXGBNDhmUzOg/ZORaBOygqzIpUuLMkz6cETpKsG+lxQKrrx5qIXA1vIRBvSPSoTlRpdqUWVAGsC864W1CQu9fY9/HkxE18oETyrouON/CAYxrnXXBAgzoCRPgf3H6tniOlDQcW0fhsYA0HxqzmxEcT33YgZv/wvWqSDAwXVgrn/suAyUUQV3sriMg0ziCFocCLWI8QcexaLCoTy8F97idmR2GOrFfTgsXo9YfcrUDb7VQfNN9jRtrV7jw/k+MkVbREpoq/nkaiO9exSRX8vMkC7aZwBSclwH5GEXlqsAAAA=';
  // The same picture for a small moon, blurred and with more contrast: the fine one turns to speckle under MOON_FINE.
  var MOON_RELIEF_SMALL = 'data:image/webp;base64,UklGRrgCAABXRUJQVlA4IKwCAABQDACdASowADAAPok2lkglIyIhONksAKARCWkAFGn0n+Gv2hHCJS3wZSHArSoM9rwHNc0d8zhsQXFn90M5yqQQXl+7jhlRqLG5ZI0UrqFy3KcVg4kj75gtL9ipNKWtFBAHIK5b2zSe4VCQ+AD+/3wh/5lxXSt4waKU/Gwm4zZFsah+K/QaipWAPg+UHVsP2LXl547x6/lwUlnICvt7oDHRnNQ0Bky9bmkByBM7WqZFRRQLRysvXjepuFh3/GGvlR/B6WDJdW/+C+j91bwkfA1/K2PjfYCWhDNVhYdYaWXVX9PXPaqE4N6bzgyYZCVK/4RLDevHzQgwXGK34YkugY22D8HR8Gpz8s60b4V0wOVgBAVk3/gv0iMsAWyL3W7VYT8ke5c7rNL8B3yPaT1YTYNql7/lk7dNi0wVlypdjgoBJPPvrjIWz269PLsomLHBtIQn2QIYDGS3lgB8K1BwyCYPhm6LBBqHF31AZCcCM52cboSrEDMd4x8R/g5kpO2SUgxnX9B1mHtAVepppimmWad7gggH6lnIkuSyEUM6xqgMIdsSZHuLELA2u4X9Z4zlpqmuEKepJnrsFLt5iu2hf/JXcC9ilqQEhWb0Gui4fO4rWZbtWHV4FiM/fK4xVMnTi10REGgnEpKh70MdrAtZmQiCNeQVX6KGZup+n/873wN51XvZy+RXMIA6T7JhQwC82zAkS+RqiicV/mFx54VSPc4rMdWA1x9Ta9ZQhU1KNPLFDL9AoNG2YFarVEKLf3T/Xk7Fm6D67cL9xCnO1y3I8F8+VNxd5V0qA3u6vUAKwGybjn5HBNtB4QjRDZ+Y6xgoxuaIakN1qENEKPH0xv3uyB23mOWMxeWlbU5aMYspv229pVLDF17b2S3iSME/e+12FEaeKbDjJMPEfG4uAAA=';
  var MOON_FINE = 40, MOON_DEFS = 'tc-moon-defs';
  // Markup of the picture and of the three luminance masks a transfer table cuts from it, under the id prefix p: seas (s), their deeper floors (d), bright ground (b).
  function moonMasks(p, href) {
    function cut(id, values) {
      return '<filter id="' + p + id + 'f" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feComponentTransfer><feFuncR type="table" tableValues="' + values +
        '"/><feFuncG type="table" tableValues="' + values + '"/><feFuncB type="table" tableValues="' + values + '"/></feComponentTransfer></filter>' +
        '<mask id="' + p + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" mask-type="luminance"><use href="#' + p + 'i" filter="url(#' + p + id + 'f)"/></mask>';
    }
    return '<image id="' + p + 'i" href="' + href + '" width="20" height="20" preserveAspectRatio="none"/>' + cut('s', '1 0 0') + cut('d', '1 0 0 0 0') + cut('b', '0 0 1');
  }
  // One svg per tree holds the masks every moon of that tree points to: url(#id) does not cross a shadow root, and a moon then carries no picture of its own.
  function moonDefs(el) {
    if (!el) return;
    var root = el.getRootNode(), at = root.body || root;
    if (at.querySelector('#' + MOON_DEFS)) return;
    var svg = el.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = MOON_DEFS;
    svg.setAttribute('aria-hidden', 'true');
    // Zero size, not display:none: Chrome resolves no mask inside a svg that is not rendered.
    svg.setAttribute('width', 0); svg.setAttribute('height', 0);
    svg.style.position = 'absolute';
    svg.innerHTML = '<defs>' + moonMasks('tc-moon-L', MOON_RELIEF) + moonMasks('tc-moon-S', MOON_RELIEF_SMALL) + '</defs>';
    at.appendChild(svg);
  }

  function Moon(props) {
    var size = props.size || 16, m = props.phase == null ? moonPhase(props.date) : moonInfo(props.phase);
    var label = props.label === true ? m.name + ', ' + Math.round(m.lit * 100) + '% lit' : props.label;
    var k = Math.cos(2 * Math.PI * m.phase), waxing = m.phase < 0.5, own = !!props.standalone;
    // The colons of useId do not work inside url(#…).
    var id = 'tc-moon-' + React.useId().replace(/[^\w-]/g, '');
    // standalone: the masks are in the moon itself, for a moon serialized out of the page such as the tab icon.
    var p = own ? id + 'p' : size >= MOON_FINE ? 'tc-moon-L' : 'tc-moon-S';
    // The night is one veil over the whole moon, cut by a mask: its dark side, and a blurred band at three quarters of the veil that reaches a little into the lit side. Two painted layers would darken where they overlap.
    var night = m.lit > 0.995 ? null : h('mask', { id: id + 'n', maskUnits: 'userSpaceOnUse', x: -1, y: -1, width: 22, height: 22 },
      h('path', { d: litPath(-Math.min(1, k + 0.14), !waxing, 10), fill: '#fff', opacity: 0.75, filter: 'url(#' + id + 'd)' }),
      h('path', { d: litPath(-k, !waxing, 10), fill: '#fff' }),
      // The veil goes past the dark limb: on the edge of the disc, two antialiased edges let a thread of the lit side through.
      h('path', { d: 'M10 0A10 10 0 0 ' + (waxing ? 0 : 1) + ' 10 20V21A11 11 0 0 ' + (waxing ? 1 : 0) + ' 10 -1Z', fill: '#fff' }));
    // A ref runs at commit like a layout effect, so the masks are there before the first paint, and it does not warn in a server render. Without them a moon is covered by its seas.
    return h('svg', { ref: own ? undefined : moonDefs, className: cx('tc-moon', props.className), width: size, height: size, viewBox: '0 0 20 20', style: props.style,
      role: label ? 'img' : undefined, 'aria-label': label || undefined, 'aria-hidden': label ? undefined : 'true' },
      h('defs', null,
        h('linearGradient', { id: id + 'g', x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, className: 'tc-moon-top' }), h('stop', { offset: 1, className: 'tc-moon-bottom' })),
        h('radialGradient', { id: id + 'l', cx: 0.47, cy: 0.45, r: 0.56 }, h('stop', { offset: 0.62, className: 'tc-moon-limb', stopOpacity: 0 }), h('stop', { offset: 1, className: 'tc-moon-limb' })),
        h('mask', { id: id + 'c', maskUnits: 'userSpaceOnUse', x: -1, y: -1, width: 22, height: 22 }, h('circle', { cx: 10, cy: 10, r: 10, fill: '#fff' })),
        night ? h('filter', { id: id + 'd', filterUnits: 'userSpaceOnUse', x: -4, y: -4, width: 28, height: 28 }, h('feGaussianBlur', { stdDeviation: 1.1 })) : null,
        night),
      own ? h('defs', { dangerouslySetInnerHTML: { __html: moonMasks(p, MOON_RELIEF_SMALL) } }) : null,
      // A mask, not a clip: the disc is cut once its layers are composed. A clip cuts each layer on its own, and the lit side would show at the edge under the night.
      h('g', { mask: 'url(#' + id + 'c)' },
        h('rect', { width: 20, height: 20, fill: 'url(#' + id + 'g)' }),
        h('g', { className: 'tc-moon-face' },
          h('rect', { className: 'tc-moon-maria', width: 20, height: 20, mask: 'url(#' + p + 's)' }),
          h('rect', { className: 'tc-moon-maria', width: 20, height: 20, mask: 'url(#' + p + 'd)', opacity: 0.6 }),
          h('rect', { className: 'tc-moon-crater', width: 20, height: 20, mask: 'url(#' + p + 'b)' })),
        h('rect', { width: 20, height: 20, fill: 'url(#' + id + 'l)' }),
        night ? h('rect', { className: 'tc-moon-night', x: -1, y: -1, width: 22, height: 22, mask: 'url(#' + id + 'n)' }) : null));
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
