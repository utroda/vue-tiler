import { describe, expect, it } from 'vitest';
import { createApp } from 'vue';
import Tiler, { TilerLayout, TilerPlugin, vTilerWidget } from '@/lib';

describe('TilerPlugin', () => {
  it('is the default export', () => {
    expect(Tiler).toBe(TilerPlugin);
  });

  it('registers the component and the directive', () => {
    const app = createApp({}).use(Tiler);

    expect(app.component('TilerLayout')).toBe(TilerLayout);
    expect(app.directive('tiler-widget')).toBe(vTilerWidget);
  });
});
