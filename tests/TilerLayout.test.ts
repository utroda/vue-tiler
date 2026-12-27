import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { TilerLayout, createPane, createSplit, setWidgetDragData } from '@/lib';
import type { LayoutNode, SplitNode, TilerWidget, WidgetId } from '@/lib';
import { createDragEvent, createPointerEvent, setElementRect } from './helpers';

enableAutoUnmount(afterEach);

/** Has local state, which is lost if the widget is ever re-created. */
const CounterWidget = defineComponent({
  setup() {
    const count = ref(0);

    return () => h('button', { class: 'counter', onClick: () => count.value++ }, `Count ${count.value}`);
  },
});

const counter: TilerWidget = { id: 'counter', title: 'Counter', component: CounterWidget };
const numbered: TilerWidget = { id: 7, title: 'Numbered', component: { render: () => h('p', 'Seven') } };

/** Mount a tiler the way an app uses it: with `v-model:layout` on a ref. */
const mountTiler = async (initialLayout: LayoutNode | null) => {
  const layout = ref(initialLayout);
  const onWidgetPlaced = vi.fn();
  const onPaneRemoved = vi.fn();

  const wrapper = mount(defineComponent({
    setup: () => () => h(TilerLayout, {
      layout: layout.value,
      'onUpdate:layout': (value: LayoutNode | null) => {
        layout.value = value;
      },
      widgets: [counter, numbered],
      'onWidget-placed': onWidgetPlaced,
      'onPane-removed': onPaneRemoved,
    }),
  }), { attachTo: document.body });

  // Widgets move into their panes once the panes exist.
  await nextTick();

  const tiler = wrapper.element as HTMLElement;

  const getTitles = () => [...tiler.querySelectorAll('.tiler-pane__title')].map((title) => title.textContent!.trim());

  const getPane = (title: string) => tiler.querySelectorAll<HTMLElement>('.tiler-pane')[getTitles().indexOf(title)];

  const clickAction = async (title: string, label: string) => {
    getPane(title).querySelector<HTMLElement>(`[aria-label="${label}"]`)!.click();
    await nextTick();
  };

  const dispatchToPane = async (title: string, event: Event) => {
    getPane(title).querySelector('.tiler-pane__content')!.dispatchEvent(event);
    await nextTick();
  };

  const dropWidget = async (title: string, widgetId: WidgetId) => {
    const event = createDragEvent('drop');
    setWidgetDragData(event, widgetId);
    await dispatchToPane(title, event);
  };

  return {
    wrapper, layout, tiler, onWidgetPlaced, onPaneRemoved, getTitles, getPane, clickAction, dispatchToPane, dropWidget,
  };
};

const twoPanes = () => createSplit('row', [createPane({ id: 'a' }), createPane({ id: 'b' })]);

describe('panes', () => {
  it('renders nothing for an empty layout', async () => {
    const { getTitles } = await mountTiler(null);

    expect(getTitles()).toEqual([]);
  });

  it.each([
    { label: 'Split side by side', direction: 'row' },
    { label: 'Split stacked', direction: 'column' },
  ])('splits a pane with "$label"', async ({ label, direction }) => {
    const { layout, getTitles, clickAction } = await mountTiler(createPane({ id: 'a' }));
    await clickAction('Pane a', label);

    expect(getTitles()).toHaveLength(2);
    expect(layout.value).toMatchObject({
      type: 'split',
      direction,
      sizes: [50, 50],
      children: [{ id: 'a' }, { type: 'pane', widgetId: null }],
    });
  });

  it('closes a pane and gives its space to the other', async () => {
    const { getTitles, getPane, clickAction, onPaneRemoved } = await mountTiler(twoPanes());
    expect(getPane('Pane b').style.left).toBe('50%');

    await clickAction('Pane a', 'Close pane');

    expect(getTitles()).toEqual(['Pane b']);
    expect(getPane('Pane b').style.left).toBe('0%');
    expect(onPaneRemoved).toHaveBeenCalledOnce();
    expect(onPaneRemoved).toHaveBeenCalledWith(expect.objectContaining({ id: 'a' }));
  });

  it('empties the layout when the last pane is closed', async () => {
    const { layout, getTitles, clickAction } = await mountTiler(createPane({ id: 'a' }));
    await clickAction('Pane a', 'Close pane');

    expect(layout.value).toBeNull();
    expect(getTitles()).toEqual([]);
  });
});

