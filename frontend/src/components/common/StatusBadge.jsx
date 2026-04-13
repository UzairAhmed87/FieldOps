import React from 'react';
import { Clock, CheckCircle2, PlayCircle, AlertCircle, XCircle } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const configs = {
    pending: {
      label: 'Pending',
      class: 'badge-pending',
      icon: AlertCircle
    },
    assigned: {
      label: 'Assigned',
      class: 'badge-assigned',
      icon: Clock
    },
    'in-progress': {
      label: 'In Progress',
      class: 'badge-in-progress',
      icon: PlayCircle
    },
    completed: {
      label: 'Completed',
      class: 'badge-completed',
      icon: CheckCircle2
    },
    cancelled: {
      label: 'Cancelled',
      class: 'badge-cancelled',
      icon: XCircle
    }
  };

  const config = configs[status] || configs.pending;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${config.class}`}>
      <Icon size={12} strokeWidth={2} />
      {config.label}
    </span>
  );
};

export default StatusBadge;
