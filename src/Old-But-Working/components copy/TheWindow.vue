<script setup>
  import { ref } from 'vue';

  const props = defineProps({
    index: {
      type: Number,
      default: 0
    }
  });

  const model = defineModel();
</script>

<template>
  <pre>
    {{ model }} {{ index }}
  </pre>
  <div 
    class="divider" 
    ref="dividerEl" 
    @pointerdown="onDividerDown"
  />
</template>
