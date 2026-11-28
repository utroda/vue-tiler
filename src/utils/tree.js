// Layout tree for the tiler.
//
//   pane:  { type: 'pane',  id, seq, content }
//   split: { type: 'split', id, direction: 'row' | 'column', children, sizes }
//
// 'row' lays children out side by side and 'column' stacks them. `sizes` holds
// each child's share of the split in percent and always adds up to 100. A
// split never directly contains another split with the same direction (those
// get merged), and a split always has at least two children.

let lastPaneId = 0;
let lastSeq = 0;
let lastSplitId = 0;

const createPane = ({ id, content = null } = {}) => {
  if (id === undefined) {
    id = ++lastPaneId;
  } else if (typeof id === 'number') {
    lastPaneId = Math.max(lastPaneId, id);
  }

  // `seq` gives panes a stable render order, so the DOM nodes never move.
  return { type: 'pane', id, seq: ++lastSeq, content };
};

const createSplit = (direction, children, sizes) => ({
  type: 'split',
  id: `split-${++lastSplitId}`,
  direction,
  children,
  sizes: sizes ?? children.map(() => 100 / children.length),
});

// Find a node by id. Returns { node, parent, index } or null.
const locate = (root, id) => {
  const walk = (node, parent, index) => {
    if (node.id === id) {
      return { node, parent, index };
    }

    if (node.type === 'split') {
      for (let i = 0; i < node.children.length; i++) {
        const found = walk(node.children[i], node, i);

        if (found) {
          return found;
        }
      }
    }

    return null;
  };

  return root ? walk(root, null, -1) : null;
};

// Put `replacement` where `target` is. A split with the same direction as
// its new parent is merged into that parent. Returns the (possibly new) root.
const replaceNode = (root, target, replacement) => {
  const { parent, index } = locate(root, target.id);

  if (!parent) {
    return replacement;
  }

  if (replacement.type === 'split' && replacement.direction === parent.direction) {
    const scale = parent.sizes[index] / 100;

    parent.children.splice(index, 1, ...replacement.children);
    parent.sizes.splice(index, 1, ...replacement.sizes.map((s) => s * scale));
  } else {
    parent.children[index] = replacement;
  }

  return root;
};

// Split pane `paneId` in two along `direction`. `newPane` goes after it
// (to the right for 'row', below for 'column'). Returns the root.
const splitPane = (root, paneId, direction, newPane) => {
  const found = locate(root, paneId);

  if (!found) {
    return root;
  }

  const { node, parent, index } = found;

  // Same direction as the parent: take half of this pane's space.
  if (parent && parent.direction === direction) {
    const half = parent.sizes[index] / 2;

    parent.children.splice(index + 1, 0, newPane);
    parent.sizes.splice(index, 1, half, half);

    return root;
  }

  return replaceNode(root, node, createSplit(direction, [node, newPane]));
};

// Remove pane `paneId`. The previous sibling takes its space (or the next one,
// if it was first). Returns the root, which is null once the last pane is gone.
const removePane = (root, paneId) => {
  const found = locate(root, paneId);

  if (!found) {
    return root;
  }

  const { parent, index } = found;

  if (!parent) {
    return null;
  }

  const [freed] = parent.sizes.splice(index, 1);
  parent.children.splice(index, 1);
  parent.sizes[Math.max(0, index - 1)] += freed;

  if (parent.children.length > 1) {
    return root;
  }

  // Only one child left, so the split itself is no longer needed.
  return replaceNode(root, parent, parent.children[0]);
};

// Add a pane at the end of the root (a new column by default). The other
// panes shrink in proportion so the new one gets an equal share.
const addPane = (root, pane, direction = 'row') => {
  if (!root) {
    return pane;
  }

  if (root.type === 'split' && root.direction === direction) {
    const n = root.children.length;

    root.sizes = root.sizes.map((s) => (s * n) / (n + 1));
    root.sizes.push(100 / (n + 1));
    root.children.push(pane);

    return root;
  }

  return createSplit(direction, [root, pane]);
};

const AXIS = {
  row: ['left', 'right'],
  column: ['top', 'bottom'],
};

// Flatten the tree into absolutely positioned boxes ({ top, left, right,
// bottom } insets in percent of the tiler) for panes and dividers.
const computeLayout = (root) => {
  const panes = [];
  const dividers = [];

  const walk = (node, box) => {
    if (node.type === 'pane') {
      panes.push({ pane: node, box });
      return;
    }

    const [startKey, endKey] = AXIS[node.direction];
    const start = box[startKey];
    const span = 100 - box[startKey] - box[endKey];
    let acc = 0;

    node.children.forEach((child, i) => {
      const from = start + (span * acc) / 100;
      acc += node.sizes[i];
      const to = start + (span * acc) / 100;

      walk(child, { ...box, [startKey]: from, [endKey]: 100 - to });

      if (i < node.children.length - 1) {
        dividers.push({ key: `${node.id}:${i}`, split: node, index: i, box, position: to });
      }
    });
  };

  if (root) {
    walk(root, { top: 0, left: 0, right: 0, bottom: 0 });
  }

  panes.sort((a, b) => a.pane.seq - b.pane.seq);

  return { panes, dividers };
};

export {
  AXIS,
  createPane,
  createSplit,
  splitPane,
  removePane,
  addPane,
  computeLayout,
};
