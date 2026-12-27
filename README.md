# vue-tiler

**A tiling window layout for Vue 3.** Split the screen into panes side by side or stacked, drag the dividers to resize them, and drag your own components into the panes, all without losing those components' state.

It's for dashboards, IDE-style workspaces, admin tools, trading or monitoring screens: anywhere users should be able to arrange several views on one screen the way they like.

**[Live demo →](https://utroda.github.io/vue-tiler/)**

![The vue-tiler demo: a sidebar of draggable widgets next to four panes in two columns, showing a line chart, a stopwatch with laps, a notes editor and a photo.](docs/screenshot.png)

## Why vue-tiler

Most split-pane libraries re-create a component whenever it moves to a different pane. Its local state is lost: half-typed text, a running timer, a scroll position, data it already fetched.

vue-tiler mounts each of your components ("widgets") **once** and moves the existing instance between panes with Vue's `<Teleport>`. A widget keeps its state when it's moved, when its pane is split, and even when its pane is closed and the widget is dropped somewhere else later.

## Features

- **Nested splits in both directions.** Any pane can be split side by side or stacked, as deep as you like.
- **Resizable dividers** with minimum pane sizes, pointer capture (dragging keeps working over iframes and outside the window) and touch support.
- **Drag and drop** from your own UI with a single directive. Files and text dragged in from elsewhere are ignored.
- **A plain-object layout** that you own: save it, restore it, or change it with the provided helpers.
- **Fully typed.** Written in TypeScript, with typed props, `v-model`, events and slots.
- **Themeable** with CSS variables. Pane content areas are size containers, so widgets can use container queries.
- **Several tilers per page**, each independent.
- **Small:** about 5 KB gzipped, no dependencies besides Vue.

## Install

```sh
npm install vue-tiler
```

Requires Vue 3.4 or later.

Register it globally:

```js
import { createApp } from 'vue'
import Tiler from 'vue-tiler'
import 'vue-tiler/style.css'

createApp(App).use(Tiler).mount('#app')
```

This registers the `<TilerLayout>` component and the `v-tiler-widget` directive. To import them where you use them instead, skip `app.use()` and still import the stylesheet:

```js
import { TilerLayout, vTilerWidget } from 'vue-tiler'
import 'vue-tiler/style.css'
```

## Quick start

```vue
<script setup>
import { ref } from 'vue'
import { createPane, createSplit } from 'vue-tiler'
import NotesWidget from './NotesWidget.vue'
import ChartWidget from './ChartWidget.vue'

// Components users can place in panes.
const widgets = [
  { id: 'notes', title: 'Notes', component: NotesWidget },
  { id: 'chart', title: 'Chart', component: ChartWidget, props: { days: 30 } },
]

// Two panes side by side, the first showing the notes widget.
const layout = ref(createSplit('row', [
  createPane({ widgetId: 'notes' }),
  createPane(),
]))
</script>

<template>
  <!-- Anything with v-tiler-widget can be dragged into a pane. -->
  <ul>
    <li v-for="widget in widgets" :key="widget.id" v-tiler-widget="widget.id">
      {{ widget.title }}
    </li>
  </ul>

  <div style="height: 600px">
    <TilerLayout v-model:layout="layout" :widgets="widgets" />
  </div>
</template>
```

`<TilerLayout>` fills its parent element, so give the parent a height.

Each pane's header has buttons to split it side by side, split it stacked, or close it.

## The layout

The layout is a plain object tree made of **splits** (which divide space between their children) and **panes** (which can each show one widget):

```js
{
  type: 'split',
  direction: 'row',               // 'row' = side by side, 'column' = stacked
  sizes: [50, 50],                // each child's share, in percent
  children: [
    { type: 'pane', id: 1, widgetId: 'notes', order: 1 },
    {
      type: 'split',
      direction: 'column',
      sizes: [60, 40],
      children: [
        { type: 'pane', id: 2, widgetId: null, order: 2 },
        { type: 'pane', id: 3, widgetId: 'chart', order: 3 },
      ],
    },
  ],
}
```

Because it's plain data, you can save it (for example, with `JSON.stringify` into local storage or your backend) and pass it back in later to restore a user's workspace.

Change it in code with the helpers. They update the tree in place and return its root, which can be a new node, so **always assign the result back**:

```js
import { addPane, splitPane, removePane, placeWidget } from 'vue-tiler'

layout.value = addPane(layout.value)                  // new column at the end
layout.value = splitPane(layout.value, 2, 'column')   // split pane 2; new pane goes below
layout.value = placeWidget(layout.value, 2, 'chart')  // show "chart" in pane 2
layout.value = removePane(layout.value, 3)            // close pane 3
```

## API

### `<TilerLayout>`

**Props**

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model:layout` | `LayoutNode \| null` | `null` | The layout tree. `null` is an empty tiler. |
| `widgets` | `TilerWidget[]` | `[]` | Components that can be placed in panes. |
| `divider-size` | `number` | `10` | Width of the divider grab area, in px. |
| `min-pane-size` | `number` | `20` | Minimum pane size, in percent of the split it's in. |

A `TilerWidget` is `{ id, component, title?, props? }`:

- `id`: a string or number that identifies the widget.
- `component`: the Vue component to render.
- `title`: shown in the pane header by default.
- `props`: passed to the component.

**Events**

| Event | Payload | When |
| --- | --- | --- |
| `update:layout` | `LayoutNode \| null` | The layout changed (handled for you by `v-model`). |
| `widget-placed` | `{ widgetId, paneId }` | A widget was dropped into a pane. |
| `pane-removed` | `PaneNode` | A pane was closed from its header. |

**Slots**

| Slot | Slot props | Default |
| --- | --- | --- |
| `pane-title` | `{ pane, widget }` | The widget's `title`, or `Pane <id>` for an empty pane. |
| `pane-empty` | `{ pane }` | An icon and "Drag a widget here". |

```vue
<TilerLayout v-model:layout="layout" :widgets="widgets">
  <template #pane-title="{ pane, widget }">
    {{ widget ? widget.title : `Window ${pane.id}` }}
  </template>
</TilerLayout>
```

### Layout helpers

| Function | Description |
| --- | --- |
| `createPane({ id?, widgetId? })` | Create a pane. `id` defaults to the next free number. |
| `createSplit(direction, children, sizes?)` | Create a split. `sizes` defaults to equal shares. |
| `addPane(root, pane?, direction = 'row')` | Add a pane at the end, giving it an equal share of the space. |
| `splitPane(root, paneId, direction, newPane?)` | Split a pane in two. The new pane goes after it. |
| `removePane(root, paneId)` | Remove a pane. A neighbour takes over its space. Returns `null` when the last pane is removed. |
| `placeWidget(root, paneId, widgetId \| null)` | Show a widget in a pane, taking it out of any other pane. `null` empties the pane. |
| `getWidgetPlacements(root)` | A `Map` from widget id to the id of the pane showing it. |
| `layoutToRects(root)` | Flat pane and divider positions, if you want to render a layout yourself. |

### Drag and drop

| Export | Description |
| --- | --- |
| `v-tiler-widget="id"` | Makes an element draggable as the widget with that id. |
| `setWidgetDragData(event, widgetId)` | The same thing from your own `dragstart` handler. |
| `isWidgetDrag(event)` | Whether a drag carries a widget. Usable in `dragenter` and `dragover`. |
| `getWidgetDragData(event)` | The dragged widget's id, as a string. Usable in `drop`. |
| `WIDGET_DRAG_TYPE` | The data type that widget drags carry. |

## TypeScript

vue-tiler is written in TypeScript and ships its own type declarations. These types are exported:

```ts
import type {
  LayoutNode, PaneNode, SplitNode, SplitDirection,
  PaneId, WidgetId, TilerWidget, WidgetPlacement,
  Insets, PaneRect, DividerRect,
} from 'vue-tiler'
```

After `app.use(Tiler)`, the globally registered `<TilerLayout>` is typed in your templates as well.

## Theming

Override any of these CSS variables on `.tiler` or one of its ancestors:

```css
.tiler {
  --tiler-accent: #0ea5e9;
  --tiler-radius: 6px;
}
```

| Variable | Default | Used for |
| --- | --- | --- |
| `--tiler-gap` | `0.375rem` | Space around each pane |
| `--tiler-radius`, `--tiler-radius-sm` | `12px`, `8px` | Pane and drop-overlay corners |
| `--tiler-surface` | `#ffffff` | Pane background |
| `--tiler-surface-muted` | `#f7f8fa` | Pane header background |
| `--tiler-surface-hover` | `#eef0f4` | Header button hover |
| `--tiler-border`, `--tiler-border-strong` | `#e3e6eb`, `#cfd4dc` | Pane borders |
| `--tiler-text`, `--tiler-text-muted` | `#111827`, `#6b7280` | Text, header title, icons |
| `--tiler-accent`, `--tiler-accent-soft` | `#4f46e5`, `rgba(79, 70, 229, 0.1)` | Dividers, drop highlight |
| `--tiler-danger`, `--tiler-danger-soft` | `#dc2626`, `rgba(220, 38, 38, 0.1)` | Close button hover |
| `--tiler-shadow-sm`, `--tiler-shadow-md` | soft shadows | Panes, drop highlight |

Each pane's content area is a size container named `tiler-pane`, so widgets can adapt to the pane they're in:

```css
@container tiler-pane (max-width: 300px) {
  .my-widget { flex-direction: column; }
}
```

## Good to know

- **Every widget is mounted up front**, including widgets that aren't in a pane yet. That's how state is never lost. Widgets that aren't shown wait in a hidden element appended to `<body>`.
- **Moving a widget moves its DOM.** Browsers reload an `<iframe>` and pause playing `<video>` or `<audio>` when they're moved, so widgets built around those will restart when moved.
- **Client-side only.** Server-side rendering (for example Nuxt SSR) isn't supported yet. Render the tiler on the client only.
- **Modern browsers.** vue-tiler uses pointer capture and CSS container queries, which are supported in all current evergreen browsers.

## Contributing

```sh
npm install
npm run dev          # demo app at http://localhost:5173
npm test             # unit tests
npm run typecheck    # strict type check
npm run build        # library → dist/ (JS, CSS and type declarations)
npm run build:demo   # demo app → dist-demo/
```

The library source is in `src/lib/`. The demo app in `src/demo/` uses the library exactly as a user would, which makes it a good place to try changes.
