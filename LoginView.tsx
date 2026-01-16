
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
          <div className="relative z-10 flex flex-col items-center text-center mb-8">
            {/* Logo Clássico Padronizado */}
            <div className="p-4 bg-blue-600 rounded-[1.5rem] shadow-2xl shadow-blue-900/50 mb-6 border-2 border-white/10 group transition-transform hover:scale-105 duration-300">
              <Heart size={40} className="text-white fill-white/10" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tighter uppercase mb-1">Amor em Ação</h1>
            <p className="text-blue-500 text-[10px] font-black uppercase tracking-[0.3em] mb-2">Assistência Social</p>
            <div className="h-1 w-12 bg-blue-600 rounded-full mx-auto"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Operador / Nome</label>
              <input 
                required
                type="text"
                placeholder="Seu nome ou cargo"
                className="w-full px-5 py-4 rounded-2xl bg-dark-bg border border-dark-border text-white focus:ring-2 focus:ring-blue-600 outline-none transition-all placeholder:text-slate-700 text-sm font-medium"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Chave de Acesso</label>
              <div className="relative">
                <Lock size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600" />
                <input 
                  required
                  type="password"
                  placeholder="••••••••"
                  className="w-full pl-12 pr-5 py-4 rounded-2xl bg-dark-bg border border-dark-border text-white focus:ring-2 focus:ring-blue-600 outline-none transition-all placeholder:text-slate-700 text-sm font-medium"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-center animate-pulse">{error}</p>
            )}

            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-[0.2em] py-5 rounded-2xl shadow-xl shadow-blue-900/40 flex items-center justify-center gap-3 group transition-all active:scale-95"
            >
              Iniciar Sistema
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-dark-border flex items-center justify-center gap-2 text-slate-600">
            <Sparkles size={14} className="text-blue-500" />
            <span className="text-[9px] font-black uppercase tracking-[0.2em]">Servindo com Excelência</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
