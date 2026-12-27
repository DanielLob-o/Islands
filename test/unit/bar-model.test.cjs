const test = require('node:test');
const assert = require('node:assert/strict');
const BarModel = require('../../BarModel.js');

test('normalizePosition accepts the four edges and falls back to top', () => {
  assert.equal(BarModel.normalizePosition(' left '), 'left');
  assert.equal(BarModel.normalizePosition('bottom'), 'bottom');
  assert.equal(BarModel.normalizePosition('Left'), 'top');
  assert.equal(BarModel.normalizePosition(null), 'top');
});

test('entryId and entrySettings read string and object entries', () => {
  assert.equal(BarModel.entryId('omarchy.clock'), 'omarchy.clock');
  assert.equal(BarModel.entryId({ id: 'omarchy.clock', format: 'HH:mm' }), 'omarchy.clock');
  assert.equal(BarModel.entryId({ format: 'HH:mm' }), '');
  assert.equal(BarModel.entryId(null), '');
  assert.deepEqual(BarModel.entrySettings({ id: 'a', format: 'HH:mm' }), { format: 'HH:mm' });
  assert.deepEqual(BarModel.entrySettings('a'), {});
});

test('pinTrayToInner puts the tray at the edge that faces the bar center', () => {
  const tray = { id: 'omarchy.tray' };
  assert.deepEqual(BarModel.pinTrayToInner(['a', tray, 'b'], 'right'), [tray, 'a', 'b']);
  assert.deepEqual(BarModel.pinTrayToInner(['a', tray, 'b'], 'centerEnd'), [tray, 'a', 'b']);
  assert.deepEqual(BarModel.pinTrayToInner([tray, 'a'], 'left'), ['a', tray]);
  assert.deepEqual(BarModel.pinTrayToInner([tray, 'a'], 'centerBegin'), ['a', tray]);
  assert.deepEqual(BarModel.pinTrayToInner(null, 'left'), []);
});

test('entriesBefore and entriesAfter split a section at a widget', () => {
  const entries = ['a', { id: 'omarchy.clock' }, 'b', 'c'];
  assert.deepEqual(BarModel.entriesBefore(entries, 'omarchy.clock'), ['a']);
  assert.deepEqual(BarModel.entriesAfter(entries, 'omarchy.clock'), ['b', 'c']);
  assert.deepEqual(BarModel.entriesBefore(entries, 'missing'), []);
  assert.deepEqual(BarModel.entriesAfter(entries, 'missing'), []);
});

test('navigationRegions treats the center island as one section', () => {
  assert.deepEqual(BarModel.navigationRegions('center'), ['centerBegin', 'center', 'centerEnd']);
  assert.deepEqual(BarModel.navigationRegions('centerEnd'), ['centerBegin', 'center', 'centerEnd']);
  assert.deepEqual(BarModel.navigationRegions('left'), ['left']);
});

test('slotEdge gives the outer modules of a centered list their own edges', () => {
  assert.equal(BarModel.slotEdge(1, 0, 'center', 'end', 'start'), 'center');
  assert.equal(BarModel.slotEdge(3, 0, 'center', 'end', 'start'), 'end');
  assert.equal(BarModel.slotEdge(3, 1, 'center', 'end', 'start'), 'center');
  assert.equal(BarModel.slotEdge(3, 2, 'center', 'end', 'start'), 'start');
  assert.equal(BarModel.slotEdge(3, 0, 'start', '', ''), 'start');
  assert.equal(BarModel.slotEdge(2, 1, 'end', '', ''), 'end');
});

function layout(overrides = {}) {
  return { left: [], centerBegin: [], center: [], centerEnd: [], right: [], tray: [], ...overrides };
}

test('inlineSettingsDelta returns only settings changes, and null for anything structural', () => {
  const before = layout({ center: [{ id: 'omarchy.clock', format: 'HH:mm' }], right: ['omarchy.audio'] });
  const after = layout({ center: [{ id: 'omarchy.clock', format: 'dddd HH:mm' }], right: ['omarchy.audio'] });
  assert.deepEqual(BarModel.inlineSettingsDelta(before, after),
    [{ region: 'center', index: 0, entry: { id: 'omarchy.clock', format: 'dddd HH:mm' } }]);
  assert.deepEqual(BarModel.inlineSettingsDelta(before, before), []);

  assert.equal(BarModel.inlineSettingsDelta(before, layout({ right: ['omarchy.audio'] })), null, 'a removed widget');
  assert.equal(BarModel.inlineSettingsDelta(layout({ left: ['a', 'b'] }), layout({ left: ['b', 'a'] })), null, 'a move');
  assert.equal(BarModel.inlineSettingsDelta(
    layout({ left: [{ id: 'mine', exec: 'date' }] }), layout({ left: [{ id: 'mine', exec: 'uptime' }] })), null,
  'a custom module reads its entry directly');
  assert.equal(BarModel.inlineSettingsDelta(
    layout({ left: [{ id: 'x', a: 1 }], right: [{ id: 'x' }] }), layout({ left: [{ id: 'x', a: 2 }], right: [{ id: 'x' }] })),
  null, 'a duplicated id is ambiguous');
  assert.equal(BarModel.inlineSettingsDelta(null, before), null);
});

