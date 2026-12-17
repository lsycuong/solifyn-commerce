'use client';

import { useEffect } from 'react';

interface AgentReadyProviderProps {
  children: React.ReactNode;
}

export default function AgentReadyProvider({ children }: AgentReadyProviderProps) {
  useEffect(() => {
    const nav = window.navigator as any;
    if (nav && nav.modelContext && typeof nav.modelContext.provideContext === 'function') {
      try {
        nav.modelContext.provideContext({
          tools: [
            {
              name: 'get_pricing',
              description: 'Retrieve Solifyn pricing plans and transaction fee tier details.',
              inputSchema: {
                type: 'object',
                properties: {},
              },
              execute: async () => {
                return {
                  plans: [
                    {
                      name: 'Starter',
                      price: 'Free setup, 2.6% + $0.35 per transaction',
                      features: ['Global localized checkout', 'MoR sales tax coverage', 'API access'],
                    },
                    {
                      name: 'Enterprise',
                      price: 'Custom volume-based pricing',
                      features: ['Dedicated support channels', 'Multi-brand setup', 'Custom contract SLA'],
                    },
                  ],
                };
              },
            },
            {
              name: 'get_documentation_links',
              description: 'Retrieve direct URLs for Solifyn developer guides, REST API reference, and language-specific SDKs.',
              inputSchema: {
                type: 'object',
                properties: {},
              },
              execute: async () => {
                return {
                  documentation: 'https://docs.solifyn.com',
                  api_reference: 'https://docs.solifyn.com/api-reference/introduction',
                  sdks: {
                    typescript: 'https://docs.solifyn.com/integrate/sdk/typescript',
                    python: 'https://docs.solifyn.com/integrate/sdk/python',
                    go: 'https://docs.solifyn.com/integrate/sdk/go',
                    ruby: 'https://docs.solifyn.com/integrate/sdk/ruby',
                    php: 'https://docs.solifyn.com/integrate/sdk/php',
                  },
                };
              },
            },
          ],
        });
        console.log('WebMCP tools successfully registered via navigator.modelContext.');
      } catch (e) {
        console.error('Failed to register WebMCP context:', e);
      }
    }
  }, []);

  return <>{children}</>;
}
