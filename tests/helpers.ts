/** Stand-ins for browser features that jsdom lacks. */

const createDataTransfer = (): DataTransfer => {
  const data = new Map<string, string>();

  return {
    dropEffect: 'none',
    effectAllowed: 'uninitialized',
    get types() {
      return [...data.keys()];
    },
    setData: (type: string, value: string) => {
      data.set(type, value);
    },
    getData: (type: string) => data.get(type) ?? '',
  } as unknown as DataTransfer;
};

export const createDragEvent = (type: string, dataTransfer: DataTransfer | null = createDataTransfer()): DragEvent => (
  Object.assign(new Event(type, { bubbles: true, cancelable: true }), { dataTransfer }) as DragEvent
);

export const createPointerEvent = (type: string, init: MouseEventInit = {}): PointerEvent => (
  Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, ...init }), { pointerId: 1 }) as PointerEvent
);

/** jsdom does no layout, so every element measures 0 × 0 unless told otherwise. */
export const setElementRect = (element: Element, rect: { left: number; top: number; width: number; height: number }) => {
  element.getBoundingClientRect = () => rect as DOMRect;
};
