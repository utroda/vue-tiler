<script setup>
  import { ref, markRaw } from 'vue'
  import TheTiler, { createPane } from './components/TheTiler.vue'

  // Here for the sake of the example
  import TheSwampi from './mockComponents/TheSwampi.vue'
  import TheOther from './mockComponents/TheOther.vue'
  import TheCounter from './mockComponents/TheCounter.vue'
  import TheUnsplash from './mockComponents/TheUnsplash.vue'

  const panes = ref([
    createPane({ id: 1, content: null }),
    createPane({ id: 2, content: null }),
  ]);

  const components = ref([
    { id: 1, title: 'API', target: null, component: markRaw(TheSwampi) },
    { id: 2, title: 'Counter', target: null, component: markRaw(TheCounter) },
    { id: 3, title: 'Other', target: null, component: markRaw(TheOther) },
    { id: 4, title: 'Unsplash', target: null, component: markRaw(TheUnsplash) },
  ]);

  const handleAddPane = () => {
    panes.value.push(createPane({ id: Date.now(), content: null }));
  };

  const handleDragStart = (evt) => {
    evt.dataTransfer.setData('text/plain', evt.target.id);
    evt.dataTransfer.effectAllowed = 'move';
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
      <template v-for="component in components">
        <div 
          class="drag-target"
          :id="component.id"
          draggable="true"
          @dragstart="handleDragStart"
        >
          {{ component.title }}
        </div>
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
        :panes="panes" 
        @pane:dropped="handlePaneDropped"
      />
    </div>
      <template v-for="component in components">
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
  width: 100px;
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

.drag-target {
  background-color: #fff;
  padding: 10px;
  margin-bottom: 10px;
  cursor: move;
  font-size: 14px;
  text-align: center;
}
</style>
