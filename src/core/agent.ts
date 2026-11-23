/**
 * Core Agent Module
 * 
 * Main agent class and configuration for browser automation.
 */

import { AgentConfig, AgentPattern, ElementInfo, ElementState, SelectorResult, AIDataFormat, PageState } from '../core/element';
import { PlaywrightAdapter } from '../playwright';
import { AIFormatter } from '../playwright';

/**
 * Main Browser Agent Kit class
 */
export class BrowserAgentKit {
  private adapter: PlaywrightAdapter | null = null;
  private config: AgentConfig;
  private patterns: Map<string, AgentPatternConfig> = new Map();
  private sessionHistory: PageState[] = [];

  constructor(config: AgentConfig = {}) {
    this.config = {
      headless: config.headless ?? true,
      slowMs: config.slowMs ?? 0,
      timeout: config.timeout ?? 30000,
      retryCount: config.retryCount ?? 3,
      waitUntil: config.waitUntil ?? 'networkidle',
    };

    this.initializePatterns();
  }

  /**
   * Initialize built-in agent patterns
   */
  private initializePatterns(): void {
    this.patterns.set('navigate-to', {
      name: 'navigate-to',
      description: 'Navigate to a URL and wait for page load',
      steps: ['navigate', 'wait-for-load'],
      requiredParams: ['url'],
    });

    this.patterns.set('fill-form', {
      name: 'fill-form',
      description: 'Fill out a form with provided data',
      steps: ['find-fields', 'fill-each', 'submit'],
      requiredParams: ['formData'],
    });

    this.patterns.set('click-submit', {
      name: 'click-submit',
      description: 'Click a submit button and wait for response',
      steps: ['find-submit', 'click', 'wait-for-response'],
      requiredParams: ['selector'],
    });

    this.patterns.set('extract-data', {
      name: 'extract-data',
      description: 'Extract structured data from page',
      steps: ['find-elements', 'extract-values', 'format-output'],
      requiredParams: ['selectors'],
    });

    this.patterns.set('login', {
      name: 'login',
      description: 'Perform login flow',
      steps: ['navigate', 'fill-credentials', 'submit', 'verify-login'],
      requiredParams: ['username', 'password', 'loginUrl'],
    });

    this.patterns.set('dashboard-scrape', {
      name: 'dashboard-scrape',
      description: 'Scrape dashboard data',
      steps: ['navigate', 'wait-for-dashboard', 'extract-metrics'],
      requiredParams: ['url'],
    });
  }

  /**
   * Set Playwright adapter (must be called before using agent)
   */
  setAdapter(adapter: PlaywrightAdapter): void {
    this.adapter = adapter;
  }

  /**
   * Get Playwright adapter
   */
  getAdapter(): PlaywrightAdapter | null {
    return this.adapter;
  }

  /**
   * Get configuration
   */
  getConfig(): AgentConfig {
    return { ...this.config };
  }

  /**
   * Execute a named pattern
   */
  async executePattern(patternName: string, params: Record<string, any>): Promise<any> {
    const pattern = this.patterns.get(patternName);
    if (!pattern) {
      throw new Error(`Pattern not found: ${patternName}`);
    }

    // Validate required params
    for (const param of pattern.requiredParams) {
      if (!(param in params)) {
        throw new Error(`Missing required parameter: ${param}`);
      }
    }

    // Execute pattern steps
    for (const step of pattern.steps) {
      await this.executeStep(step, params);
    }

    // Record session state
    if (this.adapter) {
      const state = await this.adapter.getPageState();
      this.sessionHistory.push(state);
    }

    return { success: true, pattern: patternName };
  }

  /**
   * Execute a single step
   */
  private async executeStep(step: string, params: Record<string, any>): Promise<void> {
    if (!this.adapter) {
      throw new Error('Adapter not set. Call setAdapter() first.');
    }

    switch (step) {
      case 'navigate':
        await this.adapter.navigate(params.url);
        break;
      case 'wait-for-load':
        await this.adapter.waitForNetworkIdle();
        break;
      case 'find-fields':
        // Will be implemented with element selection
        break;
      case 'fill-each':
        // Fill form fields
        break;
      case 'submit':
        if (params.selector) {
          await this.adapter.click(params.selector);
        }
        break;
      case 'find-submit':
        // Find submit button
        break;
      case 'click':
        if (params.selector) {
          await this.adapter.click(params.selector);
        }
        break;
      case 'wait-for-response':
        await this.adapter.waitForNetworkIdle();
        break;
      case 'find-elements':
        // Find elements for extraction
        break;
      case 'extract-values':
        // Extract values
        break;
      case 'format-output':
        // Format extracted data
        break;
      case 'fill-credentials':
        // Fill login form
        break;
      case 'verify-login':
        // Verify login success
        break;
      case 'wait-for-dashboard':
        // Wait for dashboard to load
        break;
      case 'extract-metrics':
        // Extract dashboard metrics
        break;
      default:
        console.warn(`Unknown step: ${step}`);
    }
  }

