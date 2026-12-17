function buildSamples(tsSource: string, jsSource: string) {
  return [
    {
      lang: 'typescript',
      label: 'TypeScript SDK',
      source: tsSource,
    },
    {
      lang: 'javascript',
      label: 'JavaScript SDK',
      source: jsSource,
    },
  ];
}

export default function getCodeSamples(pathKey: string, method: string): any[] | null {
  const norm = (pathKey.endsWith('/') ? pathKey.slice(0, -1) : pathKey).toLowerCase();
  const m = method.toLowerCase();

  if (norm === '/v1/checkout/create' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create the checkout session
const session = await solifyn.checkout.createSession({
  productId: 'prod_7oQUIde...',       // The product ID
  quantity: 1,                       // Number of product units
  customerEmail: 'customer@example.com',
  customFields: {
    userId: 'user_9983'             // Custom metadata to map to successful webhooks
  }
});

// Redirect your customer to the interactive checkout URL
console.log('Checkout Redirect URL:', session.checkoutUrl || session.checkout_url);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create the checkout session
const session = await solifyn.checkout.createSession({
  productId: 'prod_7oQUIde...',       // The product ID
  quantity: 1,                       // Number of product units
  customerEmail: 'customer@example.com',
  customFields: {
    userId: 'user_9983'             // Custom metadata to map to successful webhooks
  }
});

// Redirect your customer to the interactive checkout URL
console.log('Checkout Redirect URL:', session.checkoutUrl || session.checkout_url);`
    );
  }

  if (norm === '/v1/checkout/session/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve checkout session details
const session = await solifyn.checkout.getSession('sess_019e56a1...');
console.log('Session Status:', session.status);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve checkout session details
const session = await solifyn.checkout.getSession('sess_019e56a1...');
console.log('Session Status:', session.status);`
    );
  }

  if (norm === '/v1/subscriptions' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List active/paused subscriptions
const subscriptions = await solifyn.subscriptions.list({
  customerId: 'cust_019e56a1...',     // Optional customer filter
  status: 'active'                    // Optional status filter
});
console.log('Subscriptions:', subscriptions);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List active/paused subscriptions
const subscriptions = await solifyn.subscriptions.list({
  customerId: 'cust_019e56a1...',     // Optional customer filter
  status: 'active'                    // Optional status filter
});
console.log('Subscriptions:', subscriptions);`
    );
  }

  if (norm === '/v1/subscriptions/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve a subscription
const subscription = await solifyn.subscriptions.get('sub_019e56a1...');
console.log('Subscription Detail:', subscription);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve a subscription
const subscription = await solifyn.subscriptions.get('sub_019e56a1...');
console.log('Subscription Detail:', subscription);`
    );
  }

  if (norm === '/v1/subscriptions/{subscriptionid}/{action}' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Execute actions: 'pause' | 'resume' | 'cancel' | 'uncancel'
const response = await solifyn.subscriptions.executeAction(
  'sub_019e56a1...',
  'cancel'
);
console.log('Subscription Action Result:', response);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Execute actions: 'pause' | 'resume' | 'cancel' | 'uncancel'
const response = await solifyn.subscriptions.executeAction(
  'sub_019e56a1...',
  'cancel'
);
console.log('Subscription Action Result:', response);`
    );
  }

  if (norm === '/v1/products' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all products under the business
const products = await solifyn.products.list();
console.log('Products:', products);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all products under the business
const products = await solifyn.products.list();
console.log('Products:', products);`
    );
  }

  if (norm === '/v1/products' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new product
const product = await solifyn.products.create({
  name: 'Premium SaaS Plan',
  price: 49.99,
  currency: 'usd',
  taxCategory: 'saas',
  pricingType: 'renewal',
  billingPeriod: 30
});
console.log('Product Created:', product);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new product
const product = await solifyn.products.create({
  name: 'Premium SaaS Plan',
  price: 49.99,
  currency: 'usd',
  taxCategory: 'saas',
  pricingType: 'renewal',
  billingPeriod: 30
});
console.log('Product Created:', product);`
    );
  }

  if (norm === '/v1/products/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve product details
const product = await solifyn.products.get('prod_019e56a1...');
console.log('Product details:', product);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve product details
const product = await solifyn.products.get('prod_019e56a1...');
console.log('Product details:', product);`
    );
  }

  if (norm === '/v1/products/{id}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update product details
const product = await solifyn.products.update('prod_019e56a1...', {
  name: 'Updated Product Name',
  price: 59.99
});
console.log('Product updated:', product);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update product details
const product = await solifyn.products.update('prod_019e56a1...', {
  name: 'Updated Product Name',
  price: 59.99
});
console.log('Product updated:', product);`
    );
  }

  if (norm === '/v1/products/{id}' && m === 'delete') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Archive product
await solifyn.products.archive('prod_019e56a1...');
console.log('Product archived successfully');`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Archive product
await solifyn.products.archive('prod_019e56a1...');
console.log('Product archived successfully');`
    );
  }

  if (norm === '/v1/products/{id}/unarchive' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Unarchive product
await solifyn.products.unarchive('prod_019e56a1...');
console.log('Product unarchived successfully');`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Unarchive product
await solifyn.products.unarchive('prod_019e56a1...');
console.log('Product unarchived successfully');`
    );
  }

  if (norm === '/v1/products/all-addons/list' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all addons in the system
const addons = await solifyn.addons.listAll();
console.log('All Addons:', addons);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all addons in the system
const addons = await solifyn.addons.listAll();
console.log('All Addons:', addons);`
    );
  }

  if (norm === '/v1/products/{id}/addons' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List addons for a specific product
const addons = await solifyn.addons.list('prod_019e56a1...');
console.log('Product Addons:', addons);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List addons for a specific product
const addons = await solifyn.addons.list('prod_019e56a1...');
console.log('Product Addons:', addons);`
    );
  }

  if (norm === '/v1/products/{id}/addons' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create an addon for a product
const addon = await solifyn.addons.create('prod_019e56a1...', {
  productId: 'prod_019e56a1...',
  minQuantity: 1,
  maxQuantity: 10,
  priceOverride: 15.00,
  isSeatAddon: true
});
console.log('Addon Created:', addon);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create an addon for a product
const addon = await solifyn.addons.create('prod_019e56a1...', {
  productId: 'prod_019e56a1...',
  minQuantity: 1,
  maxQuantity: 10,
  priceOverride: 15.00,
  isSeatAddon: true
});
console.log('Addon Created:', addon);`
    );
  }

  if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve product addon details
