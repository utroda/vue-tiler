<script setup>
  import { ref, markRaw } from 'vue'
  import TheTiler, { createPane, createSplit, addPane } from './components/TheTiler.vue'

  // Here for the sake of the example
  import TheSwampi from './mockComponents/TheSwampi.vue'
  import TheOther from './mockComponents/TheOther.vue'
  import TheCounter from './mockComponents/TheCounter.vue'
  import TheUnsplash from './mockComponents/TheUnsplash.vue'
  import TheStopwatch from './mockComponents/TheStopwatch.vue'
  import TheChart from './mockComponents/TheChart.vue'
  import TheNotes from './mockComponents/TheNotes.vue'

  // Layout tree: two panes side by side to start with.
  const layout = ref(createSplit('row', [
    createPane({ id: 1 }),
    createPane({ id: 2 }),
  ]));

  const components = ref([
    { id: 5, title: 'Stopwatch', description: 'Runs while you move it', target: null, component: markRaw(TheStopwatch) },
    { id: 6, title: 'Chart', description: 'Redraws on resize', target: null, component: markRaw(TheChart) },
    { id: 7, title: 'Notes', description: 'Keeps text and cursor', target: null, component: markRaw(TheNotes) },
    { id: 2, title: 'Counter', description: 'Keeps its state', target: null, component: markRaw(TheCounter) },
    { id: 1, title: 'API', description: 'Star Wars vehicles', target: null, component: markRaw(TheSwampi) },
    { id: 4, title: 'Unsplash', description: 'Random photo', target: null, component: markRaw(TheUnsplash) },
    { id: 3, title: 'Other', description: 'Static content', target: null, component: markRaw(TheOther) },
  ]);

  const handleAddPane = () => {
    layout.value = addPane(layout.value, createPane());
  };

  // Pane id a component is currently shown in, or null.
  const placedIn = (component) => component.target?.replace('#dropzone-', '') ?? null;

  const handleDragStart = (evt, component) => {
    evt.dataTransfer.setData('text/plain', String(component.id));
    evt.dataTransfer.effectAllowed = 'move';
  };

  // Send any component shown in a closed pane back to #hidden.
  const handlePaneRemoved = (pane) => {
    for (const c of components.value) {
      if (c.target === `#dropzone-${pane.id}`) {
        c.target = null;
      }
    }
  };

  const handlePaneDropped = (evt, pane) => {
    const data = evt.dataTransfer.getData('text/plain');
    const component = components.value.find((c) => c.id === Number(data));

    if (!component) {
      return;
    }

    for (const c of components.value) {
      if (c.target === `#dropzone-${pane.id}`) {
        c.target = null;
      }
    }

    component.target = `#dropzone-${pane.id}`;
  };
</script>

<template>
  <div class="dashboard">
    <aside class="sidebar">
      <div class="sidebar__brand">
        <svg class="sidebar__logo" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="9" height="20" rx="2.5" />
          <rect x="13" y="2" width="9" height="9" rx="2.5" />
          <rect x="13" y="13" width="9" height="9" rx="2.5" />
        </svg>
        <span>Tiler</span>
      </div>

      <h2 class="sidebar__label">Components</h2>
      <ul class="sidebar__list">
        <li
          v-for="component in components"
          :key="component.id"
          class="drag-target"
          :class="{ 'is--placed': placedIn(component) }"
          draggable="true"
          @dragstart="handleDragStart($event, component)"
        >
          <svg class="drag-target__grip" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="6" cy="4" r="1" /><circle cx="10" cy="4" r="1" />
            <circle cx="6" cy="8" r="1" /><circle cx="10" cy="8" r="1" />
            <circle cx="6" cy="12" r="1" /><circle cx="10" cy="12" r="1" />
          </svg>
          <span class="drag-target__text">
            <span class="drag-target__title">{{ component.title }}</span>
            <span class="drag-target__description">{{ component.description }}</span>
          </span>
          <span
            v-if="placedIn(component)"
            class="drag-target__badge"
          >
            Window {{ placedIn(component) }}
          </span>
        </li>
      </ul>
      <p class="sidebar__hint">Drag onto a window. Split windows from their header.</p>

      <button
        class="btn btn--primary sidebar__add"
        @click.prevent="handleAddPane"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>
        Add pane
      </button>
    </aside>
    <main class="content">
      <TheTiler
        v-model:layout="layout"
        :divider-size="10"
        @pane:dropped="handlePaneDropped"
        @pane:removed="handlePaneRemoved"
      />
    </main>
    <Teleport
      v-for="component in components"
      :key="component.id"
      :to="component.target || '#hidden'"
    >
      <component :is="component.component" />
    </Teleport>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  height: 100vh;
}

.sidebar {
  flex: 0 0 15rem;
  /* Without this, long no-wrap descriptions widen the sidebar. */
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 1rem 0.75rem;
  border-right: 1px solid var(--border);
  background: var(--surface);
}

.sidebar__brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.25rem 1.25rem;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.sidebar__logo {
  width: 1.375rem;
  height: 1.375rem;
  fill: var(--accent);
}

.sidebar__logo rect:not(:first-child) {
  opacity: 0.55;
}

.sidebar__label {
  margin: 0 0 0.5rem;
  padding: 0 0.25rem;
  font-size: 0.6875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.sidebar__list {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.drag-target {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.625rem 0.5rem 0.375rem;

  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  cursor: grab;
  user-select: none;
  transition: border-color 0.15s, box-shadow 0.15s, background-color 0.15s;
}

.drag-target:hover {
  border-color: var(--border-strong);
  box-shadow: var(--shadow-sm);
}

.drag-target:active {
  cursor: grabbing;
}

.drag-target__grip {
  flex-shrink: 0;
  width: 1rem;
  height: 1rem;
  fill: var(--text-muted);
  opacity: 0.6;
}

.drag-target__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.drag-target__title {
  font-weight: 600;
  font-size: 0.8125rem;
}

.drag-target__description {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.drag-target__badge {
  flex-shrink: 0;
  padding: 0.125rem 0.4375rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.6875rem;
  font-weight: 600;
  white-space: nowrap;
}

.sidebar__hint {
  margin: 0.75rem 0.25rem 0;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.sidebar__add {
  margin-top: auto;
  width: 100%;
  padding-block: 0.5rem;
}

.sidebar__add svg {
  width: 1rem;
  height: 1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
}

.content {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: var(--pane-gap);
}
</style>
