import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { ConfirmDialog, SectionPanel, StatusBadge, mapRiskToStatus } from '../components/ui';

export const AppointmentsPage: React.FC = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [doctorId, setDoctorId] = useState(1);
  const [dateTime, setDateTime] = useState('2026-12-10T10:00');
  const [reason, setReason] = useState('Consultation de suivi');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [cancelId, setCancelId] = useState<number | null>(null);
  const [selected, setSelected] = useState<any | null>(null);

  const load = () => {
    api.get('/api/appointments').then((r) => setAppointments(r.data)).catch(() => {});
    api.get('/api/doctors').then((r) => setDoctors(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const createAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await api.post('/api/appointments', { patientId: 1, doctorId, appointmentDateTime: dateTime, reason });
      setFeedback({ ok: true, text: 'Rendez-vous enregistré.' });
      load();
    } catch (err: any) {
      setFeedback({ ok: false, text: err.response?.data?.message || 'Créneau indisponible (double-booking).' });
    }
  };

  const confirmCancel = async () => {
    if (cancelId === null) return;
    await api.delete(`/api/appointments/${cancelId}`);
    setCancelId(null);
    setSelected(null);
    load();
  };

  return (
    <div className="space-y-6">
      {/* Compact create form — full-width workspace */}
      <SectionPanel title="Planifier un Rendez-vous" subtitle="Vérification automatique de disponibilité" noPadding>
        <form onSubmit={createAppointment} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-1.5">Médecin</label>
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(Number(e.target.value))}
                className="w-full border border-[var(--border-hairline)] rounded px-2.5 py-1.5 bg-[var(--bg-surface)]"
              >
                {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName} — {d.specialty}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-1.5">Date et heure (ISO)</label>
              <input
                type="text"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="w-full border border-[var(--border-hairline)] rounded px-2.5 py-1.5 bg-[var(--bg-surface)]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-1.5">Motif clinique</label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full border border-[var(--border-hairline)] rounded px-2.5 py-1.5 bg-[var(--bg-surface)]"
              />
            </div>
            <div className="md:col-span-1 flex items-end">
              <button type="submit" className="w-full py-2.5 bg-[var(--accent-primary)] text-white text-xs font-medium rounded hover:bg-teal-700 transition-colors">
                Confirmer
              </button>
            </div>
          </div>
          {feedback && (
            <div className={`p-2.5 rounded border text-[11px] ${
              feedback.ok ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-red-50 border-red-100 text-red-800'
            }`}>
              {feedback.text}
            </div>
          )}
        </form>
      </SectionPanel>

      {/* Master-detail split: registry | inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <SectionPanel title="Registre des Rendez-vous" noPadding>
            <div className="border border-[var(--border-hairline)] overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-[var(--border-hairline)]">
                  <tr>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Date &amp; Heure</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Type</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Motif</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Statut</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {appointments.map((a) => (
                    <tr
                      key={a.id}
                      onClick={() => setSelected(a)}
                      className={`cursor-pointer hover:bg-[var(--bg-subtle)] transition-colors ${selected?.id === a.id ? 'bg-[#F0FDFA] border-l-2 border-l-[var(--accent-primary)]' : ''}`}
                    >
                      <td className="px-4 py-2.5 tabular-nums font-medium text-[#52525B]">{a.appointmentDateTime}</td>
                      <td className="px-4 py-2.5 text-[#52525B]">{a.type}</td>
                      <td className="px-4 py-2.5 text-[#52525B]">{a.reason}</td>
                      <td className="px-4 py-2.5"><StatusBadge status={mapRiskToStatus(a.status)} label={a.status} /></td>
                      <td className="px-4 py-2.5 text-right">
                        {a.status !== 'CANCELLED' && (
                          <button onClick={() => setCancelId(a.id)} className="text-[#B91C1C] hover:underline font-medium text-[11px]">
                            Annuler
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionPanel>
        </div>

        <div className="lg:col-span-6">
          <SectionPanel title="Inspecteur de Rendez-vous" subtitle={selected ? `${selected.appointmentDateTime}` : 'Aucun rendez-vous sélectionné'}>
            {selected ? (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-y-2 border-b border-[var(--border-hairline)] pb-3">
                  <span className="text-[var(--text-muted)]">Médecin</span><span className="font-medium text-[var(--text-primary)]">{selected.doctorId}</span>
                  <span className="text-[var(--text-muted)]">Date &amp; heure</span><span className="text-[#52525B]">{selected.appointmentDateTime}</span>
                  <span className="text-[var(--text-muted)]">Motif</span><span className="text-[#52525B]">{selected.reason}</span>
                  <span className="text-[var(--text-muted)]">Statut</span><span className="font-medium">{selected.status}</span>
                </div>
                <button
                  onClick={() => setCancelId(selected.id)}
                  disabled={selected.status === 'CANCELLED'}
                  className="w-full py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded transition-colors disabled:opacity-50 disabled:pointer-events-none"
                >
                  Annuler le rendez-vous
                </button>
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)] text-center pt-8">Sélectionnez un rendez-vous dans le registre pour en consulter le détail.</p>
            )}
          </SectionPanel>
        </div>
      </div>

      <ConfirmDialog
        open={cancelId !== null}
        title="Annuler le rendez-vous"
        message="Voulez-vous vraiment annuler ce rendez-vous ? Le créneau sera libéré."
        confirmLabel="Annuler le RDV"
        onConfirm={confirmCancel}
        onCancel={() => setCancelId(null)}
      />
    </div>
  );
};
