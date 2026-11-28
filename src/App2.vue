<script setup>
  import { ref, markRaw } from 'vue'
  import TheTiler, { createPane, createSplit, addPane } from './components/TheTiler.vue'

  // There are for the sake of the example
  import TheSwampi from './mockComponents/TheSwampi.vue'
  import TheOther from './mockComponents/TheOther.vue'
  import TheCounter from './mockComponents/TheCounter.vue'
  import TheUnsplash from './mockComponents/TheUnsplash.vue'

  // Layout tree: two panes side by side to start with.
  const layout = ref(createSplit('row', [
    createPane({ id: 1 }),
    createPane({ id: 2 }),
  ]));

  const components = ref([
    { id: 1, title: 'Video', target: null, component: markRaw(TheSwampi) },
    { id: 2, title: 'Counter', target: null, component: markRaw(TheCounter) },
    { id: 3, title: 'Other', target: null, component: markRaw(TheOther) },
    { id: 4, title: 'Unsplash', target: null, component: markRaw(TheUnsplash) },
  ]);

  const handleAddPane = () => {
    layout.value = addPane(layout.value, createPane());
  };

  const handleDragStart = (evt) => {
    evt.dataTransfer.setData('text/plain', evt.target.id);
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
    <div class="sidebar">
      <template v-for="component in components" :key="component.id">
        <button 
          :id="component.id"
          draggable="true"
          @dragstart="handleDragStart"
        >
          {{ component.title }}
        </button>
      </template>
      <button 
        @click.prevent="handleAddPane"
        class="toBottom"
      >
        Add Pane
      </button>
    </div>
    <div class="content">
      <TheTiler 
        v-model:layout="layout"
        @pane:dropped="handlePaneDropped"
        @pane:removed="handlePaneRemoved"
      />
    </div>
      <template v-for="component in components" :key="component.id">
        <Teleport :to="component.target || '#hidden'">
          <component :is="component.component" />
        </Teleport>
      </template>
  </div>
</template>

<style>
.hidden {
}
body {
  margin: 0;
  padding: 0;
  font-family: 'Roboto', sans-serif;
  background-color: #f4f4f4;
}

*, *::before, *::after {
  box-sizing: border-box;
}

img {
  max-width: 100%;
  width: 100%;
  height: auto;
}

iframe {
  width: 100%;
  height: 100%;
  border: none;
}
</style>

<style scoped>
.dashboard {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.sidebar {
  width: 80px;
  height: 100%;
  background: #ddd;
  display: flex;
  flex-direction: column;
  padding: 10px;
}

.sidebar button {
  margin-bottom: 10px;
  cursor: pointer;
}

.content {
  flex: 1;
  height: 100%;
  background-color: #f4f4f4;
}

.toBottom {
  margin-top: auto;
}
</style>
