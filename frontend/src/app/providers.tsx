'use client';

import { ReactNode } from 'react';
import { SWRConfig } from 'swr';

interface ProvidersProps {
  children: ReactNode;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const fetcher = (url: string) =>
  fetch(`${API_BASE}${url.startsWith('/api/') ? url.replace('/api', '') : url}`)
    .then(res => {
      if (!res.ok) throw new Error('API error');
      return res.json();
    })
    .then(res => res.data ?? res);

export function Providers({ children }: ProvidersProps) {
  return (
    <SWRConfig
      value={{
        fetcher,
        revalidateOnFocus: false,
        shouldRetryOnError: false,
        dedupingInterval: 10000,
      }}
    >
      {children}
    </SWRConfig>
  );
}
