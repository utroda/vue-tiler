<script setup>
  import { ref, computed } from 'vue';
  import { getAbsolutePosition, clampDividerPosition } from '../utils/index.js';
  import { AXIS } from '../utils/tree.js';

  const props = defineProps({
    // The split node this divider resizes; its `sizes` are updated in place.
    split: { type: Object, required: true },
    // Sits between split.children[index] and split.children[index + 1].
    index: { type: Number, required: true },
    // The split's box in tiler percent ({ top, left, right, bottom }).
    box: { type: Object, required: true },
    // Divider position along the split axis, in tiler percent.
    position: { type: Number, required: true },
  });

  const elRoot = ref(null);
  const isDragging = ref(false);

  const isRow = computed(() => props.split.direction === 'row');

  const asStyle = computed(() => (isRow.value
    ? { left: `${props.position}%`, top: `${props.box.top}%`, bottom: `${props.box.bottom}%` }
    : { top: `${props.position}%`, left: `${props.box.left}%`, right: `${props.box.right}%` }
  ));

  const handlePointerDown = (evt) => {
    // Primary button / touch / pen contact only.
    if (evt.button !== 0) {
      return;
    }

    evt.preventDefault();
    // Capture so moves keep arriving even over iframes or outside the window.
    elRoot.value.setPointerCapture(evt.pointerId);
    isDragging.value = true;
  };

  const handlePointerMove = (evt) => {
    if (!isDragging.value) {
      return;
    }

    const [startKey, endKey] = AXIS[props.split.direction];
    const span = 100 - props.box[startKey] - props.box[endKey];

    // Pointer position in percent of the tiler, then of this split.
    const abs = getAbsolutePosition({
      event: evt,
      rootNode: elRoot.value.parentElement,
      axis: isRow.value ? 'x' : 'y',
    });
    const rel = ((abs - props.box[startKey]) / span) * 100;

    const { sizes } = props.split;
    const i = props.index;
    const start = sizes.slice(0, i).reduce((sum, s) => sum + s, 0);
    const end = start + sizes[i] + sizes[i + 1];
    const x = clampDividerPosition({ x: rel, start, end });

    sizes[i] = x - start;
    sizes[i + 1] = end - x;
  };

  // Pointer capture is released automatically on pointerup / pointercancel.
  const stopDragging = () => {
    isDragging.value = false;
  };
</script>

<template>
  <div
    class="divider"
    :class="{
      'divider--row': isRow,
      'divider--column': !isRow,
      'is--dragging': isDragging,
    }"
    ref="elRoot"
    :style="asStyle"
    @pointerdown="handlePointerDown"
    @pointermove="handlePointerMove"
    @pointerup="stopDragging"
    @pointercancel="stopDragging"
    @lostpointercapture="stopDragging"
  >
    <div class="divider__handle" />
  </div>
</template>

<style scoped>
  .divider {
    position: absolute;
    touch-action: none;
  }

  /* Between side-by-side panes: a vertical bar. */
  .divider--row {
    width: var(--divider-size);
    margin-left: calc((var(--divider-size) / 2) * -1);
    cursor: ew-resize;
  }

  /* Between stacked panes: a horizontal bar. */
  .divider--column {
    height: var(--divider-size);
    margin-top: calc((var(--divider-size) / 2) * -1);
    cursor: ns-resize;
  }

  .divider__handle {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    border-radius: 999px;
    background: var(--accent);
    opacity: 0;
    transition: opacity 0.15s;
  }

  .divider:hover .divider__handle,
  .divider.is--dragging .divider__handle {
    opacity: 1;
  }

  /* Inset from the ends so the line sits between the pane cards. */
  .divider--row .divider__handle {
    width: 2px;
    height: calc(100% - 2 * var(--pane-gap) - 1rem);
  }

  .divider--column .divider__handle {
    width: calc(100% - 2 * var(--pane-gap) - 1rem);
    height: 2px;
  }
</style>
