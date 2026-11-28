<script setup>
  import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

  // Below this size the chart switches to a compact sparkline.
  const COMPACT_WIDTH = 300;
  const COMPACT_HEIGHT = 150;
  const MIN_HEIGHT = 96;
  const POINTS = 30;

  const makeData = () => {
    let v = 40 + Math.random() * 20;

    return Array.from({ length: POINTS }, () => {
      v = Math.min(95, Math.max(5, v + (Math.random() - 0.45) * 16));
      return Math.round(v * 10) / 10;
    });
  };

  const data = ref(makeData());
  const elPlot = ref(null);
  const size = ref({ width: 0, height: 0 });
  const hover = ref(null); // index of the hovered point

  // Redraw at the real pixel size whenever the pane (and so the plot) resizes.
  let observer;

  onMounted(() => {
    observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      size.value = { width: Math.floor(width), height: Math.floor(Math.max(height, MIN_HEIGHT)) };
    });
    observer.observe(elPlot.value);
  });

  onBeforeUnmount(() => observer?.disconnect());

  const isCompact = computed(() => (
    size.value.width < COMPACT_WIDTH || size.value.height < COMPACT_HEIGHT
  ));

  const pad = computed(() => (isCompact.value
    ? { top: 6, right: 6, bottom: 6, left: 6 }
    : { top: 12, right: 14, bottom: 26, left: 34 }
  ));

  const innerWidth = computed(() => Math.max(0, size.value.width - pad.value.left - pad.value.right));
  const innerHeight = computed(() => Math.max(0, size.value.height - pad.value.top - pad.value.bottom));

  const x = (i) => pad.value.left + (i / (POINTS - 1)) * innerWidth.value;
  const y = (v) => pad.value.top + (1 - v / 100) * innerHeight.value;

  const linePath = computed(() => data.value
    .map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
    .join(''));

  const areaPath = computed(() => {
    const bottom = pad.value.top + innerHeight.value;
    return `${linePath.value}L${x(POINTS - 1)},${bottom}L${x(0)},${bottom}Z`;
  });

  const yTicks = [0, 25, 50, 75, 100];
  const xTicks = computed(() => {
    // Fewer labels when space is tight.
    const step = innerWidth.value > 420 ? 5 : 10;
    return Array.from({ length: POINTS }, (_, i) => i).filter((i) => i === 0 || (i + 1) % step === 0);
  });

  const current = computed(() => data.value[hover.value ?? POINTS - 1]);
  const delta = computed(() => {
    const first = data.value[0];
    return ((data.value[POINTS - 1] - first) / first) * 100;
  });

  const handlePointerMove = (evt) => {
    const rect = elPlot.value.getBoundingClientRect();
    const px = evt.clientX - rect.left - pad.value.left;
    const i = Math.round((px / innerWidth.value) * (POINTS - 1));

    hover.value = Math.min(POINTS - 1, Math.max(0, i));
  };

  const shuffle = () => {
    data.value = makeData();
    hover.value = null;
  };
</script>

<template>
  <div
    class="chart"
    :class="{ 'is--compact': isCompact }"
  >
    <div class="chart__header">
      <div>
        <h1>Active users</h1>
        <div class="chart__value">
          {{ current.toFixed(1) }}k
          <span
            class="chart__delta"
            :class="delta >= 0 ? 'is--up' : 'is--down'"
          >
            {{ delta >= 0 ? '▲' : '▼' }} {{ Math.abs(delta).toFixed(1) }}%
          </span>
        </div>
        <p class="muted chart__caption">
          {{ hover === null ? 'Last 30 days' : `Day ${hover + 1}` }}
        </p>
      </div>
      <button
        class="btn"
        @click="shuffle"
      >
        Shuffle
      </button>
    </div>

    <div
      ref="elPlot"
      class="chart__plot"
      @pointermove="handlePointerMove"
      @pointerleave="hover = null"
    >
      <svg
        v-if="size.width"
        :width="size.width"
        :height="size.height"
        :viewBox="`0 0 ${size.width} ${size.height}`"
        role="img"
        :aria-label="`Active users over 30 days, now ${data[POINTS - 1]}k`"
      >
        <defs>
          <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
            <!-- CSS variables only resolve in style, not presentation attributes. -->
            <stop offset="0%" style="stop-color: var(--accent); stop-opacity: 0.28" />
            <stop offset="100%" style="stop-color: var(--accent); stop-opacity: 0" />
          </linearGradient>
        </defs>

        <g v-if="!isCompact" class="chart__grid">
          <g v-for="t in yTicks" :key="`y${t}`">
            <line :x1="pad.left" :x2="size.width - pad.right" :y1="y(t)" :y2="y(t)" />
            <text :x="pad.left - 8" :y="y(t)" text-anchor="end" dominant-baseline="middle">{{ t }}</text>
          </g>
          <text
            v-for="i in xTicks"
            :key="`x${i}`"
            :x="x(i)"
            :y="size.height - 6"
            text-anchor="middle"
          >{{ i + 1 }}</text>
        </g>

        <path :d="areaPath" fill="url(#chart-fill)" />
        <path :d="linePath" class="chart__line" />

        <g v-if="hover !== null">
          <line
            class="chart__crosshair"
            :x1="x(hover)" :x2="x(hover)"
            :y1="pad.top" :y2="pad.top + innerHeight"
          />
          <circle class="chart__dot" :cx="x(hover)" :cy="y(data[hover])" r="4" />
        </g>
        <circle v-else class="chart__dot" :cx="x(POINTS - 1)" :cy="y(data[POINTS - 1])" r="3.5" />
      </svg>
    </div>

    <p class="chart__size muted">
      {{ size.width }} × {{ size.height }} px · {{ isCompact ? 'compact' : 'full' }} layout
    </p>
  </div>
</template>

<style scoped>
  /* Fill the pane so the chart tracks both width and height. */
  .chart {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 13rem;
  }

  .chart__header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .chart__header h1 {
    margin-bottom: 0.25rem;
  }

  .chart__value {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.5rem;
    font-size: 1.75rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }

  .chart__delta {
    padding: 0.0625rem 0.4375rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0;
  }

  .chart__delta.is--up {
    background: rgba(22, 163, 74, 0.12);
    color: #16a34a;
  }

  .chart__delta.is--down {
    background: var(--danger-soft);
    color: var(--danger);
  }

  .chart__caption {
    margin: 0 0 0.5rem;
    font-size: 0.75rem;
  }

  .chart__plot {
    position: relative;
    flex: 1 1 auto;
    min-height: 96px;
    overflow: hidden;
    touch-action: none;
  }

  .chart__plot svg {
    position: absolute;
    inset: 0;
    overflow: visible;
  }

  .chart__grid line {
    stroke: var(--border);
  }

  .chart__grid text {
    fill: var(--text-muted);
    font-size: 10px;
  }

  .chart__line {
    fill: none;
    stroke: var(--accent);
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }

  .chart__crosshair {
    stroke: var(--border-strong);
    stroke-dasharray: 3 3;
  }

  .chart__dot {
    fill: var(--surface);
    stroke: var(--accent);
    stroke-width: 2;
  }

  .chart__size {
    margin: 0.5rem 0 0;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
  }

  .is--compact .chart__value {
    font-size: 1.375rem;
  }

  /* In narrow panes, drop the button below the heading. */
  @container pane (max-width: 260px) {
    .chart__header {
      flex-direction: column;
    }
  }
</style>
