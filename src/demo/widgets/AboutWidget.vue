<template>
  <div>
    <h1>The Other</h1>
    <p class="muted">Some other content.</p>
    <p>
      Any Vue component can live in a window. It's mounted once and moved
      between windows with <code>&lt;Teleport&gt;</code>, so it's never
      re-created.
    </p>
  </div>
</template>

<style scoped>
  code {
    padding: 0.0625rem 0.3125rem;
    border-radius: 4px;
    background: var(--surface-hover);
    font-family: var(--font-mono);
    font-size: 0.85em;
  }
</style>
