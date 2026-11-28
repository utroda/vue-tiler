<script setup lang="ts">
  import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
  import { isWidgetDrag } from '../drag';
  import type { Insets, PaneNode, SplitDirection, TilerWidget } from '../types';

  const props = withDefaults(defineProps<{
    pane: PaneNode;
    insets: Insets;
    /** The widget shown in this pane, if any. */
    widget?: TilerWidget | null;
  }>(), {
    widget: null,
  });

  const emit = defineEmits<{
    split: [direction: SplitDirection];
    remove: [];
    'widget-drop': [event: DragEvent];
    /** The element widgets are teleported into; `null` on unmount. */
    'content-element': [element: HTMLElement | null];
  }>();

  defineSlots<{
    title?(props: { pane: PaneNode; widget: TilerWidget | null }): unknown;
    empty?(props: { pane: PaneNode }): unknown;
  }>();

  const contentElement = ref<HTMLElement | null>(null);

  // dragenter/dragleave also fire for every child element crossed, so track
  // depth instead of toggling on each event.
  const dragDepth = ref(0);
  const isDropTarget = computed(() => dragDepth.value > 0);

  const handleDragEnter = (event: DragEvent) => {
    if (!isWidgetDrag(event)) {
      return;
    }

    event.preventDefault();
    dragDepth.value++;
  };

  const handleDragOver = (event: DragEvent) => {
    if (!isWidgetDrag(event)) {
      return;
    }

    event.preventDefault();
    event.dataTransfer!.dropEffect = 'move';
  };

  const handleDragLeave = (event: DragEvent) => {
    if (isWidgetDrag(event)) {
      dragDepth.value = Math.max(0, dragDepth.value - 1);
    }
  };

  const handleDrop = (event: DragEvent) => {
    if (!isWidgetDrag(event)) {
      return;
    }

    event.preventDefault();
    dragDepth.value = 0;
    emit('widget-drop', event);
  };

  const positionStyle = computed(() => ({
    top: `${props.insets.top}%`,
    right: `${props.insets.right}%`,
    bottom: `${props.insets.bottom}%`,
    left: `${props.insets.left}%`,
  }));

  onMounted(() => emit('content-element', contentElement.value));
  onBeforeUnmount(() => emit('content-element', null));
</script>

<template>
  <section
    class="tiler-pane"
    :class="{ 'is-drop-target': isDropTarget }"
    :style="positionStyle"
  >
    <header class="tiler-pane__header">
      <span class="tiler-pane__title">
        <slot
          name="title"
          :pane="pane"
          :widget="widget"
        >
          {{ widget?.title ?? `Pane ${pane.id}` }}
        </slot>
      </span>
      <div class="tiler-pane__actions">
        <button
          type="button"
          class="tiler-pane__action"
          title="Split side by side"
          aria-label="Split side by side"
          @click="emit('split', 'row')"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2" />
            <path d="M8 2.75v10.5" />
          </svg>
        </button>
        <button
          type="button"
          class="tiler-pane__action"
          title="Split stacked"
          aria-label="Split stacked"
          @click="emit('split', 'column')"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2" />
            <path d="M1.75 8h12.5" />
          </svg>
        </button>
        <button
          type="button"
          class="tiler-pane__action tiler-pane__action--danger"
          title="Close pane"
          aria-label="Close pane"
          @click="emit('remove')"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
          </svg>
        </button>
      </div>
    </header>
    <div
      ref="contentElement"
      class="tiler-pane__content"
      @dragenter="handleDragEnter"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
    >
      <div
        v-if="!widget"
        class="tiler-pane__empty"
      >
        <slot
          name="empty"
          :pane="pane"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke-dasharray="3 3" />
            <path d="M12 8.5v7M8.5 12h7" />
          </svg>
          <span>Drag a widget here</span>
        </slot>
      </div>
      <div class="tiler-pane__drop-overlay">
        <span>Drop to show here</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
  .tiler-pane {
    position: absolute;
    margin: var(--tiler-gap);

    display: flex;
    flex-direction: column;
    overflow: hidden;

    border: 1px solid var(--tiler-border);
    border-radius: var(--tiler-radius);
    background: var(--tiler-surface);
    color: var(--tiler-text);
    box-shadow: var(--tiler-shadow-sm);
    transition: box-shadow 0.2s, border-color 0.2s;
  }

  .tiler-pane:focus-within {
    border-color: var(--tiler-border-strong);
  }

  .tiler-pane.is-drop-target {
    border-color: var(--tiler-accent);
    box-shadow: 0 0 0 3px var(--tiler-accent-soft), var(--tiler-shadow-md);
  }

  .tiler-pane__header {
    flex: 0 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    height: 2.5rem;
    padding: 0 0.375rem 0 0.875rem;

    border-bottom: 1px solid var(--tiler-border);
    background: var(--tiler-surface-muted);
    user-select: none;
  }

  .tiler-pane__title {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--tiler-text-muted);
  }

  .tiler-pane__actions {
    display: flex;
    flex-shrink: 0;
    gap: 0.125rem;
  }

  .tiler-pane__action {
    display: grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    padding: 0;

    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--tiler-text-muted);
    cursor: pointer;
    transition: background-color 0.15s, color 0.15s;
  }

  .tiler-pane__action:hover {
    background: var(--tiler-surface-hover);
    color: var(--tiler-text);
  }

  .tiler-pane__action--danger:hover {
    background: var(--tiler-danger-soft);
    color: var(--tiler-danger);
  }

  .tiler-pane__action:focus-visible {
    outline: 2px solid var(--tiler-accent);
    outline-offset: 1px;
  }

  .tiler-pane__action svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
  }

  .tiler-pane__content {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    padding: 1rem;
    overflow-y: auto;
    overflow-x: hidden;

    /* Lets widgets use @container queries and cq* units against the pane. */
    container: tiler-pane / inline-size;
  }

  .tiler-pane__empty {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 1rem;

    color: var(--tiler-text-muted);
    font-size: 0.8125rem;
    text-align: center;
    pointer-events: none;
    transition: opacity 0.15s;
  }

  .tiler-pane__empty svg {
    width: 2rem;
    height: 2rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.25;
    stroke-linecap: round;
    opacity: 0.6;
  }

  .is-drop-target .tiler-pane__empty {
    opacity: 0;
  }

  .tiler-pane__drop-overlay {
    position: absolute;
    inset: 0.5rem;
    z-index: 1;
    display: grid;
    place-items: center;

    border: 2px dashed var(--tiler-accent);
    border-radius: var(--tiler-radius-sm);
    background: var(--tiler-accent-soft);
    color: var(--tiler-accent);
    font-weight: 600;
    font-size: 0.8125rem;

    pointer-events: none;
    opacity: 0;
    transition: opacity 0.15s;
  }

  .tiler-pane__drop-overlay span {
    padding: 0.25rem 0.625rem;
    border-radius: 999px;
    background: var(--tiler-surface);
    box-shadow: var(--tiler-shadow-sm);
  }

  .is-drop-target .tiler-pane__drop-overlay {
    opacity: 1;
  }
</style>
