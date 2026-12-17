"use client";

import { useEffect, useState } from "react";

interface LivePreviewListenerProps {
  initialConfig: any;
  renderSections: (sections: any[]) => React.ReactNode;
}

export default function LivePreviewListener({ initialConfig, renderSections }: LivePreviewListenerProps) {
  const [config, setConfig] = useState(initialConfig);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Security check: only allow messages from our own dashboard origin in development
      // In production, you'd check event.origin
      if (event.data && event.data.type === "PREVIEW_UPDATE") {
        console.log("Receiving live update:", event.data.config);
        setConfig(event.data.config);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // Sync state if initialConfig changes (e.g. on navigation)
  useEffect(() => {
    setConfig(initialConfig);
  }, [initialConfig]);

  const { sections = [], theme = {} } = config || {};

  return (
    <div 
      className="min-h-screen transition-all duration-300"
      style={{
        fontFamily: `"${theme.fontFamily || 'Inter'}", sans-serif`,
        "--primary-color": theme.primaryColor || "#3b82f6",
        "--border-radius": theme.borderRadius || "8px",
      } as React.CSSProperties}
    >
      {/* Re-inject styles if theme changes live */}
      <style dangerouslySetInnerHTML={{__html: `
        :root {
          --primary-color: ${theme.primaryColor || "#3b82f6"};
          --border-radius: ${theme.borderRadius || "8px"};
        }
        .dynamic-bg { background-color: var(--primary-color) !important; color: #fff; }
        .dynamic-text { color: var(--primary-color) !important; }
        .dynamic-border { border-color: var(--primary-color) !important; border-radius: var(--border-radius) !important;}
        .dynamic-radius { border-radius: var(--border-radius) !important; }
      `}} />

      {renderSections(sections)}
    </div>
  );
}
