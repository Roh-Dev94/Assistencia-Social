
import React, { useState } from 'react';
import { Heart, Lock, ArrowRight, Sparkles } from 'lucide-react';

interface LoginViewProps {
  onLogin: (userName: string) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Chave de acesso simples para demonstração
    if (key === 'amor123') {
      onLogin(name);
    } else {
      setError('Chave de acesso inválida. Tente "amor123"');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-bg p-6">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-md animate-in fade-in zoom-in duration-500">
        <div className="bg-dark-surface border border-dark-border p-8 md:p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Heart size={80} className="text-blue-400" />
          </div>

          <div className="relative z-10 flex flex-col items-center text-center mb-8">
            <div className="p-4 bg-blue-600 rounded-2xl shadow-xl shadow-blue-900/40 mb-6">
              <Heart size={32} className="text-white" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tighter uppercase mb-2">Amor em Ação</h1>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em]">Gestão de Assistência Social</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Seu Nome</label>
              <input 
                required
                type="text"
                placeholder="Ex: Diácono João"
                className="w-full px-5 py-4 rounded-2xl bg-dark-bg border border-dark-border text-white focus:ring-2 focus:ring-blue-600 outline-none transition-all placeholder:text-slate-700"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Chave de Acesso</label>
              <div className="relative">
                <Lock size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600" />
                <input 
                  required
                  type="password"
                  placeholder="••••••••"
                  className="w-full pl-12 pr-5 py-4 rounded-2xl bg-dark-bg border border-dark-border text-white focus:ring-2 focus:ring-blue-600 outline-none transition-all placeholder:text-slate-700"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-center animate-bounce">{error}</p>
            )}

            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-[0.2em] py-5 rounded-2xl shadow-xl shadow-blue-900/20 flex items-center justify-center gap-3 group transition-all active:scale-95"
            >
              Entrar no Sistema
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-dark-border flex items-center justify-center gap-2 text-slate-600">
            <Sparkles size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Servindo com Amor e Excelência</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
