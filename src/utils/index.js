import clamp from 'lodash.clamp';

// Minimum pane size, as a percentage of the split it belongs to.
const MIN_PANE_SIZE = 20;

// Pointer position as a percentage (0-100) of rootNode's width ('x') or
// height ('y').
const getAbsolutePosition = ({ event, rootNode, axis = 'x' }) => {
  const rootBox = rootNode.getBoundingClientRect();

  return axis === 'x'
    ? ((event.clientX - rootBox.left) / rootBox.width) * 100
    : ((event.clientY - rootBox.top) / rootBox.height) * 100;
};

// Clamp a divider position `x` to the span [start, end] of the two panes it
// sits between, so each keeps at least `minSize`. When there are many panes
// and that minimum doesn't fit, each pane may shrink to a quarter of the span
// instead, so the divider can still move.
const clampDividerPosition = ({ x, start, end, minSize = MIN_PANE_SIZE }) => {
  const min = Math.min(minSize, (end - start) / 4);

  return clamp(x, start + min, end - min);
};

export {
  MIN_PANE_SIZE,
  getAbsolutePosition,
  clampDividerPosition,
};
