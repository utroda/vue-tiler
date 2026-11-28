<script setup>
  import { ref, onBeforeUnmount } from 'vue';

  // source.unsplash.com was shut down in 2024. Lorem Picsum serves Unsplash
  // photos without an API key: /W/H redirects to a random image whose URL
  // contains its id, and /id/<id>/info gives the author and Unsplash link.
  const WIDTH = 800;
  const HEIGHT = 600;
  const RANDOM_URL = `https://picsum.photos/${WIDTH}/${HEIGHT}`;

  const src = ref(null);
  const credit = ref(null);
  const status = ref('loading'); // 'loading' | 'ready' | 'error'

  let requestId = 0;

  const setImage = (url) => {
    if (src.value) {
      URL.revokeObjectURL(src.value);
    }
    src.value = url;
  };

  const refresh = async () => {
    const current = ++requestId;
    status.value = 'loading';

    try {
      const res = await fetch(RANDOM_URL, { cache: 'no-store' });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      // Use the bytes we already fetched, rather than loading the URL again.
      const blob = await res.blob();
      const id = res.url.match(/\/id\/(\d+)\//)?.[1];

      // A newer refresh started while this one was in flight.
      if (current !== requestId) {
        return;
      }

      setImage(URL.createObjectURL(blob));
      credit.value = null;
      status.value = 'ready';

      if (id) {
        const info = await fetch(`https://picsum.photos/id/${id}/info`).then((r) => r.json());

        if (current === requestId) {
          credit.value = { author: info.author, url: info.url };
        }
      }
    } catch (err) {
      if (current === requestId) {
        console.warn('TheUnsplash: failed to load image', err);
        status.value = 'error';
      }
    }
  };

  refresh();

  onBeforeUnmount(() => {
    requestId++;
    setImage(null);
  });
</script>

<template>
  <div>
    <div class="unsplash__header">
      <h1>The Unsplash</h1>
      <button
        class="btn"
        @click="refresh"
        :disabled="status === 'loading'"
      >
        {{ status === 'loading' ? 'Loading…' : 'Refresh' }}
      </button>
    </div>
    <p v-if="status === 'error'" class="muted">
      Couldn't load an image. Try refreshing.
    </p>
    <figure v-if="src" class="unsplash__figure">
      <img :src="src" :width="WIDTH" :height="HEIGHT" alt="Random photo from Unsplash" />
      <figcaption v-if="credit" class="muted">
        Photo by
        <a :href="credit.url" target="_blank" rel="noopener noreferrer">{{ credit.author }}</a>
        on Unsplash
      </figcaption>
    </figure>
  </div>
</template>

<style scoped>
  .unsplash__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }

  .unsplash__header h1 {
    margin: 0;
  }

  .unsplash__figure {
    margin: 0;
  }

  .unsplash__figure img {
    border-radius: var(--radius-sm);
    background: var(--surface-hover);
  }

  figcaption {
    margin-top: 0.5rem;
    font-size: 0.75rem;
  }
</style>
