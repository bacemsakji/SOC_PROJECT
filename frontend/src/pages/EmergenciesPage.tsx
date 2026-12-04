import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { SectionPanel, StatusBadge, mapRiskToStatus } from '../components/ui';

export const EmergenciesPage: React.FC = () => {
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [history, setHistory] = useState<any[]>([]);

  const load = () => {
    api.get('/api/workflows').then((r) => setWorkflows(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const selectWorkflow = (wf: any) => {
    setSelected(wf);
    api.get(`/api/workflows/${wf.id}/history`).then((r) => setHistory(r.data)).catch(() => {});
  };

  const triggerDemoEmergency = async () => {
    await api.post('/api/workflows/emergency', {
      alertId: 'ALT-DEMO-' + Date.now(),
      patientId: 'PAT-1001',
      severity: 'CRITICAL',
      message: 'Simulation Urgence : Tachycardie 148 bpm & SpO2 87%',
    });
    load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4">
        <SectionPanel
          title="Workflows d'Urgence"
          noPadding
          actions={
            <button
              onClick={triggerDemoEmergency}
              className="w-full py-2 bg-red-600 hover:bg-red-700 text-white text-[11px] font-medium rounded transition-colors"
            >
              Simuler Urgence
            </button>
          }
        >
          <div className="border border-[var(--border-hairline)] overflow-hidden">
            <div className="divide-y divide-[var(--border-hairline)] max-h-[520px] overflow-y-auto">
              {workflows.map((wf) => (
                <div
                  key={wf.id}
                  onClick={() => selectWorkflow(wf)}
                  className={`p-3 cursor-pointer hover:bg-[var(--bg-subtle)] transition-colors ${selected?.id === wf.id ? 'bg-[#F0FDFA] border-l-2 border-l-[var(--accent-primary)]' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[11px] font-semibold text-[#18181B]">{wf.id} ({wf.patientId})</span>
                    <StatusBadge status={mapRiskToStatus(wf.status)} label={wf.status} />
                  </div>
                  <p className="text-xs text-[#52525B]">{wf.message}</p>
                </div>
              ))}
              {workflows.length === 0 && (
                <div className="p-4 text-xs text-[var(--text-muted)] text-center">Aucun workflow enregistré.</div>
              )}
            </div>
          </div>
        </SectionPanel>
      </div>

      <div className="lg:col-span-8">
        <SectionPanel title="Inspecteur de Triage" subtitle={selected ? `Workflow ${selected.id}` : 'Sélectionnez un workflow'}>
          {selected ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)] p-3">
                <div><span className="text-[var(--text-muted)]">Médecin assigné :</span> <strong className="text-[var(--text-primary)]">{selected.assignedDoctor}</strong></div>
                <div><span className="text-[var(--text-muted)]">Couverture CNAM (SOAP) :</span> <strong className="text-[var(--text-primary)]">{selected.soapResult?.droitsOuverts ? 'Droits Ouverts' : 'Vérifié'}</strong></div>
              </div>
              <table className="w-full text-xs text-left border border-[var(--border-hairline)]">
                <thead className="border-b border-[var(--border-hairline)]">
                  <tr>
                    <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Étape</th>
                    <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Service Cible</th>
                    <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Statut</th>
                    <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Détails</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {history.map((h) => (
                    <tr key={h.id} className="hover:bg-[var(--bg-subtle)]">
                      <td className="px-3 py-2 font-mono text-[11px] font-semibold text-[#0F766E]">{h.step}</td>
                      <td className="px-3 py-2 text-[#52525B]">{h.targetService}</td>
                      <td className="px-3 py-2"><StatusBadge status={h.status === 'SUCCESS' ? 'normal' : 'warning'} label={h.status} /></td>
                      <td className="px-3 py-2 text-[var(--text-muted)] break-all">{h.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-[var(--text-muted)] text-center pt-8">Sélectionnez un workflow à gauche pour consulter le détail des appels inter-services.</p>
          )}
        </SectionPanel>
      </div>
    </div>
  );
};
