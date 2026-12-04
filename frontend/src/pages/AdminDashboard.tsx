import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { SectionPanel, StatusBadge, mapRiskToStatus } from '../components/ui';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({ patients: 0, doctors: 0, appointments: 0, emergencies: 0 });
  const [departments, setDepartments] = useState<any[]>([]);
  const [workflows, setWorkflows] = useState<any[]>([]);

  useEffect(() => {
    Promise.allSettled([
      api.get('/api/patients'),
      api.get('/api/doctors'),
      api.get('/api/appointments'),
      api.get('/api/workflows'),
      api.get('/api/departments'),
    ]).then(([p, d, a, w, dep]) => {
      setStats({
        patients: p.status === 'fulfilled' ? (p.value.data.totalElements ?? p.value.data.content?.length ?? 0) : 0,
        doctors: d.status === 'fulfilled' ? d.value.data.length : 0,
        appointments: a.status === 'fulfilled' ? a.value.data.length : 0,
        emergencies: w.status === 'fulfilled' ? w.value.data.length : 0,
      });
      if (dep.status === 'fulfilled') setDepartments(dep.value.data);
      if (w.status === 'fulfilled') setWorkflows(w.value.data.slice(0, 6));
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Typographic KPI header directly on canvas — differentiated primary metric */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 border-y border-[var(--border-hairline)] border-t-0 border-b-0 py-4">
        <div className="lg:col-span-2 border-r border-[var(--border-hairline)] pl-5 pt-4 pb-4 bg-[var(--bg-subtle)]">
          <div className="font-label text-[#71717A]">Urgences orchestrées</div>
          <div className="text-3xl font-bold text-[var(--text-primary)] tabular-nums mt-1 leading-tight">{stats.emergencies}</div>
        </div>
        <div className="border-r border-[var(--border-hairline)] pl-5 pt-4 pb-4">
          <div className="font-label text-[#71717A]">Patients enregistrés</div>
          <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.patients}</div>
        </div>
        <div className="border-r border-[var(--border-hairline)] pl-5 pt-4 pb-4">
          <div className="font-label text-[#71717A]">Médecins disponibles</div>
          <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.doctors}</div>
        </div>
        <div className="pl-5 pt-4 pb-4">
          <div className="font-label text-[#71717A]">Rendez-vous planifiés</div>
          <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.appointments}</div>
        </div>
      </div>

      <SectionPanel title="Occupation des Services Hospitaliers" subtitle="Lits occupés vs capacité totale par département">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={departments} barSize={24}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DD" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#71717A' }} />
              <YAxis tick={{ fontSize: 11, fill: '#71717A' }} />
              <Tooltip contentStyle={{ fontSize: '12px', borderColor: '#E4E2DD' }} />
              <Bar dataKey="occupiedBeds" name="Lits occupés" fill="#0F766E" radius={[2, 2, 0, 0]} />
              <Bar dataKey="bedCapacity" name="Capacité" fill="#E4E2DD" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SectionPanel>

      <SectionPanel title="File d'Attente Opérationnelle" subtitle="Derniers workflows déclenchés">
        <div className="overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-[var(--border-hairline)]">
              <tr>
                <th className="px-3 py-3 font-label text-[var(--text-muted)]">ID</th>
                <th className="px-3 py-3 font-label text-[var(--text-muted)]">Patient</th>
                <th className="px-3 py-3 font-label text-[var(--text-muted)]">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {workflows.length === 0 ? (
                <tr><td colSpan={3} className="px-3 py-4 text-[var(--text-muted)] text-center">Aucune urgence enregistrée</td></tr>
              ) : (
                workflows.map((w) => (
                  <tr key={w.id} className="hover:bg-[var(--bg-subtle)]">
                    <td className="px-3 py-2.5 font-mono text-[11px]">{w.id}</td>
                    <td className="px-3 py-2.5">{w.patientId}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={mapRiskToStatus(w.status)} label={w.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionPanel>
    </div>
  );
};
