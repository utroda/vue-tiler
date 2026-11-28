export const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

/**
 * Pointer position as a percentage of an element's width or height.
 *
 * @returns 0 at the left/top edge, 100 at the right/bottom edge.
 */
export const getPointerPercent = (event: PointerEvent, element: Element, axis: 'x' | 'y'): number => {
  const rect = element.getBoundingClientRect();

  return axis === 'x'
    ? ((event.clientX - rect.left) / rect.width) * 100
    : ((event.clientY - rect.top) / rect.height) * 100;
};

/**
 * Limit a divider position so both panes beside it keep a minimum size.
 *
 * When the two panes are too small to both keep `minSize`, each may shrink
 * to a quarter of their combined span instead, so the divider never locks.
 *
 * @param options.position Wanted position, in percent of the split.
 * @param options.start Start of the two panes' combined span.
 * @param options.end End of the two panes' combined span.
 * @param options.minSize Minimum pane size, in percent of the split.
 */
export const clampDividerPosition = ({ position, start, end, minSize }: {
  position: number;
  start: number;
  end: number;
  minSize: number;
}): number => {
  const min = Math.min(minSize, (end - start) / 4);

  return clamp(position, start + min, end - min);
};
