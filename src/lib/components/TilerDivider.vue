<script setup lang="ts">
  import { ref, computed } from 'vue';
  import { getPointerPercent, clampDividerPosition } from '../geometry';
  import { EDGES_BY_DIRECTION } from '../layout';
  import type { Insets, SplitNode } from '../types';

  const props = defineProps<{
    /** The split this divider resizes. Its `sizes` are updated in place. */
    split: SplitNode;
    /** Sits between `split.children[index]` and `split.children[index + 1]`. */
    index: number;
    /** The split's own insets. */
    insets: Insets;
    /** Along the split's direction, in percent of the tiler. */
    position: number;
    /** Minimum pane size, in percent of the split. */
    minPaneSize: number;
  }>();

  const rootElement = ref<HTMLElement | null>(null);
  const isDragging = ref(false);

  const isRow = computed(() => props.split.direction === 'row');

  const positionStyle = computed(() => (isRow.value
    ? { left: `${props.position}%`, top: `${props.insets.top}%`, bottom: `${props.insets.bottom}%` }
    : { top: `${props.position}%`, left: `${props.insets.left}%`, right: `${props.insets.right}%` }
  ));

  const handlePointerDown = (event: PointerEvent) => {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    // Capture keeps pointermove coming while over iframes or outside the window.
    rootElement.value!.setPointerCapture(event.pointerId);
    isDragging.value = true;
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!isDragging.value) {
      return;
    }

    const [startEdge, endEdge] = EDGES_BY_DIRECTION[props.split.direction];
    const splitStart = props.insets[startEdge];
    const splitSpan = 100 - props.insets[startEdge] - props.insets[endEdge];

    const tilerElement = rootElement.value!.parentElement!;
    const pointerInTiler = getPointerPercent(event, tilerElement, isRow.value ? 'x' : 'y');
    const pointerInSplit = ((pointerInTiler - splitStart) / splitSpan) * 100;

    const { sizes } = props.split;
    const before = props.index;
    const after = props.index + 1;
    const start = sizes.slice(0, before).reduce((sum, size) => sum + size, 0);
    const end = start + sizes[before] + sizes[after];

    const position = clampDividerPosition({
      position: pointerInSplit,
      start,
      end,
      minSize: props.minPaneSize,
    });

    sizes[before] = position - start;
    sizes[after] = end - position;
  };

  const stopDragging = () => {
    isDragging.value = false;
  };
</script>

<template>
  <div
    ref="rootElement"
    class="tiler-divider"
    :class="[
      isRow ? 'tiler-divider--row' : 'tiler-divider--column',
      { 'is-dragging': isDragging },
    ]"
    :style="positionStyle"
    role="separator"
    :aria-orientation="isRow ? 'vertical' : 'horizontal'"
    @pointerdown="handlePointerDown"
    @pointermove="handlePointerMove"
    @pointerup="stopDragging"
    @pointercancel="stopDragging"
    @lostpointercapture="stopDragging"
  >
    <div class="tiler-divider__line" />
  </div>
</template>

<style scoped>
  .tiler-divider {
    position: absolute;
    touch-action: none;
  }

  .tiler-divider--row {
    width: var(--tiler-divider-size);
    margin-left: calc(var(--tiler-divider-size) / -2);
    cursor: ew-resize;
  }

  .tiler-divider--column {
    height: var(--tiler-divider-size);
    margin-top: calc(var(--tiler-divider-size) / -2);
    cursor: ns-resize;
  }

  .tiler-divider__line {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    border-radius: 999px;
    background: var(--tiler-accent);
    opacity: 0;
    transition: opacity 0.15s;
  }

  .tiler-divider:hover .tiler-divider__line,
  .tiler-divider.is-dragging .tiler-divider__line {
    opacity: 1;
  }

  /* Shortened at both ends so the line stays between the pane cards. */
  .tiler-divider--row .tiler-divider__line {
    width: 2px;
    height: calc(100% - 2 * var(--tiler-gap) - 1rem);
  }

  .tiler-divider--column .tiler-divider__line {
    width: calc(100% - 2 * var(--tiler-gap) - 1rem);
    height: 2px;
  }
</style>