const addon = await solifyn.addons.get('prod_019e56a1...', 'addon_019e56a2...');
console.log('Addon Details:', addon);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve product addon details
const addon = await solifyn.addons.get('prod_019e56a1...', 'addon_019e56a2...');
console.log('Addon Details:', addon);`
    );
  }

  if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update a product addon
const updatedAddon = await solifyn.addons.update('prod_019e56a1...', 'addon_019e56a2...', {
  priceOverride: 18.00
});
console.log('Addon Updated:', updatedAddon);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update a product addon
const updatedAddon = await solifyn.addons.update('prod_019e56a1...', 'addon_019e56a2...', {
  priceOverride: 18.00
});
console.log('Addon Updated:', updatedAddon);`
    );
  }

  if (norm === '/v1/products/{id}/addons/{addonid}' && m === 'delete') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Delete/Archive product addon
await solifyn.addons.delete('prod_019e56a1...', 'addon_019e56a2...');
console.log('Addon deleted successfully');`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Delete/Archive product addon
await solifyn.addons.delete('prod_019e56a1...', 'addon_019e56a2...');
console.log('Addon deleted successfully');`
    );
  }

  if (norm === '/v1/meters' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List usage meters
const meters = await solifyn.meters.list();
console.log('Usage Meters:', meters);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List usage meters
const meters = await solifyn.meters.list();
console.log('Usage Meters:', meters);`
    );
  }

  if (norm === '/v1/meters' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create usage meter for billing
const meter = await solifyn.meters.create({
  name: 'API Requests',
  eventName: 'api_request',
  aggregationType: 'count',
  description: 'Tracks number of API requests processed'
});
console.log('Meter Created:', meter);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create usage meter for billing
const meter = await solifyn.meters.create({
  name: 'API Requests',
  eventName: 'api_request',
  aggregationType: 'count',
  description: 'Tracks number of API requests processed'
});
console.log('Meter Created:', meter);`
    );
  }

  if (norm === '/v1/meters/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve usage meter
const meter = await solifyn.meters.get('meter_019e56a1...');
console.log('Meter Details:', meter);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve usage meter
const meter = await solifyn.meters.get('meter_019e56a1...');
console.log('Meter Details:', meter);`
    );
  }

  if (norm === '/v1/meters/{id}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update usage meter
const updatedMeter = await solifyn.meters.update('meter_019e56a1...', {
  name: 'Production API Requests'
});
console.log('Meter Updated:', updatedMeter);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update usage meter
const updatedMeter = await solifyn.meters.update('meter_019e56a1...', {
  name: 'Production API Requests'
});
console.log('Meter Updated:', updatedMeter);`
    );
  }

  if (norm === '/v1/meters/ingest' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Ingest event for usage tracking
await solifyn.meters.ingest({
  customerId: 'cust_019e56a1...',
  eventName: 'api_request',
  value: 1
});
console.log('Meter event ingested successfully');`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Ingest event for usage tracking
await solifyn.meters.ingest({
  customerId: 'cust_019e56a1...',
  eventName: 'api_request',
  value: 1
});
console.log('Meter event ingested successfully');`
    );
  }

  if (norm === '/v1/balances' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List balance transactions
const balances = await solifyn.balances.list();
console.log('Balances:', balances);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List balance transactions
const balances = await solifyn.balances.list();
console.log('Balances:', balances);`
    );
  }

  if (norm === '/v1/balances/summary' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve business balance summary
const summary = await solifyn.balances.getSummary();
console.log('Summary:', summary);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve business balance summary
const summary = await solifyn.balances.getSummary();
console.log('Summary:', summary);`
    );
  }

  if (norm === '/v1/developer/api-keys' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List active API keys
const apiKeys = await solifyn.developer.listKeys();
console.log('API Keys:', apiKeys);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List active API keys
const apiKeys = await solifyn.developer.listKeys();
console.log('API Keys:', apiKeys);`
    );
  }

  if (norm === '/v1/developer/api-keys' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new API Key
const apiKey = await solifyn.developer.createKey({
  name: 'Dev Service key',
  allowWrite: true
});
console.log('Created API Key:', apiKey);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new API Key
const apiKey = await solifyn.developer.createKey({
  name: 'Dev Service key',
  allowWrite: true
});
console.log('Created API Key:', apiKey);`
    );
  }

  if (norm === '/v1/developer/api-keys/{id}' && m === 'delete') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Revoke an API Key