describe('dropping widgets', () => {
  it('shows the dropped widget in the pane', async () => {
    const { getTitles, getPane, dropWidget, onWidgetPlaced } = await mountTiler(twoPanes());
    await dropWidget('Pane b', 'counter');

    expect(getTitles()).toEqual(['Pane a', 'Counter']);
    expect(getPane('Counter').querySelector('.counter')).not.toBeNull();
    expect(onWidgetPlaced).toHaveBeenCalledOnce();
    expect(onWidgetPlaced).toHaveBeenCalledWith({ widgetId: 'counter', paneId: 'b' });
  });

  it('keeps numeric widget ids numeric', async () => {
    const { layout, dropWidget, onWidgetPlaced } = await mountTiler(createPane({ id: 'a' }));
    await dropWidget('Pane a', 7);

    expect(layout.value).toMatchObject({ widgetId: 7 });
    expect(onWidgetPlaced).toHaveBeenCalledWith({ widgetId: 7, paneId: 'a' });
  });

  it('ignores unknown widgets', async () => {
    const { getTitles, dropWidget, onWidgetPlaced } = await mountTiler(twoPanes());
    await dropWidget('Pane a', 'missing');

    expect(getTitles()).toEqual(['Pane a', 'Pane b']);
    expect(onWidgetPlaced).not.toHaveBeenCalled();
  });

  it('accepts and highlights widget drags only', async () => {
    const { getPane, dispatchToPane } = await mountTiler(twoPanes());

    const textEnter = createDragEvent('dragenter');
    textEnter.dataTransfer!.setData('text/plain', 'counter');
    await dispatchToPane('Pane a', textEnter);

    expect(textEnter.defaultPrevented).toBe(false);
    expect(getPane('Pane a').classList).not.toContain('is-drop-target');

    const widgetEnter = createDragEvent('dragenter');
    setWidgetDragData(widgetEnter, 'counter');
    await dispatchToPane('Pane a', widgetEnter);

    expect(widgetEnter.defaultPrevented).toBe(true);
    expect(getPane('Pane a').classList).toContain('is-drop-target');

    // Browsers only allow a drop when dragover is cancelled too.
    const widgetOver = createDragEvent('dragover', widgetEnter.dataTransfer);
    await dispatchToPane('Pane a', widgetOver);
    expect(widgetOver.defaultPrevented).toBe(true);

    await dispatchToPane('Pane a', createDragEvent('dragleave', widgetEnter.dataTransfer));
    expect(getPane('Pane a').classList).not.toContain('is-drop-target');
  });
});

describe('widget state', () => {
  const mountWithCount = async () => {
    const tiler = await mountTiler(createSplit('row', [
      createPane({ id: 'a', widgetId: 'counter' }),
      createPane({ id: 'b' }),
    ]));
    const element = tiler.getPane('Counter').querySelector<HTMLElement>('.counter')!;
    element.click();
    element.click();
    await nextTick();
    expect(element.textContent).toBe('Count 2');

    return tiler;
  };

  it('survives moving to another pane', async () => {
    const { getTitles, getPane, dropWidget } = await mountWithCount();
    await dropWidget('Pane b', 'counter');

    expect(getTitles()).toEqual(['Pane a', 'Counter']);
    expect(getPane('Counter').querySelector('.counter')!.textContent).toBe('Count 2');
  });

  it('survives splitting its pane', async () => {
    const { getPane, clickAction } = await mountWithCount();
    await clickAction('Counter', 'Split stacked');

    expect(getPane('Counter').querySelector('.counter')!.textContent).toBe('Count 2');
  });

  it('survives closing its pane and being dropped elsewhere', async () => {
    const { tiler, getPane, clickAction, dropWidget } = await mountWithCount();
    await clickAction('Counter', 'Close pane');
    expect(tiler.querySelector('.counter')).toBeNull();

    await dropWidget('Pane b', 'counter');
    expect(getPane('Counter').querySelector('.counter')!.textContent).toBe('Count 2');
  });

  it('leaves nothing behind when the tiler is unmounted', async () => {
    const { wrapper } = await mountWithCount();
    wrapper.unmount();

    expect(document.querySelector('.counter')).toBeNull();
    expect(document.querySelector('.tiler-parking')).toBeNull();
  });
});

