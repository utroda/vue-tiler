<script setup>
  import { ref } from 'vue'

  const count = ref(0)
</script>

<template>
  <div class="counter">
    <h1>Counter</h1>
    <p class="muted">Move me between windows; the count is kept.</p>
    <output class="counter__value">{{ count }}</output>
    <div class="counter__actions">
      <button type="button" class="btn" aria-label="Decrement" @click="count--">−</button>
      <button type="button" class="btn btn--primary" @click="count++">Increment</button>
      <button type="button" class="btn" :disabled="count === 0" @click="count = 0">Reset</button>
    </div>
  </div>
</template>

<style scoped>
  .counter__value {
    display: block;
    margin: 0.5rem 0 1rem;
    font-size: 3rem;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }

  .counter__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
</style>
