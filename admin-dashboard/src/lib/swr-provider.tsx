'use client';

import { SWRConfig } from 'swr';
import { apiClient } from '@/lib/api-client';

const fetcher = (url: string) => {
  // apiClient already includes the '/v1' base path in its baseURL.
  // Ensure we don't double-prefix '/v1' — strip it if present.
  const normalized = url.startsWith('/v1') ? url.replace(/^\/v1/, '') : url;
  return apiClient.get(normalized).then(res => res.data);
};

export function SWRProvider({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig
      value={{
        fetcher,
        revalidateOnFocus: false,
        shouldRetryOnError: false,
        dedupingInterval: 5000,
      }}
    >
      {children}
    </SWRConfig>
  );
}
