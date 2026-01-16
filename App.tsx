
import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  FileText, 
  LayoutDashboard, 
  Settings2, 
  History, 
  Printer, 
  Church, 
  ClipboardCheck,
  ToggleLeft as Toggle,
  CheckCircle2,
  CalendarPlus,
  X,
  LogOut
} from 'lucide-react';
import { ViewMode, AppTab, SocialEntry } from './types';
import EntryForm from './components/EntryForm';
import HistoryView from './components/HistoryView';
import ReportView from './components/ReportView';
import LoginView from './components/LoginView';
import { generateGoogleCalendarLink } from './utils/calendarHelper';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.PASTORAL);
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.FORM);
  const [entries, setEntries] = useState<SocialEntry[]>([]);
  const [editingEntry, setEditingEntry] = useState<SocialEntry | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState<SocialEntry | null>(null);

  useEffect(() => {
    const auth = localStorage.getItem('social_auth');
    if (auth) {
      try {
        const { user, authenticated } = JSON.parse(auth);
        if (authenticated) {
          setIsAuthenticated(true);
          setCurrentUser(user);
        }
      } catch (e) {
        localStorage.removeItem('social_auth');
      }
    }

    const saved = localStorage.getItem('social_entries');
    if (saved) {
      try {
        setEntries(JSON.parse(saved));
      } catch (e) {
        console.error("Erro ao carregar banco de dados");
      }
    }
  }, []);

  const handleLogin = (userName: string) => {
    const userData = { user: userName, authenticated: true };
    localStorage.setItem('social_auth', JSON.stringify(userData));
    setCurrentUser(userName);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    if (window.confirm('Deseja realmente sair e encerrar seu turno?')) {
      localStorage.removeItem('social_auth');
      setIsAuthenticated(false);
      setCurrentUser('');
      setActiveTab(AppTab.FORM);
      setEditingEntry(null);
      window.scrollTo(0, 0);
    }
  };

  const saveEntry = (entry: SocialEntry) => {
    const updatedEntries = editingEntry 
      ? entries.map(e => e.id === editingEntry.id ? entry : e)
      : [entry, ...entries];
    
    setEntries(updatedEntries);
    localStorage.setItem('social_entries', JSON.stringify(updatedEntries));
    
    setShowSuccessToast(entry);
    setTimeout(() => setShowSuccessToast(null), 6000);

    setActiveTab(AppTab.HISTORY);
    setEditingEntry(null);
  };

  const deleteEntry = (id: string) => {
    const filtered = entries.filter(e => e.id !== id);
    setEntries(filtered);
    localStorage.setItem('social_entries', JSON.stringify(filtered));
  };

  const toggleMode = () => {
    setViewMode(prev => prev === ViewMode.PASTORAL ? ViewMode.TECHNICAL : ViewMode.PASTORAL);
  };

  if (!isAuthenticated) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-dark-bg text-slate-100 selection:bg-blue-500/30">
      
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex w-64 bg-dark-surface border-r border-dark-border no-print flex-col shrink-0">
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center gap-3 mb-12">
            {/* Logo Padronizado com o Login */}
            <div className="p-3 bg-blue-600 rounded-2xl shadow-xl shadow-blue-900/40 border-2 border-white/5">
              <Heart size={26} className="text-white fill-white/10" />
            </div>
            <div>
              <h1 className="font-black text-sm uppercase tracking-tighter text-white leading-tight">Amor em Ação</h1>
              <p className="text-[9px] text-blue-500 font-black uppercase tracking-[0.2em]">
                {viewMode === ViewMode.PASTORAL ? 'Gestão Pastoral' : 'Gestão Técnica'}
              </p>
            </div>
          </div>

          <nav className="space-y-1 flex-1">
            <NavItem active={activeTab === AppTab.FORM} onClick={() => { setActiveTab(AppTab.FORM); setEditingEntry(null); }} icon={<FileText size={18} />} label="Novo Atendimento" />
            <NavItem active={activeTab === AppTab.HISTORY} onClick={() => setActiveTab(AppTab.HISTORY)} icon={<History size={18} />} label="Histórico Social" />
            <NavItem active={activeTab === AppTab.REPORT} onClick={() => setActiveTab(AppTab.REPORT)} icon={<LayoutDashboard size={18} />} label="Relatório Excel" />
          </nav>

          <div className="mt-auto pt-6 border-t border-dark-border space-y-3">
             <div className="px-4 py-3 bg-dark-bg rounded-xl border border-dark-border">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Operador Logado:</p>
                <p className="text-xs font-bold text-white truncate">{currentUser}</p>
             </div>

             <button onClick={toggleMode} className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-800 transition-all group border border-transparent hover:border-dark-border">
              <div className="flex items-center gap-3">
                <Settings2 size={16} className="text-slate-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Modo de Visão</span>
              </div>
              <Toggle className={viewMode === ViewMode.TECHNICAL ? "text-blue-500 rotate-180" : "text-slate-600"} size={18} />
            </button>

            <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-900/20 text-slate-500 hover:text-red-400 transition-all group">
              <LogOut size={16} className="group-hover:-translate-x-0.5 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest">Encerrar Sessão</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-dark-bg relative flex flex-col min-h-0">
        
        {/* Superior Header Sticky */}
        <header className="bg-dark-surface/80 backdrop-blur-xl border-b border-dark-border sticky top-0 z-40 px-6 py-4 flex items-center justify-between no-print">
          <div className="flex items-center gap-3">
            <div className="md:hidden p-2 bg-blue-600 rounded-lg shadow-lg">
              <Heart size={18} className="text-white fill-white/10" />
            </div>
            <h2 className="text-sm md:text-base font-black uppercase tracking-widest text-white">
              {activeTab === AppTab.FORM ? (editingEntry ? 'Editar Registro' : 'Lançamento') : 
               activeTab === AppTab.HISTORY ? 'Histórico Geral' : 'Painel de Relatórios'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => window.print()} className="p-2.5 text-slate-400 hover:bg-slate-800 rounded-xl transition-all border border-dark-border active:scale-95" title="Imprimir Tela">
              <Printer size={18} />
            </button>
            <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 text-[10px] font-black text-red-400 hover:bg-red-900/20 rounded-xl border border-red-900/30 transition-all active:scale-95 uppercase tracking-widest">
              <LogOut size={16} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-4 md:p-8 w-full max-w-6xl mx-auto flex-1 pb-24 md:pb-8">
          {activeTab === AppTab.FORM && (
            <EntryForm mode={viewMode} onSave={saveEntry} initialData={editingEntry || undefined} defaultResponsible={currentUser} />
          )}
          {activeTab === AppTab.HISTORY && (
            <HistoryView entries={entries} onDelete={deleteEntry} onEdit={(entry) => { setEditingEntry(entry); setActiveTab(AppTab.FORM); }} mode={viewMode} />
          )}
          {activeTab === AppTab.REPORT && (
            <ReportView entries={entries} mode={viewMode} />
          )}
        </div>
      </main>

      {/* Toast de Sucesso */}
      {showSuccessToast && (
        <div className="fixed bottom-24 md:bottom-8 right-6 left-6 md:left-auto md:w-96 bg-emerald-600 text-white p-5 rounded-3xl shadow-2xl z-50 animate-in slide-in-from-right-10 duration-500 border border-emerald-500 no-print flex gap-4 items-center">
          <CheckCircle2 size={28} className="shrink-0 text-emerald-100" />
          <div className="flex-1">
            <p className="text-xs font-black uppercase tracking-tight">Registro Finalizado</p>
            <p className="text-[10px] opacity-80 uppercase font-bold">{showSuccessToast.name} salvo com sucesso.</p>
          </div>
          <button onClick={() => setShowSuccessToast(null)}><X size={18} /></button>
        </div>
      )}

      {/* Navegação Mobile Inferior */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-dark-surface border-t border-dark-border flex justify-around p-3 z-50 no-print shadow-2xl">
        <MobileNavItem active={activeTab === AppTab.FORM} onClick={() => { setActiveTab(AppTab.FORM); setEditingEntry(null); }} icon={<FileText size={20} />} label="Lançar" />
        <MobileNavItem active={activeTab === AppTab.HISTORY} onClick={() => setActiveTab(AppTab.HISTORY)} icon={<History size={20} />} label="Lista" />
        <MobileNavItem active={activeTab === AppTab.REPORT} onClick={() => setActiveTab(AppTab.REPORT)} icon={<LayoutDashboard size={20} />} label="Excel" />
      </nav>
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30' : 'text-slate-400 hover:bg-slate-800'}`}>
    {icon}
    <span className="font-bold text-xs uppercase tracking-widest">{label}</span>
  </button>
);

const MobileNavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${active ? 'text-blue-500 scale-110' : 'text-slate-500'}`}>
    {icon}
    <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

export default App;
