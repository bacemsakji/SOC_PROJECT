import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { ShieldAlert, Play } from 'lucide-react';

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Urgences & Orchestration Multi-Protocoles</h2>
        <button
          onClick={triggerDemoEmergency}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium"
        >
          <Play className="w-4 h-4" /> Simuler une Urgence
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-600" /> Workflows d'Urgence
          </h3>
          {workflows.map((wf) => (
            <div
              key={wf.id}
              onClick={() => selectWorkflow(wf)}
              className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                selected?.id === wf.id ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex justify-between text-xs font-bold">
                <span>{wf.id} ({wf.patientId})</span>
                <span className="text-teal-700">{wf.status}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">{wf.message}</p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-4">Timeline d'Exécution (SOAP → REST → GraphQL)</h3>
          {selected ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 p-4 rounded-lg">
                <div><span className="text-slate-500">Médecin assigné :</span> <strong>{selected.assignedDoctor}</strong></div>
                <div><span className="text-slate-500">CNAM (SOAP) :</span> <strong>{selected.soapResult?.droitsOuverts ? 'Droits Ouverts' : 'Vérifié'}</strong></div>
              </div>
              <div className="space-y-2">
                {history.map((h) => (
                  <div key={h.id} className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg text-xs">
                    <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-800 font-bold">{h.step}</span>
                    <div>
                      <div className="font-semibold text-slate-800">{h.targetService} — {h.status}</div>
                      <div className="text-slate-500 mt-0.5 break-all">{h.details}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Sélectionnez un workflow pour voir sa timeline.</p>
          )}
        </div>
      </div>
    </div>
  );
};
