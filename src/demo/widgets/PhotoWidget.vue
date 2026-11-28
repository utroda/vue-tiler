<script setup>
  import { ref, onBeforeUnmount } from 'vue';

  // Lorem Picsum serves Unsplash photos without an API key (source.unsplash.com
  // was shut down in 2024). The random URL redirects to one containing the
  // photo's id, which /id/<id>/info turns into an author credit.
  const WIDTH = 800;
  const HEIGHT = 600;
  const RANDOM_PHOTO_URL = `https://picsum.photos/${WIDTH}/${HEIGHT}`;
  const PHOTO_ID_PATTERN = /\/id\/(\d+)\//;

  const imageUrl = ref(null);
  const credit = ref(null);
  /** @type {import('vue').Ref<'loading' | 'ready' | 'error'>} */
  const status = ref('loading');

  let latestRequestId = 0;

  const replaceImageUrl = (url) => {
    if (imageUrl.value) {
      URL.revokeObjectURL(imageUrl.value);
    }
    imageUrl.value = url;
  };

  const refresh = async () => {
    const requestId = ++latestRequestId;
    const isStale = () => requestId !== latestRequestId;
    status.value = 'loading';

    try {
      const response = await fetch(RANDOM_PHOTO_URL, { cache: 'no-store' });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      // Show the bytes already downloaded instead of loading the URL again.
      const photo = await response.blob();
      const photoId = response.url.match(PHOTO_ID_PATTERN)?.[1];

      if (isStale()) {
        return;
      }

      replaceImageUrl(URL.createObjectURL(photo));
      credit.value = null;
      status.value = 'ready';

      if (photoId) {
        const info = await fetch(`https://picsum.photos/id/${photoId}/info`).then((r) => r.json());

        if (!isStale()) {
          credit.value = { author: info.author, url: info.url };
        }
      }
    } catch (error) {
      if (!isStale()) {
        console.warn('PhotoWidget: failed to load photo', error);
        status.value = 'error';
      }
    }
  };

  refresh();

  onBeforeUnmount(() => {
    latestRequestId++;
    replaceImageUrl(null);
  });
</script>

<template>
  <div>
    <div class="unsplash__header">
      <h1>The Unsplash</h1>
      <button
        type="button"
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
    <figure v-if="imageUrl" class="unsplash__figure">
      <img :src="imageUrl" :width="WIDTH" :height="HEIGHT" alt="Random photo from Unsplash" />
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
