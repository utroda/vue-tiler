<script>
export const createPane = (opts) => {
  return {
    id: opts.id,
    content: opts.content,
    box: { top: 0, left: 0, right: 0, bottom: 0 }
  }
};
</script>

<script setup>
  import { ref, watch, watchEffect } from 'vue'
  import { splitPanes } from '../utils/index.js'
  import TheDivider from './TheDivider.vue'
  import ThePane from './ThePane.vue'

  const props = defineProps({
    panes: Array,
    dividerSize: { type: Number, default: 6 }
  });

  const emit = defineEmits(['pane:dropped']);
  
  const elRoot = ref(null);
  const panes = ref(props.panes);

  const handleRemove = (index) => {
    panes.value.splice(index, 1);
    splitPanes(panes);
  };

  watchEffect(() => {
    splitPanes(panes);
  });
</script>

<template>
  <div 
    class="tiler"
    ref="elRoot" 
    :style="`--divider-size: ${props.dividerSize}px;`"
  >
    <template 
      v-for="(pane, index) in props.panes" 
      :key="pane.id"
    >
      <ThePane 
        v-model="panes[index]" 
        @pane:remove="handleRemove(index)"
        @pane:dropped="emit('pane:dropped', $event, pane)"
      />
      <TheDivider 
        v-if="index < panes.length - 1"
        v-model="panes"
        :index="index"
      />
    </template>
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