describe('dividers', () => {
  /** Mount a tiler and get hold of its innermost divider with the given orientation. */
  const mountWithDivider = async (initialLayout: LayoutNode, orientation: 'vertical' | 'horizontal') => {
    const mounted = await mountTiler(initialLayout);
    setElementRect(mounted.tiler, { left: 100, top: 50, width: 1000, height: 500 });

    // Outer dividers are rendered before the ones nested inside them.
    const dividers = mounted.tiler.querySelectorAll<HTMLElement>(`[aria-orientation="${orientation}"]`);
    const divider = dividers[dividers.length - 1];
    divider.setPointerCapture = vi.fn();

    const point = async (type: string, init?: MouseEventInit) => {
      divider.dispatchEvent(createPointerEvent(type, init));
      await nextTick();
    };

    return { ...mounted, point };
  };

  it('resizes the panes beside it while dragging', async () => {
    const { layout, getPane, point } = await mountWithDivider(twoPanes(), 'vertical');
    await point('pointerdown', { clientX: 600 });
    await point('pointermove', { clientX: 400 });

    expect((layout.value as SplitNode).sizes).toEqual([30, 70]);
    expect(getPane('Pane a').style.right).toBe('70%');
    expect(getPane('Pane b').style.left).toBe('30%');

    await point('pointerup');
    await point('pointermove', { clientX: 700 });
    expect((layout.value as SplitNode).sizes).toEqual([30, 70]);
  });

  it('keeps panes at their minimum size', async () => {
    const { layout, point } = await mountWithDivider(twoPanes(), 'vertical');
    await point('pointerdown', { clientX: 600 });

    await point('pointermove', { clientX: 0 });
    expect((layout.value as SplitNode).sizes).toEqual([20, 80]);

    await point('pointermove', { clientX: 2000 });
    expect((layout.value as SplitNode).sizes).toEqual([80, 20]);
  });

  it('resizes a nested split relative to its own area', async () => {
    // The inner row covers the right half of the tiler.
    const { layout, point } = await mountWithDivider(createSplit('row', [
      createPane({ id: 'a' }),
      createSplit('column', [
        createPane({ id: 'b' }),
        createSplit('row', [createPane({ id: 'c' }), createPane({ id: 'd' })]),
      ]),
    ]), 'vertical');
    await point('pointerdown', { clientX: 850 });
    await point('pointermove', { clientX: 725 });

    expect(layout.value).toMatchObject({
      sizes: [50, 50],
      children: [{ id: 'a' }, { sizes: [50, 50], children: [{ id: 'b' }, { sizes: [25, 75] }] }],
    });
  });

  it('follows the pointer vertically between stacked panes', async () => {
    const { layout, point } = await mountWithDivider(createSplit('row', [
      createPane({ id: 'a' }),
      createSplit('column', [createPane({ id: 'b' }), createPane({ id: 'c' })]),
    ]), 'horizontal');
    await point('pointerdown', { clientY: 300 });
    await point('pointermove', { clientY: 425 });

    expect(layout.value).toMatchObject({ sizes: [50, 50], children: [{ id: 'a' }, { sizes: [75, 25] }] });
  });

  it('ignores buttons other than the main one', async () => {
    const { layout, point } = await mountWithDivider(twoPanes(), 'vertical');
    await point('pointerdown', { button: 2, clientX: 600 });
    await point('pointermove', { clientX: 400 });

    expect((layout.value as SplitNode).sizes).toEqual([50, 50]);
  });
});
