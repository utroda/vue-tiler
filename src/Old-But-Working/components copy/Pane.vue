<script setup>
  import { computed } from 'vue'; 

  const model = defineModel();
  const emit = defineEmits(['remove']);

  const width = computed(() => 100 - model.value.box.right - model.value.box.left);

  const asStyle = computed(() => ({
    top: `${model.value.box.top}%`,
    left: `${model.value.box.left}%`,
    right: `${model.value.box.right}%`,
    bottom: `${model.value.box.bottom}%`,
  }));
</script>

<template>
  <div 
    class="pane"
    :style="asStyle"
  >
    <div><button @click="emit('remove')">Close</button></div>
    <slot /> {{ width }}
  </div>
</template>

<style scoped>
  .pane {
    position: absolute;
    overflow: hidden;
    inset: 0;
    user-select: none;
    border: 1px solid #333;
    padding:1rem;
    margin: 1rem;
    background: #ddd;
    border-radius: 4px;
  }
</style>
