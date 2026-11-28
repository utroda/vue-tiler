<script setup>
  import { ref, computed, onBeforeUnmount } from 'vue'

  const elapsedMs = ref(0);
  const isRunning = ref(false);
  const laps = ref([]);

  // Time comes from performance.now() rather than counting frames, so it
  // stays accurate when the browser throttles animation frames.
  let elapsedBeforeStartMs = 0;
  let startedAt = 0;
  let animationFrameId = 0;

  const tick = () => {
    elapsedMs.value = elapsedBeforeStartMs + performance.now() - startedAt;
    animationFrameId = requestAnimationFrame(tick);
  };

  const start = () => {
    startedAt = performance.now();
    isRunning.value = true;
    tick();
  };

  const pause = () => {
    cancelAnimationFrame(animationFrameId);
    elapsedBeforeStartMs = elapsedMs.value;
    isRunning.value = false;
  };

  const reset = () => {
    pause();
    elapsedBeforeStartMs = 0;
    elapsedMs.value = 0;
    laps.value = [];
  };

  const recordLap = () => {
    const previousTotalMs = laps.value[0]?.totalMs ?? 0;

    laps.value.unshift({
      number: laps.value.length + 1,
      totalMs: elapsedMs.value,
      lapMs: elapsedMs.value - previousTotalMs,
    });
  };

  /**
   * @param {number} ms
   * @returns {string} `mm:ss.cc`
   */
  const formatDuration = (ms) => {
    const totalCentiseconds = Math.floor(ms / 10);
    const centiseconds = totalCentiseconds % 100;
    const seconds = Math.floor(totalCentiseconds / 100) % 60;
    const minutes = Math.floor(totalCentiseconds / 6000);
    const twoDigits = (n) => String(n).padStart(2, '0');

    return `${twoDigits(minutes)}:${twoDigits(seconds)}.${twoDigits(centiseconds)}`;
  };

  const formattedElapsed = computed(() => formatDuration(elapsedMs.value));

  onBeforeUnmount(() => cancelAnimationFrame(animationFrameId));
</script>

<template>
  <div>
    <h1>Stopwatch</h1>
    <p class="muted">Start it, then move or split this window. It never skips a beat.</p>

    <output
      class="stopwatch__time"
      :class="{ 'is-running': isRunning }"
    >{{ formattedElapsed }}</output>

    <div class="stopwatch__actions">
      <button
        v-if="!isRunning"
        type="button"
        class="btn btn--primary"
        @click="start"
      >
        {{ elapsedMs ? 'Resume' : 'Start' }}
      </button>
      <button
        v-else
        type="button"
        class="btn btn--primary"
        @click="pause"
      >
        Pause
      </button>
      <button
        type="button"
        class="btn"
        :disabled="!isRunning"
        @click="recordLap"
      >
        Lap
      </button>
      <button
        type="button"
        class="btn"
        :disabled="!elapsedMs"
        @click="reset"
      >
        Reset
      </button>
    </div>

    <ol
      v-if="laps.length"
      class="stopwatch__laps"
    >
      <li
        v-for="lap in laps"
        :key="lap.number"
      >
        <span class="muted">Lap {{ lap.number }}</span>
        <span>+{{ formatDuration(lap.lapMs) }}</span>
        <span>{{ formatDuration(lap.totalMs) }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
  .stopwatch__time {
    display: block;
    margin: 0.5rem 0 1rem;
    font-size: clamp(2rem, 9cqi, 3.5rem);
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    color: var(--text-muted);
    transition: color 0.2s;
  }

  .stopwatch__time.is-running {
    color: var(--text);
  }

  .stopwatch__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .stopwatch__laps {
    margin: 1rem 0 0;
    padding: 0;
    list-style: none;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    font-variant-numeric: tabular-nums;
  }

  .stopwatch__laps li {
    display: grid;
    grid-template-columns: 1fr auto auto;
    gap: 1rem;
    padding: 0.375rem 0.75rem;
    font-size: 0.8125rem;
  }

  .stopwatch__laps li + li {
    border-top: 1px solid var(--border);
  }
</style>
