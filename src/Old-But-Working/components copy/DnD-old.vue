<script setup>
  import { ref, Teleport } from 'vue';

  import TheWorld from './components/TheWorld.vue';

  const elTheWorld = ref(null);
  const elTheWorld2 = ref(null);

  const dynamicId = ref(null);
  const dynamicId2 = ref(null);

  const currentId = ref(null);

  const dragHandler = (e) => {
    console.log(e);
    e.dataTransfer.setData('text/plain', e.target.textContent);
    e.dataTransfer.effectAllowed = 'move';

    currentId.value = e.target.id;
  }

  const dragleaveHandler = (e) => {
    console.log('dragleave', e.target);
    e.target.style.backgroundColor = '';
  }

  const dragoverHandler = (e) => {
    console.log('dragover', e.target);
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    e.target.style.backgroundColor = 'yellow';
  }

  const dropHandler = (e) => {
    e.preventDefault();
    const data = e.dataTransfer.getData('text/plain');
    e.target.textContent = data;
    console.log('drop', e.target);

    if (currentId.value === '1') {
      dynamicId.value = `#${e.target.id}`;
    } else {
      dynamicId2.value = `#${e.target.id}`;
    }

    e.target.style.backgroundColor = '';
  }

</script>

<template>
  <div class="wrap">
    <div class="sidebar">
      <button id="1" @dragstart="dragHandler" draggable="true">Button 1</button>
      <button id="2" @dragstart="dragHandler" draggable="true">Button 2</button>

    </div>
     <div class="content">
      <div 
        class="col" 
        id="c1"
        @dragover="dragoverHandler" 
        @drop="dropHandler" 
        @dragleave="dragleaveHandler">
        Default Content
      </div>
      <div
        class="col"
        id="c2"
        @dragover="dragoverHandler" 
        @drop="dropHandler" 
        @dragleave="dragleaveHandler">
        Col 2
      </div>
      <div
        class="col"
        id="c3"
        @dragover="dragoverHandler" 
        @drop="dropHandler" 
        @dragleave="dragleaveHandler">
        Col 3
      </div>
    </div>
  </div>
  <div class="hidden">
        <Teleport v-if="dynamicId" :to="dynamicId">
          <TheWorld ref="elTheWorld" />
        </Teleport>
      <Teleport v-if="dynamicId2" :to="dynamicId2">
          <TheWorld ref="elTheWorld2" />
        </Teleport>

      </div>

</template>

<style scoped>
.wrap {
  display: flex;
  height: 100%;
  gap: 20px;
}

.sidebar {
  width: 200px;
  background-color: #f0f0f0;
  height: 100%;
}

.content {
  flex: 1;
  display: flex;
  gap: 20px;
  height: 100%;
}

.col {
  flex: 1;
  background: #ddd;
  height: 100%;
}
</style>
