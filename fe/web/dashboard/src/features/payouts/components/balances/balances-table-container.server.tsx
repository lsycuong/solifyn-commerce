import { getBalances } from "../../services/balance";
import { apiFetch } from "@/lib/api-server";
import { BalancesTable } from "./balances-table.client";

interface Props {
  searchParams: Record<string, string | string[] | undefined>;
}

export async function BalancesTableContainer({ searchParams }: Props) {
  const search = typeof searchParams.search === 'string' ? searchParams.search : undefined;
  const eventType = typeof searchParams.eventType === 'string' ? searchParams.eventType : 'all';
  const currency = typeof searchParams.currency === 'string' ? searchParams.currency : 'all';
  const from = typeof searchParams.from === 'string' ? searchParams.from : undefined;
  const to = typeof searchParams.to === 'string' ? searchParams.to : undefined;
  const page = Number(searchParams.page) || 1;
  const pageSize = Number(searchParams.pageSize) || 10;

  const initialBalancesData = await getBalances({
    pageNumber: page,
    pageSize,
    search,
    eventType,
    currency,
    createdAtGte: from ? new Date(from).toISOString() : undefined,
    createdAtLte: to ? new Date(to).toISOString() : undefined,
  }, apiFetch);

  return (
    <BalancesTable 
      initialData={initialBalancesData} 
      searchParams={searchParams} 
    />
  );
}
