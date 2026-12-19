import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <div className="flex items-center justify-center rounded-[12px] border border-[#E2E8F0] bg-white py-12 text-sm text-[#475569]">
      <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#163B2B]" />
      {message}
    </div>
  );
}
