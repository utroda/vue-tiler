<script setup>
  import { ref } from 'vue'

  const data = ref([]);

  (async () => {
    const resp = await fetch('https://swapi.dev/api/vehicles/');
    const json = await resp.json();
    data.value = json;
  })();
</script>

<template>
  <pre>{{ data }}</pre>
</template>
