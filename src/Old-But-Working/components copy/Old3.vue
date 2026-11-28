<script>
export const Pane = (opts) => {
  return {
    id: opts.id,
    content: opts.content,
    splitPercentage: 0,
    box: { top: 0, left: 0, right: 0, bottom: 0 },
  }
};
</script>

<script setup>
  import { onMounted, ref, toRef } from 'vue';
  import TheDivider from './TheDivider.vue';
  import ThePane from './ThePane.vue';

  defineOptions({
    name: 'TheGrid'
  })
 
  const props = defineProps({
    initialPanes: {
      type: Array,
      default: () => []
    }
  });



  const panes = ref(props.initialPanes);
  const width = 100 / panes.value.length;

  const onDividerPercentage = (evt, id) => {
    const pane = panes.value.find(pane => pane.id === id);
    pane.splitPercentage = evt.relX;
  }

  panes.value.forEach((pane, index) => {
    pane.box = {
      top: 0,
      left: width * index,
      right: 100 - width * (index + 1),
      bottom: 0,
    }
  });
</script>

<template>
  <div class="root" ref="rootEl">
    <template 
      v-for="(pane, index) in panes"
      :key="pane.id" 
    >
      <ThePane v-model="panes[index]">
        {{ pane.content }}
      </ThePane>
      <TheDivider 
        v-if="pane.id !== panes[panes.length - 1].id"
        :key="pane.id"
        :box="pane.box"
        :offset="100 / panes.length * (index + 1)"
        @onPointerUp="onPointerUp"
        @percentage="onDividerPercentage($event, pane.id)"
      />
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
</style>
