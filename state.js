/* =========================================================
   OpenX Smartboard — state.js
   Single source of truth for every value that used to be a
   top-level `let`/`const` inside app.js. Feature modules read
   and mutate via the exported `S` object.
   ========================================================= */

/* ---------------- Palette constants ---------------- */
export const SWIPE_COLORS = [
  '#000000', '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#3b82f6', '#a855f7', '#ec4899', '#ffffff'
];

/* ---------------- Tool limits / defaults ---------------- */
export const toolColors = {
  pen: '#000000', marker: '#ef4444', highlighter: '#eab308', eraser: '#ffffff',
  glitter: '#a855f7', textpen: '#000000', chinese: '#000000',
  line: '#000000', rect: '#000000', circle: '#000000', text: '#000000',
  triangle: '#000000', pentagon: '#000000', hexagon: '#000000',
  heptagon: '#000000', octagon: '#000000',
  cylinder: '#000000', cube: '#000000', cuboid: '#000000'
};

export const toolMaxSizes = {
  pen: 30, marker: 60, highlighter: 60, eraser: 100, glitter: 40,
  textpen: 30, chinese: 40,
  line: 30, rect: 30, circle: 30, text: 30,
  triangle: 30, pentagon: 30, hexagon: 30, heptagon: 30, octagon: 30,
  cylinder: 30, cube: 30, cuboid: 30
};

export const toolSizes = {
  pen: 3, marker: 6, highlighter: 30, eraser: 40, glitter: 6,
  textpen: 10, chinese: 6,
  line: 3, rect: 3, circle: 3, text: 3,
  triangle: 3, pentagon: 3, hexagon: 3, heptagon: 3, octagon: 3,
  cylinder: 3, cube: 3, cuboid: 3
};

/* ---------------- Shared mutable state ---------------- */
export const S = {
  /* Canvas refs (populated by canvas-engine.js) */
  canvas: null,
  ctx: null,
  bgCanvas: null,
  bgCtx: null,
  draftCanvas: null,
  draftCtx: null,

  /* Board model */
  shapes: [],
  selectedShapes: [],
  selectedEraserLasso: null,
  lassoBox: null,
  isDragging: false,
  isResizing: false,
  resizeShape: null,
  selectionResizeState: null,

  /* Pages */
  pagesData: [{ shapes: [], undoStack: [], redoStack: [] }],
  currentPageIndex: 0,
  undoStack: [],
  redoStack: [],

  /* Tools */
  currentTool: 'pen',
  currentColor: toolColors.pen,
  currentSize: toolSizes.pen,
  markerManuallyChanged: false,

  /* Eraser */
  PALM_ERASER_RADIUS: 75,
  CLUSTER_PROXIMITY_RADIUS: 75,
  isMultitouchEnabled: true,

  /* Background */
  currentBgColor: localStorage.getItem('smartboard_bgColor') || '#121212',
  currentBgPattern: localStorage.getItem('smartboard_bgPattern') || 'grid',

  /* Multi-touch / pointer maps */
  activePointers: new Map(),
  activeErasers: new Map(),

  /* Geometry */
  activeGeometryTools: [],
  draggingGeometryTool: null,
  unitSystem: localStorage.getItem('smartboard_unit') || 'cm',

  /* Draft rendering */
  needsDraftRender: false
};

/* --------- Back-compat window shims for HTML onclick etc. ---------
   These are non-enumerable so they don't show up in for..in loops. */
Object.defineProperties(window, {
  shapes:             { get: () => S.shapes,             set: v => { S.shapes = v; },             configurable: true },
  selectedShapes:     { get: () => S.selectedShapes,     set: v => { S.selectedShapes = v; },     configurable: true },
  pagesData:          { get: () => S.pagesData,          set: v => { S.pagesData = v; },          configurable: true },
  currentPageIndex:   { get: () => S.currentPageIndex,   set: v => { S.currentPageIndex = v; },   configurable: true },
  undoStack:          { get: () => S.undoStack,          set: v => { S.undoStack = v; },          configurable: true },
  redoStack:          { get: () => S.redoStack,          set: v => { S.redoStack = v; },          configurable: true },
  currentTool:        { get: () => S.currentTool,        set: v => { S.currentTool = v; },        configurable: true },
  currentColor:       { get: () => S.currentColor,       set: v => { S.currentColor = v; },       configurable: true },
  currentSize:        { get: () => S.currentSize,        set: v => { S.currentSize = v; },        configurable: true },
  currentBgColor:     { get: () => S.currentBgColor,     set: v => { S.currentBgColor = v; },     configurable: true },
  currentBgPattern:   { get: () => S.currentBgPattern,   set: v => { S.currentBgPattern = v; },   configurable: true },
  PALM_ERASER_RADIUS: { get: () => S.PALM_ERASER_RADIUS, set: v => { S.PALM_ERASER_RADIUS = v; }, configurable: true },
  isMultitouchEnabled:{ get: () => S.isMultitouchEnabled,set: v => { S.isMultitouchEnabled = v; },configurable: true }
});

window.SWIPE_COLORS   = SWIPE_COLORS;
window.toolColors     = toolColors;
window.toolSizes      = toolSizes;
window.toolMaxSizes   = toolMaxSizes;
window.__openxState   = S;