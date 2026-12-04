import React, { useEffect, useState } from 'react';
import { api, graphqlQuery } from '../api/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Stethoscope, Calendar, ShieldAlert } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({ patients: 0, doctors: 0, appointments: 0, emergencies: 0 });
  const [departments, setDepartments] = useState<any[]>([]);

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
    });
  }, []);

  const cards = [
    { label: 'Total Patients', value: stats.patients, icon: Users, color: 'text-blue-600 bg-blue-50' },
    { label: 'Médecins', value: stats.doctors, icon: Stethoscope, color: 'text-teal-600 bg-teal-50' },
    { label: 'Rendez-vous', value: stats.appointments, icon: Calendar, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Urgences Orchestrées', value: stats.emergencies, icon: ShieldAlert, color: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Tableau de bord Administrateur</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className={`p-3 rounded-xl ${c.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-slate-500">{c.label}</p>
                <p className="text-2xl font-bold text-slate-900">{c.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Occupation des Départements (Lits)</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={departments}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="occupiedBeds" name="Lits occupés" fill="#0d9488" radius={[4, 4, 0, 0]} />
              <Bar dataKey="bedCapacity" name="Capacité totale" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
