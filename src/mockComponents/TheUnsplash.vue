<script setup>
  import { ref } from 'vue';

  const endpoint = 'https://source.unsplash.com/random/800x600';
  const src = ref(endpoint);
  
  const refresh = async () => {
    src.value = await fetch(endpoint).then((res) => res.url);
  };

</script>

<template>
  <div>
    <h1>The Unsplash</h1>
    <button @click="refresh">Refresh</button>
    <img :src="src" alt="Random Unsplash" />
  </div>
</template>
