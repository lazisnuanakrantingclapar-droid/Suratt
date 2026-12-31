import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-sm items-center gap-2.5 rounded-lg border border-[#B45309]/30 bg-[#FFFBEB] px-4 py-2.5 text-xs font-medium text-[#92400E] shadow-md sm:right-auto"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Mode offline — data tersimpan di perangkat sedang digunakan.</span>
    </div>
  );
};
