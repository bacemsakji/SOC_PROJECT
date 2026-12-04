import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HeartPulse } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('doctor@smarthealth.tn');
  const [password, setPassword] = useState('Doctor123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'DOCTOR') navigate('/doctor');
      else navigate('/portal');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Identifiants invalides');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (e: string, p: string) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col justify-center items-center p-6">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-md shadow-sm">
        <div className="px-6 py-5 border-b border-emerald-900 bg-[#064e3b] flex items-center gap-3 rounded-t-md">
          <HeartPulse className="w-6 h-6 text-emerald-300 shrink-0" />
          <div>
            <h1 className="text-base font-semibold text-white">Smart Healthcare HIS</h1>
            <p className="text-xs text-emerald-200">Système d'Information Hospitalier • CHU Connecté</p>
          </div>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Adresse email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 outline-none"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#064e3b] hover:bg-emerald-800 text-white text-sm font-medium rounded transition-colors"
            >
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-600 space-y-2">
            <div className="font-semibold text-slate-800">Comptes de démonstration (cliquer pour remplir) :</div>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" onClick={() => fillDemo('admin@smarthealth.tn', 'Admin123!')} className="px-2.5 py-1.5 border border-slate-200 rounded hover:bg-slate-50 text-left">
                <div className="font-semibold text-slate-800">Admin</div>
                <div className="text-[11px] text-slate-500 truncate">admin@...</div>
              </button>
              <button type="button" onClick={() => fillDemo('doctor@smarthealth.tn', 'Doctor123!')} className="px-2.5 py-1.5 border border-slate-200 rounded hover:bg-slate-50 text-left">
                <div className="font-semibold text-slate-800">Médecin</div>
                <div className="text-[11px] text-slate-500 truncate">doctor@...</div>
              </button>
              <button type="button" onClick={() => fillDemo('patient@smarthealth.tn', 'Patient123!')} className="px-2.5 py-1.5 border border-slate-200 rounded hover:bg-slate-50 text-left">
                <div className="font-semibold text-slate-800">Patient</div>
                <div className="text-[11px] text-slate-500 truncate">patient@...</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
