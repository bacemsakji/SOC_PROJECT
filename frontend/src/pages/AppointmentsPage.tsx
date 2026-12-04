import React, { useEffect, useState } from 'react';
import { api } from '../api/client';

export const AppointmentsPage: React.FC = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [doctorId, setDoctorId] = useState(1);
  const [dateTime, setDateTime] = useState('2026-12-10T10:00');
  const [reason, setReason] = useState('Consultation de suivi');
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get('/api/appointments').then((r) => setAppointments(r.data)).catch(() => {});
    api.get('/api/doctors').then((r) => setDoctors(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const createAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/api/appointments', { patientId: 1, doctorId, appointmentDateTime: dateTime, reason });
      setMsg('Rendez-vous créé avec succès.');
      load();
    } catch (err: any) {
      setMsg(err.response?.data?.message || 'Erreur (créneau peut-être déjà réservé)');
    }
  };

  const cancelAppointment = async (id: number) => {
    await api.delete(`/api/appointments/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Gestion des Rendez-vous (REST)</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={createAppointment} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-semibold text-slate-900">Nouveau Rendez-vous</h3>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Médecin</label>
            <select value={doctorId} onChange={(e) => setDoctorId(Number(e.target.value))} className="w-full border rounded-lg p-2 text-sm">
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName} ({d.specialty})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Date & Heure</label>
            <input type="text" value={dateTime} onChange={(e) => setDateTime(e.target.value)} className="w-full border rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Motif</label>
            <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} className="w-full border rounded-lg p-2 text-sm" />
          </div>
          <button type="submit" className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium">
            Réserver
          </button>
          {msg && <p className="text-xs text-teal-700 bg-teal-50 p-2 rounded">{msg}</p>}
        </form>

        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Motif</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">{a.appointmentDateTime}</td>
                  <td className="px-4 py-3">{a.type}</td>
                  <td className="px-4 py-3">{a.reason}</td>
                  <td className="px-4 py-3 font-medium">{a.status}</td>
                  <td className="px-4 py-3">
                    {a.status !== 'CANCELLED' && (
                      <button onClick={() => cancelAppointment(a.id)} className="text-red-600 hover:underline text-xs">
                        Annuler
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
