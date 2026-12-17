"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CodeSnippet {
  language: string;
  filename: string;
  code: string;
}

const codeSnippets: Record<string, CodeSnippet> = {
  "TypeScript SDK": {
    language: "typescript",
    filename: "checkout-session.ts",
    code: `import { Solifyn } from "@solifyn/sdk";

const solifyn = new Solifyn({ apiKey: "soli_live_key" });

// Create a checkout session for physical products
const session = await solifyn.checkout.createSession({
  productId: "prod_classic_hoodie",
  quantity: 1,
  customerEmail: "customer@example.com"
});

console.log("Checkout URL:", session.checkout_url);`
  },
  "React Checkout": {
    language: "tsx",
    filename: "PayButton.tsx",
    code: `import { SolifynCheckout } from "@solifyn/checkout";

export default function PayButton() {
  return (
    <div className="w-full max-w-md mx-auto p-4 border border-zinc-200 rounded-xl">
      <SolifynCheckout
        sessionId="sess_123abc"
        theme="light"
        environment="production"
        onComplete={(id) => console.log("Payment completed for session", id)}
      />
    </div>
  );
}`
  },
  "Python": {
    language: "python",
    filename: "billing.py",
    code: `import solifyn
from solifyn.rest import ApiException

# Configure API key
configuration = solifyn.Configuration(
    host="https://api.solifyn.com",
    access_token="soli_live_key"
)

with solifyn.ApiClient(configuration) as api_client:
    checkout_api = solifyn.CheckoutApi(api_client)
    
    create_checkout_dto = solifyn.CreateCheckoutDto(
        product_id="prod_classic_hoodie",
        quantity=1,
        customer_email="customer@example.com"
    )

    try:
        response = checkout_api.checkout_create(create_checkout_dto)
        print(f"Checkout URL: {response.checkout_url}")
    except ApiException as e:
        print(f"Error creating checkout session: {e}")`
  },
  "Go": {
    language: "go",
    filename: "main.go",
    code: `package main

import (
	"context"
	"fmt"
	"log"

	"github.com/solifyn/solifyn-go"
)

func main() {
	cfg := solifyn.NewConfiguration()
	client := solifyn.NewAPIClient(cfg)

	// Inject access token API key into context
	ctx := context.WithValue(
		context.Background(),
		solifyn.ContextAccessToken,
		"soli_live_key",
	)

	dto := solifyn.NewCreateCheckoutDto("prod_classic_hoodie")
	qty := float32(1)
	dto.Quantity = &qty
	email := "customer@example.com"
	dto.CustomerEmail = &email

	session, _, err := client.CheckoutAPI.CheckoutCreate(ctx).
		CreateCheckoutDto(*dto).
		Execute()

	if err != nil {
		log.Fatalf("Checkout failed: %v", err)
	}

	fmt.Println("Payment URL:", session.CheckoutUrl)
}`
  }
};

export default function CodeSnippetViewer() {
  const [activeTab, setActiveTab] = useState<string>("TypeScript SDK");
  const currentSnippet = codeSnippets[activeTab] || codeSnippets["TypeScript SDK"];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTab((prevTab) => {
        const tabKeys = ["TypeScript SDK", "React Checkout", "Python", "Go"];
        const currentIndex = tabKeys.indexOf(prevTab);
        const nextIndex = (currentIndex + 1) % tabKeys.length;
        return tabKeys[nextIndex];
      });
    }, 8000);

    return () => clearInterval(timer);
  }, [activeTab]);

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden flex flex-col h-[600px] w-full">
      {/* Header bar */}
      <div className="px-4 py-3 bg-gray-50 border-b border-zinc-200 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-zinc-200 border border-zinc-300 inline-block" />
          <span className="w-2 h-2 rounded-full bg-zinc-200 border border-zinc-300 inline-block" />
          <span className="w-2 h-2 rounded-full bg-zinc-200 border border-zinc-300 inline-block" />
          <span className="text-[12px] text-zinc-600 ml-2">
            {currentSnippet.filename}
          </span>
        </div>
      </div>

      {/* Code container */}
      <div className="p-6 font-mono text-sm text-zinc-650 leading-relaxed overflow-auto flex-grow relative bg-white">
        <AnimatePresence mode="wait">
          <motion.pre
            key={activeTab}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
            className="w-full h-full text-left"
          >
            <code>
              {currentSnippet.code.split("\n").map((line, idx) => {
                const isComment = line.trim().startsWith("#") || line.trim().startsWith("//");
                if (isComment) {
                  return (
                    <div key={idx} className="text-zinc-400 italic">
                      {line}
                    </div>
                  );
                }

                return (
                  <div key={idx}>
                    {line.split(" ").map((word, wordIdx) => {
                      const trimmed = word.trim();
                      let color = "text-zinc-700";

                      if (["import", "export", "async", "await", "from", "const", "return", "new", "def", "print", "package", "func", "go", "class", "with", "as", "try", "except", "type", "struct", "if", "nil", "err", "log"].includes(trimmed)) {
                        color = "text-indigo-600 font-medium";
                      } else if (trimmed.startsWith('"') || trimmed.startsWith("'")) {
                        color = "text-emerald-600";
                      } else if (trimmed.includes("process.") || trimmed.includes("solifyn.") || trimmed.includes("client.") || trimmed.includes("Checkout.") || trimmed.includes("Sessions.")) {
                        color = "text-zinc-900";
                      } else if (trimmed.match(/^[0-9]+$/)) {
                        color = "text-amber-600";
                      }

                      return (
                        <span key={wordIdx} className={color}>
                          {word}{" "}
                        </span>
                      );
                    })}
                  </div>
                );
              })}
            </code>
          </motion.pre>
        </AnimatePresence>
      </div>

      {/* Tabs */}
      <div className="bg-gray-50 p-2 border-t border-zinc-200 flex gap-1">
        {["TypeScript SDK", "React Checkout", "Python", "Go"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 text-center py-2 text-sm rounded-lg transition-all duration-200 cursor-pointer ${activeTab === tab
              ? "bg-white text-zinc-950 border border-zinc-200"
              : "text-zinc-400 hover:text-zinc-950"
              }`}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}
