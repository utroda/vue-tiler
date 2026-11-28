<script setup>
  import { onMounted, ref } from 'vue'

  import ThePane from './ThePane.vue'
  import TheDivider from './TheDivider.vue'

  const props = defineProps({
    initialPanes: {
      type: Array,
      default: () => []
    }
  })

  const panes = ref(props.initialPanes.map((pane, index) => ({
      id: pane.id,
      content: pane.content,
      rect: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0, 
      }
    })
  ));

  const isDragging = ref(false);
  const targetPane = ref(null);
  const targetEl = ref(null);
  const nearestPane = ref(null);
  const gridEl = ref(null);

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

    isDragging.value = true;
    targetPane.value = panes.value.find(pane => pane.id === paneId);
    nearestPane.value = findNearestPane(paneId);

  }

  const handlePointerMove = (evt) => {
    if (!isDragging.value) {
      return;
    }

    const gridBounds = gridEl.value.getBoundingClientRect();

    const absPos = (evt.clientX - gridBounds.left) / gridBounds.width * 100;
    const { left, right } = gridBounds;
    const width = 100 - left - right; // finds area between left and right edges
    const relPos = (absPos - left) / width * 100;

    console.log(absPos, relPos);

    targetPane.value.rect.right = 100 - absPos;
    nearestPane.value.rect.left = absPos;

    // const rightSideWidth = (evt.clientX / gridBounds.width) / 100;
    // const leftSideWidth = 100 - rightSideWidth;

    // const targetEl = document.querySelector(`#pane-${targetPane.value.id}`);
    // const nearestEl = document.querySelector(`#pane-${nearestPane.value.id}`);
    // const targetElBounds = targetEl.getBoundingClientRect();
    // const nearestElBounds = nearestEl.getBoundingClientRect();
    //
    // console.log(rightSideWidth * 100, leftSideWidth * 100);
    //
    // const clampedWidthL = Math.max(20, Math.min(80, targetElBounds.width / gridBounds.width * 100));
    // const clampedWidthR = Math.max(20, Math.min(80, nearestElBounds.width / gridBounds.width * 100));
    //
    // if (clampedWidthL === 20 || clampedWidthR === 20) {
    //   return;
    // }
    //
    // targetPane.value.rect.right = 100 - absPos;
    // nearestPane.value.rect.left = absPos;
  }

  onMounted(() => {
    const width = 100 / panes.value.length;

    panes.value.forEach((pane, index) => {
      pane.rect.left = width * index;
      pane.rect.right = width * (panes.value.length - index - 1);
    });
  });
  </script>

<template>
  <div>
      <pre>
        {{ targetPane?.id }} | {{ nearestPane?.id }} |
      </pre>
    </div>
  <div 
    class="grid" 
    ref="gridEl"
    @pointerup="handlePointerUp"
    @pointermove="handlePointerMove"
  >
    <template v-for="(pane, index) in panes" :key="pane.id">
      <ThePane 
        :id="`pane-${pane.id}`" 
        :rect="pane.rect" 
        :absPos="pane.absPos"
        :relPos="pane.relPos"
      >
        {{ pane.content }}
      </ThePane>
      <TheDivider 
        v-if="index < panes.length - 1"
        :style="{ left: `${100 - pane.rect.right}%` }"
        @pointerdown="handleDividerClick($event, pane.id)" 
      />
    </template>
  </div>
</template>

<style scoped>
  .grid {
    position: relative;
    width: 100%;
    height: 100%;

    background: #ccc;
    overflow: hidden;
  }
</style>
