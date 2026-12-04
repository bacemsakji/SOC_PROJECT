import React from 'react';

export type SemanticStatus = 'critical' | 'warning' | 'normal' | 'info' | 'neutral';

const STATUS_STYLES: Record<SemanticStatus, string> = {
  critical: 'bg-red-50 text-red-700 border-red-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  normal: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const StatusBadge: React.FC<{ status: SemanticStatus; label: string }> = ({ status, label }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium border rounded ${STATUS_STYLES[status]}`}>
    {label}
  </span>
);

export function mapRiskToStatus(risk: string): SemanticStatus {
  const r = (risk || '').toUpperCase();
  if (r === 'CRITICAL') return 'critical';
  if (r === 'HIGH' || r === 'WARNING') return 'warning';
  if (r === 'LOW' || r === 'NORMAL' || r === 'UP' || r === 'COMPLETED' || r === 'VALIDEE') return 'normal';
  if (r === 'SCHEDULED' || r === 'MODERATE' || r === 'INFO') return 'info';
  return 'neutral';
}

export const SectionPanel: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  noPadding?: boolean;
}> = ({ title, subtitle, actions, children, noPadding }) => (
  <section className="bg-white border border-slate-200 rounded-md shadow-xs">
    <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70">
      <div>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2.5">{actions}</div>}
    </div>
    <div className={noPadding ? '' : 'p-5'}>{children}</div>
  </section>
);

export const MetricCell: React.FC<{
  label: string;
  value: string | number;
  unit?: string;
  status?: SemanticStatus;
}> = ({ label, value, unit, status }) => (
  <div className="px-5 py-4 bg-white border-r border-slate-200 last:border-r-0">
    <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</div>
    <div className="mt-1.5 flex items-baseline gap-2">
      <span className={`text-2xl font-semibold tabular-nums ${
        status === 'critical' ? 'text-red-700' :
        status === 'warning' ? 'text-amber-700' :
        'text-slate-900'
      }`}>
        {value}
      </span>
      {unit && <span className="text-xs text-slate-500">{unit}</span>}
    </div>
  </div>
);

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, message, confirmLabel = 'Confirmer', onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-md max-w-md w-full p-5 shadow-lg">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-600 mt-2">{message}</p>
        <div className="mt-5 flex justify-end gap-2.5">
          <button
            onClick={onCancel}
            className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            className="px-3.5 py-2 text-sm font-medium text-white bg-red-600 rounded hover:bg-red-700"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
