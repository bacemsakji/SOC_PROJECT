import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export const PatientPortalPage: React.FC = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);

  useEffect(() => {
    api.get('/api/appointments/patient/1').then((r) => setAppointments(r.data)).catch(() => {});
    api.get('/api/prescriptions/patient/1').then((r) => setPrescriptions(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Portail Patient — {user?.fullName}</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-4">Mes Rendez-vous</h3>
          <div className="space-y-3">
            {appointments.map((a) => (
              <div key={a.id} className="p-3 border rounded-lg text-sm flex justify-between">
                <span>{a.appointmentDateTime} — {a.reason}</span>
                <span className="font-semibold text-teal-700">{a.status}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-4">Mes Ordonnances</h3>
          <div className="space-y-3">
            {prescriptions.map((p) => (
              <div key={p.id} className="p-3 border rounded-lg text-sm">
                <div className="font-semibold">{p.medicationName} ({p.dosage})</div>
                <div className="text-slate-500 text-xs">{p.frequency} — {p.duration}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
