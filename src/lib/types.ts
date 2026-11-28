import type { Component } from 'vue';

/** `row` places children side by side, `column` stacks them. */
export type SplitDirection = 'row' | 'column';

export type WidgetId = string | number;

export type PaneId = string | number;

export interface PaneNode {
  type: 'pane';
  id: PaneId;
  /** Creation order. Panes render in this order so their DOM nodes never move. */
  order: number;
  /** The widget shown in this pane, if any. */
  widgetId: WidgetId | null;
}

export interface SplitNode {
  type: 'split';
  id: string;
  direction: SplitDirection;
  /** At least two. */
  children: LayoutNode[];
  /** Each child's share of the split, in percent. Adds up to 100. */
  sizes: number[];
}

export type LayoutNode = PaneNode | SplitNode;

/** Distances from each edge of the tiler, in percent of its size. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface PaneRect {
  pane: PaneNode;
  insets: Insets;
}

export interface DividerRect {
  id: string;
  /** The split this divider resizes. */
  split: SplitNode;
  /** Sits between `split.children[index]` and `split.children[index + 1]`. */
  index: number;
  /** The split's own insets. */
  insets: Insets;
  /** Along the split's direction, in percent of the tiler. */
  position: number;
}

export interface TilerWidget {
  id: WidgetId;
  component: Component;
  /** Shown in the pane header by default. */
  title?: string;
  /** Passed to the component. */
  props?: Record<string, unknown>;
}

export interface WidgetPlacement {
  widgetId: WidgetId;
  paneId: PaneId;
}
