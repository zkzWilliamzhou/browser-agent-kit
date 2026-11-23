/**
 * Playwright Adapter Module
 * 
 * Bridges the Browser Agent Kit with Playwright for browser automation.
 */

import { ElementInfo, ElementState, SelectorResult, AIDataFormat, PageState } from '../core/element';
import { Browser, Page, Locator, Playwright, TestInfo } from 'playwright';

/**
 * Playwright Adapter class
 */
export class PlaywrightAdapter {
  private page: Page;
  private config: AgentConfig;
  private elementStates = new Map<string, ElementState>();

  constructor(page: Page, config: AgentConfig = {}) {
    this.page = page;
    this.config = {
      headless: config.headless ?? true,
      slowMs: config.slowMs ?? 0,
      timeout: config.timeout ?? 30000,
      retryCount: config.retryCount ?? 3,
      waitUntil: config.waitUntil ?? 'networkidle',
    };
  }

  /**
   * Get current page
   */
  getPage(): Page {
    return this.page;
  }

  /**
   * Get adapter configuration
   */
  getConfig(): AgentConfig {
    return this.config;
  }

  /**
   * Navigate to a URL
   */
  async navigate(url: string | URL, options?: { waitUntil?: string }): Promise<void> {
    const waitUntil = options?.waitUntil || this.config.waitUntil;
    await this.page.goto(url.toString(), { waitUntil });
    
    // Update page state
    await this.updatePageState();
  }

  /**
   * Get page title
   */
  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Get page URL
   */
  getUrl(): string {
    return this.page.url();
  }

  /**
   * Intelligent element selection
   * 
   * Tries multiple selectors and returns the best one
   */
  async selectElement(
    selector: string,
    options?: { 
      timeout?: number; 
      stateTimeout?: number; 
    }): Promise<SelectorResult> {
    const timeout = options?.timeout ?? this.config.timeout;
    const startTime = Date.now();

    try {
      // Try the primary selector first
      const element = await this.page.locator(selector).first();
      
      // Check visibility and enabled state
      const isVisible = await element.isVisible();
      const isEnabled = await element.isEnabled();
      const textContent = await element.textContent();
      const boundingBox = await element.boundingBox();
      const isInViewport = await element.isVisible(); // Simplified

      // Get tag name and attributes
      const tagName = await element.evaluate(el => el.tagName.toLowerCase());
      const attributeMap: Record<string, string> = {};
      const attributes = await element.evaluate(
        el => {
          const attrs: Record<string, string> = {};
          for (const attr of el.attributes) {
            attrs[attr.name] = attr.value;
          }
          return attrs;
        }
      );

      // Build element info
      const info: ElementInfo = {
        locator: this.page.locator(selector),
        selector,
        textContent: textContent?.trim() || null,
        isVisible,
        isEnabled,
        isInViewport: Boolean(boundingBox),
        boundingBox,
        tagName: tagName,
        attributeMap,
      };

      // Update state
      this.updateElementState(selector, info);

      // Build fallbacks
      const fallbacks = await this.generateFallbacks(selector);

      // Calculate confidence
      const confidence = this.calculateConfidence(info, fallbacks);

      const result: SelectorResult = {
        locator: info.locator,
        confidence,
        fallbacks,
        rationale: 'Primary selector resolved successfully',
        info,
      };

      return result;
    } catch (error) {
      // Selector failed, try fallbacks
      const fallbacks = await this.generateFallbacks(selector);
      return {
        locator: this.page.locator('').first(), // Empty locator
        confidence: 0,
        fallbacks,
        rationale: `Primary selector failed: ${error.message}. Using fallbacks.`,
        info: {
          locator: this.page.locator(''),
          selector,
          textContent: null,
          isVisible: false,
          isEnabled: false,
          isInViewport: false,
          tagName: '',
          attributeMap: {},
        },
      };
    }
  }

  /**
   * Get element state
   */
  async getElementState(selector: string): Promise<ElementState> {
    // Try to find the element and get its state
    try {
      const element = await this.page.locator(selector).first();
      const isVisible = await element.isVisible();
      const isEnabled = await element.isEnabled();
      const textContent = await element.textContent();
      const inViewport = boundingBox ? 
        (await this.page.viewportSize()) && 
        (await boundingBox) &&
        (await boundingBox).y > 0 && 
        (await boundingBox).y < (await this.page.viewportSize())!.height
      : false;

      const state: ElementState = {
        visible: isVisible,
        enabled: isEnabled,
        inViewport,
        text: textContent?.trim() || null,
        lastChecked: Date.now(),
        changeCount: 0,
      };

      this.elementStates.set(selector, state);
      return state;
    } catch {
      // Element not found
      const state: ElementState = {
        visible: false,
        enabled: false,
        inViewport: false,
        text: null,
        lastChecked: Date.now(),
        changeCount: 0,
      };

      this.elementStates.set(selector, state);
      return state;
    }
  }

