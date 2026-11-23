/**
 * Element Tests
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ElementInfo, ElementState, SelectorResult } from '../src/core/element';

describe('ElementInfo', () => {
  it('should create valid element info', () => {
    const element: ElementInfo = {
      locator: {} as any,
      selector: 'button.submit',
      textContent: 'Submit',
      isVisible: true,
      isEnabled: true,
      isInViewport: true,
      tagName: 'button',
      attributeMap: { id: 'submit', class: 'btn' },
    };

    expect(element.textContent).toBe('Submit');
    expect(element.isVisible).toBe(true);
    expect(element.isEnabled).toBe(true);
  });

  it('should work with invisible element', () => {
    const element: ElementInfo = {
      locator: {} as any,
      selector: '.hidden',
      textContent: null,
      isVisible: false,
      isEnabled: false,
      isInViewport: false,
      tagName: 'div',
      attributeMap: {},
    };

    expect(element.isVisible).toBe(false);
    expect(element.isEnabled).toBe(false);
  });
});

describe('ElementState', () => {
  it('should create valid element state', () => {
    const state: ElementState = {
      visible: true,
      enabled: true,
      inViewport: true,
      text: 'Submit',
      lastChecked: Date.now(),
      changeCount: 0,
    };

    expect(state.visible).toBe(true);
    expect(state.enabled).toBe(true);
    expect(state.text).toBe('Submit');
  });
});

describe('SelectorResult', () => {
  it('should create valid selector result', () => {
    const result: SelectorResult = {
      locator: {} as any,
      confidence: 0.95,
      fallbacks: ['.fallback1', '.fallback2'],
      rationale: 'Primary selector resolved',
      info: {
        locator: {} as any,
        selector: 'button.submit',
        textContent: 'Submit',
        isVisible: true,
        isEnabled: true,
        isInViewport: true,
        tagName: 'button',
        attributeMap: { id: 'submit' },
      },
    };

    expect(result.confidence).toBe(0.95);
    expect(result.fallbacks).toHaveLength(2);
    expect(result.rationale).toBe('Primary selector resolved');
  });
});