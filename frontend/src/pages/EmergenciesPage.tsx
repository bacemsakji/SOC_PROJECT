import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { SectionPanel, StatusBadge, mapRiskToStatus } from '../components/ui';

function formatClinicalStep(step: string, details: string): string {
  try {
    const data = JSON.parse(details);
    if (step === 'VERIFYING_INSURANCE') {
      return data.droitsOuverts
        ? `Droits CNAM ouverts (${data.tauxRemboursement}% — ${data.regime})`
        : 'Droits CNAM non vérifiés';
    }
    if (step === 'DISPATCHING_RESPONSE') {
      return `Intervention planifiée pour ${data.patientName || 'le patient'} (${data.address || 'Domicile'}) — Médecin : ${data.assignedDoctor}`;
    }
    if (step === 'CONSOLIDATING_DATA') {
      return 'Dossier patient mis à jour (niveau de risque CRITIQUE et alerte enregistrée)';
    }
  } catch {
    // plain text details
  }
  return details;
}

export const EmergenciesPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <SectionPanel
        title="Urgences & Interventions"
        noPadding
        actions={
          <button
            onClick={triggerDemoEmergency}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-medium"
          >
            Simuler Urgence
          </button>
        }
      >
        <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
          {workflows.map((wf) => (
            <div
              key={wf.id}
              onClick={() => selectWorkflow(wf)}
              className={`p-3.5 cursor-pointer hover:bg-slate-50 ${selected?.id === wf.id ? 'bg-emerald-50/60' : ''}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-xs font-semibold text-slate-800">{wf.id} ({wf.patientId})</span>
                <StatusBadge status={mapRiskToStatus(wf.status)} label={wf.status} />
              </div>
              <p className="text-sm text-slate-600">{wf.message}</p>
            </div>
          ))}
        </div>
      </SectionPanel>

      <div className="lg:col-span-2">
        <SectionPanel title="Suivi de Prise en Charge" subtitle={selected ? `Dossier ${selected.id}` : 'Sélectionnez une urgence'}>
          {selected ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 border border-slate-200 p-3.5 rounded">
                <div><span className="text-slate-500">Médecin assigné :</span> <strong className="text-slate-900">{selected.assignedDoctor}</strong></div>
                <div><span className="text-slate-500">Couverture CNAM :</span> <strong className="text-slate-900">{selected.soapResult?.droitsOuverts ? 'Droits Ouverts' : 'Vérifié'}</strong></div>
              </div>
              <table className="w-full text-sm text-left border border-slate-200">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs">
                  <tr>
                    <th className="px-3.5 py-2.5 font-medium">Étape</th>
                    {isAdmin && <th className="px-3.5 py-2.5 font-medium">Service</th>}
                    <th className="px-3.5 py-2.5 font-medium">Statut</th>
                    <th className="px-3.5 py-2.5 font-medium">Résumé</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((h) => (
                    <tr key={h.id}>
                      <td className="px-3.5 py-2.5 font-mono text-xs font-semibold text-emerald-800">{h.step}</td>
                      {isAdmin && <td className="px-3.5 py-2.5 text-xs text-slate-600">{h.targetService}</td>}
                      <td className="px-3.5 py-2.5"><StatusBadge status={h.status === 'SUCCESS' ? 'normal' : 'warning'} label={h.status} /></td>
                      <td className="px-3.5 py-2.5 text-slate-700">
                        {isAdmin ? h.details : formatClinicalStep(h.step, h.details)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Sélectionnez une urgence à gauche pour consulter le suivi de prise en charge.</p>
          )}
        </SectionPanel>
      </div>
    </div>
  );
};
