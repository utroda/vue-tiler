/**
 * Pure functions for building and changing a tiler layout tree.
 *
 * The functions mutate the tree they are given (so they work directly on a
 * reactive `ref`) and return its root, which may be a new node. Always assign
 * the result back: `layout.value = splitPane(layout.value, ...)`.
 *
 * Invariants kept by every function:
 * - a split has at least two children, and its `sizes` add up to 100;
 * - a split never directly contains a split with the same direction.
 */

import type {
  DividerRect,
  Insets,
  LayoutNode,
  PaneId,
  PaneNode,
  PaneRect,
  SplitDirection,
  SplitNode,
  WidgetId,
} from './types';

type Edge = keyof Insets;

export const EDGES_BY_DIRECTION: Record<SplitDirection, readonly [Edge, Edge]> = {
  row: ['left', 'right'],
  column: ['top', 'bottom'],
};

let lastPaneId = 0;
let lastPaneOrder = 0;
let lastSplitId = 0;

/**
 * Create a pane.
 *
 * @param options.id Defaults to the next free number.
 * @param options.widgetId Widget to show in it.
 */
export const createPane = ({ id, widgetId = null }: { id?: PaneId; widgetId?: WidgetId | null } = {}): PaneNode => {
  if (id === undefined) {
    id = ++lastPaneId;
  } else if (typeof id === 'number') {
    lastPaneId = Math.max(lastPaneId, id);
  }

  return { type: 'pane', id, order: ++lastPaneOrder, widgetId };
};

/**
 * Create a split.
 *
 * @param children At least two.
 * @param sizes Percentages adding up to 100. Defaults to equal shares.
 */
export const createSplit = (direction: SplitDirection, children: LayoutNode[], sizes?: number[]): SplitNode => ({
  type: 'split',
  id: `split-${++lastSplitId}`,
  direction,
  children,
  sizes: sizes ?? children.map(() => 100 / children.length),
});

interface FoundNode {
  node: LayoutNode;
  parent: SplitNode | null;
  index: number;
}

const findNode = (root: LayoutNode | null, id: PaneId): FoundNode | null => {
  const visit = (node: LayoutNode, parent: SplitNode | null, index: number): FoundNode | null => {
    if (node.id === id) {
      return { node, parent, index };
    }

    if (node.type === 'split') {
      for (let i = 0; i < node.children.length; i++) {
        const found = visit(node.children[i], node, i);

        if (found) {
          return found;
        }
      }
    }

    return null;
  };

  return root ? visit(root, null, -1) : null;
};

const listPanes = (root: LayoutNode | null): PaneNode[] => {
  if (!root) {
    return [];
  }

  return root.type === 'pane' ? [root] : root.children.flatMap(listPanes);
};

/**
 * Put `replacement` where `target` is, merging it into the parent when both
 * are splits in the same direction.
 */
const replaceNode = (root: LayoutNode, target: LayoutNode, replacement: LayoutNode): LayoutNode => {
  const { parent, index } = findNode(root, target.id)!;

  if (!parent) {
    return replacement;
  }

  if (replacement.type === 'split' && replacement.direction === parent.direction) {
    const scale = parent.sizes[index] / 100;

    parent.children.splice(index, 1, ...replacement.children);
    parent.sizes.splice(index, 1, ...replacement.sizes.map((size) => size * scale));
  } else {
    parent.children[index] = replacement;
  }

  return root;
};

/**
 * Split a pane in two. The new pane goes after it: to the right for `row`,
 * below for `column`.
 *
 * @param newPane Defaults to an empty pane.
 */
export const splitPane = (
  root: LayoutNode | null,
  paneId: PaneId,
  direction: SplitDirection,
  newPane: PaneNode = createPane(),
): LayoutNode | null => {
  const found = root && findNode(root, paneId);

  if (!found) {
    return root;
  }

  const { node, parent, index } = found;

  if (parent?.direction === direction) {
    const half = parent.sizes[index] / 2;

    parent.children.splice(index + 1, 0, newPane);
    parent.sizes.splice(index, 1, half, half);

    return root;
  }

  return replaceNode(root, node, createSplit(direction, [node, newPane]));
};

