'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

/**
 * Hook untuk mengambil data halaman dengan cache yang akurat.
 * Data akan disimpan ulang (refetch) saat halaman difokuskan kembali
 * atau setelah mutation berhasil, sehingga selalu akurat.
 */
export function usePageData<T = any>(
  key: string[],
  endpoint: string,
  params?: Record<string, any>,
  options?: {
    enabled?: boolean
    staleTime?: number
    refetchOnWindowFocus?: boolean
  }
) {
  return useQuery({
    queryKey: key,
    queryFn: async () => {
      const response = await api.get(endpoint, { params })
      return response.data.data as T
    },
    enabled: options?.enabled ?? true,
    staleTime: options?.staleTime ?? 30_000, // 30 detik data dianggap segar
    refetchOnWindowFocus: options?.refetchOnWindowFocus ?? false,
    refetchOnReconnect: true,
  })
}

/**
 * Hook untuk mutation (POST/PUT/DELETE) dengan invalidasi cache otomatis
 * agar data setelah aksi selalu akurat.
 */
export function usePageMutation(
  mutationKey: string[],
  options: {
    mutationFn: (data: any) => Promise<any>
    onSuccess?: (data: any) => void
    invalidateQueries?: string[][]
  }
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey,
    mutationFn: options.mutationFn,
    onSuccess: (data) => {
      // Invalidate query terkait agar data di halaman lain juga terupdate
      options.invalidateQueries?.forEach((qk) => {
        queryClient.invalidateQueries({ queryKey: qk })
      })
      options.onSuccess?.(data)
    },
  })
}
