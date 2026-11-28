<script>
export { createPane, createSplit, addPane } from '../utils/tree.js'
</script>

<script setup>
  import { computed } from 'vue'
  import { computeLayout, splitPane, removePane, createPane } from '../utils/tree.js'
  import TheDivider from './TheDivider.vue'
  import ThePane from './ThePane.vue'

  // Root of the layout tree (see utils/tree.js), or null when empty.
  const layout = defineModel('layout', { type: Object, default: null });

  defineProps({
    dividerSize: { type: Number, default: 6 }
  });

  const emit = defineEmits(['pane:dropped', 'pane:removed']);

  // Panes and dividers are rendered flat (not nested by split), so splitting
  // never remounts a pane and its #dropzone-<id> Teleport target stays put.
  const resolved = computed(() => computeLayout(layout.value));

  const handleSplit = (pane, direction) => {
    layout.value = splitPane(layout.value, pane.id, direction, createPane());
  };

  const handleRemove = (pane) => {
    layout.value = removePane(layout.value, pane.id);
    emit('pane:removed', pane);
  };
</script>

<template>
  <div
    class="tiler"
    :style="`--divider-size: ${dividerSize}px;`"
  >
    <ThePane
      v-for="{ pane, box } in resolved.panes"
      :key="pane.id"
      :pane="pane"
      :box="box"
      @pane:remove="handleRemove(pane)"
      @pane:split="handleSplit(pane, $event)"
      @pane:dropped="emit('pane:dropped', $event, pane)"
    />
    <TheDivider
      v-for="divider in resolved.dividers"
      :key="divider.key"
      :split="divider.split"
      :index="divider.index"
      :box="divider.box"
      :position="divider.position"
    />
  </div>
</template>

<style scoped>
  .tiler {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }
</style>
