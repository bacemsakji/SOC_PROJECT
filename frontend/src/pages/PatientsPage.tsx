import React, { useEffect, useState } from 'react';
import { api, soapVerifyCNAM } from '../api/client';
import { ShieldCheck } from 'lucide-react';

export const PatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [cnamResult, setCnamResult] = useState<string>('');

  useEffect(() => {
    api.get('/api/patients').then((res) => setPatients(res.data.content || [])).catch(() => {});
  }, []);

  const verifyCnam = async (patientCode: string) => {
    setCnamResult('Vérification SOAP en cours...');
    try {
      const xml = await soapVerifyCNAM(patientCode, 'CNAM-TN-2026-001', 'ACT-URG-99');
      const match = String(xml).match(/<[^>]*droitsOuverts[^>]*>(.*?)<\/[^>]*droitsOuverts>/);
      const taux = String(xml).match(/<[^>]*tauxRemboursement[^>]*>(.*?)<\/[^>]*tauxRemboursement>/);
      setCnamResult(
        match?.[1] === 'true'
          ? `Droits CNAM ouverts (Simulé) — Taux: ${taux?.[1] || '80'}%`
          : 'Droits non ouverts ou code vignette invalide (Simulé)'
      );
    } catch {
      setCnamResult('Erreur lors de l’appel SOAP');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Gestion des Patients (REST + SOAP CNAM)</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Nom Complet</th>
                <th className="px-4 py-3">Département</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{p.patientCode}</td>
                  <td className="px-4 py-3 font-medium">{p.fullName}</td>
                  <td className="px-4 py-3">{p.department}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => { setSelected(p); setCnamResult(''); }}
                      className="text-teal-600 hover:underline font-medium"
                    >
                      Détails
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Profil Patient</h3>
          {selected ? (
            <div className="space-y-3 text-sm">
              <p><span className="text-slate-500">Nom :</span> <strong>{selected.fullName}</strong></p>
              <p><span className="text-slate-500">Âge / Sexe :</span> {selected.age} ans ({selected.gender})</p>
              <p><span className="text-slate-500">Adresse :</span> {selected.address}</p>
              <p><span className="text-slate-500">Contact urgence :</span> {selected.emergencyContactName} ({selected.emergencyContactPhone})</p>
              <button
                onClick={() => verifyCnam(selected.patientCode)}
                className="mt-3 w-full flex items-center justify-center gap-2 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
              >
                <ShieldCheck className="w-4 h-4" /> Vérifier Droits CNAM (SOAP)
              </button>
              {cnamResult && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800">
                  {cnamResult}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500">Sélectionnez un patient pour voir son dossier.</p>
          )}
        </div>
      </div>
    </div>
  );
};
