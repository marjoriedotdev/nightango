// -- Seasonal decorations ------------------------------------------------------

var BAT_PATH = 'M22 5 21 1.5 23 3.5h2l2-2L26 5c6-3 14-4 22 1-3 .5-6 1-8 4-2-2-6-2-8 1-2-1-5 0-6 3q-2 4-4 0c-1-3-4-4-6-3-2-3-6-3-8-1-2-3-5-3.5-8-4 8-5 16-4 22-1z';
var HEART_PATH = 'M6 10.5C2.5 8 0 5.8 0 3.2 0 1.4 1.4 0 3.1 0 4.3 0 5.4.7 6 1.7 6.6.7 7.7 0 8.9 0 10.6 0 12 1.4 12 3.2c0 2.6-2.5 4.8-6 7.3z';
var SNOWFLAKE_PATH = 'M6 0v12M.8 3l10.4 6M.8 9l10.4-6M4.6 1 6 2.2 7.4 1M4.6 11 6 9.8 7.4 11';
var STAR_PATH = 'M6 0C6.4 3.6 8.4 5.6 12 6 8.4 6.4 6.4 8.4 6 12 5.6 8.4 3.6 6.4 0 6 3.6 5.6 5.6 3.6 6 0z';
var FIR_STEMS_PATH = 'M97 3Q66 5 38 21M71 9.6Q66 20 56 29';
var FIR_NEEDLES_PATH = 'M93.9 3.2l-4.1 -2.4M93.9 3.2l-3.6 3.1M89.6 3.7l-4.3 -2.9M89.6 3.7l-3.5 3.9M85 4.3l-5 -2.5M85 4.3l-4 3.9M80.8 5l-5.1 -3M80.8 5l-3.6 4.6M76.6 5.9l-5.7 -2.4M76.6 5.9l-4.1 4.6M72.1 7l-5.7 -2.8M72.1 7l-3.6 5.2M67.9 8.1l-6 -2.1M67.9 8.1l-3.9 5M63.8 9.4l-5.9 -2.5M63.8 9.4l-3.2 5.5M59.7 10.9l-6 -1.7M59.7 10.9l-3.5 5.2M55.4 12.5l-5.7 -2M55.4 12.5l-2.7 5.4M51.3 14.3l-5.7 -1.2M51.3 14.3l-2.9 5M47.3 16.1l-5.2 -1.5M47.3 16.1l-2.1 5M43.6 17.9l-5 -.7M43.6 17.9l-2.3 4.5M39.7 20.1l-4.6 -1M39.7 20.1l-1.6 4.4M38 21l-4.4 2.5M68.6 14l-4.4 1.9M68.6 14l.4 4.8M66.2 17.7l-5.2 1.2M66.2 17.7l.5 5.3M63.5 21.2l-5.2 1.4M63.5 21.2l-.4 5.3M60.6 24.5l-4.9 .5M60.6 24.5l-.2 4.9M57.5 27.6l-4.1 .6M57.5 27.6l-.8 4.1M56 29l-3.2 2.9';
// Bulbs of the string of lights as [x, y] of their socket on the wire.
var LIGHT_BULBS = [[15, 9.8], [30, 13], [45, 11.8], [75, 11.2], [90, 12.8], [105, 10.7], [135, 9.1], [150, 9.5], [165, 6.1]];
var COSTUMES = {
  halloween: ['hat', 'ears', 'horns', 'bat', 'pumpkin', null],
  winter: ['beanie', 'earmuffs', 'ushanka', 'snow', 'crown', null],
  christmas: ['santa', 'antlers', 'elf', 'bow', 'lights', null]
};

/**
 * Returns the costume a member wears during a season, the same on every screen.
 * @param {string} season Season with costumes.
 * @param {string} name Member.
 */
function costumeOf(season, name) {
  var s = String(name || ''), n = 7, list = COSTUMES[season];
  for (var i = 0; i < s.length; i++) n = (n * 33 + s.charCodeAt(i)) >>> 0;
  return list[n % list.length];
}

