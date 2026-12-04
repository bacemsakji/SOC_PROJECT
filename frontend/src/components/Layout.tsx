import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Activity, Calendar, HeartPulse, LayoutDashboard, LogOut,
  Server, ShieldAlert, UserCheck, Users
} from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard, roles: ['ADMIN'] },
    { to: '/doctor', label: 'Dashboard Médecin', icon: Activity, roles: ['DOCTOR', 'ADMIN'] },
    { to: '/patients', label: 'Patients & Dossiers', icon: Users, roles: ['DOCTOR', 'ADMIN'] },
    { to: '/appointments', label: 'Rendez-vous', icon: Calendar, roles: ['DOCTOR', 'ADMIN', 'PATIENT'] },
    { to: '/monitoring', label: 'Télémétrie Temps Réel', icon: HeartPulse, roles: ['DOCTOR', 'ADMIN'] },
    { to: '/emergencies', label: 'Urgences & Orchestration', icon: ShieldAlert, roles: ['DOCTOR', 'ADMIN'] },
    { to: '/portal', label: 'Portail Patient', icon: UserCheck, roles: ['PATIENT', 'ADMIN'] },
    { to: '/architecture', label: 'Microservices & Santé', icon: Server, roles: ['ADMIN', 'DOCTOR'] },
  ].filter((item) => !user || item.roles.includes(user.role));

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <HeartPulse className="w-7 h-7 text-teal-400" />
            <div>
              <h1 className="font-bold text-base tracking-tight">Smart Healthcare</h1>
              <p className="text-xs text-slate-400">Hôpital Connecté (GINF)</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="text-xs text-slate-400 mb-2">
            Connecté : <span className="text-slate-200 font-medium">{user?.fullName}</span> ({user?.role})
          </div>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Déconnexion
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};
