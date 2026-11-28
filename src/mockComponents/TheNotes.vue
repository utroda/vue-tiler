<script setup>
  import { ref, computed } from 'vue'

  const text = ref(
    'Type something here, then drag this note to another window or split the one it is in.\n\n'
    + 'Your text, cursor position and scroll position all stay exactly where they were, '
    + 'because the component is moved, never re-created.'
  );

  const words = computed(() => text.value.trim().split(/\s+/).filter(Boolean).length);
</script>

<template>
  <div class="notes">
    <div class="notes__header">
      <h1>Notes</h1>
      <span class="muted notes__count">{{ words }} words · {{ text.length }} chars</span>
    </div>
    <textarea
      v-model="text"
      class="notes__input"
      aria-label="Notes"
      spellcheck="false"
    />
  </div>
</template>

<style scoped>
  /* Fill the pane; the textarea takes whatever height is left. */
  .notes {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 10rem;
  }

  .notes__header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.25rem 0.75rem;
    margin-bottom: 0.75rem;
  }

  .notes__header h1 {
    margin: 0;
  }

  .notes__count {
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
  }

  .notes__input {
    flex: 1 1 auto;
    width: 100%;
    min-height: 6rem;
    padding: 0.75rem;
    resize: none;

    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background: var(--surface-muted);
    color: var(--text);
    font: inherit;
    line-height: 1.6;
    transition: border-color 0.15s, box-shadow 0.15s;
  }

  .notes__input:focus {
    outline: none;
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }
</style>
