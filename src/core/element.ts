/**
 * Intelligent Element Module
 * 
 * Handles element discovery, state tracking, and intelligent selector resolution.
 */

export interface ElementInfo {
  locator: any; // Playwright Locator
  selector: string;
  textContent: string | null;
  isVisible: boolean;
  isEnabled: boolean;
  isInViewport: boolean;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  tagName: string;
  attributeMap: Record<string, string>;
}

/**
 * Element state tracking
 */
export interface ElementState {
  /** Whether element is visible in DOM */
  visible: boolean;
  /** Whether element is enabled/clickable */
  enabled: boolean;
  /** Whether element is in viewport */
  inViewport: boolean;
  /** Last known text content */
  text: string | null;
  /** Last checked timestamp */
  lastChecked: number;
  /** Change count (for detecting modifications) */
  changeCount: number;
}

/**
 * Result of intelligent element selection
 */
export interface SelectorResult {
  /** The chosen locator */
  locator: any; // Playwright Locator
  /** Confidence score (0-1) */
  confidence: number;
  /** Alternative selectors (fallback order) */
  fallbacks: string[];
  /** Why this selector was chosen */
  rationale: string;
  /** Element info */
  info: ElementInfo;
}

/**
 * Agent configuration
 */
export interface AgentConfig {
  /** Headless mode */
  headless?: boolean;
  /** Slow motion (ms between actions) */
  slowMs?: number;
  /** Default timeout (ms) */
  timeout?: number;
  /** Retry count */
  retryCount?: number;
  /** Wait for network idle */
  waitUntil?: 'load' | 'networkidle' | 'domcontentloaded';
}

/**
 * Agent pattern (reusable workflow)
 */
export type AgentPattern = 
  | 'navigate-to'
  | 'fill-form'
  | 'click-submit'
  | 'extract-data'
  | 'login'
  | 'dashboard-scrape'
  | 'custom';

/**
 * AI data format for LLM consumption
 */
export interface AIDataFormat {
  /** Page summary */
  summary: string;
  /** Key elements */
  elements: ElementInfo[];
  /** Page structure */
  structure: string;
  /** Suggested actions */
  actions: string[];
}

/**
 * Page state snapshot
 */
export interface PageState {
  /** Page URL */
  url: string;
  /** Page title */
  title: string;
  /** Element states */
  elements: Map<string, ElementState>;
  /** Timestamp */
  timestamp: number;
}