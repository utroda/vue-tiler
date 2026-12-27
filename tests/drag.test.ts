import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref, withDirectives } from 'vue';
import {
  WIDGET_DRAG_TYPE,
  getWidgetDragData,
  isWidgetDrag,
  setWidgetDragData,
  vTilerWidget,
} from '@/lib/drag';
import type { WidgetId } from '@/lib/types';
import { createDragEvent } from './helpers';

describe('widget drag data', () => {
  it('marks a drag as a widget and carries its id', () => {
    const event = createDragEvent('dragstart');
    setWidgetDragData(event, 'notes');

    expect(event.dataTransfer!.types).toEqual([WIDGET_DRAG_TYPE]);
    expect(event.dataTransfer!.effectAllowed).toBe('move');
    expect(isWidgetDrag(event)).toBe(true);
    expect(getWidgetDragData(event)).toBe('notes');
  });

  it('carries numeric ids as strings', () => {
    const event = createDragEvent('dragstart');
    setWidgetDragData(event, 7);

    expect(getWidgetDragData(event)).toBe('7');
  });

  it('does not take other drags for widgets', () => {
    const event = createDragEvent('drop');
    event.dataTransfer!.setData('text/plain', 'notes');

    expect(isWidgetDrag(event)).toBe(false);
    expect(getWidgetDragData(event)).toBeNull();
  });

  it('copes with events without drag data', () => {
    const event = createDragEvent('dragstart', null);

    expect(() => setWidgetDragData(event, 'notes')).not.toThrow();
    expect(isWidgetDrag(event)).toBe(false);
    expect(getWidgetDragData(event)).toBeNull();
  });
});

describe('v-tiler-widget', () => {
  const mountItem = (initialId: WidgetId) => {
    const widgetId = ref(initialId);
    const wrapper = mount(defineComponent({
      setup: () => () => withDirectives(h('li'), [[vTilerWidget, widgetId.value]]),
    }));

    return { wrapper, widgetId, element: wrapper.element as HTMLElement };
  };

  const startDrag = (element: HTMLElement) => {
    const event = createDragEvent('dragstart');
    element.dispatchEvent(event);

    return event;
  };

  it('makes the element draggable as the widget', () => {
    const { element } = mountItem('notes');

    expect(element.draggable).toBe(true);
    expect(getWidgetDragData(startDrag(element))).toBe('notes');
  });

  it('follows changes to the widget id', async () => {
    const { element, widgetId } = mountItem('notes');
    widgetId.value = 'chart';
    await nextTick();

    expect(getWidgetDragData(startDrag(element))).toBe('chart');
  });

  it('stops handling drags once unmounted', () => {
    const { element, wrapper } = mountItem('notes');
    wrapper.unmount();

    expect(isWidgetDrag(startDrag(element))).toBe(false);
  });
});
