<script setup>
  import { ref } from 'vue';
  const counter = ref(0); 
</script>

<template>
  <button @click="counter++">Clicked {{ counter }} times</button>
</template>
