
import React, { useState, useEffect } from 'react';
import { ViewMode, SocialEntry } from '../types';
import { Save, User, Phone, Users, Heart, Sparkles, Loader2, CalendarClock, MessageSquare, Briefcase, Info } from 'lucide-react';
import { getCaseInsight } from '../services/geminiService';

interface EntryFormProps {
  mode: ViewMode;
  onSave: (entry: SocialEntry) => void;
  initialData?: SocialEntry;
  defaultResponsible?: string;
}

const EntryForm: React.FC<EntryFormProps> = ({ mode, onSave, initialData, defaultResponsible }) => {
  const [formData, setFormData] = useState<Partial<SocialEntry>>(
    initialData || {
      id: '',
      timestamp: new Date().toISOString(),
      demandType: [],
      actionsTaken: [],
      hasChildren: false,
      hasElderly: false,
      responsibleName: defaultResponsible || '',
      maritalStatus: '',
      workStatus: '',
      requestDetails: '',
      notes: ''
    }
  );

  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else if (defaultResponsible && !formData.responsibleName) {
      setFormData(prev => ({ ...prev, responsibleName: defaultResponsible }));
    }
  }, [initialData, defaultResponsible]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleMultiSelect = (field: 'demandType' | 'actionsTaken', value: string) => {
    const current = (formData[field] as string[]) || [];
    if (current.includes(value)) {
      setFormData(prev => ({ ...prev, [field]: current.filter(v => v !== value) }));
    } else {
      setFormData(prev => ({ ...prev, [field]: [...current, value] }));
    }
  };

  const generateAiInsight = async () => {
    if (!formData.description) return;
    setLoadingAi(true);
    const insight = await getCaseInsight(formData as SocialEntry, mode);
    setAiInsight(insight);
    setLoadingAi(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: formData.id || Math.random().toString(36).substr(2, 9),
      timestamp: formData.timestamp || new Date().toISOString(),
    } as SocialEntry);
  };

  const isPastoral = mode === ViewMode.PASTORAL;

  const sectionClasses = "bg-dark-surface rounded-2xl p-6 md:p-8 shadow-xl border border-dark-border transition-all hover:border-slate-800";
  const labelClasses = "text-xs font-black uppercase tracking-widest text-slate-400 mb-2 block";
  const inputClasses = "w-full px-4 py-3 rounded-xl bg-dark-bg border border-dark-border text-white focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all placeholder:text-slate-700 text-sm";

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      
      {/* 1. Identificação */}
      <div className={sectionClasses}>
        <div className="flex items-center gap-3 mb-6 text-blue-400">
          <User size={24} />
          <h3 className="text-lg font-black uppercase tracking-tight">{isPastoral ? '1. Dados do Atendido' : '1. Identificação do Beneficiário'}</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2 space-y-2">
            <label className={labelClasses}>Nome Completo</label>
            <input required name="name" value={formData.name || ''} onChange={handleInputChange} className={inputClasses} placeholder="Ex: Maria Oliveira" />
          </div>
          
          {isPastoral ? (
            <div className="space-y-2">
              <label className={labelClasses}>Estado Civil</label>
              <select name="maritalStatus" value={formData.maritalStatus || ''} onChange={handleInputChange} className={inputClasses}>
                <option value="">Selecione...</option>
                <option value="Solteiro(a)">Solteiro(a)</option>
                <option value="Casado(a)">Casado(a)</option>
                <option value="Divorciado(a)">Divorciado(a)</option>
                <option value="Viúvo(a)">Viúvo(a)</option>
              </select>
            </div>
          ) : (
            <div className="space-y-2">
              <label className={labelClasses}>CPF</label>
              <input name="cpf" value={formData.cpf || ''} onChange={handleInputChange} className={inputClasses} placeholder="000.000.000-00" />
            </div>
          )}

          <div className="space-y-2">
            <label className={labelClasses}>Data de Nascimento</label>
            <input type="date" name="birthDate" value={formData.birthDate || ''} onChange={handleInputChange} className={inputClasses} />
          </div>

          <div className="space-y-2">
            <label className={labelClasses}>Telefone / WhatsApp</label>
            <input name="phone" value={formData.phone || ''} onChange={handleInputChange} className={inputClasses} placeholder="(00) 00000-0000" />
          </div>

          <div className="space-y-2">
            <label className={labelClasses}>Endereço Residencial</label>
            <input name="address" value={formData.address || ''} onChange={handleInputChange} className={inputClasses} placeholder="Rua, Número, Bairro" />
          </div>
        </div>
      </div>

      {/* 2. Situação Socioeconômica / Familiar */}
      <div className={sectionClasses}>
        <div className="flex items-center gap-3 mb-6 text-emerald-400">
          <Users size={24} />
          <h3 className="text-lg font-black uppercase tracking-tight">2. {isPastoral ? 'Contexto Familiar' : 'Situação Socioeconômica'}</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className={labelClasses}>{isPastoral ? 'Moradores na Casa' : 'Qtd. no Domicílio'}</label>
            <input type="number" name="householdCount" value={formData.householdCount || ''} onChange={handleInputChange} className={inputClasses} min="1" />
          </div>

          {!isPastoral && (
            <>
              <div className="space-y-2">
                <label className={labelClasses}>Renda Familiar Total</label>
                <input name="income" value={formData.income || ''} onChange={handleInputChange} className={inputClasses} placeholder="R$ 0,00" />
              </div>
              <div className="space-y-2">
                <label className={labelClasses}>Situação de Trabalho</label>
                <select name="workStatus" value={formData.workStatus || ''} onChange={handleInputChange} className={inputClasses}>
                  <option value="">Selecione...</option>
                  <option value="Empregado">Empregado</option>
                  <option value="Desempregado">Desempregado</option>
                  <option value="Autônomo">Autônomo</option>
                  <option value="Aposentado">Aposentado</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
            </>
          )}

          <div className="md:col-span-3 flex items-center gap-8 py-2">
             <label className="flex items-center gap-3 cursor-pointer group">
               <input type="checkbox" name="hasChildren" checked={formData.hasChildren} onChange={handleInputChange} className="w-5 h-5 rounded bg-dark-bg border-dark-border text-blue-600 focus:ring-blue-600" />
               <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">Possui Crianças?</span>
             </label>
             <label className="flex items-center gap-3 cursor-pointer group">
               <input type="checkbox" name="hasElderly" checked={formData.hasElderly} onChange={handleInputChange} className="w-5 h-5 rounded bg-dark-bg border-dark-border text-blue-600 focus:ring-blue-600" />
               <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">Possui Idosos?</span>
             </label>
          </div>
        </div>
      </div>

      {/* 3. Relato e Necessidade */}
      <div className={sectionClasses}>
        <div className="flex items-center gap-3 mb-6 text-orange-400">
          <MessageSquare size={24} />
          <h3 className="text-lg font-black uppercase tracking-tight">3. {isPastoral ? 'Situação Atual' : 'Demanda Identificada'}</h3>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <label className={labelClasses}>Necessidade Principal</label>
            <div className="flex flex-wrap gap-2">
              {(isPastoral 
                ? ['Alimentação', 'Roupas', 'Apoio Financeiro', 'Orientação', 'Oração/Aconselhamento', 'Outro']
                : ['Alimentar', 'Vestuário', 'Financeira', 'Habitação', 'Orientação Social', 'Saúde']
              ).map(demand => (
                <button
                  type="button"
                  key={demand}
                  onClick={() => handleMultiSelect('demandType', demand)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                    formData.demandType?.includes(demand) 
                    ? 'bg-orange-600 border-orange-500 text-white shadow-lg' 
                    : 'bg-dark-bg border-dark-border text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {demand}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelClasses}>{isPastoral ? 'Relato da Família' : 'Relato Técnico'}</label>
            <textarea name="description" value={formData.description || ''} onChange={handleInputChange} rows={3} className={`${inputClasses} resize-none`} placeholder="Descreva a situação brevemente..." />
          </div>

          <div className="space-y-2">
            <label className={labelClasses}>{isPastoral ? 'Apoio Solicitado à Igreja' : 'Detalhes da Solicitação'}</label>
            <input name="requestDetails" value={formData.requestDetails || ''} onChange={handleInputChange} className={inputClasses} placeholder="O que exatamente a pessoa está pedindo?" />
            <button 
              type="button"
              onClick={generateAiInsight}
              disabled={loadingAi || !formData.description}
              className="flex items-center gap-2 text-[10px] font-black text-blue-400 uppercase tracking-widest bg-blue-900/20 border border-blue-900/30 px-4 py-2 rounded-xl hover:bg-blue-900/30 transition-all mt-3"
            >
              {loadingAi ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {isPastoral ? 'Gerar Orientação IA' : 'Análise Técnica IA'}
            </button>
          </div>

          {aiInsight && (
            <div className="p-5 bg-blue-900/10 border border-blue-800/20 rounded-2xl animate-in slide-in-from-top-2 duration-500">
              <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                <Sparkles size={14} /> Sugestão da Inteligência Artificial
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed italic">{aiInsight}</p>
            </div>
          )}
        </div>
      </div>

      {/* 4. Conclusão */}
      <div className={sectionClasses}>
        <div className="flex items-center gap-3 mb-6 text-indigo-400">
          <Heart size={24} />
          <h3 className="text-lg font-black uppercase tracking-tight">4. {isPastoral ? 'Atendimento Realizado' : 'Providências Tomadas'}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {(isPastoral 
                ? ['Cesta básica', 'Doação de roupas', 'Visita pastoral', 'Encaminhamento social', 'Oração']
                : ['Cesta básica', 'Kits de Higiene', 'Vestuário', 'Encaminhamento CRAS', 'Visita Técnica']
              ).map(action => (
                <button
                  type="button"
                  key={action}
                  onClick={() => handleMultiSelect('actionsTaken', action)}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                    formData.actionsTaken?.includes(action) 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' 
                    : 'bg-dark-bg border-dark-border text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {action}
                </button>
              ))}
            </div>

            <div className="space-y-2 p-4 bg-dark-bg/50 rounded-xl border border-dark-border">
              <label className="text-[10px] font-black uppercase tracking-widest text-blue-400 flex items-center gap-2">
                <CalendarClock size={16} /> Próximo Acompanhamento
              </label>
              <input type="datetime-local" name="followUpDate" value={formData.followUpDate || ''} onChange={handleInputChange} className={inputClasses} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className={labelClasses}>Responsável pelo Atendimento</label>
              <input required name="responsibleName" value={formData.responsibleName || ''} onChange={handleInputChange} className={inputClasses} placeholder="Nome do obreiro/técnico" />
            </div>
            {!isPastoral && (
              <div className="space-y-2">
                <label className={labelClasses}>Função / Registro</label>
                <input name="responsibleRole" value={formData.responsibleRole || ''} onChange={handleInputChange} className={inputClasses} placeholder="Ex: Assistente Social" />
              </div>
            )}
            <div className="space-y-2">
              <label className={labelClasses}>Observações Finais</label>
              <textarea name="notes" value={formData.notes || ''} onChange={handleInputChange} rows={2} className={`${inputClasses} resize-none`} placeholder="Notas extras..." />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 pb-24">
        <button 
          type="submit"
          className="bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-[0.2em] px-12 py-5 rounded-2xl shadow-xl shadow-blue-900/20 flex items-center gap-3 transition-all active:scale-95"
        >
          <Save size={20} />
          {initialData ? 'Salvar Alterações' : 'Finalizar Registro'}
        </button>
      </div>
    </form>
  );
};

export default EntryForm;
