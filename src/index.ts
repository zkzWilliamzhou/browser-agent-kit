/**
 * Browser Agent Kit - TypeScript SDK for AI-ready browser automation
 * 
 * A complete SDK for building AI-assisted browser automation agents with Playwright.
 * Features intelligent element selection, state tracking, and reusable agent patterns.
 * 
 * @package browser-agent-kit
 * @version 0.1.0
 * @license MIT
 */

export {
  BrowserAgentKit,
  createAgent,
  type AgentConfig,
  type SelectorConfig,
  type StateConfig,
  type AgentPattern,
} from './core/agent';

// Core exports
export {
  IntelligentElement,
  type ElementInfo,
  type SelectorResult,
  type ElementState,
} from './core/element';

// Playwright integration
export {
  PlaywrightAdapter,
  type PlaywrightPageAdapter,
  type PlaywrightContext,
} from './playwright';

// AI integration
export {
  AIFormatter,
  type AIDataFormat,
  type PromptTemplate,
} from './ai';

// Re-export Playwright types for convenience
export type { Locator, Page, Browser, TestInfo } from 'playwright';

// Default export
import { BrowserAgentKit } from './core/agent';

export default BrowserAgentKit;