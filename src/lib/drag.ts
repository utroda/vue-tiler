/**
 * Drag-and-drop helpers for dragging widgets into panes.
 *
 * Widget drags carry a custom data type, so panes only react to widgets and
 * ignore files, links or text dragged in from elsewhere.
 */

import type { ObjectDirective } from 'vue';
import type { WidgetId } from './types';

/** Data type that marks a drag as a tiler widget. */
export const WIDGET_DRAG_TYPE = 'application/x-tiler-widget';

/**
 * Start dragging a widget. Call from a `dragstart` handler, or use the
 * `v-tiler-widget` directive instead.
 */
export const setWidgetDragData = (event: DragEvent, widgetId: WidgetId): void => {
  if (!event.dataTransfer) {
    return;
  }

  event.dataTransfer.setData(WIDGET_DRAG_TYPE, String(widgetId));
  event.dataTransfer.effectAllowed = 'move';
};

/**
 * Whether a drag carries a widget. Works during `dragenter` and `dragover`,
 * when the data itself can't be read yet.
 */
export const isWidgetDrag = (event: DragEvent): boolean => Boolean(event.dataTransfer?.types.includes(WIDGET_DRAG_TYPE));

/** The dragged widget's id, as a string. Only readable in a `drop` handler. */
export const getWidgetDragData = (event: DragEvent): string | null => event.dataTransfer?.getData(WIDGET_DRAG_TYPE) || null;

const widgetIdByElement = new WeakMap<HTMLElement, WidgetId>();

const handleDragStart = (event: DragEvent) => {
  const widgetId = widgetIdByElement.get(event.currentTarget as HTMLElement);

  if (widgetId !== undefined) {
    setWidgetDragData(event, widgetId);
  }
};

/**
 * Makes an element draggable as the widget with the given id.
 *
 * @example
 * <li v-tiler-widget="'notes'">Notes</li>
 */
export const vTilerWidget: ObjectDirective<HTMLElement, WidgetId> = {
  mounted(element, { value }) {
    widgetIdByElement.set(element, value);
    element.draggable = true;
    element.addEventListener('dragstart', handleDragStart);
  },
  updated(element, { value }) {
    widgetIdByElement.set(element, value);
  },
  unmounted(element) {
    element.removeEventListener('dragstart', handleDragStart);
    widgetIdByElement.delete(element);
  },
};
