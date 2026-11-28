<script setup>
  import { onMounted, ref } from 'vue'

  import ThePane from './ThePane.vue'

  const props = defineProps({
    initialPanes: {
      type: Array,
      default: () => []
    }
  })

  const isDragging = ref(false);
  const rootEl = ref(null);
  const panes = ref(props.initialPanes)
  const targetPane = ref(null);
  const nearestPane = ref(null);


  const bb = { top: 0, left: 0, right: 0, bottom: 0 }

  const findNearestPane = (id) => {
    const index = panes.value.findIndex(pane => pane.id === id);

    if (index === panes.value.lenght) {
      return panes.value[index];
    }

    if (index === 0) {
      return panes.value[index + 1];
    }

    // Always return the pane on the right
    return panes.value[index + 1];
  }

  const handlePointerUp = () => {
    isDragging.value = false;
    targetPane.value = null;
    nearestPane.value = null;
  }

  const handleDividerClick = (evt, paneId) => {
    evt.preventDefault();

    console.log(evt.target.getBoundingClientRect());

    isDragging.value = true;
    targetPane.value = panes.value.find((pane) => pane.id === paneId);
    nearestPane.value = findNearestPane(paneId);
  }

  const handlePointerMove = (evt) => {
      if (!isDragging.value) {
      return;
    }

    const rootBounds = rootEl.value.getBoundingClientRect();
    const absX = (evt.clientX - rootBounds.left) / rootBounds.width * 100;

    const width = 100 - targetPane.value.box.right - targetPane.value.box.left;

    const relative = ((absX - targetPane.value.box.left) / width) * 100;

    console.log(absX, width, relative);

      // nearestPane.value.box = {
      //   ...nearestPane.value.box,
      //   left: absX,
      // };

      targetPane.value.box = {
        ...targetPane.value.box,
        right: 100 - absX,
      };
  }

  onMounted(() => {
    const width = 100 / props.initialPanes.length;
    panes.value = panes.value.map((pane, index) => ({
      ...pane,
      box: {
        ...bb,
        left: width * index,
        right: width * (props.initialPanes.length - index - 1),
      },
    }));
  });
  </script>

<template>
  <div class="wrap">
    <div class="root" @pointermove="handlePointerMove"  @pointerup="handlePointerUp" ref="rootEl">
      <template v-for="pane in panes" :key="pane.id">
        <ThePane 
          :box="pane.box"
        >
          {{ pane }}
        </ThePane>
        <div 
          class="divider" 
          v-if="pane.id !== panes[panes.length - 1].id"
          :key="pane.id"
          :style="{ left: `${100 - pane.box?.right}%` }"
          @pointerdown="handleDividerClick($event, pane.id)" 
          @percentage="(percentage) => console.log('emitted', percentage)"
        />
      </template>
    </div>
  </div>
</template>

<style scoped>
  .wrap {
    display: flex;
    height: 100%;
  }

  .root {
    position: relative;
    width: 100%;
    height: 100%;

    background: #ccc;
    overflow: hidden;
  }

  .divider {
    position: absolute;
    width: 6px;
    background: #333;
    cursor: ew-resize;
    inset: 0;
    z-index: 1;
    user-select: none;
  }
</style>
