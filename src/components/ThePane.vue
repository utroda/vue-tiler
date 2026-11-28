<script setup>
  import { computed } from 'vue'; 
  
  const model = defineModel();
  const emit = defineEmits(['pane:remove', 'pane:dropped']);

  const handleDragOver = (evt) => {
    evt.preventDefault();

    if (!evt.target.classList.contains('is--droppable')) {
      evt.target.classList.add('is--droppable');
    }
  };

  const handleDragLeave = (evt) => {
    evt.target.classList.remove('is--droppable');
  };

  const handleDrop = (evt) => {
    evt.preventDefault();
    evt.target.classList.remove('is--droppable');
    emit('pane:dropped', evt);
  };

  const asStyle = computed(() => ({
    top: `${model.value.box.top}%`,
    left: `${model.value.box.left}%`,
    right: `${model.value.box.right}%`,
    bottom: `${model.value.box.bottom}%`,
  }));
</script>

<template>
  <div 
    class="pane"
    :style="asStyle"
  >
    <div class="pane__header">
      Window {{ model.id }}
      <button @click="emit('pane:remove')">x</button>
    </div>
    <div 
      class="pane__content"
      :id="`dropzone-${model.id}`"
      @dragover="handleDragOver"
      @drop="handleDrop"
      @dragleave="handleDragLeave"
    >
      <div class="pane__content__dropzone" />
    </div>
  </div>
</template>

<style scoped>
  .pane {
    position: absolute;
    inset: 0;

    margin: 0.5rem;

    user-select: none;
    border: 1px solid #cbd5e1;
    background: #f1f5f9;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
    border-radius: 4px;
  }

  .pane__header {
    position:absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1;

    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem;
    background: #e2e8f0;
    border-bottom: 1px solid #cbd5e1;
    border-radius: 4px 4px 0 0;
  }

  .pane__content {
    position: relative;
    width: 100%;
    height: calc(100% - 2.5rem);
    margin-top: 2.5rem;
    overflow-y: auto;
    overflow-x: hidden;
  }

  .is--droppable .pane__content__dropzone {
    display: block;
  }

  .pane__content__dropzone {
    display: none;
    position: absolute;
    inset: 5px;
    background: rgba(126, 23, 187, 0.2);
    border: 2px dashed rgba(255, 255, 255, 0.8);
    pointer-events: none;
    border-radius: 4px;
  }
</style>
