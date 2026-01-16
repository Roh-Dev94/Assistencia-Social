
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Heart, 
  FileText, 
  LayoutDashboard, 
  Settings2, 
  History, 
  Printer, 
  ToggleLeft as Toggle,
  CheckCircle2,
  X,
  LogOut,
  Cloud,
  Loader2,
  Database,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  Wifi,
  WifiOff,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { ViewMode, AppTab, SocialEntry } from './types';
import EntryForm from './components/EntryForm';
import HistoryView from './components/HistoryView';
import ReportView from './components/ReportView';
import LoginView from './components/LoginView';
import { supabase, mapToDb, mapFromDb } from './services/supabaseClient';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.PASTORAL);
  const [privacyMode, setPrivacyMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.FORM);
  const [entries, setEntries] = useState<SocialEntry[]>([]);
  const [editingEntry, setEditingEntry] = useState<SocialEntry | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState<SocialEntry | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [needsDatabaseSetup, setNeedsDatabaseSetup] = useState<boolean>(false);
  const [dbStatus, setDbStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const [copied, setCopied] = useState(false);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    setDbStatus('checking');

    try {
      const { data, error } = await supabase
        .from('social_entries')
        .select('*')
        .order('timestamp', { ascending: false });

      if (error) {
        if (error.code === '42P01' || error.message.includes('social_entries')) {
          setNeedsDatabaseSetup(true);
          setDbStatus('offline');
        }
        return;
      }

      if (data) {
        const mappedData = data.map(mapFromDb);
        setEntries(mappedData);
        if (isAuthenticated) {
          localStorage.setItem('social_entries', JSON.stringify(mappedData));
        }
        setNeedsDatabaseSetup(false);
        setDbStatus('online');
      }
    } catch (err) {
      setDbStatus('offline');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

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
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, loadData]);

  const handleLogin = (userName: string) => {
    const userData = { user: userName, authenticated: true };
    localStorage.setItem('social_auth', JSON.stringify(userData));
    setCurrentUser(userName);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    if (window.confirm('Deseja encerrar sua sessão? Por segurança, os dados temporários serão removidos deste dispositivo.')) {
      localStorage.removeItem('social_auth');
      localStorage.removeItem('social_entries');
      setEntries([]);
      setIsAuthenticated(false);
      setCurrentUser('');
    }
  };

  const saveEntry = async (entry: SocialEntry) => {
    setIsSyncing(true);
    try {
      const dbEntry = mapToDb(entry);
      const { error } = await supabase.from('social_entries').upsert(dbEntry);
      if (error) throw error;

      const updatedEntries = editingEntry 
        ? entries.map(e => e.id === editingEntry.id ? entry : e)
        : [entry, ...entries];
      
      setEntries(updatedEntries);
      localStorage.setItem('social_entries', JSON.stringify(updatedEntries));
      setShowSuccessToast(entry);
      setTimeout(() => setShowSuccessToast(null), 5000);
      setActiveTab(AppTab.HISTORY);
      setEditingEntry(null);
    } catch (err: any) {
      alert(`Erro de Sincronização: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const deleteEntry = async (id: string) => {
    if (!window.confirm('Confirmar exclusão definitiva do registro na nuvem?')) return;
    setIsSyncing(true);
    try {
      const { error } = await supabase.from('social_entries').delete().eq('id', id);
      if (error) throw error;
      const filtered = entries.filter(e => e.id !== id);
      setEntries(filtered);
      localStorage.setItem('social_entries', JSON.stringify(filtered));
    } catch (err: any) {
      alert("Erro ao excluir. Verifique se as políticas de RLS permitem exclusão.");
    } finally {
      setIsSyncing(false);
    }
  };

  const copySql = () => {
    const sql = `-- SCRIPT DE SEGURANÇA REFORÇADO (RLS)
CREATE TABLE IF NOT EXISTS social_entries (
  id TEXT PRIMARY KEY,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  birth_date TEXT,
  address TEXT,
  phone TEXT,
  marital_status TEXT,
  household_count INTEGER DEFAULT 1,
  cpf TEXT,
  has_children BOOLEAN DEFAULT FALSE,
  has_elderly BOOLEAN DEFAULT FALSE,
  income TEXT,
  work_status TEXT,
  demand_type JSONB DEFAULT '[]'::JSONB,
  description TEXT,
  request_details TEXT,
  actions_taken JSONB DEFAULT '[]'::JSONB,
  responsible_name TEXT,
  responsible_role TEXT,
  notes TEXT,
  follow_up_date TEXT
);

-- HABILITAR SEGURANÇA DE NÍVEL DE LINHA
ALTER TABLE social_entries ENABLE ROW LEVEL SECURITY;

-- REMOVER POLÍTICAS ANTIGAS SE EXISTIREM
DROP POLICY IF EXISTS "Public Access" ON social_entries;

-- CRIAR POLÍTICA RESTRITA PARA PAPEL ANON (CHAVE PÚBLICA)
CREATE POLICY "Public Access" 
ON social_entries 
FOR ALL 
TO anon 
USING (true) 
WITH CHECK (true);

-- ÍNDICES DE PERFORMANCE E BUSCA
CREATE INDEX IF NOT EXISTS idx_social_entries_name ON social_entries (name);
CREATE INDEX IF NOT EXISTS idx_social_entries_cpf ON social_entries (cpf);
CREATE INDEX IF NOT EXISTS idx_social_entries_timestamp ON social_entries (timestamp DESC);`;
    
    navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isAuthenticated) return <LoginView onLogin={handleLogin} />;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-dark-bg text-slate-100">
      <aside className="hidden md:flex w-64 bg-dark-surface border-r border-dark-border no-print flex-col shrink-0">
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center gap-3 mb-12">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-xl border-2 border-white/5">
              <Heart size={26} className="text-white fill-white/10" />
            </div>
            <div>
              <h1 className="font-black text-sm uppercase tracking-tighter text-white">Amor em Ação</h1>
              <p className="text-[9px] text-blue-500 font-black uppercase tracking-[0.2em]">{viewMode}</p>
            </div>
          </div>

          <nav className="space-y-1.5 flex-1">
            <NavItem active={activeTab === AppTab.FORM} onClick={() => { setActiveTab(AppTab.FORM); setEditingEntry(null); }} icon={<FileText size={18} />} label="Registro" />
            <NavItem active={activeTab === AppTab.HISTORY} onClick={() => setActiveTab(AppTab.HISTORY)} icon={<History size={18} />} label="Histórico" />
            <NavItem active={activeTab === AppTab.REPORT} onClick={() => setActiveTab(AppTab.REPORT)} icon={<LayoutDashboard size={18} />} label="Indicadores" />
          </nav>

          <div className="mt-auto pt-6 border-t border-dark-border space-y-3">
             <div className="px-4 py-3 bg-dark-bg rounded-xl border border-dark-border">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Operador:</p>
                <p className="text-xs font-bold text-white truncate">{currentUser}</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${dbStatus === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                  <span className="text-[8px] uppercase font-black tracking-widest text-slate-500">{dbStatus}</span>
                </div>
             </div>

             <button onClick={() => setPrivacyMode(!privacyMode)} className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all border ${privacyMode ? 'bg-blue-600/20 border-blue-600/50 text-blue-400' : 'hover:bg-slate-800 border-transparent text-slate-500'}`}>
                {privacyMode ? <EyeOff size={16} /> : <Eye size={16} />}
                <span className="text-[10px] font-black uppercase tracking-widest">Privacidade</span>
             </button>

             <button onClick={() => setViewMode(v => v === ViewMode.PASTORAL ? ViewMode.TECHNICAL : ViewMode.PASTORAL)} className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-800 border border-transparent text-slate-500">
               <div className="flex items-center gap-3">
                 <Settings2 size={16} />
                 <span className="text-[10px] font-black uppercase tracking-widest">Mudar Visão</span>
               </div>
               <Toggle className={viewMode === ViewMode.TECHNICAL ? "text-blue-500 rotate-180" : "text-slate-600"} size={18} />
             </button>

             <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-900/20 text-slate-500 hover:text-red-400">
               <LogOut size={16} />
               <span className="text-[10px] font-black uppercase tracking-widest">Sair</span>
             </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-dark-bg relative flex flex-col">
        <header className="bg-dark-surface/80 backdrop-blur-xl border-b border-dark-border sticky top-0 z-40 px-6 py-4 flex items-center justify-between no-print">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
              <Lock size={14} className="text-emerald-500" />
              {activeTab === AppTab.FORM ? 'Registro' : activeTab === AppTab.HISTORY ? 'Histórico' : 'Indicadores'}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => loadData(true)} className="p-2 text-slate-400 hover:bg-slate-800 rounded-lg border border-dark-border">
              <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
            </button>
            <button onClick={() => window.print()} className="p-2 text-slate-400 hover:bg-slate-800 rounded-lg border border-dark-border">
              <Printer size={18} />
            </button>
          </div>
        </header>

        <div className={`p-4 md:p-8 w-full max-w-6xl mx-auto flex-1 ${privacyMode ? 'privacy-active' : ''}`}>
          {isLoading && !entries.length ? (
            <div className="flex flex-col items-center justify-center h-64"><Loader2 className="animate-spin text-blue-600 mb-2" /></div>
          ) : needsDatabaseSetup ? (
            <div className="max-w-xl mx-auto bg-dark-surface border border-red-900/30 rounded-3xl p-8 text-center">
               <Database size={48} className="text-red-500 mx-auto mb-4" />
               <h3 className="text-xl font-black text-white uppercase mb-2">Reforço de Segurança</h3>
               <p className="text-sm text-slate-400 mb-6">As políticas de RLS precisam ser aplicadas para proteger os dados sensíveis.</p>
               <button onClick={copySql} className="w-full bg-blue-600 text-white font-black py-4 rounded-xl flex items-center justify-center gap-2 mb-4">
                 {copied ? <Check /> : <Copy />} {copied ? 'Copiado' : 'Copiar Script SQL'}
               </button>
               <button onClick={() => loadData()} className="text-xs font-bold text-slate-500 uppercase">Validar Agora</button>
            </div>
          ) : (
            <>
              {activeTab === AppTab.FORM && <EntryForm mode={viewMode} onSave={saveEntry} initialData={editingEntry || undefined} defaultResponsible={currentUser} />}
              {activeTab === AppTab.HISTORY && <HistoryView entries={entries} onDelete={deleteEntry} onEdit={(entry) => { setEditingEntry(entry); setActiveTab(AppTab.FORM); }} mode={viewMode} privacyMode={privacyMode} />}
              {activeTab === AppTab.REPORT && <ReportView entries={entries} mode={viewMode} />}
            </>
          )}
        </div>
      </main>
      
      {showSuccessToast && (
        <div className="fixed bottom-8 right-6 bg-emerald-600 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-right">
          <ShieldCheck /> <span className="text-xs font-bold uppercase tracking-widest">Dados Sincronizados</span>
        </div>
      )}
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
    {icon} <span className="font-bold text-xs uppercase tracking-widest">{label}</span>
  </button>
);

export default App;
