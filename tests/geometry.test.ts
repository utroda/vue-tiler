import { describe, expect, it } from 'vitest';
import { clamp, clampDividerPosition, getPointerPercent } from '@/lib/geometry';
import { createPointerEvent, setElementRect } from './helpers';

describe('clamp', () => {
  it('limits a value to a range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });
});

describe('getPointerPercent', () => {
  it('measures the pointer from the element\'s left or top edge', () => {
    const element = document.createElement('div');
    setElementRect(element, { left: 100, top: 50, width: 400, height: 200 });
    const event = createPointerEvent('pointermove', { clientX: 200, clientY: 200 });

    expect(getPointerPercent(event, element, 'x')).toBe(25);
    expect(getPointerPercent(event, element, 'y')).toBe(75);
  });
});

describe('clampDividerPosition', () => {
  it('keeps a position that leaves both panes large enough', () => {
    expect(clampDividerPosition({ position: 45, start: 0, end: 100, minSize: 20 })).toBe(45);
  });

  it('keeps the minimum size on both sides', () => {
    expect(clampDividerPosition({ position: 5, start: 0, end: 100, minSize: 20 })).toBe(20);
    expect(clampDividerPosition({ position: 95, start: 0, end: 100, minSize: 20 })).toBe(80);
  });

  it('measures the limits from the two panes, not the whole split', () => {
    expect(clampDividerPosition({ position: 0, start: 10, end: 90, minSize: 15 })).toBe(25);
    expect(clampDividerPosition({ position: 100, start: 10, end: 90, minSize: 15 })).toBe(75);
  });

  it('allows a quarter of the span when the panes are too small for the minimum', () => {
    expect(clampDividerPosition({ position: 0, start: 40, end: 60, minSize: 20 })).toBe(45);
    expect(clampDividerPosition({ position: 100, start: 40, end: 60, minSize: 20 })).toBe(55);
  });
});
