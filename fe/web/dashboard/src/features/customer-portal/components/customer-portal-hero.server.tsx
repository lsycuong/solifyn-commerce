import { ISharedCustomer } from "../types";
import { Mail, Calendar } from "lucide-react";

interface Props {
    customer: ISharedCustomer;
}

export function CustomerPortalHero({ customer }: Props) {
    const memberSinceDate = new Date(customer.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
    });

    return (
        <div className="mb-12">
            <div className="flex flex-col gap-1">
                <h1 className="text-xl  tracking-tight text-zinc-900 dark:text-zinc-200">
                    {customer.name || "Customer Profile"}
                </h1>
                <div className="flex flex-wrap items-center gap-x-6 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
                    <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 opacity-60" />
                        <span>{customer.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 opacity-60" />
                        <span>
                            Member since {memberSinceDate}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
