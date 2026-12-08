import { CheckCircle2, Clock, Eye, Hammer, Sparkles, XCircle } from 'lucide-react';
import type { ProjectStatus } from '../types/studio';

export function StatusText({ status }: { status: ProjectStatus }) {
  switch (status) {
    case 'New Request':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123D30]">
          <Sparkles className="h-3.5 w-3.5 text-[#C6A15B]" />
          <span>New Request</span>
        </span>
      );
    case 'Under Review':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
          <Eye className="h-3.5 w-3.5 text-amber-600" />
          <span>Under Review</span>
        </span>
      );
    case 'Accepted':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
          <Clock className="h-3.5 w-3.5 text-emerald-600" />
          <span>Accepted</span>
        </span>
      );
    case 'In Progress':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C5942]">
          <Hammer className="h-3.5 w-3.5 text-[#1C5942]" />
          <span>In Progress</span>
        </span>
      );
    case 'Completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
          <span>Completed</span>
        </span>
      );
    case 'Rejected':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-800">
          <XCircle className="h-3.5 w-3.5 text-red-600" />
          <span>Rejected</span>
        </span>
      );
  }
}
