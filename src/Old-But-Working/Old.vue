  import { ref, onMounted } from 'vue';

  import ThePane from './components/ThePane.vue';

  const isDown = ref(false);
  const divider = ref(null);
  const wrapEl = ref(null);

  const handleDown = (e) => {
    e.preventDefault();
    isDown.value = true;

    divider.value = e.target;
    nextEl.value = e.target.nextElementSibling;
    prevEl.value = e.target.previousElementSibling;
  }

  const handleUp = (e) => {
    isDown.value = false;
    divider.value = null;
  }

  // TODO:
  // - have min width for each pane

  const rect = { top: 0, right: 0, bottom: 0, left: 0 };

  const handleMove = (e) => {
    if (!isDown.value) return;
    const rect = wrapEl.value.getBoundingClientRect();

    console.log(e.clientX, prevEl.value.offsetWidth);

    // T R B L
    // sp% = if index is 0, then 0, else if index is 1, else 100
    // const newLeft =  (e.clientX - wrapRect.left) / wrapRect.width * 100;
    // const newRight = 100 - ((e.clientX - wrapRect.left) / wrapRect.width * 100);
   }

  // This is close to the final solution, but it's not perfect
  const setInitialPosition = () => {
  //   const wrapRect = wrap.getBoundingClientRect();
  //
  //   const dividers = wrap.querySelectorAll('.divider');
  //   const panes = wrap.querySelectorAll('.pane');
  //
  //   const width = wrapRect.width;
  //   const height = wrapRect.height;
  //
  //   const paneWidth = (width / panes.length) - (dividers.length * 6) ;
  //   const widthAsPercentage = Math.ceil((paneWidth / width) * 100);
  //
    const width = wrapEl.value.offsetWidth;
    const panes = wrapEl.value.querySelectorAll('.pane');
    const panesCount = panes.length;

    const initialWidthAsPer = ((width / panes) / width * 100);

    console.log('initialWidthAsPer', initialWidthAsPer);

    panes.forEach((pane, index) => {
      console.log(pane.props, pane.prop);
    });
  }
  //
  onMounted(() => {
    setInitialPosition();
  })

</script>

<template>
  <div ref="wrapEl" class="wrap" @pointermove="handleMove" @pointerup="handleUp">
    <ThePane class="pane" />
    <div 
      class="divider" 
      style="inset: 0 0 0 50%"  
      @pointerdown="handleDown"></div>
    <ThePane class="pane" />
    <!-- <div  -->
    <!--   class="divider"  -->
    <!--   style="inset: 0 0 0 66%"   -->
    <!--   @pointerdown="handleDown"></div> -->
    <!-- <div class="pane">content - 2</div> -->

  </div>
</template>

<style>
  .wrap {
    width: 100%;
    height: 100%;

    position: relative;
    background: red;
    overflow: hidden;
  }

  .pane {
    position: absolute;
    background-color: #ddd;
    margin: 3px;
  }

  .pane:first-child {
    background-color: blue;
  }

  .pane:last-child {
    background-color: green;
  }

  .divider {
    position: absolute;
    inset: 0;

    width: 6px;
    margin: 0 -3px;
    background: red;
    cursor: ew-resize;
  }
</style>