// Costumes as layers of [paint, path], drawn in the box of the avatar: its disc is the circle of radius 50 around 50 50.
// Subpaths of a layer that overlap run in the same direction: opposite directions would cut a hole where they meet.
var COSTUME_ART = {
  hat: [['cast', 'M5.1 36Q47.3 37.3 85.3 19Q46 31.4 5.1 36Z'],
    ['hat', 'M-12.2 31.5C2.3 18.2 21.1 10.1 40.6 6C60.2 1.8 80.6 1.6 99.3 7.8C86.3 18.8 65.4 26.3 45.8 30.4C26.3 34.6 4.1 36.2-12.2 31.5ZM15.1 20.6C19.5 7.4 22-9.5 22-23.8C22.1-33 27-39.2 34-39.6C41.1-40.1 47.1-40.4 53.8-37.7C48.1-36 43.7-32.5 40.6-27.8C49.2-16.3 60.4-2.3 69.9 9Q44.4 23.6 15.1 20.6Z'],
    ['accent', 'M15.1 20.6Q44.4 23.6 69.9 9C67.6 6.4 65.2 3.4 63 .4Q42.1 12.8 18.3 9.9C17.4 13.6 16.5 17.3 15.1 20.6Z'],
    ['brass', 'M32.2 9.6L46.7 8L48.7 20L34.3 21.7ZM36.1 12.5L37 18.2L45 17.3L44.1 11.6Z'],
    ['shade', 'M40.6-27.8C49.2-16.3 60.4-2.3 69.9 9Q62.6 13.2 54.1 16.2C52.2 2.5 44.9-12.3 34-25.3C36.6-27.4 38.5-27.9 40.6-27.8ZM53.8-37.7C48.1-36 43.7-32.5 40.6-27.8C37.5-28.1 34.6-27.1 32.5-25C34.8-31.1 41.9-36.2 53.8-37.7ZM99.3 7.8C86.3 18.8 65.4 26.3 45.8 30.4C26.3 34.6 4.1 36.2-12.2 31.5C5.4 32.4 25.3 30.2 44.9 26C64.5 21.9 83.6 15.8 99.3 7.8Z'],
    ['line', 'M26.8-20.7C30.1-19.4 33.2-19.6 35.9-21M26.3-13.5C29-12.6 31.5-12.9 33.8-14'],
    ['light', 'M18.5 14.8C21.4 1.9 23.6-11.9 24-24.2C24.2-30.4 26.4-34.5 30.6-36.7C27.7-33.2 27.1-29 27.1-23.9C27.2-11.6 26 1.9 23.7 15.1ZM-12.2 31.5C2.3 18.2 21.1 10.1 40.6 6C25.3 10.9 6.8 19.8-6.2 30.9Z']],
  ears: [['skin', 'M7.3 24C4.5 8 6.5-11 12-21.5Q13.6-24.4 16.4-22.4C26.5-16.5 36-8.4 42 .6Q30.4 18.1 7.3 24ZM92.7 24C95.5 8 93.5-11 88-21.5Q86.4-24.4 83.6-22.4C73.5-16.5 64-8.4 58 .6Q69.6 18.1 92.7 24Z'],
    ['ears', 'M12.6 15.5C11 4.5 12.3-7 15.6-14.6C22.5-10.6 29.5-4.8 34.8 2Q26 12.6 12.6 15.5ZM87.4 15.5C89 4.5 87.7-7 84.4-14.6C77.5-10.6 70.5-4.8 65.2 2Q74 12.6 87.4 15.5Z'],
    ['shade', 'M12.6 15.5C12 11 12 7 12.4 3C17 8 23.5 10.5 31.5 9Q22.5 13.8 12.6 15.5ZM87.4 15.5C88 11 88 7 87.6 3C83 8 76.5 10.5 68.5 9Q77.5 13.8 87.4 15.5ZM83.6-22.4C86.4-24.4 88-21.5 88-21.5C93.5-11 95.5 8 92.7 24C92.4 8 90.4-8 85-19Z'],
    ['rim', 'M7.3 24C4.5 8 6.5-11 12-21.5Q13.6-24.4 16.4-22.4C26.5-16.5 36-8.4 42 .6M92.7 24C95.5 8 93.5-11 88-21.5Q86.4-24.4 83.6-22.4C73.5-16.5 64-8.4 58 .6'],
    ['light', 'M8.2 17C6.8 5 8.4-9.5 12.6-19.6C10.2-8 9.8 5 10.6 16.4ZM83.6-22.4C74.5-17 65.5-9.5 59.5-1.4C67-8.5 75.5-14.6 84.6-19.6Z']],
  horns: [['horns', 'M11.6 18C-1.5 7 1-16 16-31C13.5-17 22-6 37 1.7Q27 13.5 11.6 18ZM88.4 18C101.5 7 99-16 84-31C86.5-17 78-6 63 1.7Q73 13.5 88.4 18Z'],
    ['shade', 'M16-31C13.5-17 22-6 37 1.7Q33.5 6 29 9.5C19 2 12.5-12 16-31ZM84-31C86.5-17 78-6 63 1.7Q66.5 6 71 9.5C81 2 87.5-12 84-31Z'],
    ['line', 'M8 9.5C13 9.8 19 7 24.6 1.4M4.8 1.5C9.5 1.5 14.5-1 18.6-5.5M4-7C7.5-7.5 11.5-9.5 14.6-13M92 9.5C87 9.8 81 7 75.4 1.4M95.2 1.5C90.5 1.5 85.5-1 81.4-5.5M96-7C92.5-7.5 88.5-9.5 85.4-13'],
    ['rim', 'M11.6 18C-1.5 7 1-16 16-31C13.5-17 22-6 37 1.7M88.4 18C101.5 7 99-16 84-31C86.5-17 78-6 63 1.7'],
    ['light', 'M9 12C1.5 3.5 3.5-12 12.6-24.6C7-12 7 1 12.6 11ZM91 12C98.5 3.5 96.5-12 87.4-24.6C93-12 93 1 87.4 11Z']],
  bat: [['cast', 'M30 9Q50 2 70 9Q50 7 30 9Z'],
    ['hat', 'M45-9C40-15 33-20.5 26-22.5C17-20.5 6-15.5-3-9C3.5-9.5 8-6.5 10-1C15-4.5 21-2.5 24 4C28.5-.5 35 .5 38 7C40 2.5 43 1 46.5 1.5ZM55-9C60-15 67-20.5 74-22.5C83-20.5 94-15.5 103-9C96.5-9.5 92-6.5 90-1C85-4.5 79-2.5 76 4C71.5-.5 65 .5 62 7C60 2.5 57 1 53.5 1.5Z'],
    ['shade', 'M45-9C40-15 33-20.5 26-22.5L10-1C15-4.5 21-2.5 24 4C28.5-.5 35 .5 38 7C40 2.5 43 1 46.5 1.5ZM55-9C60-15 67-20.5 74-22.5L90-1C85-4.5 79-2.5 76 4C71.5-.5 65 .5 62 7C60 2.5 57 1 53.5 1.5Z'],
    ['line', 'M26-22.5L10-1M26-22.5L24 4M26-22.5L38 7M74-22.5L90-1M74-22.5L76 4M74-22.5L62 7'],
    ['hat', 'M50 4.5C44.5 4.5 42.5-1 43.5-7C42-10 42-14 43.6-17.5L42.6-28.5L48-22C49.3-22.4 50.7-22.4 52-22L57.4-28.5L56.4-17.5C58-14 58-10 56.5-7C57.5-1 55.5 4.5 50 4.5Z'],
    ['brass', 'M45.8-15.2A1.5 1.5 0 1 1 48.8-15.2A1.5 1.5 0 1 1 45.8-15.2ZM54.2-15.2A1.5 1.5 0 1 0 51.2-15.2A1.5 1.5 0 1 0 54.2-15.2Z'],
    ['light', 'M-3-9C6-15.5 17-20.5 26-22.5C18-19 9-14.5 2.5-9.6ZM103-9C94-15.5 83-20.5 74-22.5C82-19 91-14.5 97.5-9.6ZM43.9-19L43.2-26.6L46.5-22.6Z']],
  pumpkin: [['cast', 'M4.3 37.5Q46.1-2.7 97.4 24.4Q48.1 11.1 4.3 37.5Z'],
    ['pumpkin', 'M4.3 37.5C-4.9 15.5 11-7.9 44.7-12.6C78.4-17.4 100.1 .8 97.4 24.4L89.7 18.3L83.4 21.6L75.5 13.3L69.4 18L61.6 11L55.7 17.1L48.1 11.5L42.4 19L35 14.8L29.5 23.6L22.3 20.8L16.9 30.9L10 29.5L4.3 37.5Z'],
    ['shade', 'M53.7-13.5C75-12.8 87.2 2.6 88.9 21.6L97.4 24.4C100.1 .8 78.4-17.4 53.7-13.5ZM44.7-12.6C53.6-6.8 59 2.5 60.4 12.4L72.1 16.8C69.9 1 61.1-10.9 49.7-13.1Z'],
    ['line', 'M39.8-11.7C28.4-6.3 24.3 7.4 26.5 23.2M35.9-10.8C15.6-4.5 8 13.7 11.7 32.4M49.7-13.1C62.1-11 69.9 1 72.1 16.8M53.7-13.3C75-12.8 87.2 2.6 88.9 21.6M44.7-12.6L48.2 12.1'],
    ['light', 'M9 27.7C4.8 12.2 16.7-3.6 32.1-9.2C19.9-2.1 11.7 11.2 13.8 26ZM29.7 16.8C28.1 5.9 31.8-3.7 39-9.8C34.1-2 32.9 7.2 34.1 16.1Z'],
    ['stem', 'M37.2-8.5C39.3-14.9 38.5-20.8 34.2-26.3L43-32.1C46-24.9 49.5-18.3 54-10.9Q45.6-6.2 37.2-8.5Z'],
    ['shade', 'M43-32.1C46-24.9 49.5-18.3 54-10.9Q50.3-8.7 46.4-7.8C45.3-15.7 43.2-23.5 39.3-29.6Z'],
    ['vine', 'M51.4-15.6C57-25.5 69.2-25.2 68.3-17C67.7-11.4 59.6-11.7 60.9-16.5']],
  beanie: [['cast', 'M3.4 34.3Q44.2 8.4 90.5 22.1Q45.3 16.8 3.4 34.3Z'],
    ['knit', 'M3 24.3C-.7-1.5 18.2-11.2 41-14.4C63.7-17.6 84.5-13.4 88.1 12.3Z'],
    ['pattern', 'M12.3 13.9L12.3 5.6L20.4 4.9L22.5-3.1L30.6-1.5L34.9-8.6L42.3-4.9L48.4-10.5L54.4-4.8L61.8-8.6L66-1.5L74-3.1L76.3 4.9'],
    ['accent', 'M.6 21.6Q42.2-5.5 89.7 9.1C92.8 12.7 93.4 18.2 90.5 22.1Q44.2 8.4 3.4 34.3C-.5 31.3-1.5 25.9 .6 21.6Z'],
    ['pompom', 'M50.1-17.6A3.8 3.8-8 0 1 47.2-12.1A3.8 3.8-8 0 1 41.6-9.4A3.8 3.8-8 0 1 35.5-10.5A3.8 3.8-8 0 1 31.3-14.9A3.8 3.8-8 0 1 30.4-21.1A3.8 3.8-8 0 1 33.3-26.5A3.8 3.8-8 0 1 38.9-29.2A3.8 3.8-8 0 1 45-28.2A3.8 3.8-8 0 1 49.2-23.7A3.8 3.8-8 0 1 50.1-17.6Z'],
    ['shade', 'M87.5 7.9C83.5-13.3 63.7-17.6 41-14.4C57.2-13.6 71.8-6.6 75.6 5.8ZM3.4 34.3Q44.2 8.4 90.5 22.1C91.2 21.2 91.7 20.2 91.9 19.2Q43.8 5.9 1.2 31.9C1.7 32.8 2.5 33.7 3.4 34.3ZM47.6-26.1A10 10-8 0 1 33.5-11.9A15 15-8 0 0 47.6-26.1Z'],
    ['line', 'M16.6 13.3C15.2 3.4 23.8-6.9 34.2-12M30 8.4C28.8-.5 32.7-8.2 38.1-13M43.7 4.9L41.6-9.4M57.7 4.5C56.5-4.4 50.6-10.7 44.1-13.8M72 5.5C70.6-4.4 59.5-11.9 48.1-14M9.3 18.4L11.2 27.8M17.8 14.2L19.6 23.8M26.4 10.9L28 20.6M35.1 8.4L36.6 18.1M43.9 6.7L45.3 16.5M52.9 5.9L54.1 15.7M61.9 5.9L63 15.7M71.1 6.7L72 16.4M80.4 8.4L81.1 18'],
    ['light', 'M7.2 18.2C6.4 5.6 15.1-4.7 28.4-10C19.4-2.7 13.6 6.6 13.3 15.3Z']],
  earmuffs: [['cast', 'M-5.5 53A10 13.5 0 1 1 14.5 53A10 13.5 0 1 1-5.5 53Z'],
    ['knit', 'M-5.9 46.1A56 56 0 0 1 105.9 46.1L100.4 46.5A50.5 50.5 0 0 0-.4 46.5Z'],
    ['muff', 'M10.6 56.8A4.4 4.4 0 0 1 7.9 63.3A3.7 3.7 0 0 1 3.2 67A3.4 3.4 0 0 1-2.2 67A3.7 3.7 0 0 1-6.9 63.3A4.4 4.4 0 0 1-9.6 56.8A4.7 4.7 0 0 1-9.6 49.2A4.4 4.4 0 0 1-6.9 42.7A3.7 3.7 0 0 1-2.2 39A3.4 3.4 0 0 1 3.2 39A3.7 3.7 0 0 1 7.9 42.7A4.4 4.4 0 0 1 10.6 49.2A4.7 4.7 0 0 1 10.6 56.8ZM89.4 56.8A4.4 4.4 0 0 0 92.1 63.3A3.7 3.7 0 0 0 96.8 67A3.4 3.4 0 0 0 102.2 67A3.7 3.7 0 0 0 106.9 63.3A4.4 4.4 0 0 0 109.6 56.8A4.7 4.7 0 0 0 109.6 49.2A4.4 4.4 0 0 0 106.9 42.7A3.7 3.7 0 0 0 102.2 39A3.4 3.4 0 0 0 96.8 39A3.7 3.7 0 0 0 92.1 42.7A4.4 4.4 0 0 0 89.4 49.2A4.7 4.7 0 0 0 89.4 56.8Z'],
    ['knit', 'M-3 38.5C-9.5 40-13 46.5-13 53C-13 59.5-9.5 66-3 67.5C-7.5 63.5-9.5 58.5-9.5 53C-9.5 47.5-7.5 42.5-3 38.5ZM103 38.5C109.5 40 113 46.5 113 53C113 59.5 109.5 66 103 67.5C107.5 63.5 109.5 58.5 109.5 53C109.5 47.5 107.5 42.5 103 38.5Z'],
    ['accent', 'M-6.9 47A57 57 0 0 1-3.6 30.5L3.2 33A49.8 49.8 0 0 0 .3 47.4ZM106.9 47A57 57 0 0 0 103.6 30.5L96.8 33A49.8 49.8 0 0 1 99.7 47.4Z'],
    ['shade', 'M103 38.5C109.5 40 113 46.5 113 53C113 59.5 109.5 66 103 67.5C107.5 63.5 109.5 58.5 109.5 53C109.5 47.5 107.5 42.5 103 38.5ZM98.5 67.4C104 64 107.5 59 108.5 53C110 60 106 66.5 100 67.5ZM1.5 67.4C7 64 10.5 59 11 53C12 60 7.5 66.5 1.5 67.4ZM50-2.4A52.4 52.4 0 0 1 102.3 46.3L100.4 46.5A50.5 50.5 0 0 0 50-.5Z'],
    ['light', 'M-1.2 29.3A55.2 55.2 0 0 1 67.1-2.5L66.6-1.2A53.8 53.8 0 0 0 .1 29.8ZM-12 51C-11.6 46-9.2 42.3-5.5 40.5C-8.5 43.5-10.3 47-10.8 51Z']],
  ushanka: [['cast', 'M4.2 34.2Q48.1 3.1 96 27.8Q49 15 4.2 34.2Z'],
    ['muff', 'M7.3 22A7.2 7.2 0 0 1 11.7 32.7A6.8 6.8 0 0 1 12.9 43.6A6.9 6.9 0 0 1 12.2 54.7A6.1 6.1 0 0 1 8.9 64A5.1 5.1 0 0 1 3.3 70A4.2 4.2 0 0 1-3.4 68.8A5.5 5.5 0 0 1-8 61.1A10.6 10.6 0 0 1-8.2 44.1A11.6 11.6 0 0 1-4.4 25.8A7.7 7.7 0 0 1 7.3 22Z'],
    ['muff', 'M91.1 16.1A7.2 7.2 0 0 0 88.3 27.3A6.8 6.8 0 0 0 88.7 38.3A6.9 6.9 0 0 0 90.8 49.2A6.1 6.1 0 0 0 95.5 57.9A5.1 5.1 0 0 0 101.8 63.1A4.2 4.2 0 0 0 108.3 61A5.5 5.5 0 0 0 111.7 52.7A10.6 10.6 0 0 0 109.6 35.9A11.6 11.6 0 0 0 103.3 18.3A7.7 7.7 0 0 0 91.1 16.1Z'],
    ['knit', 'M-5.8 19.9C-12 32.3-12.8 49.4-9.1 59.2C-6.7 65.6-.5 67.2 3.2 62.9C7.6 54 8 36.9 5.7 19.1Z'],
    ['knit', 'M103.9 12.2C111.7 23.7 114.9 40.5 112.6 50.7C111.1 57.4 105.2 59.8 100.9 56.1C95.4 47.9 92.6 31 92.3 13Z'],
    ['knit', 'M3.6 25.2C.2 5.4 8-11.2 26.8-15.5Q46.5-19.9 66.7-18.3C85.8-16.6 95.9-1.3 95.3 18.8Q47.6-3.9 3.6 25.2Z'],
    ['line', 'M46.6-18.4L47.8-1.9M26.8-15.5C33-11.9 39.3-8.9 47.3-8.9C55.2-10.1 61-13.9 66.7-18.3'],
    ['muff', 'M4.9 22.1A10 10 0 0 1 16.9 11.2A8.9 8.9 0 0 1 29.1 3.7A8.1 8.1 0 0 1 41.5-.6A7.9 7.9 0 0 1 54.2-1.4A8.1 8.1 0 0 1 67 1A8.9 8.9 0 0 1 80.2 6.8A10 10 0 0 1 93.5 15.9A7.5 7.5 0 0 1 96 27.8A9.2 9.2 0 0 1 82.4 21.9A8.6 8.6 0 0 1 68.9 18.2A8.3 8.3 0 0 1 55.7 16.9A8.1 8.1 0 0 1 42.6 17.8A8.3 8.3 0 0 1 29.6 21A8.6 8.6 0 0 1 16.8 26.4A9.2 9.2 0 0 1 4.2 34.2A7.5 7.5 0 0 1 4.9 22.1Z'],
    ['accent', 'M44.1 9.4A4.4 4.4 0 1 1 52.9 8.7A4.4 4.4 0 1 1 44.1 9.4Z'],
    ['shade', 'M66.7-18.3C85.8-16.6 95.9-1.3 95.3 18.8L90 14.2C87.9-.7 79.1-12.1 66.7-18.3ZM96 27.8Q48.1 3.1 4.2 34.2L4.9 30.5Q47.8-1.5 94.7 24.3ZM103.9 12.2C111.7 23.7 114.9 40.5 112.6 50.7C111.1 57.4 105.2 59.8 100.9 56.1C107.5 50 108.3 31.9 103.9 12.2Z'],
    ['light', 'M6.9 16C6 3 13.2-8.5 27-12.5C17.4-5.8 11.1 4.6 11.8 14.6ZM-7.4 26C-10.7 36.3-10.9 48.3-7.9 57.1C-8.9 47.2-8.7 36.1-6 25.9Z']],
  snow: [['cast', 'M4 30Q50 0 96 28Q50 14 4 30Z'],
    ['ice', 'M12 24L16.5 45L21 23ZM79 22L83.5 41L88 24ZM66 17L69 29L72 19Z'],
    ['light', 'M14 25L16.5 40L17 25ZM81 23L83.5 37L83.6 23Z'],
    ['pompom', 'M4 30C0 17 7 5 18 3C22-8 36-15 49-12.6C59-17 74-11 78-2C90 0 99 13 96 27Q95 35 89.6 31Q85 24 78 25Q72 23 66 19Q59 14 53 16.6Q48.6 22 43.6 18Q36 12 30 17Q26.6 25 20 24Q14 22 12.6 28Q11 36 6.6 33.6Q4 32.6 4 30Z'],
    ['shade', 'M96 27Q95 35 89.6 31Q85 24 78 25Q72 23 66 19Q59 14 53 16.6Q48.6 22 43.6 18Q36 12 30 17Q26.6 25 20 24Q14 22 12.6 28Q11 36 6.6 33.6Q4 32.6 4 30C8 28 10 24 14 20C22 17 28 9 36 8C44 7 50 12 58 10C68 8 74 16 84 18C90 19 94 22 96 27ZM78-2C90 0 99 13 96 27C94 14 86 5 75 4Z'],
    ['line', 'M18 3C22 2 26 3.6 29 7M49-12.6C54-12 58-9.6 60-6M78-2C74-2.6 71-1.6 69 .6'],
    ['light', 'M9 14C10 9 14 6 19 5.6C15 8 12.6 11 12 15ZM26-4C31-9 39-11.6 46-10.6C39-9.6 33-6.6 29-2.6ZM57-11C62-11.6 68-9.6 72-6C67-8 62-9 58-8.6Z']],
  crown: [['cast', 'M12.2 24.3Q47.5-8.9 87.9 17.7Q48.3 1.1 12.2 24.3Z'],
    ['ice', 'M42 .6L39.6-12.9L44.9-37.8L54.5-14.2L54.5-.5ZM25.5 6.7L20.6-2.6L19.7-22.2L32.7-7.5L35.6 2.6ZM61.1 .4L62.2-10.1L72.5-26.8L75-7.4L71.8 2.6ZM12.9 16.9L7.4 12.1L3.2-1.2L15.7 4.8L19.8 10.9ZM78.2 5.8L81.1-.9L92.4-9L90.5 4.8L86 10.5Z'],
    ['shade', 'M48.3 .1L44.9-37.8L54.5-14.2L54.5-.5ZM30.6 4.6L19.7-22.2L32.7-7.5L35.6 2.6ZM66.4 1.5L72.5-26.8L75-7.4L71.8 2.6ZM16.3 13.9L3.2-1.2L15.7 4.8L19.8 10.9ZM82.1 8.2L92.4-9L90.5 4.8L86 10.5Z'],
    ['light', 'M43.4-3.3L41.7-13.1L44.3-30.9L44.7-12.6ZM25.9 3.4L22.4-3.3L20.8-17L24.9-3.7ZM63.2-2.1L64.1-9.7L70.4-21.9L66.5-8.5ZM12.6 14.5L8.7 11.1L4.9 2.1L10.6 9.9ZM80.3 4.7L82.4-.1L89.8-6.4L84.1 1.5Z'],
    ['knit', 'M10.5 15.4Q46.6-18.9 88.2 8.6L88.5 18.1Q47.5-8.9 11.8 24.8Z'],
    ['accent', 'M47.8-4.9L53.9 .6L48.9 7L42.8 1.6Z'],
    ['pompom', 'M27.7 7.7A2.1 2.1 0 1 1 31.9 7.3A2.1 2.1 0 1 1 27.7 7.7ZM65.6 4.4A2.1 2.1 0 1 1 69.8 4A2.1 2.1 0 1 1 65.6 4.4ZM15.4 16.6A1.7 1.7 0 1 1 18.8 16.3A1.7 1.7 0 1 1 15.4 16.6ZM80.1 10.9A1.7 1.7 0 1 1 83.5 10.6A1.7 1.7 0 1 1 80.1 10.9Z'],
    ['light', 'M12.5 16.3Q46.8-16.9 86.2 9.8L86.4 11.4Q47-14.5 12.7 17.8Z']],
  santa: [['cast', 'M2.8 36Q42.7 8.6 89.5 20.7Q44.2 17 2.8 36Z'],
    ['felt', 'M3.7 23.6C-2.1-3.8 7.8-27.9 29.2-33.7C44.7-37.4 61.5-34.3 73.6-23.2C75.5-21.5 76.8-19.7 77.6-17.8C70.1-20.6 62-20.1 55.6-16C67.5-12 79.3-2.9 84.5 9.4Z'],
    ['shade', 'M55.6-16C67.5-12 79.3-2.9 84.5 9.4L72.6 8.4C68.9-1.1 60.8-9.8 47-12.9C49.7-14.9 52.6-16 55.6-16ZM77.6-17.8C70.1-20.6 62-20.1 55.6-16C52.1-15.7 49.3-14.5 47-12.9C51.6-21.4 64.1-25.6 73.6-23.2Z'],
    ['fur', 'M-2.6 24A7.4 7.4-10 0 1 6.9 18A7.2 7.2-10 0 1 16.7 13A7.1 7.1-10 0 1 26.6 9.1A7 7-10 0 1 36.9 6.2A7 7-10 0 1 47.3 4.4A7 7-10 0 1 58 3.6A7.1 7.1-10 0 1 68.7 3.9A7.2 7.2-10 0 1 79.6 5.2A7.4 7.4-10 0 1 90.6 7.6A7.6 7.6-10 0 1 87.2 20.8A6.7 6.7-10 0 1 77.3 18.7A6.4 6.4-10 0 1 67.6 17.4A6.2 6.2-10 0 1 58.2 17.2A6.1 6.1-10 0 1 49 17.9A6.1 6.1-10 0 1 39.9 19.5A6.1 6.1-10 0 1 31 22A6.2 6.2-10 0 1 22.3 25.4A6.4 6.4-10 0 1 13.7 29.9A6.7 6.7-10 0 1 5.1 35.3A7.6 7.6-10 0 1-2.6 24ZM87.2-17.9A3.4 3.4-10 0 1 85.5-12.6A3.4 3.4-10 0 1 81-9.4A3.4 3.4-10 0 1 75.4-9.4A3.4 3.4-10 0 1 70.8-12.7A3.4 3.4-10 0 1 69.1-17.9A3.4 3.4-10 0 1 70.8-23.2A3.4 3.4-10 0 1 75.3-26.5A3.4 3.4-10 0 1 80.9-26.4A3.4 3.4-10 0 1 85.4-23.2A3.4 3.4-10 0 1 87.2-17.9Z'],
    ['shade', 'M.6 34.8Q42.7 8.6 91.2 18.9C90.6 21.1 88.8 22.4 86.8 22.4Q43.4 12.6 6 36.6C4.1 37.4 2 36.7 .6 34.8ZM85-23.7A9 9-10 0 1 71.7-11.5A13.5 13.5-10 0 0 85-23.7Z'],
    ['line', 'M47-12.9C41.6-12 37.5-9.2 34.7-5.2'],
    ['light', 'M7.7 14.8C5.6-3.1 13-21.7 28-28.9C18.4-19.6 13.7-3.5 14.4 12.1Z']],
  antlers: [['antler', 'M26.3 10.8C22.9-1.6 8.5-10.5 7.7-30.9A1.8 1.8 0 0 1 11.3-31.1C13.5-13.5 29.1-6.4 35.7 7.2A5 5 0 0 1 26.3 10.8ZM25.2-2.9C27.9-9.4 33.6-14.3 38-18A1.4 1.4 0 0 1 40-16C36.4-11.7 32.1-6.6 30.8-1.1A3 3 0 0 1 25.2-2.9ZM17.5-9.4C12.4-10.8 6.2-12.4 .6-18A1.3 1.3 0 0 1 2.4-20C7.8-15.6 13.6-15.2 18.5-14.6A2.7 2.7 0 0 1 17.5-9.4ZM8.9-23C11.5-27.2 16-31.2 20.8-34A1.2 1.2 0 0 1 22.2-32C18-28.8 14.5-24.8 13.1-21A2.3 2.3 0 0 1 8.9-23ZM73.7 10.8C77.1-1.6 91.5-10.5 92.3-30.9A1.8 1.8 0 0 0 88.7-31.1C86.5-13.5 70.9-6.4 64.3 7.2A5 5 0 0 0 73.7 10.8ZM74.8-2.9C72.1-9.4 66.4-14.3 62-18A1.4 1.4 0 0 0 60-16C63.6-11.7 67.9-6.6 69.2-1.1A3 3 0 0 0 74.8-2.9ZM82.5-9.4C87.6-10.8 93.8-12.4 99.4-18A1.3 1.3 0 0 0 97.6-20C92.2-15.6 86.4-15.2 81.5-14.6A2.7 2.7 0 0 0 82.5-9.4ZM91.1-23C88.5-27.2 84-31.2 79.2-34A1.2 1.2 0 0 0 77.8-32C82-28.8 85.5-24.8 86.9-21A2.3 2.3 0 0 0 91.1-23Z'],
    ['shade', 'M31.4 8.8C27.7-2 13.5-10.4 11.3-28.9A.5 .5 0 0 1 12.3-29.1C15.3-11.6 30.3-4 35.4 7.2A2.2 2.2 0 0 1 31.4 8.8ZM68.6 8.8C72.3-2 86.5-10.4 88.7-28.9A.5 .5 0 0 0 87.7-29.1C84.7-11.6 69.7-4 64.6 7.2A2.2 2.2 0 0 0 68.6 8.8Z'],
    ['light', 'M27 7.5C21.9-4.4 7.7-11.7 7.6-29A.4 .4 0 0 1 8.4-29C8.7-12.3 23.3-5.6 29 6.5A1.1 1.1 0 0 1 27 7.5ZM73 7.5C78.1-4.4 92.3-11.7 92.4-29A.4 .4 0 0 0 91.6-29C91.3-12.3 76.7-5.6 71 6.5A1.1 1.1 0 0 0 73 7.5Z'],
    ['pine', 'M70 9C67 2 68.5-5 74-9.5C74.5-6.5 76-5.5 78.5-6.5C77-3.5 77.5-1.5 80-.5C77 1.5 76.5 3.5 78 6.5C74.5 6 72 7 70 9ZM68.5 9.5C63 5.5 56 5.5 50.5 9.5C53.5 10 54.5 11.5 53.5 14C56.5 12.5 58.5 13 59.5 15.5C61.5 12.5 63.5 12 66.5 13.5C66 11.5 66.6 10.3 68.5 9.5Z'],
    ['line', 'M70.5 8C71 3 72.5-2 74-6M67.5 10C63 8.5 58 8.6 54 10'],
    ['felt', 'M64.4 12.5A3.6 3.6 0 1 1 71.6 12.5A3.6 3.6 0 1 1 64.4 12.5ZM70.3 13.5A3.2 3.2 0 1 1 76.7 13.5A3.2 3.2 0 1 1 70.3 13.5ZM67.6 17.5A3.2 3.2 0 1 1 74 17.5A3.2 3.2 0 1 1 67.6 17.5Z'],
    ['light', 'M65.9 11.4A1 1 0 1 1 67.9 11.4A1 1 0 1 1 65.9 11.4ZM71.7 12.5A.9 .9 0 1 1 73.5 12.5A.9 .9 0 1 1 71.7 12.5ZM69 16.5A.9 .9 0 1 1 70.8 16.5A.9 .9 0 1 1 69 16.5Z']],
  elf: [['cast', 'M10 21.4Q56.6 8.5 96.9 35.2Q55.2 16.9 10 21.4Z'],
    ['elf', 'M14.8 10C18.5-6.6 32.8-20.6 52-26.6C46.7-31.5 37.7-31.9 29.2-26.7C35-40.5 55.1-45.9 72-37.6C90.6-27.6 100.7-1.7 95.8 22.8Z'],
    ['shade', 'M95.8 22.8C100.7-1.7 90.6-27.6 72-37.6C82.4-26.9 88.3-6.7 84.9 18.1ZM52-26.6C46.7-31.5 37.7-31.9 29.2-26.7C37-34.1 48.2-34.8 58.3-28.2C56.3-28 54.2-27.5 52-26.6Z'],
    ['accent', 'M10 21.4Q56.6 8.5 96.9 35.2C100.8 32.2 101.9 26.8 99.9 22.5L97.1 13.5L88 15.4L84.5 7L75.9 10L71.4 2.2L63.4 6.3L58.1-.9L50.8 4.3L44.4-2.1L37.8 3.9L30.5-1.6L24.6 5.4L16.5 .8L11 8.4C7.8 11.9 7.2 17.4 10 21.4Z'],
    ['bell', 'M20.7-24A6 6 9 1 1 32.6-22.1A6 6 9 1 1 20.7-24Z'],
    ['shade', 'M10 21.4Q56.6 8.5 96.9 35.2C97.8 34.5 98.5 33.7 99.1 32.8Q57 6 8.6 18.4C8.9 19.5 9.3 20.5 10 21.4ZM32.5-24.3A6 6 9 0 1 21-20.9A9 9 9 0 0 32.5-24.3Z'],
    ['line', 'M22.4-21.7L30.3-20.5M26.3-21.1L25.9-18.1M52-26.6C56.2-27.6 60.2-27.4 64.1-26.1'],
    ['light', 'M21.8 1C25-9.6 35.9-20.6 50.3-25.4C39.7-19 31.9-8.5 28.9 1.1ZM23.6-25.7A1.5 1.5 9 1 1 26.6-25.2A1.5 1.5 9 1 1 23.6-25.7Z']],
  bow: [['cast', 'M15.1 31.3Q46.8-5.8 86.6 22.6Q48.5 8.1 15.1 31.3Z'],
    ['felt', 'M42.8 2.7C32.4 8.1 21.5 17.5 12.9 29.6L21.6 29.5L24 37.9C29.6 26.5 39.5 16.3 51.6 8.7Z'],
    ['felt', 'M52.8 1.5C62.2 4.4 71.9 9.3 79.8 16.3L72.1 19.3L72.5 27.3C65 19.2 56.2 13.2 45.7 9.4Z'],
    ['shade', 'M42.8 2.7C38.1 5.3 33.5 8.9 29 13.1L37.6 17.5C42.2 13.5 46.9 10.9 51.6 8.7ZM52.8 1.5C58 2.9 63.3 5.3 68.7 8.2L61.4 14.6C56 11.8 50.8 10.4 45.7 9.4Z'],
    ['felt', 'M45.9 3.4C37-11.7 16-27.2 1.8-19.4C-10.3-11.9-7.9 8 4 14.6C16.8 20.1 37 12.5 45.9 3.4Z'],
    ['felt', 'M49.9 2.9C54.9-13.9 71.6-34 87.2-29.9C100.8-25.5 103.3-5.7 93.3 3.6C82.3 12 60.8 9.6 49.9 2.9Z'],
    ['shade', 'M40.7 2C32.6-7.1 18.3-16.4 8.9-11.2C1.4-6.3 3.8 4.5 11.2 7.6C20.6 10.5 32.3 7.1 40.7 2ZM54.6 .3C60.4-10.5 71.9-23 82.3-20.2C90.8-17.2 91.1-6.2 84.7-1.4C76.2 3.7 64.1 3.2 54.6 .3Z'],
    ['line', 'M37.1-2.6C32.7-6.1 27.2-9.4 22-10.8M57-5C60.5-9.5 65-14.1 69.7-16.7'],
    ['bell', 'M39.8-5.9Q46.3-10.4 53.7-7.7Q57.3 1 55.9 10.8Q49.3 14.6 42 12.5Q38.3 3.3 39.8-5.9Z'],
    ['shade', 'M47.4-9.5Q50.5-8.9 53.7-7.7Q57.3 1 55.9 10.8Q53.2 13.2 50.3 13.9C51.3 5.7 50.3-2.2 47.4-9.5Z'],
    ['light', 'M1.2 7.9C-5-1.5-2.4-12.9 6.1-17.5C.9-10.2 .5-2.1 4 6.5ZM57.3-19.2C66.4-27.3 78-30.8 86.2-29.8C76.4-27.6 67-22.4 60.6-16.6ZM41.6-4.2Q42.7-6.3 44.7-7.2Q44.2 .6 45.6 8.5Q43.1 4.7 41.6-4.2Z']],
  lights: [['wire', 'M-1 42.8Q6.8 34.3 8.1 21.8Q17.7 19.4 19.6 9.7Q29.3 10.6 34 2.1Q42.8 6.1 50-.5Q57.2 6.1 66 2.1Q70.7 10.6 80.4 9.7Q82.3 19.4 91.9 21.8Q93.2 34.3 101 42.8'],
    ['bulb-1', 'M4.2 22.2C-1.4 23.3-6.8 18.9-7.3 11.4C-.1 9 6 12.4 7.1 17.9ZM64.5-1.6C62-6.6 64.8-13.1 71.9-15.5C76.2-9.3 74.5-2.4 69.4 .1Z'],
    ['bulb-2', 'M15.7 8.8C10.1 8.1 6.4 2.1 8.4-5.2C16-5.1 20.7 .1 19.9 5.7ZM80.1 5.7C79.3 .1 84-5.1 91.6-5.2C93.6 2.1 89.9 8.1 84.3 8.8Z'],
    ['bulb-3', 'M30.6 .1C25.5-2.4 23.8-9.3 28.1-15.5C35.2-13.1 38-6.6 35.5-1.6ZM92.9 17.9C94 12.4 100.1 9 107.3 11.4C106.8 18.9 101.4 23.3 95.8 22.2Z'],
    ['bulb-4', 'M47.4-3.5C43.4-7.5 44-14.5 50-19.1C56-14.5 56.6-7.5 52.6-3.5Z'],
    ['cap', 'M7.4 24.6L3.6 22.1L6.7 17.4L10.5 20ZM18 12.2L15.2 8.5L19.7 5.1L22.4 8.8ZM31.6 3.9L30.2-.4L35.5-2.2L36.9 2.2ZM47.2 .5L47.2-4.1L52.8-4.1L52.8 .5ZM63.1 2.2L64.5-2.2L69.8-.4L68.4 3.9ZM77.6 8.8L80.3 5.1L84.8 8.5L82 12.2ZM89.5 20L93.3 17.4L96.4 22.1L92.6 24.6Z'],
    ['light', 'M1.7 20.6C-1.3 19.7-3.8 16.9-4.6 13.9C-2.7 16.4-.3 18.2 2.5 19.4ZM13.9 6.4C11.3 4.6 9.9 1.2 10.1-1.9C11.1 1 12.8 3.6 15 5.6ZM29.6-2.8C27.7-5.3 27.5-9 28.6-11.9C28.7-8.8 29.4-5.9 30.9-3.2ZM47.4-6.5C46.4-9.5 47.4-13.1 49.4-15.5C48.4-12.5 48.2-9.5 48.8-6.5ZM65.5-4.4C65.5-7.6 67.6-10.7 70.2-12.3C68.3-9.8 67.2-7 66.8-4ZM81.9 3.3C82.9 .3 85.9-2 88.9-2.7C86.3-.9 84.4 1.4 83 4.2ZM95.4 16.3C97.3 13.7 100.9 12.6 104 12.9C100.9 13.7 98.3 15.2 96.2 17.4Z']]
};