await solifyn.developer.revokeKey('key_019e56a1...');
console.log('API Key revoked successfully');`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Revoke an API Key
await solifyn.developer.revokeKey('key_019e56a1...');
console.log('API Key revoked successfully');`
    );
  }

  if (norm === '/v1/developer/webhooks/app-portal' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get hosted webhook application portal link
const portal = await solifyn.developer.getAppPortal();
console.log('Webhook portal URL:', portal.url);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get hosted webhook application portal link
const portal = await solifyn.developer.getAppPortal();
console.log('Webhook portal URL:', portal.url);`
    );
  }

  if (norm === '/v1/developer/webhooks' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List configured webhook endpoints
const webhooks = await solifyn.developer.listWebhooks();
console.log('Webhooks:', webhooks);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List configured webhook endpoints
const webhooks = await solifyn.developer.listWebhooks();
console.log('Webhooks:', webhooks);`
    );
  }

  if (norm === '/v1/developer/webhooks' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new webhook subscription
const webhook = await solifyn.developer.createWebhook({
  url: 'https://api.yourdomain.com/webhooks',
  description: 'Production events webhook',
  events: ['order.created', 'subscription.updated']
});
console.log('Webhook endpoint registered:', webhook);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new webhook subscription
const webhook = await solifyn.developer.createWebhook({
  url: 'https://api.yourdomain.com/webhooks',
  description: 'Production events webhook',
  events: ['order.created', 'subscription.updated']
});
console.log('Webhook endpoint registered:', webhook);`
    );
  }

  if (norm === '/v1/developer/webhooks/{id}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update a webhook subscription
const updatedWebhook = await solifyn.developer.updateWebhook('web_019e56a1...', {
  url: 'https://api.yourdomain.com/new-webhooks',
  events: ['order.created', 'subscription.updated', 'subscription.cancelled']
});
console.log('Webhook updated:', updatedWebhook);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update a webhook subscription
const updatedWebhook = await solifyn.developer.updateWebhook('web_019e56a1...', {
  url: 'https://api.yourdomain.com/new-webhooks',
  events: ['order.created', 'subscription.updated', 'subscription.cancelled']
});
console.log('Webhook updated:', updatedWebhook);`
    );
  }

  if (norm === '/v1/developer/webhooks/{id}' && m === 'delete') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Delete a webhook subscription
await solifyn.developer.deleteWebhook('web_019e56a1...');
console.log('Webhook subscription deleted successfully');`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Delete a webhook subscription
await solifyn.developer.deleteWebhook('web_019e56a1...');
console.log('Webhook subscription deleted successfully');`
    );
  }

  if (norm === '/v1/developer/webhooks/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get a webhook subscription by ID
const webhook = await solifyn.developer.getWebhook('web_019e56a1...');
console.log('Webhook details:', webhook);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get a webhook subscription by ID
const webhook = await solifyn.developer.getWebhook('web_019e56a1...');
console.log('Webhook details:', webhook);`
    );
  }

  if (norm === '/v1/developer/webhooks/{id}/deliveries' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List webhook delivery logs
const deliveries = await solifyn.developer.listWebhookDeliveries('web_019e56a1...');
console.log('Delivery logs:', deliveries);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List webhook delivery logs
const deliveries = await solifyn.developer.listWebhookDeliveries('web_019e56a1...');
console.log('Delivery logs:', deliveries);`
    );
  }

  if (norm === '/v1/operational-webhook/endpoint' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List operational webhook endpoints
const endpoints = await solifyn.webhookEndpoint.list();
console.log('Operational endpoints:', endpoints);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List operational webhook endpoints
const endpoints = await solifyn.webhookEndpoint.list();
console.log('Operational endpoints:', endpoints);`
    );
  }

  if (norm === '/v1/operational-webhook/endpoint' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create operational webhook endpoint
const endpoint = await solifyn.webhookEndpoint.create({
  url: 'https://example.com/operational-webhook',
  description: 'Production operational monitoring endpoint',
  filterTypes: ['message.attempt.failing', 'message.attempt.exhausted']
});
console.log('Operational endpoint created:', endpoint);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create operational webhook endpoint
const endpoint = await solifyn.webhookEndpoint.create({
  url: 'https://example.com/operational-webhook',
  description: 'Production operational monitoring endpoint',
  filterTypes: ['message.attempt.failing', 'message.attempt.exhausted']
});
console.log('Operational endpoint created:', endpoint);`
    );
  }

  if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get operational webhook endpoint
const endpoint = await solifyn.webhookEndpoint.get('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2');
console.log('Operational endpoint details:', endpoint);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get operational webhook endpoint
const endpoint = await solifyn.webhookEndpoint.get('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2');
console.log('Operational endpoint details:', endpoint);`
    );
  }

  if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'put') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update operational webhook endpoint
const endpoint = await solifyn.webhookEndpoint.update('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2', {
  url: 'https://example.com/new-operational-webhook',
  disabled: false
});
console.log('Operational endpoint updated:', endpoint);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update operational webhook endpoint
const endpoint = await solifyn.webhookEndpoint.update('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2', {
  url: 'https://example.com/new-operational-webhook',
  disabled: false
});
console.log('Operational endpoint updated:', endpoint);`
    );
  }

  if (norm === '/v1/operational-webhook/endpoint/{id}' && m === 'delete') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Delete operational webhook endpoint
await solifyn.webhookEndpoint.delete('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2');
console.log('Operational endpoint deleted successfully');`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Delete operational webhook endpoint
await solifyn.webhookEndpoint.delete('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2');
console.log('Operational endpoint deleted successfully');`
    );
  }

  if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get operational endpoint headers
