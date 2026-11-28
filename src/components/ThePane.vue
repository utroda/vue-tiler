<script setup>
  import { ref, computed } from 'vue';

  const props = defineProps({
    pane: { type: Object, required: true },
    // Position in tiler percent: { top, left, right, bottom } insets.
    box: { type: Object, required: true },
  });
  const emit = defineEmits(['pane:remove', 'pane:split', 'pane:dropped']);

  // dragenter/dragleave also fire on child elements, so count enters vs.
  // leaves rather than toggling on each event.
  const dragDepth = ref(0);
  const isDroppable = computed(() => dragDepth.value > 0);

  const handleDragEnter = (evt) => {
    evt.preventDefault();
    dragDepth.value++;
  };

  const handleDragOver = (evt) => {
    evt.preventDefault();
    evt.dataTransfer.dropEffect = 'move';
  };

  const handleDragLeave = () => {
    dragDepth.value = Math.max(0, dragDepth.value - 1);
  };

  const handleDrop = (evt) => {
    evt.preventDefault();
    dragDepth.value = 0;
    emit('pane:dropped', evt);
  };

  const asStyle = computed(() => ({
    top: `${props.box.top}%`,
    left: `${props.box.left}%`,
    right: `${props.box.right}%`,
    bottom: `${props.box.bottom}%`,
  }));
</script>

<template>
  <section
    class="pane"
    :class="{ 'is--droppable': isDroppable }"
    :style="asStyle"
  >
    <header class="pane__header">
      <span class="pane__title">Window {{ pane.id }}</span>
      <div class="pane__actions">
        <button
          class="pane__action"
          title="Split side by side"
          aria-label="Split side by side"
          @click="emit('pane:split', 'row')"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2" />
            <path d="M8 2.75v10.5" />
          </svg>
        </button>
        <button
          class="pane__action"
          title="Split stacked"
          aria-label="Split stacked"
          @click="emit('pane:split', 'column')"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2" />
            <path d="M1.75 8h12.5" />
          </svg>
        </button>
        <button
          class="pane__action pane__action--danger"
          title="Close pane"
          aria-label="Close pane"
          @click="emit('pane:remove')"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
          </svg>
        </button>
      </div>
    </header>
    <div
      class="pane__content"
      :id="`dropzone-${pane.id}`"
      @dragenter="handleDragEnter"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
    >
      <!-- Shown until a component is teleported in (see the :has() rule). -->
      <div class="pane__empty">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke-dasharray="3 3" />
          <path d="M12 8.5v7M8.5 12h7" />
        </svg>
        <span>Drag a component here</span>
      </div>
      <div class="pane__dropzone">
        <span>Drop to show here</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
  .pane {
    position: absolute;
    inset: 0;
    margin: var(--pane-gap);

    display: flex;
    flex-direction: column;
    overflow: hidden;

    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow-sm);
    transition: box-shadow 0.2s, border-color 0.2s;
  }

  .pane:focus-within {
    border-color: var(--border-strong);
  }

  .pane.is--droppable {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft), var(--shadow-md);
  }

  .pane__header {
    flex: 0 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    height: 2.5rem;
    padding: 0 0.375rem 0 0.875rem;

    border-bottom: 1px solid var(--border);
    background: var(--surface-muted);
    user-select: none;
  }

  .pane__title {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--text-muted);
  }

  .pane__actions {
    display: flex;
    flex-shrink: 0;
    gap: 0.125rem;
  }

  .pane__action {
    display: grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    padding: 0;

    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
    transition: background-color 0.15s, color 0.15s;
  }

  .pane__action:hover {
    background: var(--surface-hover);
    color: var(--text);
  }

  .pane__action--danger:hover {
    background: var(--danger-soft);
    color: var(--danger);
  }

  .pane__action svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
  }

  .pane__content {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    padding: 1rem;
    overflow-y: auto;
    overflow-x: hidden;

    /* Lets content use @container queries and cq* units against the pane. */
    container: pane / inline-size;
  }

  .pane__empty {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 1rem;

    color: var(--text-muted);
    font-size: 0.8125rem;
    text-align: center;
    pointer-events: none;
  }

  .pane__empty svg {
    width: 2rem;
    height: 2rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.25;
    stroke-linecap: round;
    opacity: 0.6;
  }

  /* Anything teleported in (i.e. any other element) hides the empty state. */
  .pane__content:has(> :not(.pane__empty, .pane__dropzone)) .pane__empty {
    display: none;
  }

  /* Make way for the drop overlay's own label. */
  .is--droppable .pane__empty {
    opacity: 0;
  }

  .pane__dropzone {
    position: absolute;
    inset: 0.5rem;
    z-index: 1;
    display: grid;
    place-items: center;

    border: 2px dashed var(--accent);
    border-radius: var(--radius-sm);
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 600;
    font-size: 0.8125rem;

    pointer-events: none;
    opacity: 0;
    transition: opacity 0.15s;
  }

  .pane__dropzone span {
    padding: 0.25rem 0.625rem;
    border-radius: 999px;
    background: var(--surface);
    box-shadow: var(--shadow-sm);
  }

  .is--droppable .pane__dropzone {
    opacity: 1;
  }
</style>