/**
 * Costume drawn over an avatar, in the box of the avatar.
 * @param {{season: string, name: string, color: string}} p Season, member and avatar color.
 */
function Costume(p) {
  var kind = costumeOf(p.season, p.name);
  if (!kind) return null;
  var skin = { fill: p.color || T.avatarColor(p.name) };
  return h('svg', { className: 'costume', viewBox: '0 0 100 100' }, COSTUME_ART[kind].map(function (part, i) {
    return h('path', { key: i, className: 'costume-' + part[0], d: part[1], style: part[0] === 'skin' ? skin : undefined });
  }));
}

/**
 * Decorations of the season beside the name, behind the navigation rail.
 * @param {{season: string, south: boolean}} p Season shown and whether the sky is seen from the southern hemisphere.
 */
function SeasonSky(p) {
  if (p.season === 'winter') return h(WinterSky);
  if (p.season === 'christmas') return h(ChristmasSky, { snow: !p.south });
  if (p.season === 'valentine') return h(ValentineSky);
  return h(HalloweenSky);
}

/**
 * Bats and a dead branch beside the name.
 */
function HalloweenSky() {
  return h('span', { className: 'season-sky', 'aria-hidden': 'true' },
    h('svg', { className: 'season-branch', viewBox: '0 0 96 58' },
      h('path', { d: 'M96 5C78 7 66 13 52 11 43 10 37 15 28 14l-2-2c7-1 13-5 21-5 11 0 21-5 49-7zM62 11c-2 7-6 11-12 15l-1-2c5-3 8-7 10-13zM40 12c-4 7-3 13-6 19l-2-1c3-6 2-12 5-18zM80 6c1 5 0 9-2 13l-1-1c2-4 2-8 1-12z' })),
    h('span', { className: 'season-flight season-flight-1' }, h('svg', { className: 'season-bat', viewBox: '0 0 48 24' }, h('path', { d: BAT_PATH }))),
    h('span', { className: 'season-flight season-flight-2' }, h('svg', { className: 'season-bat', viewBox: '0 0 48 24' }, h('path', { d: BAT_PATH }))));
}