const headers = await solifyn.webhookEndpoint.getHeaders('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2');
console.log('Endpoint headers:', headers);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get operational endpoint headers
const headers = await solifyn.webhookEndpoint.getHeaders('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2');
console.log('Endpoint headers:', headers);`
    );
  }

  if (norm === '/v1/operational-webhook/endpoint/{id}/headers' && m === 'put') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Set custom headers for operational endpoint
await solifyn.webhookEndpoint.updateHeaders('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2', {
  headers: {
    'X-Custom-Header': 'CustomValue'
  }
});
console.log('Endpoint headers updated successfully');`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Set custom headers for operational endpoint
await solifyn.webhookEndpoint.updateHeaders('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2', {
  headers: {
    'X-Custom-Header': 'CustomValue'
  }
});
console.log('Endpoint headers updated successfully');`
    );
  }

  if (norm === '/v1/operational-webhook/endpoint/{id}/secret' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get operational endpoint signing secret
const secret = await solifyn.webhookEndpoint.getSecret('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2');
console.log('Signing secret key:', secret.key);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get operational endpoint signing secret
const secret = await solifyn.webhookEndpoint.getSecret('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2');
console.log('Signing secret key:', secret.key);`
    );
  }

  if (norm === '/v1/operational-webhook/endpoint/{id}/secret/rotate' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Rotate operational endpoint signing secret
await solifyn.webhookEndpoint.rotateSecret('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2');
console.log('Signing secret rotated successfully');`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Rotate operational endpoint signing secret
await solifyn.webhookEndpoint.rotateSecret('ep_1srOrx2ZWZBpBUvZwXKQmoEYga2');
console.log('Signing secret rotated successfully');`
    );
  }

  if (norm === '/v1/transactions/disputes' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List disputes
const disputes = await solifyn.disputes.list({
  status: 'evidence_needed'
});
console.log('Disputes:', disputes);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List disputes
const disputes = await solifyn.disputes.list({
  status: 'evidence_needed'
});
console.log('Disputes:', disputes);`
    );
  }

  if (norm === '/v1/transactions/disputes/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve dispute details
const dispute = await solifyn.disputes.get('disp_019e56a1...');
console.log('Dispute details:', dispute);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve dispute details
const dispute = await solifyn.disputes.get('disp_019e56a1...');
console.log('Dispute details:', dispute);`
    );
  }

  if (norm === '/v1/transactions/disputes/{id}/evidence' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update dispute evidence
const response = await solifyn.disputes.updateEvidence('disp_019e56a1...', {
  customerName: 'John Doe',
  customerEmail: 'customer@example.com',
  activityLog: 'User logged in and downloaded the product file.'
});
console.log('Evidence Updated:', response);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update dispute evidence
const response = await solifyn.disputes.updateEvidence('disp_019e56a1...', {
  customerName: 'John Doe',
  customerEmail: 'customer@example.com',
  activityLog: 'User logged in and downloaded the product file.'
});
console.log('Evidence Updated:', response);`
    );
  }

  if (norm === '/v1/transactions/disputes/{id}/submit' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Submit dispute evidence to payment gateway
const response = await solifyn.disputes.submitEvidence('disp_019e56a1...');
console.log('Dispute Submitted:', response);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Submit dispute evidence to payment gateway
const response = await solifyn.disputes.submitEvidence('disp_019e56a1...');
console.log('Dispute Submitted:', response);`
    );
  }

  if (norm === '/v1/refunds' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all refunds
const refunds = await solifyn.refunds.list();
console.log('Refunds:', refunds);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all refunds
const refunds = await solifyn.refunds.list();
console.log('Refunds:', refunds);`
    );
  }

  if (norm === '/v1/refunds/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve a refund
const refund = await solifyn.refunds.get('ref_019e56a1...');
console.log('Refund details:', refund);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve a refund
const refund = await solifyn.refunds.get('ref_019e56a1...');
console.log('Refund details:', refund);`
    );
  }

  if (norm === '/v1/digital-files' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List registered digital files
const files = await solifyn.digitalFiles.list();
console.log('Digital Files:', files);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List registered digital files
const files = await solifyn.digitalFiles.list();
console.log('Digital Files:', files);`
    );
  }

  if (norm === '/v1/digital-files' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Register digital file metadata
const file = await solifyn.digitalFiles.create({
  name: 'Ebook-Guide.pdf',
  url: 'https://storage.yourdomain.com/ebooks/guide.pdf',
  size: 2048576,
  type: 'application/pdf'
});
console.log('Digital File Registered:', file);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Register digital file metadata
const file = await solifyn.digitalFiles.create({
  name: 'Ebook-Guide.pdf',
  url: 'https://storage.yourdomain.com/ebooks/guide.pdf',
  size: 2048576,
  type: 'application/pdf'
});
console.log('Digital File Registered:', file);`
    );
  }

  if (norm === '/v1/licenses' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new license key
const license = await solifyn.licenses.create({
  productId: 'prod_019e56a1...',
  customerId: 'cust_019e56a1...',
  activationLimit: 5,
  expiryHours: 720
});
console.log('License Created:', license);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new license key
const license = await solifyn.licenses.create({
  productId: 'prod_019e56a1...',
  customerId: 'cust_019e56a1...',
  activationLimit: 5,
  expiryHours: 720
});
console.log('License Created:', license);`
    );
  }

  if (norm === '/v1/licenses' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List license keys
const licenses = await solifyn.licenses.list();
console.log('Licenses:', licenses);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List license keys
const licenses = await solifyn.licenses.list();
console.log('Licenses:', licenses);`
    );
  }

  if (norm === '/v1/licenses/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve license key details
const license = await solifyn.licenses.get('lic_019e56a1...');
console.log('License Details:', license);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve license key details
const license = await solifyn.licenses.get('lic_019e56a1...');
console.log('License Details:', license);`
    );
  }

  if (norm === '/v1/licenses/{id}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update license key administrative settings
const license = await solifyn.licenses.update('lic_019e56a1...', {
  status: 'ACTIVE',
  activationLimit: 10
});
console.log('License Updated:', license);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update license key administrative settings
const license = await solifyn.licenses.update('lic_019e56a1...', {
  status: 'ACTIVE',
  activationLimit: 10
});
console.log('License Updated:', license);`
    );
  }

  if (norm === '/v1/licenses/verify' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Verify/Validate a license key
const validation = await solifyn.licenses.verify({
  key: 'solifyn_lic_123456...',
  productId: 'prod_019e56a1...'
});
console.log('Validation Response:', validation);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Verify/Validate a license key
const validation = await solifyn.licenses.verify({
  key: 'solifyn_lic_123456...',
  productId: 'prod_019e56a1...'
});
console.log('Validation Response:', validation);`
    );
  }

  if (norm === '/v1/licenses/activate' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Activate license key on device/server
const instance = await solifyn.licenses.activate({
  key: 'solifyn_lic_123456...',
  deviceIdentifier: 'macbook_pro_16_m1',
  name: 'John Desktop'
});
console.log('Active Device Instance:', instance);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Activate license key on device/server
const instance = await solifyn.licenses.activate({
  key: 'solifyn_lic_123456...',
  deviceIdentifier: 'macbook_pro_16_m1',
  name: 'John Desktop'
});
console.log('Active Device Instance:', instance);`
    );
  }

  if (norm === '/v1/licenses/deactivate/{instanceid}' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Deactivate license key device instance
const result = await solifyn.licenses.deactivateInstanceClient('inst_019e56a1...', {
  key: 'solifyn_lic_123456...'
});
console.log('Deactivation Success:', result.success);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Deactivate license key device instance
const result = await solifyn.licenses.deactivateInstanceClient('inst_019e56a1...', {
  key: 'solifyn_lic_123456...'
});
console.log('Deactivation Success:', result.success);`
    );
  }

  if (norm === '/v1/licenses/{id}/instances/{instanceid}' && (m === 'patch' || m === 'post')) {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update license key instance friendly name or IP
const instance = await solifyn.licenses.updateInstanceAdmin(
  'lic_019e56a1...',
  'inst_019e56a2...',
  {
    instanceName: 'MacBook Pro 16"',
    ipAddress: '203.0.113.42'
  }
);
console.log('Instance Updated:', instance);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update license key instance friendly name or IP
const instance = await solifyn.licenses.updateInstanceAdmin(
  'lic_019e56a1...',
  'inst_019e56a2...',
  {
    instanceName: 'MacBook Pro 16"',
    ipAddress: '203.0.113.42'
  }
);
console.log('Instance Updated:', instance);`
    );
  }

  if (norm === '/v1/orders' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List and query orders
const orders = await solifyn.orders.list({
  pageNumber: 1,
  pageSize: 10,
  status: 'paid'
});
console.log('Orders:', orders);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List and query orders
const orders = await solifyn.orders.list({
  pageNumber: 1,
  pageSize: 10,
  status: 'paid'
});
console.log('Orders:', orders);`
    );
  }

  if (norm === '/v1/orders/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve details of a specific order
const order = await solifyn.orders.get('pay_019e56a1...');
console.log('Order Details:', order);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve details of a specific order
const order = await solifyn.orders.get('pay_019e56a1...');
console.log('Order Details:', order);`
    );
  }

  if (norm === '/v1/orders/{id}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update order billing details
const order = await solifyn.orders.updateBilling('pay_019e56a1...', {
  billing: {
    street: '123 Tech Lane',
    city: 'San Francisco',
    state: 'CA',
    zipcode: '94107',
    country: 'US'
  }
});
console.log('Updated Order:', order);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update order billing details
const order = await solifyn.orders.updateBilling('pay_019e56a1...', {
  billing: {
    street: '123 Tech Lane',
    city: 'San Francisco',
    state: 'CA',
    zipcode: '94107',
    country: 'US'
  }
});
console.log('Updated Order:', order);`
    );
  }

  if (norm === '/v1/orders/{id}/refund' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Process a refund for an order
const refund = await solifyn.orders.refund('pay_019e56a1...', {
  amount: 25.50,
  isFullRefund: false,
  idempotencyKey: 'refund_idem_9983'
});
console.log('Refund Processed:', refund);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Process a refund for an order
const refund = await solifyn.orders.refund('pay_019e56a1...', {
  amount: 25.50,
  isFullRefund: false,
  idempotencyKey: 'refund_idem_9983'
});
console.log('Refund Processed:', refund);`
    );
  }

  if (norm === '/v1/orders/{id}/invoice' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve the generated invoice details for an order
const invoice = await solifyn.orders.getInvoice('pay_019e56a1...');
console.log('Invoice Details:', invoice);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve the generated invoice details for an order
const invoice = await solifyn.orders.getInvoice('pay_019e56a1...');
console.log('Invoice Details:', invoice);`
    );
  }

  if (norm === '/v1/customers' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List business customers
const customers = await solifyn.customers.list({
  limit: 20
});
console.log('Customers:', customers);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List business customers
const customers = await solifyn.customers.list({
  limit: 20
});
console.log('Customers:', customers);`
    );
  }

  if (norm === '/v1/customers/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve details of a customer
const customer = await solifyn.customers.get('cust_019e56a1...');
console.log('Customer Details:', customer);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve details of a customer
const customer = await solifyn.customers.get('cust_019e56a1...');
console.log('Customer Details:', customer);`
    );
  }

  if (norm === '/v1/customers' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new customer profile
const customer = await solifyn.customers.create({
  email: 'customer@example.com',
  name: 'Jane Doe',
  discordId: 'jane_doe#1234'
});
console.log('Customer Created:', customer);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new customer profile
const customer = await solifyn.customers.create({
  email: 'customer@example.com',
  name: 'Jane Doe',
  discordId: 'jane_doe#1234'
});
console.log('Customer Created:', customer);`
    );
  }

  if (norm === '/v1/customers/{id}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update customer details
const customer = await solifyn.customers.update('cust_019e56a1...', {
  name: 'Jane Smith',
  metadata: { loyaltyTier: 'VIP' }
});
console.log('Customer Updated:', customer);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update customer details
const customer = await solifyn.customers.update('cust_019e56a1...', {
  name: 'Jane Smith',
  metadata: { loyaltyTier: 'VIP' }
});
console.log('Customer Updated:', customer);`
    );
  }

  if (norm === '/v1/customers/{id}/share' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Generate user dashboard invite link
const link = await solifyn.customers.generateInviteLink('cust_019e56a1...');
console.log('Customer Invite Link:', link.inviteUrl);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Generate user dashboard invite link
const link = await solifyn.customers.generateInviteLink('cust_019e56a1...');
console.log('Customer Invite Link:', link.inviteUrl);`
    );
  }

  if (norm === '/v1/checkout-links' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List checkout links
const links = await solifyn.checkoutLinks.list();
console.log('Checkout Links:', links);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List checkout links
const links = await solifyn.checkoutLinks.list();
console.log('Checkout Links:', links);`
    );
  }

  if (norm === '/v1/checkout-links/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve a specific checkout link
const link = await solifyn.checkoutLinks.get('clink_019e56a1...');
console.log('Checkout Link:', link);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve a specific checkout link
const link = await solifyn.checkoutLinks.get('clink_019e56a1...');
console.log('Checkout Link:', link);`
    );
  }

  if (norm === '/v1/checkout-links' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new shareable checkout link
const link = await solifyn.checkoutLinks.create({
  productId: 'prod_019e56a1...',
  title: 'Summer Sale Link',
  allowQuantityChange: true
});
console.log('Checkout Link Created:', link);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new shareable checkout link
const link = await solifyn.checkoutLinks.create({
  productId: 'prod_019e56a1...',
  title: 'Summer Sale Link',
  allowQuantityChange: true
});
console.log('Checkout Link Created:', link);`
    );
  }

  if (norm === '/v1/checkout-links/{id}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update checkout link properties
const link = await solifyn.checkoutLinks.update('clink_019e56a1...', {
  title: 'Extended Summer Sale Link',
  limitUsage: 100
});
console.log('Checkout Link Updated:', link);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update checkout link properties
const link = await solifyn.checkoutLinks.update('clink_019e56a1...', {
  title: 'Extended Summer Sale Link',
  limitUsage: 100
});
console.log('Checkout Link Updated:', link);`
    );
  }

  if (norm === '/v1/checkout-links/{id}' && m === 'delete') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Revoke and delete checkout link