/**
 * Remove a pane. Its previous sibling (or next, if it was first) takes over
 * its space, and a split left with one child is replaced by that child.
 *
 * @returns `null` once the last pane is gone.
 */
export const removePane = (root: LayoutNode | null, paneId: PaneId): LayoutNode | null => {
  const found = root && findNode(root, paneId);

  if (!found) {
    return root;
  }

  const { parent, index } = found;

  if (!parent) {
    return null;
  }

  const [freedSize] = parent.sizes.splice(index, 1);
  parent.children.splice(index, 1);
  parent.sizes[Math.max(0, index - 1)] += freedSize;

  if (parent.children.length > 1) {
    return root;
  }

  return replaceNode(root, parent, parent.children[0]);
};

/**
 * Add a pane at the end of the layout, shrinking the others proportionally
 * so it gets an equal share.
 *
 * @param pane Defaults to an empty pane.
 * @param direction `row` adds a column, `column` adds a row.
 */
export const addPane = (
  root: LayoutNode | null,
  pane: PaneNode = createPane(),
  direction: SplitDirection = 'row',
): LayoutNode => {
  if (!root) {
    return pane;
  }

  if (root.type === 'split' && root.direction === direction) {
    const count = root.children.length;

    root.sizes = root.sizes.map((size) => (size * count) / (count + 1));
    root.sizes.push(100 / (count + 1));
    root.children.push(pane);

    return root;
  }

  return createSplit(direction, [root, pane]);
};

/**
 * Show a widget in a pane. A widget appears in at most one pane, so it is
 * taken out of any other pane first. Whatever the pane showed before is
 * replaced.
 *
 * @param widgetId `null` empties the pane.
 */
export const placeWidget = (root: LayoutNode | null, paneId: PaneId, widgetId: WidgetId | null): LayoutNode | null => {
  for (const pane of listPanes(root)) {
    if (pane.id === paneId) {
      pane.widgetId = widgetId;
    } else if (widgetId !== null && pane.widgetId === widgetId) {
      pane.widgetId = null;
    }
  }

  return root;
};

/** Which pane each widget is shown in, as widget id → pane id. */
export const getWidgetPlacements = (root: LayoutNode | null): Map<WidgetId, PaneId> => new Map(
  listPanes(root)
    .filter((pane): pane is PaneNode & { widgetId: WidgetId } => pane.widgetId !== null)
    .map((pane) => [pane.widgetId, pane.id]),
);

/**
 * Turn the tree into flat lists of pane and divider positions.
 *
 * @returns Panes sorted by creation order, and every divider.
 */
export const layoutToRects = (root: LayoutNode | null): { panes: PaneRect[]; dividers: DividerRect[] } => {
  const panes: PaneRect[] = [];
  const dividers: DividerRect[] = [];

  const visit = (node: LayoutNode, insets: Insets) => {
    if (node.type === 'pane') {
      panes.push({ pane: node, insets });
      return;
    }

    const [startEdge, endEdge] = EDGES_BY_DIRECTION[node.direction];
    const start = insets[startEdge];
    const span = 100 - insets[startEdge] - insets[endEdge];
    let offset = 0;

    node.children.forEach((child, index) => {
      const childStart = start + (span * offset) / 100;
      offset += node.sizes[index];
      const childEnd = start + (span * offset) / 100;

      visit(child, { ...insets, [startEdge]: childStart, [endEdge]: 100 - childEnd });

      if (index < node.children.length - 1) {
        dividers.push({ id: `${node.id}:${index}`, split: node, index, insets, position: childEnd });
      }
    });
  };

  if (root) {
    visit(root, { top: 0, right: 0, bottom: 0, left: 0 });
  }

  panes.sort((a, b) => a.pane.order - b.pane.order);

  return { panes, dividers };
};
