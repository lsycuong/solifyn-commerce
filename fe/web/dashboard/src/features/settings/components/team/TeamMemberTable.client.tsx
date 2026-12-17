"use client";

import { useTranslations } from "next-intl";
import { useDataTable, DataTable, ColumnDef } from "@/components/ui/data-table";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { TeamMember } from "../../types";

interface TeamMemberTableProps {
    teamMembers: TeamMember[];
    loading: boolean;
    currentUserRole: "owner" | "editor" | "viewer";
    onResendInvite: (member: TeamMember) => Promise<void>;
    onRemoveMember: (member: TeamMember) => void;
    resendingId: string | null;
    removingId: string | null;
}

export default function TeamMemberTable({
    teamMembers,
    loading,
    currentUserRole,
    onResendInvite,
    onRemoveMember,
    resendingId,
    removingId,
}: TeamMemberTableProps) {
    const t = useTranslations("TeamSettings");

    const columns: ColumnDef<TeamMember>[] = [
        {
            id: "name",
            label: "Name/Email",
            align: "left",
            renderCell: (member) => {
                const name = member.user
                    ? `${member.user.firstName || ""} ${member.user.lastName || ""}`.trim()
                    : "";
                return (
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center  text-zinc-800 dark:text-zinc-200 shrink-0 overflow-hidden border border-zinc-200 dark:border-zinc-800 select-none">
                            {member.user?.avatarUrl ? (
                                <img src={member.user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                (name ? name[0] : member.email[0]).toUpperCase()
                            )}
                        </div>
                        <div className="flex flex-col">
                            {name ? (
                                <>
                                    <span className="text-zinc-950 dark:text-zinc-200">{name}</span>
                                    <span className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{member.email}</span>
                                </>
                            ) : (
                                <span className="text-zinc-950 dark:text-zinc-200">{member.email}</span>
                            )}
                        </div>
                    </div>
                );
            },
        },
        {
            id: "role",
            label: "Role",
            align: "center",
            renderCell: (member) => (
                <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs capitalize select-none ${member.role === "owner"
                        ? "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border border-purple-200/20 dark:border-purple-500/10"
                        : member.role === "editor"
                            ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200/20 dark:border-blue-500/10"
                            : "bg-zinc-100 text-zinc-800 dark:bg-zinc-900/30 dark:text-zinc-400 border border-zinc-200/20 dark:border-zinc-800"
                        }`}
                >
                    {member.role}
                </span>
            ),
        },
        {
            id: "status",
            label: "Status",
            align: "center",
            renderCell: (member) => (
                <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs capitalize select-none ${member.status === "active"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200/20 dark:border-emerald-500/10"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200/20 dark:border-amber-500/10"
                        }`}
                >
                    {member.status === "active" ? "Active" : "Invited"}
                </span>
            ),
        },
        {
            id: "invitedBy",
            label: "Invited by",
            align: "left",
            className: "hidden md:table-cell",
            renderCell: (member) => (
                <span className=" text-zinc-600 dark:text-zinc-400">{member.invitedBy || "—"}</span>
            ),
        },
        {
            id: "createdAt",
            label: "Created at",
            align: "left",
            className: "hidden sm:table-cell",
            renderCell: (member) => <DetailedDate date={member.createdAt} showTime={false} />,
        },
    ];

    if (currentUserRole !== "viewer") {
        columns.push({
            id: "actions",
            label: "Actions",
            align: "right",
            hideMenu: true,
            renderCell: (member) => {
                const canManage =
                    (currentUserRole === "owner" && member.role !== "owner") ||
                    (currentUserRole === "editor" && member.role === "viewer");

                if (!canManage) return null;

                const isInvited = member.status === "invited";

                return (
                    <div className="flex items-center justify-end gap-3" onClick={(e) => e.stopPropagation()}>
                        {isInvited && (
                            <button
                                type="button"
                                onClick={() => onResendInvite(member)}
                                disabled={resendingId === member.id}
                                className="text-xs text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-200 px-2.5 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors disabled:opacity-50 select-none cursor-pointer"
                            >
                                {resendingId === member.id ? "Resending..." : "Resend"}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => onRemoveMember(member)}
                            disabled={removingId === member.id}
                            className="text-xs text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 px-2.5 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors disabled:opacity-50 select-none cursor-pointer"
                        >
                            Remove
                        </button>
                    </div>
                );
            },
        });
    }

    const tableState = useDataTable({
        initialColumns: columns.map((c) => ({ id: c.id, label: c.label, align: c.align || "left", hideMenu: c.hideMenu, className: c.className })),
        initialSort: { key: "createdAt", direction: "desc" },
    });

    return (
        <div className="pt-2">
            <DataTable
                data={teamMembers}
                columns={columns}
                tableState={tableState}
                loading={loading}
                loadingText="Loading team members..."
                emptyText="No team members found"
                getKey={(row) => row.id}
                bt={(key) => key}
            />
        </div>
    );
}
