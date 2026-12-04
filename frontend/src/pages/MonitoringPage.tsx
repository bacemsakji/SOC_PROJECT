import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Activity, Wifi } from 'lucide-react';

export const MonitoringPage: React.FC = () => {
  const [patientId, setPatientId] = useState('PAT-1001');
  const [telemetry, setTelemetry] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [wsConnected, setWsConnected] = useState(false);

  const fetchTelemetry = () => {
    api.get(`/api/telemetry/recent/${patientId}`).then((r) => setTelemetry(r.data)).catch(() => {});
    api.get('/api/telemetry/alerts').then((r) => setAlerts(r.data)).catch(() => {});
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
        setAlerts((prev) => [msg.data, ...prev].slice(0, 20));
      }
    };

    return () => {
      clearInterval(interval);
      ws.close();
    };
  }, [patientId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Télémétrie Temps Réel (gRPC → WebSocket)</h2>
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${
            wsConnected ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
          }`}>
            <Wifi className="w-3.5 h-3.5" /> {wsConnected ? 'WebSocket Connecté' : 'Polling HTTP'}
          </span>
          <select value={patientId} onChange={(e) => setPatientId(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm">
            <option value="PAT-1001">PAT-1001 — Youssef Ben Ali</option>
            <option value="PAT-1002">PAT-1002 — Amira Trabelsi</option>
            <option value="PAT-1003">PAT-1003 — Mehdi Gharbi</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-600" /> Fréquence Cardiaque (bpm) & SpO2 (%)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetry}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="timestamp" tick={false} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="heart_rate" name="FC (bpm)" stroke="#0d9488" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="oxygen_saturation" name="SpO2 (%)" stroke="#2563eb" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-4">Flux d'Alertes IoT</h3>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {alerts.length === 0 ? (
              <p className="text-sm text-slate-500">Aucune alerte récente.</p>
            ) : (
              alerts.map((a, i) => (
                <div key={i} className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs">
                  <div className="font-bold text-red-700">{a.patient_id} — {a.severity}</div>
                  <div className="text-slate-700 mt-0.5">{a.message}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