/**
 * Returns slow snowflakes above the name.
 * @param {Array<number>} lanes Lanes beside the name where one falls, among 1 to 5.
 */
function snowflakes(lanes) {
  return lanes.map(function (i) {
    return h('span', { key: i, className: 'season-fall season-fall-' + i }, h('svg', { className: 'season-flake', viewBox: '0 0 12 12' }, h('path', { d: SNOWFLAKE_PATH })));
  });
}

/**
 * Frost in the corner of the navigation rail and a few slow snowflakes beside the name.
 */
function WinterSky() {
  return h('span', { className: 'season-sky', 'aria-hidden': 'true' },
    h('svg', { className: 'season-frost', viewBox: '0 0 96 58' },
      h('path', { d: 'M96 0C86 8 74 12 60 13M84 6l-3-6M84 6l5 5M72 10l-2-7M72 10l3 7M62 12.5l-3-6M62 12.5l1 6M96 0c-4 11-6 22-14 32M92 11l7 2M92 11l-6-4M88 21l6 5M88 21l-8-1M84 29l-6 2M84 29l2 6' })),
    snowflakes([1, 2, 3, 4, 5]));
}

/**
 * A string of lights along the top of the navigation rail and a fir branch with a bauble in its corner.
 * @param {{snow: boolean}} p Whether snowflakes fall, under the northern sky only.
 */
