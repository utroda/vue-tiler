<script setup>
  import { ref, computed } from 'vue'
  import {
    TilerLayout,
    vTilerWidget,
    createPane,
    createSplit,
    addPane,
    getWidgetPlacements,
  } from '@/lib'

  import StopwatchWidget from './widgets/StopwatchWidget.vue'
  import ChartWidget from './widgets/ChartWidget.vue'
  import NotesWidget from './widgets/NotesWidget.vue'
  import CounterWidget from './widgets/CounterWidget.vue'
  import VehiclesWidget from './widgets/VehiclesWidget.vue'
  import PhotoWidget from './widgets/PhotoWidget.vue'
  import AboutWidget from './widgets/AboutWidget.vue'

  const widgets = [
    { id: 'stopwatch', title: 'Stopwatch', description: 'Keeps running', component: StopwatchWidget },
    { id: 'chart', title: 'Chart', description: 'Resizes live', component: ChartWidget },
    { id: 'notes', title: 'Notes', description: 'Keeps text and cursor', component: NotesWidget },
    { id: 'counter', title: 'Counter', description: 'Keeps its state', component: CounterWidget },
    { id: 'vehicles', title: 'Vehicles', description: 'Star Wars API', component: VehiclesWidget },
    { id: 'photo', title: 'Photo', description: 'Random Unsplash photo', component: PhotoWidget },
    { id: 'about', title: 'About', description: 'Static content', component: AboutWidget },
  ];

  const layout = ref(createSplit('row', [createPane(), createPane()]));

  const placements = computed(() => getWidgetPlacements(layout.value));

  const handleAddPane = () => {
    layout.value = addPane(layout.value);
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

      <h2 class="sidebar__label">Widgets</h2>
      <ul class="sidebar__list">
        <li
          v-for="widget in widgets"
          :key="widget.id"
          v-tiler-widget="widget.id"
          class="widget-card"
        >
          <svg class="widget-card__grip" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="6" cy="4" r="1" /><circle cx="10" cy="4" r="1" />
            <circle cx="6" cy="8" r="1" /><circle cx="10" cy="8" r="1" />
            <circle cx="6" cy="12" r="1" /><circle cx="10" cy="12" r="1" />
          </svg>
          <span class="widget-card__text">
            <span class="widget-card__title">{{ widget.title }}</span>
            <span class="widget-card__description">{{ widget.description }}</span>
          </span>
          <span
            v-if="placements.has(widget.id)"
            class="widget-card__badge"
          >
            Window {{ placements.get(widget.id) }}
          </span>
        </li>
      </ul>
      <p class="sidebar__hint">Drag onto a window. Split windows from their header.</p>

      <button
        type="button"
        class="btn btn--primary sidebar__add"
        @click="handleAddPane"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>
        Add pane
      </button>
    </aside>
    <main class="content">
      <TilerLayout
        v-model:layout="layout"
        :widgets="widgets"
      >
        <template #pane-title="{ pane }">
          Window {{ pane.id }}
        </template>
      </TilerLayout>
    </main>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  height: 100vh;
}

.sidebar {
  flex: 0 0 15rem;
  /* Stops long no-wrap descriptions from widening the sidebar. */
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

.widget-card {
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

.widget-card:hover {
  border-color: var(--border-strong);
  box-shadow: var(--shadow-sm);
}

.widget-card:active {
  cursor: grabbing;
}

.widget-card__grip {
  flex-shrink: 0;
  width: 1rem;
  height: 1rem;
  fill: var(--text-muted);
  opacity: 0.6;
}

.widget-card__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.widget-card__title {
  font-weight: 600;
  font-size: 0.8125rem;
}

.widget-card__description {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.widget-card__badge {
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
  padding: var(--tiler-gap, 0.375rem);
}
</style>