  /**
   * Fill an element with text
   */
  async fill(selector: string, text: string, options?: { clear?: boolean }): Promise<void> {
    const element = await this.page.locator(selector).first();
    
    if (options?.clear !== false) {
      await element.clear();
    }
    
    await element.fill(text);
    
    // Small delay if configured
    if (this.config.slowMs > 0) {
      await new Promise(resolve => setTimeout(resolve, this.config.slowMs));
    }
  }

  /**
   * Click an element
   */
  async click(selector: string, options?: { button?: 'left' | 'right'; modifiers?: string[] }): Promise<void> {
    const element = await this.page.locator(selector).first();
    
    await element.click({
      button: options?.button ?? 'left',
      modifiers: options?.modifiers,
    });
    
    // Small delay if configured
    if (this.config.slowMs > 0) {
      await new Promise(resolve => setTimeout(resolve, this.config.slowMs));
    }
  }

  /**
   * Check if element is checked/selected
   */
  async check(selector: string): Promise<void> {
    const element = await this.page.locator(selector).first();
    await element.check();
  }

  /**
   * Uncheck an element
   */
  async uncheck(selector: string): Promise<void> {
    const element = await this.page.locator(selector).first();
    await element.uncheck();
  }

  /**
   * Hover over an element
   */
  async hover(selector: string): Promise<void> {
    const element = await this.page.locator(selector).first();
    await element.hover();
  }

  /**
   * Wait for selector to appear
   */
  async waitForSelector(selector: string, options?: { timeout?: number; state?: string }): Promise<void> {
    const timeout = options?.timeout ?? this.config.timeout;
    await this.page.waitForSelector(selector, { timeout });
  }

  /**
   * Wait for network idle
   */
  async waitForNetworkIdle(options?: { timeout?: number }): Promise<void> {
    const timeout = options?.timeout ?? this.config.timeout;
    await this.page.waitForLoadState('networkidle', { timeout });
  }

  /**
   * Take a screenshot
   */
  async screenshot(options?: { path?: string; fullPage?: boolean }): Promise<void> {
    await this.page.screenshot({
      path: options?.path,
      fullPage: options?.fullPage ?? false,
    });
  }

  /**
   * Get current page state snapshot
   */
  async getPageState(): Promise<PageState> {
    const elements: Map<string, ElementState> = new Map();
    
    // Get all visible interactive elements
    const selectors = [
      'button',
      'input',
      'select',
      'textarea',
      'a',
      'div[data-interactive]',
    ];

    for (const selector of selectors) {
      try {
        const elementsOnPage = await this.page.$$eval(selector, els => 
          els.map(el => {
            const id = el.id || el.className || `anon-${Math.random().toString(36).slice(2)}`;
            return { id, element: el as HTMLElement };
          })
        );
        
        for (const { id, element } of elementsOnPage) {
          const isVisible = element.offsetParent !== null;
          const isEnabled = !element.disabled;
          const text = element.textContent?.trim();
          
          const state: ElementState = {
            visible: isVisible,
            enabled: isEnabled,
            inViewport: isVisible, // Simplified
            text,
            lastChecked: Date.now(),
            changeCount: 0,
          };
          
          elements.set(id, state);
        }
      } catch {
        // Selector may not match anything
      }
    }

    return {
      url: this.page.url(),
      title: await this.page.title(),
      elements,
      timestamp: Date.now(),
    };
  }

  /**
   * Private: Update element state in map
   */
  private updateElementState(selector: string, info: ElementInfo): void {
    this.elementStates.set(selector, {
      visible: info.isVisible,
      enabled: info.isEnabled,
      inViewport: !!info.boundingBox,
      text: info.textContent,
      lastChecked: Date.now(),
      changeCount: 0,
    });
  }

  /**
   * Private: Generate fallback selectors
   */
  private async generateFallbacks(primary: string): Promise<string[]> {
    const fallbacks: string[] = [];

    // Common fallback strategies
    if (primary.includes('[id="')) {
      fallbacks.push(primary.replace('[id="', '[id="fallback-').replace('"]', '"]'));
    }
    if (primary.includes('[class="')) {
      fallbacks.push(primary.replace('[class="', '[class*="')).replace('"]', '"]'));
    }
    if (primary.includes('text=')) {
      fallbacks.push(primary.replace('text=', 'has-text='));
    }
    if (primary.includes('placeholder=')) {
      fallbacks.push(primary.replace('placeholder=', 'has-placeholder='));
    }

