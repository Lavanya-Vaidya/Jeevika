import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Users, FileText, AlertTriangle, Truck,
  ListOrdered, BarChart3, Clock, Menu, Heart, X, ShieldCheck,
  ChevronRight, Sparkles,BrainCircuit
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Overview', icon: BarChart3, section: 'Workspace' },
  { path: '/triage', label: 'Patient triage', icon: Activity, section: 'Workspace' },
  { path: '/nlp', label: 'Symptom assistant', icon: FileText, section: 'Workspace' },
  { path: '/priority', label: 'Priority queue', icon: ListOrdered, section: 'Care intelligence' },
  { path: '/outbreaks', label: 'Outbreak watch', icon: AlertTriangle, section: 'Care intelligence' },
  { path: '/resources', label: 'Resource planning', icon: Truck, section: 'Care intelligence' },
  { path: '/deterioration', label: 'Deterioration risk', icon: Clock, section: 'Care intelligence' },
  { path: '/explainable', label: 'AI explanations', icon: Sparkles, section: 'Insights' },
  { path: '/severity-prediction', label: 'AI Research Lab', icon: BrainCircuit, section: 'Insights' },
  { path: '/admin', label: 'Administration', icon: ShieldCheck, section: 'Insights' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const activeItem = navItems.find(item => item.path === location.pathname);

  const navigation = (
    <nav className="px-3 py-5 space-y-6">
      {['Workspace', 'Care intelligence', 'Insights'].map(section => (
        <div key={section}>
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-sidebar-foreground/40">{section}</p>
          <div className="space-y-1">
            {navItems.filter(item => item.section === section).map(item => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                    active
                      ? 'bg-sidebar-primary text-white shadow-lg shadow-black/10'
                      : 'text-sidebar-foreground/65 hover:bg-white/[0.07] hover:text-sidebar-foreground'
                  }`}
                >
                  <item.icon className="h-[17px] w-[17px] shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {active && <ChevronRight className="h-3.5 w-3.5 opacity-80" />}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background lg:flex">
      <AnimatePresence>
        {sidebarOpen && (
          <motion.button
            type="button"
            aria-label="Close navigation"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-sidebar text-sidebar-foreground shadow-2xl shadow-slate-950/10 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <Link to="/" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-300 to-emerald-500 text-slate-950 shadow-lg shadow-emerald-950/20">
              <Heart className="h-5 w-5" fill="currentColor" />
            </div>
            <div>
              <p className="font-display text-[17px] font-bold tracking-tight text-white">Jeevika</p>
              <p className="text-[10px] font-medium tracking-[0.12em] text-sidebar-foreground/45">COMMUNITY HEALTH</p>
            </div>
          </Link>
          <button type="button" aria-label="Close menu" onClick={() => setSidebarOpen(false)} className="rounded-lg p-2 text-sidebar-foreground/60 hover:bg-white/10 lg:hidden"><X className="h-4 w-4" /></button>
        </div>

        <div className="mx-4 mt-5 rounded-2xl border border-white/10 bg-white/[0.05] p-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.12)]" />
            <span className="text-xs font-semibold text-white">Field workspace</span>
            <span className="ml-auto rounded-full bg-emerald-400/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">Ready</span>
          </div>
          <p className="mt-1.5 pl-4 text-[11px] leading-relaxed text-sidebar-foreground/45">Tools for faster, informed community care.</p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">{navigation}</div>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.05] p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-300/15 text-teal-200"><Users className="h-4 w-4" /></div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">Community health team</p>
              <p className="text-[10px] text-sidebar-foreground/45">Community health workspace</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[68px] items-center gap-3 border-b border-border/80 bg-card/85 px-4 backdrop-blur-xl sm:px-6 lg:px-9">
          <button type="button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)} className="rounded-xl border border-border p-2 text-muted-foreground hover:bg-muted lg:hidden"><Menu className="h-4 w-4" /></button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-medium text-muted-foreground">Jeevika <span className="px-1.5 text-border">/</span> <span className="text-foreground">{activeItem?.label ?? 'Workspace'}</span></p>
            <p className="hidden text-[10px] text-muted-foreground/70 sm:block">Community health intelligence platform</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Offline ready
          </div>
          <div className="hidden h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary sm:flex">A</div>
        </header>
        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
          {children}
        </main>
          <footer className="border-t border-border/70 px-6 py-4 text-center text-[10px] text-muted-foreground/70">
            Jeevika · Supporting community health workers with accessible care intelligence
          </footer>
      </div>
    </div>
  );
}
