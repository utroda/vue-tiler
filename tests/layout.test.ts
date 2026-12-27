import { describe, expect, it } from 'vitest';
import {
  addPane,
  createPane,
  createSplit,
  getWidgetPlacements,
  layoutToRects,
  placeWidget,
  removePane,
  splitPane,
} from '@/lib/layout';
import type { LayoutNode, PaneId, SplitNode } from '@/lib/types';

const pane = (id: PaneId) => createPane({ id });

/** The tree's shape as nested arrays of pane ids, e.g. `['row', 'a', ['column', 'b', 'c']]`. */
type Shape = PaneId | Shape[];

const shapeOf = (node: LayoutNode): Shape => (
  node.type === 'pane' ? node.id : [node.direction, ...node.children.map(shapeOf)]
);

const expectSizes = (node: LayoutNode | null, expected: number[]) => {
  const { sizes } = node as SplitNode;

  expect(sizes).toHaveLength(expected.length);
  expected.forEach((size, index) => expect(sizes[index]).toBeCloseTo(size));
};

/** Check the invariants documented at the top of layout.ts. */
const expectValidTree = (node: LayoutNode | null) => {
  if (node?.type !== 'split') {
    return;
  }

  expect(node.children.length).toBeGreaterThanOrEqual(2);
  expect(node.sizes).toHaveLength(node.children.length);
  expect(node.sizes.reduce((sum, size) => sum + size, 0)).toBeCloseTo(100);

  for (const child of node.children) {
    if (child.type === 'split') {
      expect(child.direction).not.toBe(node.direction);
    }

    expectValidTree(child);
  }
};

describe('createPane', () => {
  it('creates an empty pane by default', () => {
    expect(createPane()).toMatchObject({ type: 'pane', widgetId: null });
  });

  it('uses the given id and widget', () => {
    expect(createPane({ id: 'main', widgetId: 'notes' })).toMatchObject({ id: 'main', widgetId: 'notes' });
  });

  it('picks ids after the highest number used so far', () => {
    createPane({ id: 500 });
    createPane({ id: 3 });
    createPane({ id: 'text' });

    expect(createPane().id).toBe(501);
    expect(createPane().id).toBe(502);
  });

  it('numbers panes in creation order', () => {
    const first = createPane();
    const second = createPane();

    expect(second.order).toBeGreaterThan(first.order);
  });
});

describe('createSplit', () => {
  it('gives children equal shares by default', () => {
    const split = createSplit('row', [pane('a'), pane('b'), pane('c'), pane('d')]);

    expect(shapeOf(split)).toEqual(['row', 'a', 'b', 'c', 'd']);
    expect(split.sizes).toEqual([25, 25, 25, 25]);
  });

  it('uses the given sizes', () => {
    expect(createSplit('column', [pane('a'), pane('b')], [30, 70]).sizes).toEqual([30, 70]);
  });

  it('gives every split its own id', () => {
    const first = createSplit('row', [pane('a'), pane('b')]);
    const second = createSplit('row', [pane('c'), pane('d')]);

    expect(first.id).not.toBe(second.id);
  });
});

