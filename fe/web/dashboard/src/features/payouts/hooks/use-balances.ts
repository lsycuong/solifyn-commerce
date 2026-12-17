import { useQuery } from "@tanstack/react-query";
import { getBalances, FetchBalancesParams } from "../services/balance";
import { BalanceListResponse } from "../types";

export function useBalances(params: FetchBalancesParams, initialData?: BalanceListResponse) {
  return useQuery({
    queryKey: ["balances", params],
    queryFn: () => getBalances(params),
    initialData,
    staleTime: 30_000,
  });
}
