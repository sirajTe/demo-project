import { useEffect, useState } from "react";
import {
  inventoryFacetsUrl,
  inventoryPageUrl,
  type InventoryFacetsResponse,
  type InventoryFilters,
  type InventoryPageParams,
  type InventoryPageResponse,
} from "../api/contract";
import { fetchInventoryFacets, fetchInventoryPage, type RequestOptions } from "../api/inventoryClient";

export interface QueryState<T> {
  data: T | undefined;
  loading: boolean;
  error: Error | null;
}

function useApiQuery<T>(
  key: string,
  refreshToken: number,
  load: (options: RequestOptions) => Promise<T>,
): QueryState<T> {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true);
    load({})
      .then((result) => {
        setData(result);
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err : new Error(String(err)));
        setLoading(false);
      });
    // key already covers everything load uses
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [key, refreshToken]);

  return { data, loading, error };
}

export function useInventoryPage(params: InventoryPageParams, refreshToken: number) {
  return useApiQuery(inventoryPageUrl(params), refreshToken, (options) => fetchInventoryPage(params, options));
}

export function useInventoryFacets(filters: InventoryFilters, refreshToken: number) {
  return useApiQuery(inventoryFacetsUrl(filters), refreshToken, (options) =>
    fetchInventoryFacets(filters, options),
  );
}

export type InventoryPageState = QueryState<InventoryPageResponse>;
export type InventoryFacetsState = QueryState<InventoryFacetsResponse>;
