<script setup>
  import { onBeforeUnmount, toRaw, ref, computed } from 'vue';
  import { getRelativePosition } from '../utils/index.js';

  const panes = defineModel();
  const props = defineProps({
    index: Number,
  });

  const elRoot = ref(null);

  const bindEvents = () => {
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const unbindEvents = () => {
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);
  };

  const handlePointerMove = (evt) => {
    const relX = getRelativePosition({
      event: evt,
      rootNode: elRoot.value.parentElement,
      box: panes.value[props.index].static
    });

    const pane = panes.value[props.index];
    const nextPane = panes.value[props.index + 1];

    const width = 100 - pane.static.right - pane.static.left;
    const absX = (width * relX) / 100 + pane.box.left;

    const rw = (100 - pane.box.right - pane.box.left);
    const nw = (100 - nextPane.box.right - nextPane.box.left);

    let right = 100 - absX;
    let left = absX;

    // NOTE: This is a bit hacky, but it works for now
    // I need to solve this
    if (rw < 20 && evt.movementX <= 0) {
      right = pane.box.right;
    } else if (nextPane && nw < 20 && evt.movementX >= 0) {
      left = pane.box.left;
    } else {
      nextPane.box.left = left;
      pane.box.right = right;
    }
  };

  const handlePointerUp = () => {
    console.log('handlePointerUp');
    unbindEvents();
  };

  const handlePointerDown = (evt) => {
    console.log('handlePointerDown');

    const pane = panes.value[props.index];
    const rawBox = toRaw(pane.box);

    pane.static = { left: rawBox.left, right: rawBox.right };

    bindEvents();
  }; 

  const asStyle = computed(() => ({
    top: `${panes[index].value.box.top}%`,
    left: `${panes[index].value.box.left}%`,
    right: `${panes[index].value.box.right}%`,
    bottom: `${panes[index].value.box.bottom}%`,
  }));

  onBeforeUnmount(() => {
    unbindEvents();
  });
</script>

<template>
  <div 
    class="divider" 
    ref="elRoot"
    :style="{ inset: `0% ${panes[index].box.right}% 0% ${100 - panes[index].box.right}%`}"
    @pointerdown="handlePointerDown"
  >
    <div class="divider__handle" />
  </div>
</template>

<style scoped>
  .divider {
    position: absolute;
    height: 100%;

    width: var(--divider-size);
    margin-left: calc((var(--divider-size) / 2) * -1);

    cursor: ew-resize;
  }

  .divider:hover .divider__handle {
    display: block;
  }

  .divider__handle {
    display: none;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 1px;
    height: 100%;
    background: #0369a1;
  }
</style>
