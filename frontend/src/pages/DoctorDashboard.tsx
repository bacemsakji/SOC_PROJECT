import React, { useEffect, useState } from 'react';
import { graphqlQuery } from '../api/client';
import { AlertTriangle, HeartPulse, UserCheck } from 'lucide-react';

export const DoctorDashboard: React.FC = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    graphqlQuery(`
      query {
        patients { id patientCode fullName age department riskLevel currentTreatment }
        recentAlerts(limit: 10) { id patientId type severity message timestamp status }
      }
    `).then((data) => {
      setPatients(data.patients || []);
      setAlerts(data.recentAlerts || []);
    }).catch(() => {});
  }, []);

  const filtered = patients.filter((p) =>
    p.fullName.toLowerCase().includes(search.toLowerCase()) ||
    p.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Dashboard Médecin (GraphQL)</h2>
        <input
          type="text"
          placeholder="Rechercher patient ou département..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg text-sm w-72 focus:ring-2 focus:ring-teal-500 outline-none"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-teal-600" /> Patients suivis
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Département</th>
                  <th className="px-4 py-3">Traitement</th>
                  <th className="px-4 py-3">Risque</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{p.fullName} ({p.age} ans)</td>
                    <td className="px-4 py-3 text-slate-600">{p.department}</td>
                    <td className="px-4 py-3 text-slate-600">{p.currentTreatment}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        p.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                        p.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                        'bg-emerald-100 text-emerald-700'
                      }`}>{p.riskLevel}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" /> Alertes Récentes
          </h3>
          <div className="space-y-3">
            {alerts.map((a) => (
              <div key={a.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                <div className="flex items-center justify-between text-xs font-semibold mb-1">
                  <span className={a.severity === 'CRITICAL' ? 'text-red-600' : 'text-amber-600'}>{a.severity}</span>
                  <span className="text-slate-400">{a.status}</span>
                </div>
                <p className="text-sm text-slate-800">{a.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