function ChristmasSky(p) {
  return h('span', { className: 'season-sky', 'aria-hidden': 'true' },
    h('svg', { className: 'season-lights', viewBox: '0 0 180 30' },
      h('path', { className: 'season-lights-wire', d: 'M0 2Q30 22 60 6Q90 20 120 5Q150 17 180-1' }),
      LIGHT_BULBS.map(function (b, i) {
        return h('g', { key: i, className: 'season-bulb season-bulb-' + (i % 4 + 1) },
          h('circle', { className: 'season-bulb-halo', cx: b[0], cy: b[1] + 4.2, r: 5.5 }),
          h('path', { className: 'season-bulb-cap', d: 'M' + (b[0] - 1.1) + ' ' + b[1] + 'h2.2v1.6h-2.2z' }),
          h('ellipse', { cx: b[0], cy: b[1] + 4.4, rx: 2.3, ry: 3 }));
      })),
    h('svg', { className: 'season-fir', viewBox: '0 0 96 58' },
      h('path', { className: 'season-fir-stem', d: FIR_STEMS_PATH }),
      h('path', { d: FIR_NEEDLES_PATH }),
      h('path', { className: 'season-bauble-thread', d: 'M61 23v7' }),
      h('circle', { className: 'season-bauble', cx: 61, cy: 34.6, r: 4.6 }),
      h('path', { className: 'season-bauble-cap', d: 'M59.6 29.4h2.8v1.6h-2.8z' }),
      h('path', { className: 'season-bauble-shine', d: 'M58.6 33.2a3 3 0 0 1 2-1.6' })),
    p.snow ? snowflakes([2, 3, 4]) : null);
}