test('custom modules: type, safe names and paths', () => {
  assert.equal(BarModel.customModuleType({ id: 'a', exec: 'date' }), 'command');
  assert.equal(BarModel.customModuleType({ id: 'a', source: '~/a.qml' }), 'qml');
  assert.equal(BarModel.customModuleType({ id: 'a', type: 'qml', exec: 'x' }), 'qml');
  assert.equal(BarModel.customModuleType('omarchy.clock'), '');

  assert.equal(BarModel.customModuleSafeName('weather'), true);
  assert.equal(BarModel.customModuleSafeName('../etc'), false);
  assert.equal(BarModel.customModuleSafeName('/abs'), false);
  assert.equal(BarModel.customModuleSafeName(''), false);

  assert.equal(BarModel.customModulePath({ id: 'weather' }, '/h', '/h/.config/omarchy'), '/h/.config/omarchy/bar/modules/weather.qml');
  assert.equal(BarModel.customModulePath({ id: 'w', source: '~/m.qml' }, '/h', '/c'), '/h/m.qml');
  assert.equal(BarModel.customModulePath({ id: 'w', source: '$HOME/m.qml' }, '/h', '/c'), '/h/m.qml');
  assert.equal(BarModel.customModulePath({ id: '../x' }, '/h', '/c'), '', 'an unsafe name gets no path');
});

const slot = (name, drawn = true) => ({ name, visible: drawn, width: drawn ? 20 : 0, height: drawn ? 20 : 0 });

test('pickDrawnSlot prefers the copy on screen over its placeholder', () => {
  const placeholder = slot('placeholder', false);
  const drawn = slot('drawn');
  assert.equal(BarModel.pickDrawnSlot([placeholder, drawn]), drawn);
  assert.equal(BarModel.pickDrawnSlot([placeholder]), placeholder);
  assert.equal(BarModel.pickDrawnSlot([]), null);
});

test('pickPanelSlot: an open panel wins, then the focused monitor', () => {
  const a = slot('a');
  const b = slot('b');
  assert.equal(BarModel.pickPanelSlot([
    { slot: a, screenName: 'DP-1', opened: false },
    { slot: b, screenName: 'HDMI-A-1', opened: true },
  ], 'DP-1'), b);
  assert.equal(BarModel.pickPanelSlot([
    { slot: a, screenName: 'DP-1', opened: false },
    { slot: b, screenName: 'HDMI-A-1', opened: false },
  ], 'HDMI-A-1'), b);
  assert.equal(BarModel.pickPanelSlot([{ slot: a, screenName: 'DP-1' }], 'eDP-1'), a, 'a monitor with no bar');
});

test('pickPanelSlot: with no panel open, a drawn copy beats a placeholder on the focused monitor', () => {
  const placeholder = slot('placeholder', false);
  const drawn = slot('drawn');
  assert.equal(BarModel.pickPanelSlot([
    { slot: placeholder, screenName: 'eDP-1', opened: false },
    { slot: drawn, screenName: 'DP-1', opened: false },
  ], 'eDP-1'), drawn);
  assert.equal(BarModel.pickPanelSlot([
    { slot: placeholder, screenName: 'eDP-1', opened: false },
  ], 'eDP-1'), placeholder, 'only a placeholder');
});

test('nearestDropTarget picks the closest edge along the bar', () => {
  const a = slot('a');
  const b = slot('b');
  const rows = [{ slot: a, x: 0, y: 0, width: 100, height: 30 }, { slot: b, x: 120, y: 0, width: 50, height: 30 }];
  assert.deepEqual(BarModel.nearestDropTarget(rows, { x: 90, y: 5 }, false), { slot: a, after: true });
  assert.deepEqual(BarModel.nearestDropTarget(rows, { x: 115, y: 5 }, false), { slot: b, after: false });
  assert.deepEqual(BarModel.nearestDropTarget(rows, { x: 500, y: 5 }, false), { slot: b, after: true });
  assert.equal(BarModel.nearestDropTarget(rows, { y: 5 }, false), null);
  assert.equal(BarModel.nearestDropTarget([{ slot: a, x: 0, width: 0 }], { x: 0 }, false), null, 'no size, no target');
});

test('barBackground reads background first, then the old transparent key', () => {
  assert.equal(BarModel.barBackground({ background: 'opaque' }), 'opaque');
  assert.equal(BarModel.barBackground({ background: 'glassy' }), 'glassy');
  assert.equal(BarModel.barBackground({ background: 'none', transparent: false }), 'none');
  assert.equal(BarModel.barBackground({ background: 'opaque', transparent: true }), 'opaque');
  assert.equal(BarModel.barBackground({ transparent: false }), 'opaque');
  assert.equal(BarModel.barBackground({ transparent: true }), 'none');
  // Omarchy 4.6 reads a config with neither key as clear, and an unknown value as not clear.
  assert.equal(BarModel.barBackground({}), 'none');
  assert.equal(BarModel.barBackground({ background: 'blurry' }), 'opaque');
  assert.equal(BarModel.barBackground(null), 'none');
});

test('formatSpans sorts, clamps, joins near neighbours, and rounds outward', () => {
  assert.equal(BarModel.formatSpans([]), '');
  assert.equal(BarModel.formatSpans(null), '');
  assert.equal(BarModel.formatSpans([[0.5, 0.6], [0.1, 0.2]]), '0.10-0.20,0.50-0.60');
  // A gap of 0.02 or less joins two stretches.
  assert.equal(BarModel.formatSpans([[0.1, 0.2], [0.215, 0.3]]), '0.10-0.30');
  assert.equal(BarModel.formatSpans([[0.1, 0.2], [0.25, 0.3]]), '0.10-0.20,0.25-0.30');
  assert.equal(BarModel.formatSpans([[0.123, 0.127]]), '0.12-0.13');
  assert.equal(BarModel.formatSpans([[-0.1, 0.05], [0.95, 1.2]]), '0.00-0.05,0.95-1.00');
  // Empty, reversed, and off-bar stretches are left out.
  assert.equal(BarModel.formatSpans([[0.3, 0.3], [0.4, 0.2], [1.1, 1.2], [-0.5, -0.1]]), '');
});
