"use client";

import { GitBranch, MessageSquare, Send, ExternalLink, Lock } from "lucide-react";

interface EntitlementGrant {
  id: string;
  type: string;
  status: string;
  oauthUrl?: string;
  githubRepo?: string;
  githubPermission?: string;
  githubUsername?: string;
}

interface PendingEntitlementsProps {
  grants: EntitlementGrant[];
}

export function PendingEntitlements({ grants }: PendingEntitlementsProps) {
  const pendingGrants = grants?.filter((g) => g.status === "PENDING" || g.status === "FAILED") || [];

  if (pendingGrants.length === 0) return null;

  return (
    <div className="space-y-4">
      {pendingGrants.map((grant) => {
        const isGithub = grant.type === "GITHUB";
        const isDiscord = grant.type === "DISCORD";
        const isTelegram = grant.type === "TELEGRAM";

        let title = "Get Access";
        let desc = "Claim your exclusive digital access benefits.";
        let buttonText = "Claim Access";
        let icon = <Lock className="w-5 h-5" />;
        let details = "";

        if (isGithub) {
          title = "GitHub Repository Access";
          desc = "Connect your GitHub account to receive an invitation to the repository.";
          details = grant.githubRepo || "";
          buttonText = "Connect GitHub Account";
          icon = <GitBranch className="w-5 h-5 text-zinc-950" />;
        } else if (isDiscord) {
          title = "Discord Server Access";
          desc = "Connect your Discord account to join our server and receive roles.";
          buttonText = "Connect Discord";
          icon = <MessageSquare className="w-5 h-5 text-indigo-500" />;
        } else if (isTelegram) {
          title = "Telegram Channel Access";
          desc = "Connect your Telegram account to join our private channels.";
          buttonText = "Connect Telegram";
          icon = <Send className="w-5 h-5 text-sky-500" />;
        }

        return (
          <div
            key={grant.id}
            className="p-5 bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-4 transition-all hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shrink-0 shadow-sm">
                {icon}
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">{title}</h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs leading-relaxed">{desc}</p>
                {details && (
                  <p className="font-mono text-[10px] text-zinc-655 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded w-max mt-1.5">
                    {details}
                  </p>
                )}
              </div>
            </div>

            {grant.oauthUrl && (
              <a
                href={grant.oauthUrl}
                className="w-full flex items-center justify-center gap-1.5 bg-zinc-950 dark:bg-zinc-100 hover:bg-zinc-850 dark:hover:bg-zinc-200 text-zinc-200 dark:text-zinc-950 py-2.5 rounded-lg font-medium text-xs transition-all active:scale-[0.98] shadow-sm cursor-pointer"
              >
                {buttonText}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}
