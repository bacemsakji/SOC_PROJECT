import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { MetricCell, SectionPanel, StatusBadge, mapRiskToStatus } from '../components/ui';

export const PatientPortalPage: React.FC = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [telemetry, setTelemetry] = useState<any[]>([]);

  useEffect(() => {
    const patientCode = user?.linkedIdentifier || 'PAT-1001';
    api.get('/api/appointments/patient/1').then((r) => setAppointments(r.data)).catch(() => {});
    api.get('/api/prescriptions/patient/1').then((r) => setPrescriptions(r.data)).catch(() => {});
    api.get(`/api/telemetry/recent/${patientCode}`).then((r) => setTelemetry(r.data)).catch(() => {});
  }, [user]);

  const latest = telemetry[telemetry.length - 1];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-md overflow-hidden bg-white">
        <MetricCell
          label="Fréquence Cardiaque"
          value={latest ? Math.round(latest.heart_rate) : '—'}
          unit="bpm"
          status={latest && (latest.heart_rate > 120 || latest.heart_rate < 50) ? 'critical' : 'normal'}
        />
        <MetricCell
          label="Saturation Oxygène (SpO2)"
          value={latest ? latest.oxygen_saturation.toFixed(1) : '—'}
          unit="%"
          status={latest && latest.oxygen_saturation < 92 ? 'critical' : 'normal'}
        />
        <MetricCell
          label="Tension Artérielle"
          value={latest ? latest.blood_pressure : '—'}
          unit="mmHg"
        />
        <MetricCell
          label="Température Corporelle"
          value={latest ? latest.body_temperature.toFixed(1) : '—'}
          unit="°C"
          status={latest && latest.body_temperature > 39 ? 'warning' : 'normal'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionPanel title="Mes Rendez-vous" subtitle={`Dossier de ${user?.fullName}`} noPadding>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs">
              <tr>
                <th className="px-4 py-2.5 font-medium">Date & Heure</th>
                <th className="px-4 py-2.5 font-medium">Motif</th>
                <th className="px-4 py-2.5 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 tabular-nums font-medium">{a.appointmentDateTime}</td>
                  <td className="px-4 py-3 text-slate-600">{a.reason}</td>
                  <td className="px-4 py-3"><StatusBadge status={mapRiskToStatus(a.status)} label={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </SectionPanel>

        <SectionPanel title="Mes Ordonnances Médicales" noPadding>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs">
              <tr>
                <th className="px-4 py-2.5 font-medium">Médicament</th>
                <th className="px-4 py-2.5 font-medium">Posologie</th>
                <th className="px-4 py-2.5 font-medium">Durée</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {prescriptions.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{p.medicationName} ({p.dosage})</td>
                  <td className="px-4 py-3 text-slate-600">{p.frequency}</td>
                  <td className="px-4 py-3 text-slate-600">{p.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </SectionPanel>
      </div>
    </div>
  );
};
