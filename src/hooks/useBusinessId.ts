import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';

/**
 * Fetches the authenticated user's business ID from Supabase.
 * Relies on RLS so only the current user's business is returned.
 */
export function useBusinessId() {
  return useQuery({
    queryKey: ['business-id'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('businesses')
        .select('id')
        .limit(1)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }

      if (!data) {
        throw new Error('No business found for the authenticated user.');
      }

      return data.id;
    },
    staleTime: 5 * 60 * 1000,
  });
}
