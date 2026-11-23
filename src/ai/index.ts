/**
 * AI Integration Module
 * 
 * Handles AI data formatting and prompt generation for LLM consumption.
 */

import { AIDataFormat, ElementInfo, PageState } from '../core/element';

/**
 * AI Formatter class for converting browser state to AI-friendly formats
 */
export class AIFormatter {
  /**
   * Format page state for AI consumption
   */
  static formatForAI(pageState: PageState, elements: ElementInfo[] = []): AIDataFormat {
    const summary = `${pageState.title} - ${pageState.url}`;
    
    const formattedElements = elements.map(el => ({
      tag: el.tagName,
      selector: el.selector,
      visible: el.isVisible,
      enabled: el.isEnabled,
      text: el.textContent,
    }));

    const actions: string[] = [];

    // Suggest actions based on element types
    for (const el of formattedElements.slice(0, 10)) {
      if (el.tag === 'button' && el.visible) {
        actions.push(`click "${el.selector}" button`);
      }
      if (el.tag === 'input' && el.visible) {
        actions.push(`type "${el.selector}" "${el.text || ''}"`);
      }
      if (el.tag === 'select' && el.visible) {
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

  /**
   * Generate a focused prompt for a specific task
   */
  static generateTaskPrompt(
    pageState: PageState,
    task: string,
    elements: ElementInfo[] = []
  ): string {
    const basePrompt = this.generatePrompt(pageState);
    const elementList = elements.map(el => 
      `- ${el.tagName}: ${el.selector} (${el.isVisible ? 'visible' : 'hidden'}) ${el.textContent ? `: "${el.textContent}"` : ''}`
    ).join('\n');

    return [
      basePrompt,
      `## Task`,
      `${task}`,
      ``,
      `## Available Elements`,
      elementList,
      ``,
      `Please provide step-by-step instructions for completing this task.`,
    ].join('\n');
  }

  /**
   * Extract structured data for AI
   */
  static extractStructuredData(pageState: PageState): {
    title: string;
    url: string;
    headings: string[];
    links: { text: string; href: string }[];
    forms: { action: string; method: string; fields: string[] }[];
    tables: { headers: string[]; rows: string[][] }[];
  } {
    // This would be implemented with actual DOM extraction
    // For now, return empty structure
    return {
      title: pageState.title,
      url: pageState.url,
      headings: [],
      links: [],
      forms: [],
      tables: [],
    };
  }

  /**
   * Create a system prompt for browser automation
   */
  static createSystemPrompt(): string {
    return [
      `You are a browser automation assistant. Your role is to help users automate browser tasks by providing step-by-step instructions.`,
      ``,
      `## Capabilities`,
      `- Navigate to URLs`,
      `- Click buttons and links`,
      `- Fill form fields`,
      `- Select dropdown options`,
      `- Check/uncheck checkboxes`,
      `- Extract text and data from elements`,
      `- Take screenshots`,
      `- Wait for page loads and network requests`,
      ``,
      `## Guidelines`,
      `1. Always provide specific selectors (CSS, XPath, or Playwright locators)`,
      `2. Wait for elements to be visible and enabled before interacting`,
      `3. Handle page transitions and network waits appropriately`,
      `4. Provide error handling and fallback strategies`,
      `5. Keep actions atomic and verifiable`,
      ``,
      `## Output Format`,
      `Return a JSON array of actions, each with:`,
      `- type: "navigate" | "click" | "fill" | "select" | "check" | "extract" | "wait" | "screenshot"`,
      `- selector: string (Playwright locator)`,
      `- value: string (for fill/select)`,
      `- description: string (human-readable description)`,
      `- waitFor: string (optional: "networkidle", "selector", etc.)`,
    ].join('\n');
  }
}

/**
 * Prompt templates for common tasks
 */
export const promptTemplates = {
  login: (username: string, password: string) => `
Login to the page using:
- Username: ${username}
- Password: ${password}

Find the login form, fill credentials, and submit.
`,

  fillForm: (fields: Record<string, string>) => `
Fill out the form with the following data:
${Object.entries(fields).map(([key, value]) => `- ${key}: ${value}`).join('\n')}
`,

  extractTable: (description: string) => `
Extract data from the table described as: ${description}
Return as JSON array of objects with column headers as keys.
`,

  scrapeDashboard: (metrics: string[]) => `
Scrape the dashboard for the following metrics:
${metrics.map(m => `- ${m}`).join('\n')}
Return as JSON object with metric names as keys and values.
`,

  navigateAndExtract: (url: string, selectors: Record<string, string>) => `
Navigate to ${url} and extract:
${Object.entries(selectors).map(([key, selector]) => `- ${key}: ${selector}`).join('\n')}
`,
};

/**
 * AI message types
 */
export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Build conversation for LLM
 */
export function buildConversation(
  systemPrompt: string,
  userMessage: string,
  history: AIMessage[] = []
): AIMessage[] {
  return [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: userMessage },
  ];
}

/**
 * Parse LLM response into actions
 */
export function parseLLMResponse(response: string): Array<{
  type: string;
  selector: string;
  value?: string;
  description: string;
  waitFor?: string;
}> {
  try {
    const parsed = JSON.parse(response);
    if (Array.isArray(parsed)) {
      return parsed.map(action => ({
        type: action.type,
        selector: action.selector,
        value: action.value,
        description: action.description,
        waitFor: action.waitFor,
      }));
    }
  } catch {
    // Try to extract JSON from markdown
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1]);
      } catch {
        // Ignore
      }
    }
  }
  
  return [];
}

export { AIFormatter, promptTemplates, buildConversation, parseLLMResponse };