import React, { useEffect, useState } from 'react';
import { graphqlQuery } from '../api/client';
import { SectionPanel, StatusBadge, mapRiskToStatus } from '../components/ui';

export const DoctorDashboard: React.FC = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');

  useEffect(() => {
    graphqlQuery(`
      query {
        patients { id patientCode fullName age department riskLevel currentTreatment }
        recentAlerts(limit: 12) { id patientId type severity message timestamp status }
      }
    `).then((data) => {
      setPatients(data.patients || []);
      setAlerts(data.recentAlerts || []);
    }).catch(() => {});
  }, []);

  const departments = Array.from(new Set(patients.map((p) => p.department)));
  const criticalCount = patients.filter((p) => p.riskLevel === 'CRITICAL' || p.riskLevel === 'HIGH').length;
  const activeAlerts = alerts.filter((a) => a.status === 'ACTIVE').length;

  const filtered = patients.filter((p) =>
    (!deptFilter || p.department === deptFilter) &&
    (p.fullName.toLowerCase().includes(search.toLowerCase()) ||
     p.patientCode.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Typographic KPI header directly on canvas — differentiated primary metric */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 border-y border-[var(--border-hairline)] border-t-0 border-b-0 py-4">
        <div className="lg:col-span-2 border-r border-[var(--border-hairline)] pl-5 pt-4 pb-4 bg-[var(--bg-subtle)]">
          <div className="font-label text-[#71717A]">Risque élevé / critique</div>
          <div className="text-3xl font-bold text-[#B91C1C] tabular-nums mt-1 leading-tight">{criticalCount}</div>
        </div>
        <div className="border-r border-[var(--border-hairline)] pl-5 pt-4 pb-4">
          <div className="font-label text-[#71717A]">Patients suivis</div>
          <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{patients.length}</div>
        </div>
        <div className="border-r border-[var(--border-hairline)] pl-5 pt-4 pb-4">
          <div className="font-label text-[#71717A]">Alertes actives</div>
          <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{activeAlerts}</div>
        </div>
        <div className="pl-5 pt-4 pb-4">
          <div className="font-label text-[#71717A]">Départements</div>
          <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{departments.length}</div>
        </div>
      </div>

      <SectionPanel
        title="Liste des Patients (GraphQL)"
        subtitle={`${filtered.length} sur ${patients.length} patients`}
        actions={
          <div className="flex items-center gap-2">
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="text-xs border border-[var(--border-hairline)] rounded px-2 py-1.5 bg-[var(--bg-surface)]"
            >
              <option value="">Tous départements</option>
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <input
              type="text"
              placeholder="Filtrer par nom ou code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="text-xs border border-[var(--border-hairline)] rounded px-2.5 py-1.5 w-48 focus:border-[#0F766E] outline-none bg-[var(--bg-surface)]"
            />
          </div>
        }
      >
        <div className="overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-[var(--border-hairline)]">
              <tr>
                <th className="px-4 py-3 font-label text-[var(--text-muted)]">Code</th>
                <th className="px-4 py-3 font-label text-[var(--text-muted)]">Patient</th>
                <th className="px-4 py-3 font-label text-[var(--text-muted)]">Âge</th>
                <th className="px-4 py-3 font-label text-[var(--text-muted)]">Service</th>
                <th className="px-4 py-3 font-label text-[var(--text-muted)]">Traitement en cours</th>
                <th className="px-4 py-3 font-label text-[var(--text-muted)]">Risque</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--bg-subtle)]">
                  <td className="px-4 py-2.5 font-mono text-[11px] text-[#52525B]">{p.patientCode}</td>
                  <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">{p.fullName}</td>
                  <td className="px-4 py-2.5 tabular-nums text-[#52525B]">{p.age} ans</td>
                  <td className="px-4 py-2.5 text-[#52525B]">{p.department}</td>
                  <td className="px-4 py-2.5 text-[#52525B]">{p.currentTreatment}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={mapRiskToStatus(p.riskLevel)} label={p.riskLevel} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionPanel>

      <SectionPanel title="Alertes Cliniques Récentes">
        <div className="divide-y divide-[var(--border-hairline)] max-h-[420px] overflow-y-auto">
          {alerts.length === 0 ? (
            <div className="p-4 text-xs text-[var(--text-muted)]">Aucune alerte récente.</div>
          ) : (
            alerts.map((a) => (
              <div key={a.id} className="p-3 hover:bg-[var(--bg-subtle)]">
                <div className="flex items-center justify-between mb-1">
                  <StatusBadge status={mapRiskToStatus(a.severity)} label={a.severity} />
                  <span className="text-[11px] text-[var(--text-muted)]">{a.status}</span>
                </div>
                <p className="text-xs text-[var(--text-primary)]">{a.message}</p>
              </div>
            ))
          )}
        </div>
      </SectionPanel>
    </div>
  );
};
