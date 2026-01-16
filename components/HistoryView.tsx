
import React, { useState } from 'react';
import { SocialEntry, ViewMode } from '../types';
import { Search, Edit3, Trash2, Calendar, User, Phone, MapPin, ChevronRight, Filter, Download, CalendarPlus } from 'lucide-react';
import { exportToExcel } from '../utils/exportHelper';
import { generateGoogleCalendarLink } from '../utils/calendarHelper';

interface HistoryViewProps {
  entries: SocialEntry[];
  onDelete: (id: string) => void;
  onEdit: (entry: SocialEntry) => void;
  mode: ViewMode;
}

const HistoryView: React.FC<HistoryViewProps> = ({ entries, onDelete, onEdit, mode }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const isPastoral = mode === ViewMode.PASTORAL;

  const filteredEntries = entries.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (e.phone && e.phone.includes(searchTerm)) ||
    (e.cpf && e.cpf.includes(searchTerm))
  );

  const handleExportFiltered = () => {
    const filename = `atendimentos_filtrados_${new Date().toISOString().split('T')[0]}.xls`;
    exportToExcel(filteredEntries, filename);
  };

  const handleExportAll = () => {
    const filename = `todos_atendimentos_${new Date().toISOString().split('T')[0]}.xls`;
    exportToExcel(entries, filename);
  };

  const isFiltered = searchTerm.length > 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="bg-dark-surface p-4 rounded-2xl shadow-xl border border-dark-border flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text"
            placeholder="Buscar nome, telefone ou CPF..."
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-dark-bg border border-dark-border text-white focus:ring-2 focus:ring-blue-600 outline-none transition-all placeholder:text-slate-600"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="flex bg-dark-bg rounded-xl border border-dark-border overflow-hidden">
            {isFiltered && (
              <button 
                onClick={handleExportFiltered}
                className="flex items-center gap-2 px-4 py-2.5 text-blue-400 hover:bg-slate-800 transition-colors border-r border-dark-border"
              >
                <Download size={18} />
                <span className="text-xs font-bold uppercase">Busca</span>
              </button>
            )}
            <button 
              onClick={handleExportAll}
              disabled={entries.length === 0}
              className={`flex items-center gap-2 px-4 py-2.5 transition-colors disabled:opacity-30 ${
                isFiltered 
                  ? 'text-slate-400 hover:bg-slate-800' 
                  : 'text-blue-400 bg-blue-900/20 hover:bg-blue-900/30'
              }`}
            >
              {!isFiltered && <Download size={18} />}
              <span className="text-xs font-bold uppercase">{isFiltered ? 'Tudo' : 'Exportar Excel'}</span>
            </button>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 text-slate-400 bg-dark-bg rounded-xl hover:bg-slate-800 border border-dark-border transition-colors">
            <Filter size={18} />
            <span className="text-xs font-bold uppercase hidden sm:inline">Filtros</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredEntries.length === 0 ? (
          <div className="bg-dark-surface p-20 rounded-3xl border border-dark-border text-center space-y-4">
            <div className="w-20 h-20 bg-dark-bg rounded-full flex items-center justify-center mx-auto border border-dark-border">
              <User className="text-slate-700" size={40} />
            </div>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">Nenhum registro encontrado</p>
          </div>
        ) : (
          filteredEntries.map(entry => (
            <div 
              key={entry.id} 
              className="bg-dark-surface group rounded-2xl p-6 shadow-xl border border-dark-border hover:border-blue-900/50 transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-5">
                  <div className={`p-4 rounded-2xl hidden sm:flex shadow-lg ${isPastoral ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-100'}`}>
                    <User size={28} />
                  </div>
                  <div>
                    <div className="flex items-center flex-wrap gap-2 mb-2">
                      <h4 className="font-black text-white text-xl tracking-tight uppercase">
                        {entry.name}
                      </h4>
                      {entry.hasChildren && (
                        <span className="bg-green-600 text-white text-[9px] px-2 py-0.5 rounded-md uppercase tracking-tighter font-black shadow-md">
                          Crianças
                        </span>
                      )}
                      {entry.hasElderly && (
                        <span className="bg-blue-600 text-white text-[9px] px-2 py-0.5 rounded-md uppercase tracking-tighter font-black shadow-md">
                          Idosos
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-400">
                      <span className="flex items-center gap-2 text-blue-400/80"><Calendar size={16} /> {new Date(entry.timestamp).toLocaleDateString('pt-BR')}</span>
                      <span className="flex items-center gap-2"><Phone size={16} /> {entry.phone}</span>
                      <span className="flex items-center gap-2"><MapPin size={16} /> {entry.address}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 md:opacity-0 group-hover:opacity-100 transition-opacity">
                  <a 
                    href={generateGoogleCalendarLink(entry)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 text-orange-400 hover:bg-orange-900/20 border border-transparent hover:border-orange-900/30 rounded-xl transition-all"
                    title="Agendar Acompanhamento no Google Agenda"
                  >
                    <CalendarPlus size={22} />
                  </a>
                  <button 
                    onClick={() => onEdit(entry)}
                    className="p-3 text-blue-400 hover:bg-blue-900/20 border border-transparent hover:border-blue-900/30 rounded-xl transition-all"
                    title="Editar Registro"
                  >
                    <Edit3 size={22} />
                  </button>
                  <button 
                    onClick={() => { if(confirm('Excluir este registro permanentemente?')) onDelete(entry.id); }}
                    className="p-3 text-red-500 hover:bg-red-900/20 border border-transparent hover:border-red-900/30 rounded-xl transition-all"
                    title="Excluir Registro"
                  >
                    <Trash2 size={22} />
                  </button>
                </div>
              </div>

              {(entry.actionsTaken.length > 0 || entry.followUpDate) && (
                <div className="mt-6 pt-5 border-t border-dark-border flex flex-wrap gap-2">
                  {entry.actionsTaken.map(action => (
                    <span key={action} className="bg-slate-800 text-slate-100 text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest border border-slate-700/50 shadow-sm">
                      {action}
                    </span>
                  ))}
                  {entry.followUpDate && (
                    <a 
                      href={generateGoogleCalendarLink(entry)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-indigo-900/40 text-indigo-300 text-[10px] font-black px-3 py-1.5 rounded-lg uppercase flex items-center gap-2 tracking-widest border border-indigo-900/50 shadow-sm hover:bg-indigo-900/60 transition-colors"
                    >
                      <CalendarPlus size={14} />
                      Acompanhamento: {new Date(entry.followUpDate).toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'})}
                    </a>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryView;
