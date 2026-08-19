import React from 'react';
import { Wifi, WifiOff } from 'lucide-react';

export const StatusBadge = ({ isOnline, text }) => {
  return (
    <div className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
      <span className="status-dot"></span>
      {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
      <span>{text || (isOnline ? 'Backend Connected' : 'Disconnected')}</span>
    </div>
  );
};

export default StatusBadge;
