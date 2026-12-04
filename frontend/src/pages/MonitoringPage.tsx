import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { MetricCell, SectionPanel, StatusBadge } from '../components/ui';

export const MonitoringPage: React.FC = () => {
  const { user } = useAuth();
  const isPatient = user?.role === 'PATIENT';
  const [patientId, setPatientId] = useState(() => user?.linkedIdentifier || 'PAT-1001');
  const [telemetry, setTelemetry] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [wsConnected, setWsConnected] = useState(false);

  const fetchTelemetry = () => {
    api.get(`/api/telemetry/recent/${patientId}`).then((r) => setTelemetry(r.data)).catch(() => {});
    api.get('/api/telemetry/alerts').then((r) => {
      const list = r.data || [];
      setAlerts(isPatient ? list.filter((a: any) => a.patient_id === patientId) : list);
    }).catch(() => {});
  };

  useEffect(() => {
    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 4000);

    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${wsProtocol}//${window.location.host}/ws/alerts`);
    ws.onopen = () => setWsConnected(true);
    ws.onclose = () => setWsConnected(false);
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'ALERT') {
        if (!isPatient || msg.data?.patient_id === patientId) {
          setAlerts((prev) => [msg.data, ...prev].slice(0, 20));
        }
      }
    };

    return () => {
      clearInterval(interval);
      ws.close();
    };
  }, [patientId, isPatient]);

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <SectionPanel
            title="Courbe de Télémétrie Clinique (gRPC → WebSocket)"
            actions={
              <div className="flex items-center gap-2">
                <StatusBadge status={wsConnected ? 'normal' : 'neutral'} label={wsConnected ? 'WS Connecté' : 'Polling HTTP'} />
                {!isPatient && (
                  <select
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                  >
                    <option value="PAT-1001">PAT-1001 — Youssef Ben Ali</option>
                    <option value="PAT-1002">PAT-1002 — Amira Trabelsi</option>
                    <option value="PAT-1003">PAT-1003 — Mehdi Gharbi</option>
                  </select>
                )}
              </div>
            }
          >
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={telemetry}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="timestamp" tick={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '4px', borderColor: '#cbd5e1' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="heart_rate" name="FC (bpm)" stroke="#0f766e" strokeWidth={1.75} dot={false} />
                  <Line type="monotone" dataKey="oxygen_saturation" name="SpO2 (%)" stroke="#1d4ed8" strokeWidth={1.75} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </SectionPanel>
        </div>

        <SectionPanel title="Journal des Alertes IoT" noPadding>
          <div className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto">
            {alerts.length === 0 ? (
              <div className="p-4 text-xs text-slate-500">Aucune anomalie détectée.</div>
            ) : (
              alerts.map((a, i) => (
                <div key={i} className="p-3 hover:bg-slate-50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[11px] font-semibold text-slate-700">{a.patient_id}</span>
                    <StatusBadge status={a.severity === 'CRITICAL' ? 'critical' : 'warning'} label={a.severity} />
                  </div>
                  <p className="text-xs text-slate-700">{a.message}</p>
                </div>
              ))
            )}
          </div>
        </SectionPanel>
      </div>
    </div>
  );
};