describe('splitPane', () => {
  it('turns a lone pane into a split', () => {
    const root = splitPane(pane('a'), 'a', 'column', pane('new'))!;

    expect(shapeOf(root)).toEqual(['column', 'a', 'new']);
    expectSizes(root, [50, 50]);
  });

  it('halves the pane within a split of the same direction', () => {
    const root = splitPane(createSplit('row', [pane('a'), pane('b')], [40, 60]), 'a', 'row', pane('new'))!;

    expect(shapeOf(root)).toEqual(['row', 'a', 'new', 'b']);
    expectSizes(root, [20, 20, 60]);
    expectValidTree(root);
  });

  it('nests a split of the other direction', () => {
    const root = splitPane(createSplit('row', [pane('a'), pane('b')], [40, 60]), 'b', 'column', pane('new'))!;

    expect(shapeOf(root)).toEqual(['row', 'a', ['column', 'b', 'new']]);
    expectSizes(root, [40, 60]);
    expectValidTree(root);
  });

  it('adds an empty pane by default', () => {
    const root = splitPane(createPane({ id: 'a', widgetId: 'notes' }), 'a', 'row') as SplitNode;

    expect(root.children).toMatchObject([{ id: 'a', widgetId: 'notes' }, { type: 'pane', widgetId: null }]);
  });

  it('leaves the layout alone when the pane is unknown', () => {
    const root = createSplit('row', [pane('a'), pane('b')]);

    expect(splitPane(root, 'missing', 'row')).toBe(root);
    expect(shapeOf(root)).toEqual(['row', 'a', 'b']);
    expectSizes(root, [50, 50]);
  });

  it('keeps an empty layout empty', () => {
    expect(splitPane(null, 'a', 'row')).toBeNull();
  });
});

describe('removePane', () => {
  it.each([
    { removed: 'a', shape: ['row', 'b', 'c'], sizes: [50, 50], heir: 'the next pane' },
    { removed: 'b', shape: ['row', 'a', 'c'], sizes: [50, 50], heir: 'the previous pane' },
    { removed: 'c', shape: ['row', 'a', 'b'], sizes: [20, 80], heir: 'the previous pane' },
  ])('gives the space of pane $removed to $heir', ({ removed, shape, sizes }) => {
    const root = removePane(createSplit('row', [pane('a'), pane('b'), pane('c')], [20, 30, 50]), removed)!;

    expect(shapeOf(root)).toEqual(shape);
    expectSizes(root, sizes);
  });

  it('replaces a split left with one child by that child', () => {
    const root = createSplit('row', [pane('a'), createSplit('column', [pane('b'), pane('c')])], [30, 70]);

    expect(shapeOf(removePane(root, 'b')!)).toEqual(['row', 'a', 'c']);
    expectSizes(root, [30, 70]);
    expect(shapeOf(removePane(root, 'a')!)).toBe('c');
  });

  it('merges splits that end up directly inside one of the same direction', () => {
    const inner = createSplit('row', [pane('c'), pane('d')], [25, 75]);
    const root = removePane(
      createSplit('row', [pane('a'), createSplit('column', [pane('b'), inner])], [60, 40]),
      'b',
    )!;

    expect(shapeOf(root)).toEqual(['row', 'a', 'c', 'd']);
    expectSizes(root, [60, 10, 30]);
    expectValidTree(root);
  });

  it('returns null once the last pane is gone', () => {
    expect(removePane(pane('a'), 'a')).toBeNull();
  });

  it('leaves the layout alone when the pane is unknown', () => {
    const root = createSplit('row', [pane('a'), pane('b')]);

    expect(removePane(root, 'missing')).toBe(root);
    expect(shapeOf(root)).toEqual(['row', 'a', 'b']);
    expectSizes(root, [50, 50]);
  });

  it('keeps an empty layout empty', () => {
    expect(removePane(null, 'a')).toBeNull();
  });
});

describe('addPane', () => {
  it('makes the pane the root of an empty layout', () => {
    const added = pane('a');

    expect(addPane(null, added)).toBe(added);
  });

  it('adds an empty pane by default', () => {
    expect(addPane(null)).toMatchObject({ type: 'pane', widgetId: null });
  });

  it('puts the pane beside a lone pane', () => {
    const root = addPane(pane('a'), pane('new'));

    expect(shapeOf(root)).toEqual(['row', 'a', 'new']);
    expectSizes(root, [50, 50]);
  });

  it('shrinks the other panes proportionally', () => {
    const root = addPane(createSplit('row', [pane('a'), pane('b')], [75, 25]), pane('new'));

    expect(shapeOf(root)).toEqual(['row', 'a', 'b', 'new']);
    expectSizes(root, [50, 100 / 6, 100 / 3]);
    expectValidTree(root);
  });

  it('wraps the layout when adding in the other direction', () => {
    const root = addPane(createSplit('row', [pane('a'), pane('b')]), pane('new'), 'column');

    expect(shapeOf(root)).toEqual(['column', ['row', 'a', 'b'], 'new']);
    expectSizes(root, [50, 50]);
    expectValidTree(root);
  });
});