/**
 * Star beside the moon of the brand at Christmas.
 */
function SeasonStar() {
  return h('svg', { className: 'season-star', viewBox: '0 0 12 12', 'aria-hidden': 'true' }, h('path', { d: STAR_PATH }));
}

/**
 * A garland of small hearts in the corner of the navigation rail and a few hearts rising beside the name.
 */
function ValentineSky() {
  return h('span', { className: 'season-sky', 'aria-hidden': 'true' },
    h('svg', { className: 'season-garland', viewBox: '0 0 96 40' },
      h('path', { className: 'season-garland-thread', d: 'M30 0Q50 18 70 10T96 4M44 9v8M62 12v12M82 7v6' }),
      h('path', { transform: 'translate(40.4 16) scale(.6)', d: HEART_PATH }),
      h('path', { transform: 'translate(57.8 23) scale(.7)', d: HEART_PATH }),
      h('path', { transform: 'translate(78.7 12) scale(.55)', d: HEART_PATH })),
    [1, 2, 3].map(function (i) {
      return h('span', { key: i, className: 'season-rise season-rise-' + i }, h('svg', { className: 'season-heart', viewBox: '0 0 12 11' }, h('path', { d: HEART_PATH })));
    }));
}

/**
 * Cobweb in the top corner of a column, with a spider on its thread.
 */
