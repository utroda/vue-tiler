<script setup>
  import { ref, computed, onBeforeUnmount } from 'vue'

  // Elapsed time comes from performance.now(), not from counting frames,
  // so it stays accurate even if frames are throttled (e.g. background tab).
  const elapsed = ref(0);
  const running = ref(false);
  const laps = ref([]);

  let base = 0;
  let startedAt = 0;
  let frame = 0;

  const tick = () => {
    elapsed.value = base + performance.now() - startedAt;
    frame = requestAnimationFrame(tick);
  };

  const start = () => {
    startedAt = performance.now();
    running.value = true;
    tick();
  };

  const pause = () => {
    cancelAnimationFrame(frame);
    base = elapsed.value;
    running.value = false;
  };

  const reset = () => {
    pause();
    base = 0;
    elapsed.value = 0;
    laps.value = [];
  };

  const lap = () => {
    const previous = laps.value[0]?.total ?? 0;

    laps.value.unshift({
      n: laps.value.length + 1,
      total: elapsed.value,
      split: elapsed.value - previous,
    });
  };

  const format = (ms) => {
    const totalCs = Math.floor(ms / 10);
    const cs = totalCs % 100;
    const s = Math.floor(totalCs / 100) % 60;
    const m = Math.floor(totalCs / 6000);
    const pad = (n) => String(n).padStart(2, '0');

    return `${pad(m)}:${pad(s)}.${pad(cs)}`;
  };

  const display = computed(() => format(elapsed.value));

  onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
  <div>
    <h1>Stopwatch</h1>
    <p class="muted">Start it, then move or split this window. It never skips a beat.</p>

    <output
      class="stopwatch__time"
      :class="{ 'is--running': running }"
    >{{ display }}</output>

    <div class="stopwatch__actions">
      <button
        v-if="!running"
        class="btn btn--primary"
        @click="start"
      >
        {{ elapsed ? 'Resume' : 'Start' }}
      </button>
      <button
        v-else
        class="btn btn--primary"
        @click="pause"
      >
        Pause
      </button>
      <button
        class="btn"
        :disabled="!running"
        @click="lap"
      >
        Lap
      </button>
      <button
        class="btn"
        :disabled="!elapsed"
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
        v-for="l in laps"
        :key="l.n"
      >
        <span class="muted">Lap {{ l.n }}</span>
        <span>+{{ format(l.split) }}</span>
        <span>{{ format(l.total) }}</span>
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

  .stopwatch__time.is--running {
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