describe('placeWidget', () => {
  const createLayout = () => createSplit('row', [
    createPane({ id: 'a', widgetId: 'notes' }),
    createSplit('column', [createPane({ id: 'b', widgetId: 'chart' }), pane('c')]),
  ]);

  it('moves a widget out of the pane it was in', () => {
    const root = placeWidget(createLayout(), 'c', 'notes');

    expect(getWidgetPlacements(root)).toEqual(new Map([['chart', 'b'], ['notes', 'c']]));
  });

  it('replaces the widget the pane showed before', () => {
    const root = placeWidget(createLayout(), 'b', 'photo');

    expect(getWidgetPlacements(root)).toEqual(new Map([['notes', 'a'], ['photo', 'b']]));
  });

  it('empties only the given pane when the widget is null', () => {
    const root = placeWidget(createLayout(), 'a', null);

    expect(getWidgetPlacements(root)).toEqual(new Map([['chart', 'b']]));
  });

  it('places nothing when the pane is unknown', () => {
    const root = createLayout();

    expect(placeWidget(root, 'missing', 'photo')).toBe(root);
    expect(getWidgetPlacements(root)).toEqual(new Map([['notes', 'a'], ['chart', 'b']]));
  });

  it('keeps an empty layout empty', () => {
    expect(placeWidget(null, 'a', 'notes')).toBeNull();
  });
});

describe('getWidgetPlacements', () => {
  it('is empty for an empty layout and for empty panes', () => {
    expect(getWidgetPlacements(null).size).toBe(0);
    expect(getWidgetPlacements(pane('a')).size).toBe(0);
  });
});

describe('layoutToRects', () => {
  it('returns nothing for an empty layout', () => {
    expect(layoutToRects(null)).toEqual({ panes: [], dividers: [] });
  });

  it('lets a lone pane fill the tiler', () => {
    const root = pane('a');

    expect(layoutToRects(root)).toEqual({
      panes: [{ pane: root, insets: { top: 0, right: 0, bottom: 0, left: 0 } }],
      dividers: [],
    });
  });

  it('positions nested panes and dividers', () => {
    const [a, b, c] = [pane('a'), pane('b'), pane('c')];
    const column = createSplit('column', [b, c], [25, 75]);
    const root = createSplit('row', [a, column], [40, 60]);
    const { panes, dividers } = layoutToRects(root);

    expect(panes).toEqual([
      { pane: a, insets: { top: 0, right: 60, bottom: 0, left: 0 } },
      { pane: b, insets: { top: 0, right: 0, bottom: 75, left: 40 } },
      { pane: c, insets: { top: 25, right: 0, bottom: 0, left: 40 } },
    ]);
    expect(dividers).toHaveLength(2);
    expect(dividers).toContainEqual({
      id: `${root.id}:0`,
      split: root,
      index: 0,
      insets: { top: 0, right: 0, bottom: 0, left: 0 },
      position: 40,
    });
    expect(dividers).toContainEqual({
      id: `${column.id}:0`,
      split: column,
      index: 0,
      insets: { top: 0, right: 0, bottom: 0, left: 40 },
      position: 25,
    });
  });

  it('lists panes in creation order, wherever they are', () => {
    const [first, second, third] = [pane('first'), pane('second'), pane('third')];
    const { panes } = layoutToRects(createSplit('row', [third, first, second]));

    expect(panes.map((rect) => rect.pane.id)).toEqual(['first', 'second', 'third']);
  });
});