function SeasonWeb() {
  return h('span', { className: 'season-web', 'aria-hidden': 'true' },
    h('svg', { className: 'season-web-threads', viewBox: '0 0 120 120' },
      h('path', { d: 'M120 0H0M120 0 12 48M120 0 40 88M120 0 80 112M120 0v120M84 0q8 6 3.6 14.4 9.4 4.6 8.4 12 9 1.6 12 7.2 7-.6 12 2.4M54 0q12 12 6.6 26.4 12.4 8.6 15.4 22 14 3.6 22 13.2 12-.6 22 4.4M24 0q17 17 9.6 38.4 17.4 12.6 22.4 32 20 6.6 32 19.2 17 .4 32 6.4' })),
    h('span', { className: 'season-spider' },
      h('span', { className: 'season-spider-thread' }),
      h('svg', { viewBox: '0 0 20 20' },
        h('path', { className: 'season-spider-legs', d: 'M7 9 2 6 1 3M7 11H1.5L.5 8M7 13l-5 3-1 3M13 9l5-3 1-3M13 11h5.5l1-3M13 13l5 3 1 3' }),
        h('ellipse', { cx: 10, cy: 12, rx: 3.6, ry: 4.2 }),
        h('circle', { cx: 10, cy: 6.8, r: 2.3 }))));
}

