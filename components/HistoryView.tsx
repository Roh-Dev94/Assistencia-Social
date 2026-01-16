
import React, { useState } from 'react';
import { SocialEntry, ViewMode } from '../types';
import { Search, Edit3, Trash2, Calendar, User, Phone, MapPin, Download, CalendarPlus, Shield, Eye, EyeOff } from 'lucide-react';
import { exportToExcel } from '../utils/exportHelper';
import { generateGoogleCalendarLink } from '../utils/calendarHelper';

interface HistoryViewProps {
  entries: SocialEntry[];
  onDelete: (id: string) => void;
  onEdit: (entry: SocialEntry) => void;
  mode: ViewMode;
  privacyMode?: boolean;
}

const HistoryView: React.FC<HistoryViewProps> = ({ entries, onDelete, onEdit, mode, privacyMode }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const isPastoral = mode === ViewMode.PASTORAL;

  const maskCPF = (cpf?: string) => {
    if (!cpf) return '';
    const clean = cpf.replace(/\D/g, '');
    if (clean.length !== 11) return cpf;
    return privacyMode ? '***.***.***-**' : `***.${clean.substring(3, 6)}.${clean.substring(6, 9)}-**`;
  };

  const filteredEntries = entries.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (e.phone && e.phone.includes(searchTerm)) ||
    (e.cpf && e.cpf.includes(searchTerm))
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="bg-dark-surface p-4 rounded-2xl border border-dark-border flex flex-col md:flex-row gap-4 items-center shadow-xl">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text"
            placeholder="Buscar por nome ou CPF..."
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-dark-bg border border-dark-border text-white outline-none focus:ring-2 focus:ring-blue-600"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => exportToExcel(filteredEntries)}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600/10 text-blue-400 rounded-xl hover:bg-blue-600/20 border border-blue-600/20 transition-all font-black text-xs uppercase"
        >
          <Download size={18} /> Exportar Excel
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredEntries.map(entry => (
          <div key={entry.id} className="bg-dark-surface rounded-2xl p-6 border border-dark-border hover:border-slate-700 transition-all shadow-lg group">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className={`p-4 rounded-xl hidden sm:block ${isPastoral ? 'bg-blue-600' : 'bg-slate-700'}`}>
                  <User size={24} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h4 className={`font-black text-white text-lg uppercase tracking-tight ${privacyMode ? 'blur-sm select-none' : ''}`}>
                      {entry.name}
                    </h4>
                    {entry.cpf && (
                      <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[10px] text-slate-500 font-mono flex items-center gap-1">
                        <Shield size={10} /> {maskCPF(entry.cpf)}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-4 text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5"><Calendar size={14} className="text-blue-500" /> {new Date(entry.timestamp).toLocaleDateString('pt-BR')}</span>
                    <span className={`flex items-center gap-1.5 ${privacyMode ? 'blur-[3px]' : ''}`}><Phone size={14} /> {entry.phone}</span>
                    <span className={`flex items-center gap-1.5 truncate max-w-[200px] ${privacyMode ? 'blur-[3px]' : ''}`}><MapPin size={14} /> {entry.address}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 md:opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => onEdit(entry)} className="p-3 text-blue-400 hover:bg-blue-600/10 rounded-xl"><Edit3 size={20} /></button>
                <button onClick={() => onDelete(entry.id)} className="p-3 text-red-500 hover:bg-red-600/10 rounded-xl"><Trash2 size={20} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryView;