    // Add generic fallbacks
    fallbacks.push(`[data-testid="${primary.match(/data-testid="([^"]+)"/)?.[1]}"]`);
    fallbacks.push(`[name="${primary.match(/name="([^"]+)"/)?.[1]}"]`);
    fallbacks.push(`:text("${primary.match(/text="([^"]+)"/)?.[1]}")`);

    // Remove duplicates while preserving order
    return [...new Set(fallbacks)].slice(0, 5);
  }

  /**
   * Private: Calculate confidence score
   */
  private calculateConfidence(info: ElementInfo, fallbacks: string[]): number {
    let confidence = 0.5; // Base confidence

    // Boost confidence for visible elements
    if (info.isVisible) confidence += 0.2;

    // Boost confidence for enabled elements
    if (info.isEnabled) confidence += 0.2;

    // Boost confidence for elements in viewport
    if (info.isInViewport) confidence += 0.1;

    // Reduce confidence for complex selectors
    if (primary.length > 50) confidence -= 0.1;

    // Cap at 1.0
    return Math.min(Math.max(confidence, 0), 1);
  }
}

/**
 * AI Formatter Module
 */
export class AIFormatter {
  /**
   * Format page data for AI consumption
   */
  static formatForAI(pageState: PageState, elements: ElementInfo[] = []): AIDataFormat {
    const summary = `${pageState.title} - ${pageState.url}`;
    
    const formattedElements = elements.map(el => ({
      tag: el.tagName,
      selector: el.selector,
      visible: info.isVisible,
      enabled: info.isEnabled,
      text: el.textContent,
    }));

    const actions: string[] = [];

    // Suggest actions based on element types
    for (const el of formattedElements.slice(0, 10)) {
      if (el.tag === 'button' && el.isVisible) {
        actions.push(`click "${el.selector}" button`);
      }
      if (el.tag === 'input' && el.isVisible) {
        actions.push(`type "${el.selector}" "${el.text || ''}"`);
      }
      if (el.tag === 'select' && el.isVisible) {
        actions.push(`select "${el.selector}"`);
      }
    }

    return {
      summary,
      elements: formattedElements,
      structure: 'page structure description',
      actions,
    };
  }

  /**
   * Generate prompt template for LLM
   */
  static generatePrompt(pageState: PageState, actions: string[] = []): string {
    return [
      `# Browser Automation Task`,
      ``,
      `## Page Information`,
      `- **Title**: ${pageState.title}`,
      `- **URL**: ${pageState.url}`,
      `- **Timestamp**: ${new Date(pageState.timestamp).toISOString()}`,
      ``,
      `## Page Structure`,
      `${pageState.title} contains the following interactive elements:`,
      ``,
      ...pageState.elements.size > 0 
        ? Array.from(pageState.elements.values()).map((state, id) => {
            return `- **${id}**: ${state.text || 'no text'} (${state.visible ? 'visible' : 'hidden'}${state.enabled ? '' : ' (disabled)'})`;
          })
        : ['No interactive elements found'],
      ``,
      `## Suggested Actions`,
      ...(actions.length > 0 ? actions : ['No actions suggested. Use the element list above.']),
      ``,
      `## Instructions`,
      `Perform the requested task by interacting with the page elements listed above.`,
      `Use appropriate selectors and wait for page transitions.`,
      ``,
    ].join('\n');
  }
}

/**
 * Export utilities
 */
export const playwrightAdapter = {
  create: (page: Page, config?: AgentConfig) => new PlaywrightAdapter(page, config),
};

/**
 * Example: Creating a browser agent
 */
/*
import { PlaywrightAdapter, AIFormatter, createAgent } from 'browser-agent-kit';
import { chromium } from 'playwright';

async function example() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  const adapter = createAdapter(page);
  
  // Navigate
  await adapter.navigate('https://example.com');
  
  // Select element
  const result = await adapter.selectElement('button[data-testid="submit"]');
  
  // Click
  await adapter.click('button[data-testid="submit"]');
  
  // Get page state
  const state = await adapter.getPageState();
  
  // Format for AI
  const aiData = AIFormatter.formatForAI(state, result.info);
  
  await browser.close();
}
*/
export { PlaywrightAdapter, AIFormatter };