// -- New Year -----------------------------------------------------------------

// Bursts as [left, top, radius in px, delay in s]: in the two lights of the sky, right of the name and at the top of the far rail, and around the moon.
var SKY_BURSTS = [
  ['180px', '30px', 26, 0], ['calc(100% - 72px)', '32px', 30, -1.1], ['198px', '24px', 19, -1.8],
  ['calc(100% - 108px)', '27px', 22, -0.5], ['163px', '35px', 17, -2.2], ['calc(100% - 44px)', '38px', 19, -1.5]
];
var MOON_BURSTS = [['50%', '50%', 17, 0], ['50%', '50%', 20, -1.2], ['50%', '50%', 15, -2.1]];
var FIREWORK_RAYS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

function newYearNow() { return Date.now(); }
/*PROTOTYPE*/
// Review of the hosted prototype: plays the last ten seconds of the year, then the fireworks, whatever the date.
window.showNewYear = function () {
  var shift = new Date(new Date().getFullYear() + 1, 0, 1).getTime() - 10000 - Date.now();
  newYearNow = function () { return Date.now() + shift; };
  window.dispatchEvent(new Event('torch-new-year'));
};
/*END PROTOTYPE*/

/**
 * Returns where the device time stands around New Year's midnight (newYearAt), rendered again each time it changes.
 */
function useNewYear() {
  var s = useState(newYearNow), now = s[0], setNow = s[1];
  var at = newYearAt(now);
  useEffect(function () {
    // An hour at most: a timer runs late after the device sleeps, and setTimeout fires at once past 24 days.
    var timer = setTimeout(function () { setNow(newYearNow()); }, Math.min(at.next, 60 * MIN));
    return function () { clearTimeout(timer); };
  }, [now]);
  /*PROTOTYPE*/
  useEffect(function () {
    function show() { setNow(newYearNow()); }
    window.addEventListener('torch-new-year', show);
    return function () { window.removeEventListener('torch-new-year', show); };
  }, []);
  /*END PROTOTYPE*/
  return at;
}

/**
 * Tells whether the sky may move: neither Calm sky nor reduced motion, in Nightango or on the device.
 * @param {Object} prefs Preferences.
 */
function skyMoves(prefs) {
  return !prefs.sky.calm && !prefs.a11y.reduceMotion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Fireworks bursting behind what follows them, colored by the New Year tokens.
 * @param {{bursts: Array, light: boolean}} p Bursts: left, top, radius in px and delay in s. Whether the sky lights up with them.
 */
function Fireworks(p) {
  return h('span', { className: 'fw', 'aria-hidden': 'true' }, p.light ? h('span', { className: 'fw-light' }) : null, p.bursts.map(function (b, i) {
    return h('span', { key: i, className: 'fw-burst fw-c' + (i % 3 + 1), style: { left: b[0], top: b[1], '--fw-r': b[2] + 'px', '--fw-delay': b[3] + 's' } },
      FIREWORK_RAYS.map(function (a) { return h('span', { key: a, className: 'fw-ray', style: { transform: 'rotate(' + a + 'deg)' } }, h('span', { className: 'fw-spark' })); }));
  }));
}

/**
 * Fireworks in the lights of the sky during the first minute of the year. Puts the class of their colors on the root.
 */
function NewYearSky() {
  var prefs = useApp().state.prefs, at = useNewYear();
  var on = prefs.sky.season && at.phase === 'fireworks' && skyMoves(prefs);
  useEffect(function () {
    if (!on) return;
    ROOT_EL.classList.add('season-new-year');
    return function () { ROOT_EL.classList.remove('season-new-year'); };
  }, [on]);
  return on ? h(Fireworks, { bursts: SKY_BURSTS, light: true }) : null;
}

/**
 * Countdown under the moon in the last minute of the year, then the greeting and fireworks around the moon in the first minute.
 */
function NewYearMark() {
  var prefs = useApp().state.prefs, at = useNewYear();
  if (!prefs.sky.season || !at.phase) return null;
  var midnight = at.phase === 'fireworks';
  // The live region exists from the countdown on: only the greeting is announced, once, at midnight.
  return h(Frag, null,
    midnight && skyMoves(prefs) ? h(Fireworks, { bursts: MOON_BURSTS }) : null,
    h('span', { className: cx('newyear-count tnum', midnight && 'newyear-greeting'), 'aria-hidden': 'true' }, midnight ? 'Happy New Year' : String(at.seconds)),
    h('span', { className: 'tc-sr', 'aria-live': 'polite' }, midnight ? 'Happy New Year' : ''));
}
