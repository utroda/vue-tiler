<script setup>
  import { computed, watch, ref } from 'vue';

  const pane = defineModel();

  watch(() => pane.value.splitPercentage, (value) => {
    const width = 100 - pane.value.box.right - pane.value.box.left;
    const absX = (width * value) / 100 + pane.value.box.left;

    console.log('absX', absX);
  });

  const asStyle = computed(() => ({
    top: `${pane.value.box.top}%`,
    left: `${pane.value.box.left}%`,
    right: `${pane.value.box.right}%`,
    bottom: `${pane.value.box.bottom}%`,
  }));
</script>

<template>
  <div 
    class="pane"
    :style="asStyle"
  >
    <slot /> {{ pane }}
  </div>
</template>

<style scoped>
  .pane {
    position: absolute;
    background: #bada55;
    inset: 0;
    padding: 1rem;
  }
</style>
