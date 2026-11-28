<script setup>
  import { ref } from 'vue'

  const vehicles = ref([]);
  const status = ref('loading'); // 'loading' | 'ready' | 'error'

  const load = async () => {
    status.value = 'loading';

    try {
      const resp = await fetch('https://swapi.dev/api/vehicles/');

      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }

      const json = await resp.json();
      vehicles.value = json.results;
      status.value = 'ready';
    } catch (err) {
      console.warn('TheSwampi: failed to load vehicles', err);
      status.value = 'error';
    }
  };

  load();
</script>

<template>
  <div>
    <h1>Star Wars vehicles</h1>
    <p class="muted">Live data from swapi.dev</p>

    <p v-if="status === 'loading'" class="muted">Loading…</p>

    <div v-else-if="status === 'error'">
      <p>Couldn't reach the API.</p>
      <button class="btn" @click="load">Try again</button>
    </div>

    <ul v-else class="vehicles">
      <li v-for="vehicle in vehicles" :key="vehicle.url" class="vehicle">
        <div class="vehicle__main">
          <span class="vehicle__name">{{ vehicle.name }}</span>
          <span class="vehicle__model muted">{{ vehicle.model }}</span>
        </div>
        <span class="vehicle__class">{{ vehicle.vehicle_class }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
  .vehicles {
    margin: 0;
    padding: 0;
    list-style: none;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
  }

  .vehicle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.5rem 0.75rem;
  }

  .vehicle + .vehicle {
    border-top: 1px solid var(--border);
  }

  .vehicle__main {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .vehicle__name {
    font-weight: 600;
  }

  .vehicle__model {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 0.75rem;
  }

  .vehicle__class {
    flex-shrink: 0;
    padding: 0.125rem 0.5rem;
    border-radius: 999px;
    background: var(--surface-hover);
    color: var(--text-muted);
    font-size: 0.6875rem;
    font-weight: 600;
    text-transform: capitalize;
  }
</style>
