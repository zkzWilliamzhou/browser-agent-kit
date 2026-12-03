# Browser Agent Kit

> **Install note (2026-12-03):** this project is not yet published to npm/PyPI. Source version is 0.1.0. Install directly from GitHub until the first registry release.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.40+-green.svg)](https://playwright.dev/)

> **Complete TypeScript SDK for building AI-ready browser automation agents with Playwright**

Browser Agent Kit provides intelligent element selection, state tracking, reusable agent patterns, and AI-optimized data formats for building robust browser automation.

## ✨ Features

- 🎯 **Intelligent Element Selection** - Fallback selectors, confidence scoring, state awareness
- 📊 **Element State Tracking** - Real-time visibility, enabled, viewport tracking
- 🤖 **AI-Ready Data Formats** - Structured prompts for LLM consumption
- 🔧 **Reusable Agent Patterns** - Login, form filling, data extraction, dashboard scraping
- 🎭 **Playwright Integration** - Native Playwright support with enhanced API
- 🔁 **Retry & Resilience** - Exponential backoff, circuit breaker patterns
- 📝 **TypeScript First** - Full type safety with comprehensive types

## 🚀 Quick Start

```bash
npm installNone github:zkzWilliamzhou/browser-agent-kit playwright
```

```typescript
import { BrowserAgentKit, PlaywrightAdapter, agentPatterns } from 'browser-agent-kit';
import { chromium } from 'playwright';

async function main() {
  // Launch browser
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  // Create adapter and agent
  const adapter = new PlaywrightAdapter(page);
  const agent = new BrowserAgentKit({ headless: true });
  agent.setAdapter(adapter);

  // Navigate and login
  await agentPatterns.login(agent, {
    url: 'https://example.com/login',
    username: 'user@example.com',
    password: 'secure-password',
  });

  // Extract data
  const data = await agentPatterns.extractData(agent, {
    title: 'h1',
    description: '.description',
    price: '[data-testid="price"]',
  });

  // Generate AI prompt for LLM
  const aiPrompt = await agent.generateAIPrompt();
  console.log(aiPrompt);

  await browser.close();
}

main().catch(console.error);
```

## 📦 Installation

```bash
npm installNone github:zkzWilliamzhou/browser-agent-kit playwright
```

## 🔧 Core Concepts

### PlaywrightAdapter
Wraps Playwright Page with intelligent element selection:

```typescript
const adapter = new PlaywrightAdapter(page);

// Intelligent selection with fallbacks
const result = await adapter.selectElement('button.submit');
console.log(result.confidence); // 0.95
console.log(result.fallbacks);  // ['.fallback1', '.fallback2']

// State tracking
const state = await adapter.getElementState('button.submit');
console.log(state.visible, state.enabled, state.inViewport);

// AI-formatted page data
const pageState = await adapter.getPageState();
const aiData = AIFormatter.formatForAI(pageState);
```

### BrowserAgentKit
High-level agent with built-in patterns:

```typescript
const agent = new BrowserAgentKit({ timeout: 30000 });
agent.setAdapter(adapter);

// Execute built-in patterns
await agent.executePattern('login', {
  url: 'https://app.example.com/login',
  username: 'user@test.com',
  password: 'secret',
});

// Custom patterns
agent.addPattern({
  name: 'checkout',
  description: 'Complete checkout flow',
  steps: ['cart', 'shipping', 'payment', 'confirm'],
  requiredParams: ['cartId'],
});
```

## 🧠 AI Integration

Generate structured prompts for LLM consumption:

```typescript
// Full page prompt
const prompt = await agent.generateAIPrompt();

// Task-specific prompt
const taskPrompt = AIFormatter.generateTaskPrompt(
  pageState,
  'Add item to cart and proceed to checkout',
  elements
);

// Output:
// # Browser Automation Task
// ## Page Information
// - **Title**: Shop - Products
// - **URL**: https://shop.example.com
// ## Available Elements
// - button: button.add-to-cart (visible): "Add to Cart"
// - input: input.quantity (visible): "1"
// ## Task
// Add item to cart and proceed to checkout
// Please provide step-by-step instructions...
```

## 🎯 Built-in Patterns

| Pattern | Description | Parameters |
|---------|-------------|------------|
| `navigate-to` | Navigate and wait for load | `url` |
| `fill-form` | Fill form fields | `formData` |
| `click-submit` | Click submit and wait | `selector` |
| `extract-data` | Extract structured data | `selectors` |
| `login` | Complete login flow | `username`, `password`, `loginUrl` |
| `dashboard-scrape` | Scrape dashboard metrics | `url` |

## 🔍 Intelligent Element Selection

```typescript
const result = await adapter.selectElement('button.submit');

// Result includes:
{
  locator: Locator,           // Playwright locator
  confidence: 0.95,           // 0-1 confidence score
  fallbacks: [                // Fallback selectors
    '[data-testid="submit"]',
    'button[type="submit"]',
    ':text("Submit")'
  ],
  rationale: 'Primary selector resolved successfully',
  info: ElementInfo {
    selector: 'button.submit',
    textContent: 'Submit',
    isVisible: true,
    isEnabled: true,
    isInViewport: true,
    tagName: 'button',
    attributeMap: { id: 'submit', class: 'btn' }
  }
}
```

## 📊 Element State Tracking

Track element state changes over time:

```typescript
// Get current state
const state = await adapter.getElementState('button.submit');
// { visible: true, enabled: true, inViewport: true, text: 'Submit', lastChecked: 1234567890, changeCount: 0 }

// State is automatically updated on interactions
await adapter.click('button.submit');
await adapter.fill('input.quantity', '5');
```

## 🛠️ Advanced Usage

### Custom Agent Patterns

```typescript
agent.addPattern({
  name: 'custom-checkout',
  description: 'Complete custom checkout flow',
  steps: ['cart', 'shipping', 'payment', 'review', 'confirm'],
  requiredParams: ['cartId', 'shippingAddress', 'paymentMethod'],
});

// Use custom pattern
await agent.executePattern('custom-checkout', {
  cartId: 'cart-123',
  shippingAddress: { ... },
  paymentMethod: 'credit-card',
});
```

### Retry & Error Handling

```typescript
const agent = new BrowserAgentKit({
  timeout: 30000,
  retryCount: 3,
  slowMs: 100,  // Slow down for debugging
});

agent.addHook('onError', async (error, step, params) => {
  console.error(`Step ${step} failed:`, error);
  // Custom recovery logic
});
```

### Screenshots & Debugging

```typescript
// Take screenshot on failure
adapter.screenshot({ path: 'error.png', fullPage: true });

// Get page state for debugging
const state = await adapter.getPageState();
console.log(JSON.stringify(state, null, 2));
```

## 📚 API Reference

### BrowserAgentKit
- `constructor(config?: AgentConfig)`
- `setAdapter(adapter: PlaywrightAdapter)`
- `executePattern(name: string, params: Record<string, any>)`
- `generateAIPrompt(): Promise<string>`
- `getAIData(elements?: ElementInfo[]): Promise<AIDataFormat>`
- `getPatterns(): AgentPatternConfig[]`
- `addPattern(pattern: AgentPatternConfig)`
- `getSessionHistory(): PageState[]`

### PlaywrightAdapter
- `constructor(page: Page, config?: AgentConfig)`
- `navigate(url: string | URL, options?: { waitUntil?: string })`
- `selectElement(selector: string, options?: { timeout?: number })`
- `getElementState(selector: string): Promise<ElementState>`
- `fill(selector: string, text: string, options?: { clear?: boolean })`
- `click(selector: string, options?: { button?: 'left' | 'right' })`
- `getPageState(): Promise<PageState>`
- `screenshot(options?: { path?: string; fullPage?: boolean })`

### AIFormatter
- `formatForAI(pageState: PageState, elements?: ElementInfo[]): AIDataFormat`
- `generatePrompt(pageState: PageState, actions?: string[]): string`
- `generateTaskPrompt(pageState: PageState, task: string, elements?: ElementInfo[]): string`
- `createSystemPrompt(): string`

## 🧪 Testing

```bash
npm test
npm test -- --coverage
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests (TDD)
4. Implement feature
5. Submit PR

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🔗 Links

- [GitHub Repository](https://github.com/workbuddy/browser-agent-kit)
- [Issue Tracker](https://github.com/workbuddy/browser-agent-kit/issues)
- [Documentation](https://github.com/workbuddy/browser-agent-kit/docs)

---

**Made with ❤️ by the WorkBuddy team**