await solifyn.checkoutLinks.delete('clink_019e56a1...');
console.log('Checkout link revoked.');`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Revoke and delete checkout link
await solifyn.checkoutLinks.delete('clink_019e56a1...');
console.log('Checkout link revoked.');`
    );
  }

  if (norm === '/v1/collections' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List product collections
const collections = await solifyn.collections.list();
console.log('Collections:', collections);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List product collections
const collections = await solifyn.collections.list();
console.log('Collections:', collections);`
    );
  }

  if (norm === '/v1/collections/archived' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List archived product collections
const archived = await solifyn.collections.listArchived();
console.log('Archived Collections:', archived);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List archived product collections
const archived = await solifyn.collections.listArchived();
console.log('Archived Collections:', archived);`
    );
  }

  if (norm === '/v1/collections/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve details of a collection
const collection = await solifyn.collections.get('col_019e56a1...');
console.log('Collection Details:', collection);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve details of a collection
const collection = await solifyn.collections.get('col_019e56a1...');
console.log('Collection Details:', collection);`
    );
  }

  if (norm === '/v1/collections' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new product collection
const collection = await solifyn.collections.create({
  name: 'Bestsellers',
  description: 'Top performing SaaS and Digital assets'
});
console.log('Collection Created:', collection);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new product collection
const collection = await solifyn.collections.create({
  name: 'Bestsellers',
  description: 'Top performing SaaS and Digital assets'
});
console.log('Collection Created:', collection);`
    );
  }

  if (norm === '/v1/collections/{id}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update collection properties
const collection = await solifyn.collections.update('col_019e56a1...', {
  name: 'SaaS Bestsellers'
});
console.log('Collection Updated:', collection);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update collection properties
const collection = await solifyn.collections.update('col_019e56a1...', {
  name: 'SaaS Bestsellers'
});
console.log('Collection Updated:', collection);`
    );
  }

  if (norm === '/v1/collections/{id}' && m === 'delete') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Archive a product collection
const collection = await solifyn.collections.archive('col_019e56a1...');
console.log('Collection Archived:', collection);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Archive a product collection
const collection = await solifyn.collections.archive('col_019e56a1...');
console.log('Collection Archived:', collection);`
    );
  }

  if (norm === '/v1/collections/{id}/unarchive' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Unarchive collection
const collection = await solifyn.collections.unarchive('col_019e56a1...');
console.log('Collection Unarchived:', collection);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Unarchive collection
const collection = await solifyn.collections.unarchive('col_019e56a1...');
console.log('Collection Unarchived:', collection);`
    );
  }

  if (norm === '/v1/collections/{id}/products' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Add products to collection
const collection = await solifyn.collections.addProducts('col_019e56a1...', {
  productIds: ['prod_019e56a1...', 'prod_019e56a2...']
});
console.log('Collection Products Added:', collection);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Add products to collection
const collection = await solifyn.collections.addProducts('col_019e56a1...', {
  productIds: ['prod_019e56a1...', 'prod_019e56a2...']
});
console.log('Collection Products Added:', collection);`
    );
  }

  if (norm === '/v1/collections/{id}/products/{productid}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update product position in collection
const collection = await solifyn.collections.updateProductPosition('col_019e56a1...', 'prod_019e56a1...', {
  position: 2
});
console.log('Product Position Updated:', collection);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update product position in collection
const collection = await solifyn.collections.updateProductPosition('col_019e56a1...', 'prod_019e56a1...', {
  position: 2
});
console.log('Product Position Updated:', collection);`
    );
  }

  if (norm === '/v1/collections/{id}/products/{productid}' && m === 'delete') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Remove product from collection
const collection = await solifyn.collections.removeProduct('col_019e56a1...', 'prod_019e56a1...');
console.log('Product Removed:', collection);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Remove product from collection
const collection = await solifyn.collections.removeProduct('col_019e56a1...', 'prod_019e56a1...');
console.log('Product Removed:', collection);`
    );
  }

  if (norm === '/v1/checkout/supported-currencies' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get supported payout and conversion currencies
const currencies = await solifyn.checkout.getSupportedCurrencies();
console.log('Supported Currencies:', currencies);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get supported payout and conversion currencies
const currencies = await solifyn.checkout.getSupportedCurrencies();
console.log('Supported Currencies:', currencies);`
    );
  }

  if (norm === '/v1/discounts' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List and query discounts
const discounts = await solifyn.discounts.list({
  limit: 10
});
console.log('Discounts:', discounts);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List and query discounts
const discounts = await solifyn.discounts.list({
  limit: 10
});
console.log('Discounts:', discounts);`
    );
  }

  if (norm === '/v1/discounts' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new discount code
const discount = await solifyn.discounts.create({
  code: 'SUMMER25',
  name: 'Summer Sale',
  type: 'percentage',
  amount: 25
});
console.log('Discount Created:', discount);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new discount code
const discount = await solifyn.discounts.create({
  code: 'SUMMER25',
  name: 'Summer Sale',
  type: 'percentage',
  amount: 25
});
console.log('Discount Created:', discount);`
    );
  }

  if (norm === '/v1/discounts/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve a specific discount by ID
const discount = await solifyn.discounts.get('disc_019e56a1...');
console.log('Discount Details:', discount);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve a specific discount by ID
const discount = await solifyn.discounts.get('disc_019e56a1...');
console.log('Discount Details:', discount);`
    );
  }

  if (norm === '/v1/discounts/{id}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update discount code settings
const discount = await solifyn.discounts.update('disc_019e56a1...', {
  name: 'End of Summer Sale',
  amount: 30
});
console.log('Discount Updated:', discount);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update discount code settings
const discount = await solifyn.discounts.update('disc_019e56a1...', {
  name: 'End of Summer Sale',
  amount: 30
});
console.log('Discount Updated:', discount);`
    );
  }

  if (norm === '/v1/discounts/{id}' && m === 'delete') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Delete a discount code
await solifyn.discounts.delete('disc_019e56a1...');
console.log('Discount successfully deleted.');`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Delete a discount code
await solifyn.discounts.delete('disc_019e56a1...');
console.log('Discount successfully deleted.');`
    );
  }

  if (norm === '/v1/discounts/validate' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Validate discount code for a business
const validation = await solifyn.discounts.validate('SUMMER25', 'biz_019e56a1...');
console.log('Discount Validation Response:', validation);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Validate discount code for a business
const validation = await solifyn.discounts.validate('SUMMER25', 'biz_019e56a1...');
console.log('Discount Validation Response:', validation);`
    );
  }

  if (norm === '/v1/licenses/{id}/toggle' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Toggle license status between ACTIVE and DISABLED
const license = await solifyn.licenses.toggleStatus('lic_019e56a1...');
console.log('License Toggled:', license);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Toggle license status between ACTIVE and DISABLED
const license = await solifyn.licenses.toggleStatus('lic_019e56a1...');
console.log('License Toggled:', license);`
    );
  }

  if (norm === '/v1/licenses/instances/{instanceid}' && m === 'delete') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Force delete / deactivate a device instance globally
const response = await solifyn.licenses.forceDeleteInstanceAdmin('inst_019e56a2...');
console.log('Instance Deleted:', response);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Force delete / deactivate a device instance globally
const response = await solifyn.licenses.forceDeleteInstanceAdmin('inst_019e56a2...');
console.log('Instance Deleted:', response);`
    );
  }

  if (norm === '/v1/licenses/{id}/instances/{instanceid}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve administrative details of an instance
const instance = await solifyn.licenses.getInstanceAdmin('lic_019e56a1...', 'inst_019e56a2...');
console.log('Instance Details:', instance);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve administrative details of an instance
const instance = await solifyn.licenses.getInstanceAdmin('lic_019e56a1...', 'inst_019e56a2...');
console.log('Instance Details:', instance);`
    );
  }

  if (norm === '/v1/licenses/{id}/instances' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get all active instances/devices for a license key
const instances = await solifyn.licenses.getInstancesAdmin('lic_019e56a1...');
console.log('License Key Instances:', instances);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get all active instances/devices for a license key
const instances = await solifyn.licenses.getInstancesAdmin('lic_019e56a1...');
console.log('License Key Instances:', instances);`
    );
  }

  if (norm === '/v1/licenses/instances/{licenseid}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all client-side devices linked to a specific license key ID
const instances = await solifyn.licenses.getInstancesClient('lic_019e56a1...');
console.log('Client Active Device Instances:', instances);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all client-side devices linked to a specific license key ID
const instances = await solifyn.licenses.getInstancesClient('lic_019e56a1...');
console.log('Client Active Device Instances:', instances);`
    );
  }

  if (norm === '/v1/meters/{id}/quantities' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get aggregated usage quantities for a billing meter
const quantities = await solifyn.meters.getQuantities('mtr_019e56a1...', {
  start_date: '2026-05-01T00:00:00Z',
  end_date: '2026-05-31T23:59:59Z'
});
console.log('Aggregated Quantities:', quantities);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get aggregated usage quantities for a billing meter
const quantities = await solifyn.meters.getQuantities('mtr_019e56a1...', {
  start_date: '2026-05-01T00:00:00Z',
  end_date: '2026-05-31T23:59:59Z'
});
console.log('Aggregated Quantities:', quantities);`
    );
  }

  if (norm === '/v1/meters/{id}/events' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List recent billing events recorded for a meter
const events = await solifyn.meters.listEvents('mtr_019e56a1...', {
  limit: 50
});
console.log('Recorded Events:', events);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List recent billing events recorded for a meter
const events = await solifyn.meters.listEvents('mtr_019e56a1...', {
  limit: 50
});
console.log('Recorded Events:', events);`
    );
  }

  if (norm === '/v1/user/brand' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new brand identity
const brand = await solifyn.brands.create({
  name: 'Acme Software',
  websiteUrl: 'https://software.acme.com',
  supportEmail: 'billing@acme.com',
  description: 'Premium developer tool suite.',
  statementDescriptor: 'ACME SOFT'
});
console.log('Brand Created:', brand);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Create a new brand identity
const brand = await solifyn.brands.create({
  name: 'Acme Software',
  websiteUrl: 'https://software.acme.com',
  supportEmail: 'billing@acme.com',
  description: 'Premium developer tool suite.',
  statementDescriptor: 'ACME SOFT'
});
console.log('Brand Created:', brand);`
    );
  }

  if (norm === '/v1/user/brands' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List brands under the current business
const brands = await solifyn.brands.list();
console.log('Brands List:', brands);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List brands under the current business
const brands = await solifyn.brands.list();
console.log('Brands List:', brands);`
    );
  }

  if (norm === '/v1/user/brand/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve a specific brand by ID
const brand = await solifyn.brands.get('brd_019e56a1...');
console.log('Brand Details:', brand);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve a specific brand by ID
const brand = await solifyn.brands.get('brd_019e56a1...');
console.log('Brand Details:', brand);`
    );
  }

  if (norm === '/v1/user/brand/{id}' && m === 'patch') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update brand settings
