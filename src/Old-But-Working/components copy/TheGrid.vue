<script>
export const Pane = (opts) => {
  return {
    id: opts.id,
    content: opts.content,
    split: 0,
    box: { top: 0, left: 0, right: 0, bottom: 0 }
  }
};
</script>

<script setup>
  import { onMounted, ref, toRaw, markRaw } from 'vue';
  import ThePane from './Pane.vue';

  defineOptions({
    name: 'TheGrid'
  })
 
  const props = defineProps({
    initialPanes: {
      type: Array,
      default: () => []
    },
    dividerWidth: {
      type: Number,
      default: 6
    }
  });

  const rootEl = ref(null);
  const dividerEl = ref(null);
  const targetIndex = ref(null);

  const clamp = (value, min, max) => {
    return Math.min(Math.max(value, min), max);
  }

  const getRelativeX = (box, absX) => {
    const width = 100 - box.right - box.left;
    const relX = ((absX - box.left) / width) * 100;
    return relX;
  }

  const calcBox = (evt) => {
    const rootBox = rootEl.value.parentElement.getBoundingClientRect();
    const pane = panes.value[targetIndex.value];
    const rawBox = pane.static;

    const box = evt.target.getBoundingClientRect();
    const absX = ((evt.clientX - rootBox.left) / rootBox.width) * 100;
    const relX = getRelativeX({ left: rawBox.left, right: rawBox.right }, absX);

    // NOTE: might try 80/20 instead of 20/80
    return relX;
  }

  const onPointerMove = (evt) => {
    const relX = calcBox(evt);
    const pane = panes.value[targetIndex.value];
    const nextPane = panes.value[targetIndex.value + 1];

    const width = 100 - pane.static.right - pane.static.left;
    const absX = (width * relX) / 100 + pane.box.left;

    const rw = (100 - pane.box.right - pane.box.left);
    const nw = (100 - nextPane.box.right - nextPane.box.left);

    let right = 100 - absX;
    let left = absX;

    // NOTE: This is a bit hacky, but it works for now
    // I need to solve this within calcBox function
    if (rw < 20 && evt.movementX <= 0) {
      right = pane.box.right;
    } else if (nextPane && nw < 20 && evt.movementX >= 0) {
      left = pane.box.left;
    } else {
      nextPane.box.left = left;
      pane.box.right = right;
    }
  }

  const onPointerUp = (evt) => {
    dividerEl.value = null;
    targetIndex.value = null;

    for (const pane of panes.value) {
      pane.static = null;
    }

    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
  }

  const bindEvents = () => {
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  }

  const panes = ref(props.initialPanes);

  const onDividerDown = (evt, index) => {
    console.log('onDividerDown', index);

    const pane = panes.value[index];
    const rawBox = toRaw(pane.box);

    pane.static = { right: rawBox.right, left: rawBox.left };

    dividerEl.value = evt.target;
    targetIndex.value = index;

    bindEvents();
  }

  const addPane = () => {
    console.log('addPane');
    panes.value.push(Pane({ id: Date.now(), content: 'New Pane' }));
    splitPanes();
  }

  const removePane = (index) => {
    console.log('removePane', index);
    panes.value.splice(index, 1);
    splitPanes();
  }

  const splitPanes = () => {
    const split = 100 / panes.value.length;

    for (let i = 0; i < panes.value.length; i++) {
      panes.value[i].split = split;
      panes.value[i].box.left = i * split;
      panes.value[i].box.right = 100 - (i + 1) * split;
    }
  }

  onMounted(() => {
    splitPanes();
  });
</script>

<template>
  <div class="root" ref="rootEl">
    <template v-for="(pane, index) in panes" :key="pane.id">
      <ThePane 
        v-model="panes[index]" 
        @remove="removePane(index)"
      >
        {{ pane.content }}
      </ThePane>
      <div 
        v-if="index < panes.length - 1"
        class="divider" 
        :style="{ inset: `0% ${pane.box.right}% 0% ${100 - pane.box.right}%`, width: `${props.dividerWidth}px`}"
        @pointerdown="onDividerDown($event, index)"
      >
        <div class="handle" />
      </div>
    </template>
  </div>
</template>

<style scoped>
  .root {
    position: relative;
    width: 100%;
    height: 100%;

    background: #ccc;
    overflow: hidden;
  }

  .divider {
    position: absolute;
    z-index: 1;
    margin-left: -3px;
    inset: 0 50% 0 50%;
    height: 100%;
    background: #999;
    cursor: ew-resize;
  }

  .divider:hover .handle {
    display: block;
  }

  .handle {
    display: none;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 1px;
    height: 100%;
    background: #7dd3fc;
  }
</style>
