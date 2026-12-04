import React, { useEffect, useState } from 'react';
import { api, soapVerifyCNAM } from '../api/client';
import { SectionPanel, StatusBadge } from '../components/ui';

export const PatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const [cnamResult, setCnamResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    api.get('/api/patients').then((res) => setPatients(res.data.content || [])).catch(() => {});
  }, []);

  const verifyCnam = async (patientCode: string) => {
    setCnamResult({ ok: true, text: 'Vérification SOAP en cours...' });
    try {
      const xml = await soapVerifyCNAM(patientCode, 'CNAM-TN-2026-001', 'ACT-URG-99');
      const match = String(xml).match(/<[^>]*droitsOuverts[^>]*>(.*?)<\/[^>]*droitsOuverts>/);
      const taux = String(xml).match(/<[^>]*tauxRemboursement[^>]*>(.*?)<\/[^>]*tauxRemboursement>/);
      const open = match?.[1] === 'true';
      setCnamResult({
        ok: open,
        text: open
          ? `Droits CNAM ouverts (Simulé) — Taux : ${taux?.[1] || '80'}%`
          : 'Droits non ouverts ou vignette invalide (Simulé)',
      });
    } catch {
      setCnamResult({ ok: false, text: 'Erreur lors de l’appel SOAP' });
    }
  };

  const filtered = patients.filter((p) =>
    p.fullName.toLowerCase().includes(search.toLowerCase()) ||
    p.patientCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5">
        <SectionPanel title="Répertoire des Patients (REST)" noPadding>
          <div className="border border-[var(--border-hairline)] overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-[var(--border-hairline)]">
                <tr>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Code</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Nom Complet</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Âge</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Département</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => { setSelected(p); setCnamResult(null); }}
                    className={`cursor-pointer hover:bg-[var(--bg-subtle)] transition-colors ${selected?.id === p.id ? 'bg-[#F0FDFA] border-l-2 border-l-[var(--accent-primary)]' : ''}`}
                  >
                    <td className="px-4 py-2.5 font-mono text-[11px] text-[#52525B]">{p.patientCode}</td>
                    <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">{p.fullName}</td>
                    <td className="px-4 py-2.5 tabular-nums text-[#52525B]">{p.age} ans</td>
                    <td className="px-4 py-2.5 text-[#52525B]">{p.department}</td>
                    <td className="px-4 py-2.5 text-right">
                      <span className="text-[#0F766E] font-medium hover:bg-[#F0FDFA] hover:rounded px-1 py-0.5">Consulter</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionPanel>
      </div>

      <div className="lg:col-span-7">
        <SectionPanel title="Dossier & Couverture CNAM" subtitle={selected ? selected.patientCode : 'Aucun patient sélectionné'}>
          {selected ? (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-y-2 border-b border-[var(--border-hairline)] pb-3">
                <span className="text-[var(--text-muted)]">Nom complet</span><span className="font-medium text-[var(--text-primary)]">{selected.fullName}</span>
                <span className="text-[var(--text-muted)]">Âge / Sexe</span><span className="tabular-nums text-[#52525B]">{selected.age} ans ({selected.gender})</span>
                <span className="text-[var(--text-muted)]">Groupe sanguin</span><span className="font-medium">{selected.bloodType || '—'}</span>
                <span className="text-[var(--text-muted)]">Adresse</span><span>{selected.address}</span>
                <span className="text-[var(--text-muted)]">Contact urgence</span><span>{selected.emergencyContactName} ({selected.emergencyContactPhone})</span>
              </div>

              <button
                onClick={() => verifyCnam(selected.patientCode)}
                className="w-full py-2 bg-[var(--accent-primary)] text-white text-xs font-medium rounded hover:bg-teal-700 transition-colors"
              >
                Vérifier Droits CNAM (SOAP)
              </button>

              {cnamResult && (
                <div className="pt-1">
                  <StatusBadge status={cnamResult.ok ? 'normal' : 'warning'} label={cnamResult.text} />
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">Sélectionnez un patient dans le répertoire pour afficher son dossier.</p>
          )}
        </SectionPanel>
      </div>
    </div>
  );
};
