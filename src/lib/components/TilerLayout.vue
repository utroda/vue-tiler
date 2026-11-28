<script setup lang="ts">
  import { computed, shallowReactive, toRaw, onBeforeMount, onUnmounted } from 'vue';
  import {
    layoutToRects,
    splitPane,
    removePane,
    placeWidget,
    getWidgetPlacements,
  } from '../layout';
  import { getWidgetDragData } from '../drag';
  import type {
    LayoutNode,
    PaneId,
    PaneNode,
    SplitDirection,
    TilerWidget,
    WidgetId,
    WidgetPlacement,
  } from '../types';
  import TilerPane from './TilerPane.vue';
  import TilerDivider from './TilerDivider.vue';

  /** Root of the layout tree, or `null` for an empty tiler. */
  const layout = defineModel<LayoutNode | null>('layout', { default: null });

  const props = withDefaults(defineProps<{
    /**
     * Widgets that can be dragged into panes. Every widget is mounted once,
     * up front, and moved between panes, so its state survives moves, splits
     * and closing its pane.
     */
    widgets?: TilerWidget[];
    /** Width of the divider grab area, in px. */
    dividerSize?: number;
    /** Minimum pane size, in percent of the split it is in. */
    minPaneSize?: number;
  }>(), {
    widgets: () => [],
    dividerSize: 10,
    minPaneSize: 20,
  });

  const emit = defineEmits<{
    /** A widget was dropped into a pane. */
    'widget-placed': [placement: WidgetPlacement];
    /** A pane was closed from its header. */
    'pane-removed': [pane: PaneNode];
  }>();

  defineSlots<{
    /** Pane header text. Defaults to the widget's `title`, or `Pane <id>`. */
    'pane-title'?(props: { pane: PaneNode; widget: TilerWidget | null }): unknown;
    /** Shown in panes without a widget. */
    'pane-empty'?(props: { pane: PaneNode }): unknown;
  }>();

  const rects = computed(() => layoutToRects(layout.value));
  const placements = computed(() => getWidgetPlacements(layout.value));
  // Drag data is always a string, so look widgets up by their stringified id.
  const widgetsByDragId = computed(() => new Map(props.widgets.map((widget) => [String(widget.id), widget])));

  const findWidget = (widgetId: WidgetId | null): TilerWidget | null => (
    widgetId === null ? null : widgetsByDragId.value.get(String(widgetId)) ?? null
  );

  const paneContentElements = shallowReactive(new Map<PaneId, HTMLElement>());

  const setPaneContentElement = (paneId: PaneId, element: HTMLElement | null) => {
    if (element) {
      paneContentElements.set(paneId, element);
    } else {
      paneContentElements.delete(paneId);
    }
  };

  // Widgets not shown in any pane stay mounted here, out of sight.
  const parkingElement = document.createElement('div');
  parkingElement.hidden = true;
  parkingElement.className = 'tiler-parking';

  onBeforeMount(() => document.body.appendChild(parkingElement));
  onUnmounted(() => parkingElement.remove());

  const getTeleportTarget = (widget: TilerWidget): HTMLElement => {
    const paneId = placements.value.get(widget.id);

    return (paneId !== undefined && paneContentElements.get(paneId)) || parkingElement;
  };

  const handleSplit = (pane: PaneNode, direction: SplitDirection) => {
    layout.value = splitPane(layout.value, pane.id, direction);
  };

  const handleRemove = (pane: PaneNode) => {
    layout.value = removePane(layout.value, pane.id);
    emit('pane-removed', pane);
  };

  const handleWidgetDrop = (pane: PaneNode, event: DragEvent) => {
    const dragId = getWidgetDragData(event);
    const widget = dragId === null ? undefined : widgetsByDragId.value.get(dragId);

    if (!widget) {
      return;
    }

    layout.value = placeWidget(layout.value, pane.id, widget.id);
    emit('widget-placed', { widgetId: widget.id, paneId: pane.id });
  };
</script>

<template>
  <div
    class="tiler"
    :style="{ '--tiler-divider-size': `${dividerSize}px` }"
  >
    <TilerPane
      v-for="{ pane, insets } in rects.panes"
      :key="pane.id"
      :pane="pane"
      :insets="insets"
      :widget="findWidget(pane.widgetId)"
      @split="handleSplit(pane, $event)"
      @remove="handleRemove(pane)"
      @widget-drop="handleWidgetDrop(pane, $event)"
      @content-element="setPaneContentElement(pane.id, $event)"
    >
      <template
        v-if="$slots['pane-title']"
        #title="slotProps"
      >
        <slot
          name="pane-title"
          v-bind="slotProps"
        />
      </template>
      <template
        v-if="$slots['pane-empty']"
        #empty="slotProps"
      >
        <slot
          name="pane-empty"
          v-bind="slotProps"
        />
      </template>
    </TilerPane>
    <TilerDivider
      v-for="divider in rects.dividers"
      :key="divider.id"
      :split="divider.split"
      :index="divider.index"
      :insets="divider.insets"
      :position="divider.position"
      :min-pane-size="minPaneSize"
    />
    <Teleport
      v-for="widget in widgets"
      :key="widget.id"
      :to="getTeleportTarget(widget)"
    >
      <!-- toRaw: widget lists are often reactive, and Vue warns on reactive components. -->
      <component
        :is="toRaw(widget.component)"
        v-bind="widget.props"
      />
    </Teleport>
  </div>
</template>

<style>
  /* Theme tokens. :where() keeps specificity at zero so any .tiler rule overrides them. */
  :where(.tiler) {
    --tiler-gap: 0.375rem;
    --tiler-radius: 12px;
    --tiler-radius-sm: 8px;

    --tiler-surface: #ffffff;
    --tiler-surface-muted: #f7f8fa;
    --tiler-surface-hover: #eef0f4;
    --tiler-border: #e3e6eb;
    --tiler-border-strong: #cfd4dc;
    --tiler-text: #111827;
    --tiler-text-muted: #6b7280;
    --tiler-accent: #4f46e5;
    --tiler-accent-soft: rgba(79, 70, 229, 0.1);
    --tiler-danger: #dc2626;
    --tiler-danger-soft: rgba(220, 38, 38, 0.1);

    --tiler-shadow-sm: 0 1px 2px rgba(17, 24, 39, 0.05), 0 1px 3px rgba(17, 24, 39, 0.08);
    --tiler-shadow-md: 0 4px 12px rgba(17, 24, 39, 0.08), 0 12px 32px rgba(17, 24, 39, 0.08);
  }

  /* Only the tiler's own elements: widgets keep whatever box-sizing they use. */
  .tiler,
  .tiler-pane,
  .tiler-pane__header,
  .tiler-pane__content,
  .tiler-pane__empty,
  .tiler-pane__drop-overlay,
  .tiler-divider {
    box-sizing: border-box;
  }
</style>

<style scoped>
  .tiler {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }
</style>
