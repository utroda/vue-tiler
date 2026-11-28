<script setup>
  import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

  const COMPACT_BELOW_WIDTH = 300;
  const COMPACT_BELOW_HEIGHT = 150;
  const MIN_PLOT_HEIGHT = 96;
  const DAYS = 30;
  const Y_TICKS = [0, 25, 50, 75, 100];

  /** @returns {number[]} A random walk of DAYS values between 5 and 95. */
  const generateSeries = () => {
    let value = 40 + Math.random() * 20;

    return Array.from({ length: DAYS }, () => {
      value = Math.min(95, Math.max(5, value + (Math.random() - 0.45) * 16));
      return Math.round(value * 10) / 10;
    });
  };

  const series = ref(generateSeries());
  const plotElement = ref(null);
  const plotSize = ref({ width: 0, height: 0 });
  const hoveredIndex = ref(null);

  // Drawing at the plot's real pixel size (rather than scaling a viewBox)
  // keeps text and strokes crisp at any pane size.
  let resizeObserver;

  onMounted(() => {
    resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      plotSize.value = { width: Math.floor(width), height: Math.floor(Math.max(height, MIN_PLOT_HEIGHT)) };
    });
    resizeObserver.observe(plotElement.value);
  });

  onBeforeUnmount(() => resizeObserver?.disconnect());

  const isCompact = computed(() => (
    plotSize.value.width < COMPACT_BELOW_WIDTH || plotSize.value.height < COMPACT_BELOW_HEIGHT
  ));

  const padding = computed(() => (isCompact.value
    ? { top: 6, right: 6, bottom: 6, left: 6 }
    : { top: 12, right: 14, bottom: 26, left: 34 }
  ));

  const innerWidth = computed(() => Math.max(0, plotSize.value.width - padding.value.left - padding.value.right));
  const innerHeight = computed(() => Math.max(0, plotSize.value.height - padding.value.top - padding.value.bottom));

  const xForDay = (dayIndex) => padding.value.left + (dayIndex / (DAYS - 1)) * innerWidth.value;
  const yForValue = (value) => padding.value.top + (1 - value / 100) * innerHeight.value;

  const linePath = computed(() => series.value
    .map((value, dayIndex) => `${dayIndex ? 'L' : 'M'}${xForDay(dayIndex).toFixed(1)},${yForValue(value).toFixed(1)}`)
    .join(''));

  const areaPath = computed(() => {
    const bottom = padding.value.top + innerHeight.value;
    return `${linePath.value}L${xForDay(DAYS - 1)},${bottom}L${xForDay(0)},${bottom}Z`;
  });

  const labelledDays = computed(() => {
    const labelEvery = innerWidth.value > 420 ? 5 : 10;

    return Array.from({ length: DAYS }, (_, dayIndex) => dayIndex)
      .filter((dayIndex) => dayIndex === 0 || (dayIndex + 1) % labelEvery === 0);
  });

  const latestValue = computed(() => series.value[DAYS - 1]);
  const displayedValue = computed(() => series.value[hoveredIndex.value ?? DAYS - 1]);
  const changePercent = computed(() => ((latestValue.value - series.value[0]) / series.value[0]) * 100);

  const handlePointerMove = (event) => {
    const rect = plotElement.value.getBoundingClientRect();
    const pointerX = event.clientX - rect.left - padding.value.left;
    const dayIndex = Math.round((pointerX / innerWidth.value) * (DAYS - 1));

    hoveredIndex.value = Math.min(DAYS - 1, Math.max(0, dayIndex));
  };

  const shuffle = () => {
    series.value = generateSeries();
    hoveredIndex.value = null;
  };
</script>

<template>
  <div
    class="chart"
    :class="{ 'is-compact': isCompact }"
  >
    <div class="chart__header">
      <div>
        <h1>Active users</h1>
        <div class="chart__value">
          {{ displayedValue.toFixed(1) }}k
          <span
            class="chart__change"
            :class="changePercent >= 0 ? 'is-up' : 'is-down'"
          >
            {{ changePercent >= 0 ? '▲' : '▼' }} {{ Math.abs(changePercent).toFixed(1) }}%
          </span>
        </div>
        <p class="muted chart__caption">
          {{ hoveredIndex === null ? `Last ${DAYS} days` : `Day ${hoveredIndex + 1}` }}
        </p>
      </div>
      <button
        type="button"
        class="btn"
        @click="shuffle"
      >
        Shuffle
      </button>
    </div>

    <div
      ref="plotElement"
      class="chart__plot"
      @pointermove="handlePointerMove"
      @pointerleave="hoveredIndex = null"
    >
      <svg
        v-if="plotSize.width"
        :width="plotSize.width"
        :height="plotSize.height"
        :viewBox="`0 0 ${plotSize.width} ${plotSize.height}`"
        role="img"
        :aria-label="`Active users over ${DAYS} days, now ${latestValue}k`"
      >
        <defs>
          <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
            <!-- CSS variables only resolve in style, not in presentation attributes. -->
            <stop offset="0%" style="stop-color: var(--accent); stop-opacity: 0.28" />
            <stop offset="100%" style="stop-color: var(--accent); stop-opacity: 0" />
          </linearGradient>
        </defs>

        <g v-if="!isCompact" class="chart__grid">
          <g v-for="tick in Y_TICKS" :key="`y${tick}`">
            <line :x1="padding.left" :x2="plotSize.width - padding.right" :y1="yForValue(tick)" :y2="yForValue(tick)" />
            <text :x="padding.left - 8" :y="yForValue(tick)" text-anchor="end" dominant-baseline="middle">{{ tick }}</text>
          </g>
          <text
            v-for="dayIndex in labelledDays"
            :key="`x${dayIndex}`"
            :x="xForDay(dayIndex)"
            :y="plotSize.height - 6"
            text-anchor="middle"
          >{{ dayIndex + 1 }}</text>
        </g>

        <path :d="areaPath" fill="url(#chart-fill)" />
        <path :d="linePath" class="chart__line" />

        <g v-if="hoveredIndex !== null">
          <line
            class="chart__crosshair"
            :x1="xForDay(hoveredIndex)" :x2="xForDay(hoveredIndex)"
            :y1="padding.top" :y2="padding.top + innerHeight"
          />
          <circle class="chart__dot" :cx="xForDay(hoveredIndex)" :cy="yForValue(series[hoveredIndex])" r="4" />
        </g>
        <circle v-else class="chart__dot" :cx="xForDay(DAYS - 1)" :cy="yForValue(latestValue)" r="3.5" />
      </svg>
    </div>

    <p class="chart__size muted">
      {{ plotSize.width }} × {{ plotSize.height }} px · {{ isCompact ? 'compact' : 'full' }} layout
    </p>
  </div>
</template>

<style scoped>
  /* Filling the pane lets the chart follow height changes, not just width. */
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

  .chart__change {
    padding: 0.0625rem 0.4375rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0;
  }

  .chart__change.is-up {
    background: rgba(22, 163, 74, 0.12);
    color: #16a34a;
  }

  .chart__change.is-down {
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

  .is-compact .chart__value {
    font-size: 1.375rem;
  }

  @container tiler-pane (max-width: 260px) {
    .chart__header {
      flex-direction: column;
    }
  }
</style>