const brand = await solifyn.brands.update('brd_019e56a1...', {
  websiteUrl: 'https://newsite.acme.com',
  statementDescriptor: 'ACME NEW'
});
console.log('Brand Updated:', brand);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Update brand settings
const brand = await solifyn.brands.update('brd_019e56a1...', {
  websiteUrl: 'https://newsite.acme.com',
  statementDescriptor: 'ACME NEW'
});
console.log('Brand Updated:', brand);`
    )
  }

  const webhookEvents = [
    'payment.created', 'payment.succeeded', 'payment.failed',
    'refund.succeeded', 'refund.failed',
    'dispute.created', 'dispute.won', 'dispute.lost',
    'subscription.created', 'subscription.updated', 'subscription.deactivated',
    'license.created', 'license.revoked'
  ];
  if (webhookEvents.includes(norm)) {
    return buildSamples(
      `import { Webhook } from 'svix';
import * as express from 'express';

const app = express();

app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const payload = req.body.toString();
  const headers = req.headers as Record<string, string>;
  const secret = 'whsec_...'; // Your Webhook Secret

  const wh = new Webhook(secret);
  try {
    const event = wh.verify(payload, headers);
    console.log('Webhook verified:', event);
    res.status(200).send('OK');
  } catch (err: any) {
    console.error('Verification failed:', err.message);
    res.status(400).send('Invalid signature');
  }
});`,
      `const { Webhook } = require('svix');