  /**
   * Get session history
   */
  getSessionHistory(): PageState[] {
    return [...this.sessionHistory];
  }

  /**
   * Clear session history
   */
  clearSessionHistory(): void {
    this.sessionHistory = [];
  }

  /**
   * Get available patterns
   */
  getPatterns(): AgentPatternConfig[] {
    return Array.from(this.patterns.values());
  }

  /**
   * Add custom pattern
   */
  addPattern(pattern: AgentPatternConfig): void {
    this.patterns.set(pattern.name, pattern);
  }

  /**
   * Generate AI prompt for current page state
   */
  async generateAIPrompt(): Promise<string> {
    if (!this.adapter) {
      throw new Error('Adapter not set');
    }

    const state = await this.adapter.getPageState();
    return AIFormatter.generatePrompt(state);
  }

  /**
   * Get AI-formatted page data
   */
  async getAIData(elements: ElementInfo[] = []): Promise<AIDataFormat> {
    if (!this.adapter) {
      throw new Error('Adapter not set');
    }

    const state = await this.adapter.getPageState();
    return AIFormatter.formatForAI(state, elements);
  }
}

/**
 * Pattern configuration
 */
export interface AgentPatternConfig {
  name: string;
  description: string;
  steps: string[];
  requiredParams: string[];
}

/**
 * Create agent instance
 */
export function createAgent(config?: AgentConfig): BrowserAgentKit {
  return new BrowserAgentKit(config);
}

/**
 * Example usage patterns
 */
export const agentPatterns = {
  /**
   * Login pattern
   */
  async login(agent: BrowserAgentKit, params: {
    url: string;
    username: string;
    password: string;
    usernameSelector?: string;
    passwordSelector?: string;
    submitSelector?: string;
  }): Promise<void> {
    const adapter = agent.getAdapter();
    if (!adapter) throw new Error('Adapter not set');

    await adapter.navigate(params.url);
    
    const userSel = params.usernameSelector || 'input[name="username"], input[type="email"]';
    const passSel = params.passwordSelector || 'input[name="password"], input[type="password"]';
    const submitSel = params.submitSelector || 'button[type="submit"], input[type="submit"]';

    await adapter.fill(userSel, params.username);
    await adapter.fill(passSel, params.password);
    await adapter.click(submitSel);
    await adapter.waitForNetworkIdle();
  },

  /**
   * Form filling pattern
   */
  async fillForm(agent: BrowserAgentKit, formData: Record<string, string>, fieldSelectors: Record<string, string> = {}): Promise<void> {
    const adapter = agent.getAdapter();
    if (!adapter) throw new Error('Adapter not set');

    for (const [field, value] of Object.entries(formData)) {
      const selector = fieldSelectors[field] || `input[name="${field}"], select[name="${field}"], textarea[name="${field}"]`;
      await adapter.fill(selector, value);
    }
  },

  /**
   * Data extraction pattern
   */
  async extractData(agent: BrowserAgentKit, selectors: Record<string, string>): Promise<Record<string, string>> {
    const adapter = agent.getAdapter();
    if (!adapter) throw new Error('Adapter not set');

    const result: Record<string, string> = {};
    
    for (const [key, selector] of Object.entries(selectors)) {
      try {
        const element = await adapter.selectElement(selector);
        result[key] = element.info.textContent || '';
      } catch {
        result[key] = '';
      }
    }

    return result;
  },

  /**
   * Navigation pattern
   */
  async navigate(agent: BrowserAgentKit, url: string): Promise<void> {
    const adapter = agent.getAdapter();
    if (!adapter) throw new Error('Adapter not set');

    await adapter.navigate(url);
    await adapter.waitForNetworkIdle();
  },
};

export { BrowserAgentKit, createAgent };