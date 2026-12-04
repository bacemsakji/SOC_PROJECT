import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Activity, Bell, Calendar, ChevronRight, HeartPulse,
  LayoutDashboard, LogOut, Server, ShieldAlert, UserCheck, Users
} from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  roles: string[];
  group: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/admin', label: 'Administration', icon: LayoutDashboard, roles: ['ADMIN'], group: 'Pilotage' },
  { to: '/doctor', label: 'Poste Médecin', icon: Activity, roles: ['DOCTOR', 'ADMIN'], group: 'Clinique' },
  { to: '/patients', label: 'Dossiers Patients', icon: Users, roles: ['DOCTOR', 'ADMIN'], group: 'Clinique' },
  { to: '/appointments', label: 'Rendez-vous', icon: Calendar, roles: ['DOCTOR', 'ADMIN', 'PATIENT'], group: 'Clinique' },
  { to: '/monitoring', label: 'Télémétrie IoT', icon: HeartPulse, roles: ['DOCTOR', 'ADMIN', 'PATIENT'], group: 'Surveillance' },
  { to: '/emergencies', label: 'Urgences & Workflows', icon: ShieldAlert, roles: ['DOCTOR', 'ADMIN'], group: 'Surveillance' },
  { to: '/portal', label: 'Portail Patient', icon: UserCheck, roles: ['PATIENT', 'ADMIN'], group: 'Patient' },
  { to: '/architecture', label: 'État des Services', icon: Server, roles: ['ADMIN', 'DOCTOR'], group: 'Système' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const visibleItems = NAV_ITEMS.filter((item) => !user || item.roles.includes(user.role));
  const groups = Array.from(new Set(visibleItems.map((i) => i.group)));
  const currentItem = visibleItems.find((i) => i.to === location.pathname);

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      {/* Fixed Sidebar - Pharmacy Green */}
      <aside className="w-64 bg-[#064e3b] text-emerald-50 flex flex-col shrink-0 border-r border-emerald-900">
        <div className="h-14 px-5 flex items-center gap-3 border-b border-emerald-800/80">
          <HeartPulse className="w-6 h-6 text-emerald-300 shrink-0" />
          <div className="leading-tight">
            <div className="text-sm font-semibold text-white tracking-tight">Smart Healthcare</div>
            <div className="text-xs text-emerald-200/80">HIS • CHU Connecté</div>
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-5 overflow-y-auto">
          {groups.map((group) => (
            <div key={group}>
              <div className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300/70">
                {group}
              </div>
              <div className="space-y-1">
                {visibleItems
                  .filter((i) => i.group === group)
                  .map((item) => {
                    const Icon = item.icon;
                    const active = location.pathname === item.to;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`flex items-center gap-3 px-3 py-2 rounded text-sm font-medium transition-colors ${
                          active
                            ? 'bg-emerald-800/90 text-white border-l-2 border-emerald-300'
                            : 'text-emerald-100/85 hover:bg-emerald-800/50 hover:text-white'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-300' : 'text-emerald-200/80'}`} />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-emerald-800/80 bg-emerald-950/40">
          <div className="mb-3 px-1">
            <div className="text-sm font-medium text-white truncate">{user?.fullName}</div>
            <div className="text-xs text-emerald-200/80 truncate">{user?.role} • {user?.email}</div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-emerald-800 hover:bg-emerald-700 text-sm font-medium text-white transition-colors"
          >
            <LogOut className="w-4 h-4" /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Smart Healthcare</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <span className="font-semibold text-slate-900">{currentItem?.label || 'Tableau de bord'}</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/emergencies"
              className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
            >
              <Bell className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Alertes</span>
            </Link>
            <div className="h-5 w-px bg-slate-200" />
            <div className="text-sm text-slate-700 font-medium">
              {user?.fullName} <span className="text-slate-400 font-normal">({user?.role})</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