const express = require('express');

const app = express();

app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const payload = req.body.toString();
  const headers = req.headers;
  const secret = 'whsec_...'; // Your Webhook Secret

  const wh = new Webhook(secret);
  try {
    const event = wh.verify(payload, headers);
    console.log('Webhook verified:', event);
    res.status(200).send('OK');
  } catch (err) {
    console.error('Verification failed:', err.message);
    res.status(400).send('Invalid signature');
  }
});`
    );
  }

  if (norm === '/v1/github/install' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get GitHub App Installation URL
const response = await solifyn.github.getInstallUrl('prod_019e56a1...');
console.log('GitHub Installation URL:', response.url);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get GitHub App Installation URL
const response = await solifyn.github.getInstallUrl('prod_019e56a1...');
console.log('GitHub Installation URL:', response.url);`
    );
  }

  if (norm === '/v1/github/repos' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List available GitHub repositories
const repos = await solifyn.github.listRepos();
console.log('GitHub Repositories:', repos);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List available GitHub repositories
const repos = await solifyn.github.listRepos();
console.log('GitHub Repositories:', repos);`
    );
  }

  if (norm === '/v1/entitlement-grants' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all repository entitlement grants
const grants = await solifyn.entitlementGrants.list();
console.log('Entitlement Grants:', grants);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all repository entitlement grants
const grants = await solifyn.entitlementGrants.list();
console.log('Entitlement Grants:', grants);`
    );
  }

  if (norm === '/v1/entitlement-grants/{id}' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve details of a specific grant
const grant = await solifyn.entitlementGrants.get('eg_019e56a1...');
console.log('Entitlement Grant:', grant);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retrieve details of a specific grant
const grant = await solifyn.entitlementGrants.get('eg_019e56a1...');
console.log('Entitlement Grant:', grant);`
    );
  }

  if (norm === '/v1/entitlement-grants/{id}/revoke' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Revoke access and collaborator invitation
const grant = await solifyn.entitlementGrants.revoke('eg_019e56a1...');
console.log('Revoked Grant:', grant);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Revoke access and collaborator invitation
const grant = await solifyn.entitlementGrants.revoke('eg_019e56a1...');
console.log('Revoked Grant:', grant);`
    );
  }

  if (norm === '/v1/entitlement-grants/{id}/retry' && m === 'post') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retry delivery / re-invite collaborator
const grant = await solifyn.entitlementGrants.retry('eg_019e56a1...');
console.log('Retried Grant:', grant);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Retry delivery / re-invite collaborator
const grant = await solifyn.entitlementGrants.retry('eg_019e56a1...');
console.log('Retried Grant:', grant);`
    );
  }

  if (norm === '/v1/discord/install' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get Discord Bot Installation URL
const response = await solifyn.discord.getInstallUrl('prod_019e56a1...');
console.log('Discord Installation URL:', response.url);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// Get Discord Bot Installation URL
const response = await solifyn.discord.getInstallUrl('prod_019e56a1...');
console.log('Discord Installation URL:', response.url);`
    );
  }

  if (norm === '/v1/discord/roles' && m === 'get') {
    return buildSamples(
      `import { Solifyn } from 'solifyn';

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all roles in the connected merchant's Discord server
const roles = await solifyn.discord.listRoles();
console.log('Discord Roles:', roles);`,
      `const { Solifyn } = require('solifyn');

const solifyn = new Solifyn({ apiKey: 'your_private_api_key_here' });

// List all roles in the connected merchant's Discord server
const roles = await solifyn.discord.listRoles();
console.log('Discord Roles:', roles);`
    );
  }

  return null;
}