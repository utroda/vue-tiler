import type { App, Plugin } from 'vue';
import TilerLayout from './components/TilerLayout.vue';
import { vTilerWidget } from './drag';

export { TilerLayout };

export {
  createPane,
  createSplit,
  splitPane,
  removePane,
  addPane,
  placeWidget,
  getWidgetPlacements,
  layoutToRects,
} from './layout';

export {
  WIDGET_DRAG_TYPE,
  setWidgetDragData,
  isWidgetDrag,
  getWidgetDragData,
  vTilerWidget,
} from './drag';

export type {
  SplitDirection,
  WidgetId,
  PaneId,
  PaneNode,
  SplitNode,
  LayoutNode,
  Insets,
  PaneRect,
  DividerRect,
  TilerWidget,
  WidgetPlacement,
} from './types';

/**
 * Vue plugin that registers `<TilerLayout>` and `v-tiler-widget` globally.
 *
 * @example
 * import { createApp } from 'vue';
 * import Tiler from 'vue-tiler';
 * import 'vue-tiler/style.css';
 *
 * createApp(App).use(Tiler).mount('#app');
 */
export const TilerPlugin: Plugin = {
  install(app: App) {
    app.component('TilerLayout', TilerLayout);
    app.directive('tiler-widget', vTilerWidget);
  },
};

export default TilerPlugin;

// Types the globally registered component in templates after `app.use(TilerPlugin)`.
declare module 'vue' {
  export interface GlobalComponents {
    TilerLayout: typeof TilerLayout;
  }
}
