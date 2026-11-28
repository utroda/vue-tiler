<script setup>
  import { ref, onBeforeUnmount, watch, markRaw } from 'vue';

  const props = defineProps({
    offset: {
      type: Number,
      default: 0
    },
    box: {
      type: Object,
      default: () => ({ top: 0, left: 0, right: 0, bottom: 0 })
    }
  });

  const dividerEl = ref(null);
  const percentage = ref(0);
  const box = ref(props.box);

  let bb = null;
  const minPanelSize = 20;

  const emit = defineEmits(['percentage', 'onPointerUp']);

  watch(percentage, (value) => {
    emit('percentage', value);
  });

  const clamp = (value, min, max) => {
    return Math.min(Math.max(value, min), max);
  }

  const getRelativeX = (box, absX) => {
    const width = 100 - box.right - box.left;
    const relX = ((absX - box.left) / width) * 100;
    return relX;
  }

  const onPointerMove = (evt) => {
    percentage.value =  calculatePercentage(evt, bb);
  }

  const onPointerUp = (evt) => {
    console.log('onPointerUp');
    bb = null;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
  }

  const bindEvents = () => {
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  }

  const calculatePercentage = (evt) => {
    const rootBox = dividerEl.value.parentElement.getBoundingClientRect();
    const absX = ((evt.clientX - rootBox.left) / rootBox.width) * 100;

    const box = dividerEl.value.getBoundingClientRect();
    const relX = getRelativeX({ left: bb?.left, right: bb?.right }, absX);

    const clamped = clamp(relX, minPanelSize, 100);

    return { relX: clamped, absX };
  }

  const onDividerDown = (evt) => {
    console.log('onDividerDown', evt);
    console.log('dividerEl', dividerEl.value.parentElement);

    bindEvents();

    bb = markRaw({ left: props.box.left, right: props.box.right });
    percentage.value = calculatePercentage(evt, bb);
  }

  onBeforeUnmount(() => {
    onPointerUp();
  });
</script>

<template>
  <div 
    ref="dividerEl"
    class="divider" 
    :style="{ inset: `0% ${box.right}% 0% ${100 - box.right}%`}"
    @pointerdown="onDividerDown"
  >
    &nbsp;
  </div>
</template>

<style scoped>
  .divider {
    position: absolute;
    width: 6px;
    background: #333;
    cursor: ew-resize;
    z-index: 1;
    user-select: none;
  }
</style>
