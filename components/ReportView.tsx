
import React, { useMemo } from 'react';
import { ViewMode, SocialEntry } from '../types';
import { 
  BarChart3, 
  PieChart as PieChartIcon, 
  TrendingUp,
  Users2,
  Download
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
  Legend
} from 'recharts';
import { exportToExcel } from '../utils/exportHelper';

interface ReportViewProps {
  entries: SocialEntry[];
  mode: ViewMode;
}

const COLORS = ['#60a5fa', '#34d399', '#fbbf24', '#818cf8', '#a78bfa', '#f472b6', '#94a3b8'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 text-white p-4 border border-slate-700 shadow-2xl rounded-2xl">
        <p className="text-xs font-black uppercase tracking-widest mb-2 border-b border-slate-700 pb-1.5">{label || payload[0].name}</p>
        <p className="text-lg font-black text-blue-400">
          {payload[0].value} <span className="text-xs font-bold text-slate-400 tracking-normal">atendimentos</span>
        </p>
      </div>
    );
  }
  return null;
};

interface StatCardProps {
  label: string;
  value: number;
  subLabel: string;
  color: 'blue' | 'green' | 'orange' | 'indigo';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, subLabel, color }) => {
  const colors = {
    blue: 'bg-blue-600/90 text-white border-blue-500 shadow-blue-900/20',
    green: 'bg-emerald-600/90 text-white border-emerald-500 shadow-emerald-900/20',
    orange: 'bg-orange-600/90 text-white border-orange-500 shadow-orange-900/20',
    indigo: 'bg-indigo-600/90 text-white border-indigo-500 shadow-indigo-900/20'
  };

  return (
    <div className={`p-6 rounded-3xl border-2 ${colors[color]} shadow-2xl flex flex-col justify-between h-40 hover:scale-[1.03] transition-all group cursor-default`}>
      <span className="text-xs font-black uppercase tracking-[0.2em] opacity-80 group-hover:opacity-100 transition-opacity">{label}</span>
      <div className="flex flex-col mt-auto">
        <span className="text-5xl font-black tracking-tight">{value}</span>
        <span className="text-[10px] font-bold opacity-60 uppercase tracking-widest mt-1 group-hover:opacity-100 transition-opacity">{subLabel}</span>
      </div>
    </div>
  );
};

const ReportView: React.FC<ReportViewProps> = ({ entries, mode }) => {
  const isPastoral = mode === ViewMode.PASTORAL;

  const stats = useMemo(() => {
    const totalFamilies = entries.length;
    const totalIndividuals = entries.reduce((acc, curr) => acc + (Number(curr.householdCount) || 1), 0);
    const foodBaskets = entries.filter(e => e.actionsTaken.includes('Cesta Básica') || e.actionsTaken.includes('Cesta básica')).length;
    const interactions = entries.filter(e => e.actionsTaken.includes('Oração') || e.actionsTaken.includes('Visita Domiciliar') || e.actionsTaken.includes('Visita pastoral')).length;

    const demandCounts: Record<string, number> = {};
    entries.forEach(e => {
      e.demandType.forEach(d => {
        demandCounts[d] = (demandCounts[d] || 0) + 1;
      });
    });
    const demandData = Object.entries(demandCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const profileCounts = {
      'Famílias com Crianças': entries.filter(e => e.hasChildren && !e.hasElderly).length,
      'Idosos na Residência': entries.filter(e => !e.hasChildren && e.hasElderly).length,
      'Público Misto': entries.filter(e => e.hasChildren && e.hasElderly).length,
      'Apenas Adultos': entries.filter(e => !e.hasChildren && !e.hasElderly).length,
    };
    
    const profileData = Object.entries(profileCounts)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value > 0);

    return { 
      totalFamilies, 
      totalIndividuals, 
      foodBaskets, 
      interactions,
      demandData,
      profileData
    };
  }, [entries]);

  const handleExportData = () => {
    const filename = `relatorio_consolidado_${new Date().toISOString().split('T')[0]}.xls`;
    exportToExcel(entries, filename);
  };

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
      
      {/* Botão de Exportação Superior */}
      <div className="flex justify-end no-print">
        <button 
          onClick={handleExportData}
          className="text-[10px] font-black text-blue-400 hover:text-blue-300 uppercase tracking-[0.2em] transition-all bg-blue-900/20 border border-blue-900/30 px-6 py-3 rounded-xl flex items-center gap-2"
        >
          <Download size={16} />
          Exportar Relatório Excel
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label={isPastoral ? "Famílias Assistidas" : "Atendimentos totais"} 
          value={stats.totalFamilies} 
          subLabel="Acumulado" 
          color="blue"
        />
        <StatCard 
          label={isPastoral ? "Vidas Alcançadas" : "Indivíduos assistidos"} 
          value={stats.totalIndividuals} 
          subLabel="Impacto Direto" 
          color="indigo"
        />
        <StatCard 
          label="Segurança Alimentar" 
          value={stats.foodBaskets} 
          subLabel="Cestas Doadas" 
          color="orange"
        />
        <StatCard 
          label={isPastoral ? "Atendimento Humano" : "Ações de Campo"} 
          value={stats.interactions} 
          subLabel="Visitas/Orações" 
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-dark-surface p-8 rounded-3xl border border-dark-border shadow-2xl flex flex-col h-[450px]">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2.5 bg-blue-900/30 text-blue-400 rounded-xl">
              <TrendingUp size={24} />
            </div>
            <div>
              <h3 className="font-black text-white uppercase tracking-tight text-lg">{isPastoral ? 'Necessidades Prioritárias' : 'Volume de Demandas'}</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Distribuição por categoria</p>
            </div>
          </div>
          <div className="flex-1 w-full overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.demandData} layout="vertical" margin={{ left: 60, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#1e293b" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 700 }}
                  width={160}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#1e293b' }} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={32}>
                  {stats.demandData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profile Chart */}
        <div className="bg-dark-surface p-8 rounded-3xl border border-dark-border shadow-2xl flex flex-col h-[450px]">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2.5 bg-green-900/30 text-green-400 rounded-xl">
              <Users2 size={24} />
            </div>
            <div>
              <h3 className="font-black text-white uppercase tracking-tight text-lg">{isPastoral ? 'Perfil do Rebanho' : 'Público Beneficiário'}</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Composição familiar</p>
            </div>
          </div>
          <div className="flex-1 w-full overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.profileData}
                  cx="50%"
                  cy="45%"
                  innerRadius={70}
                  outerRadius={105}
                  paddingAngle={10}
                  dataKey="value"
                  animationBegin={200}
                >
                  {stats.profileData.map((_, index) => (
                    <Cell key={`cell-profile-${index}`} fill={COLORS[(index + 3) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  verticalAlign="bottom" 
                  align="center" 
                  iconType="circle" 
                  wrapperStyle={{ fontSize: '10px', paddingTop: '30px', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Resource Table */}
      <div className="bg-dark-surface rounded-3xl border border-dark-border overflow-hidden shadow-2xl">
        <div className="px-8 py-6 border-b border-dark-border bg-slate-900/50 flex justify-between items-center">
          <div>
            <h3 className="font-black text-white uppercase tracking-tight text-lg">Monitoramento de Atividades</h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Últimos registros computados</p>
          </div>
          <span className="text-[10px] text-blue-400 bg-blue-900/20 px-4 py-1.5 rounded-full font-black uppercase tracking-widest border border-blue-900/30">{entries.length} Total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-slate-500 font-black uppercase text-[10px] tracking-[0.2em] border-b border-dark-border bg-dark-surface/50">
                <th className="px-8 py-5">Cronologia</th>
                <th className="px-8 py-5">Indivíduo / Família</th>
                <th className="px-8 py-5">Composição</th>
                <th className="px-8 py-5">Ações Registradas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border">
              {entries.slice(0, 15).map(entry => (
                <tr key={entry.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-8 py-5 text-slate-400 font-bold">{new Date(entry.timestamp).toLocaleDateString('pt-BR')}</td>
                  <td className="px-8 py-5 font-black text-white uppercase tracking-tight">{entry.name}</td>
                  <td className="px-8 py-5">
                    <div className="flex gap-2">
                      {entry.hasChildren && <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-lg shadow-emerald-900/40" title="Crianças"></div>}
                      {entry.hasElderly && <div className="w-3 h-3 rounded-full bg-blue-500 shadow-lg shadow-blue-900/40" title="Idosos"></div>}
                      {!entry.hasChildren && !entry.hasElderly && <div className="w-3 h-3 rounded-full bg-slate-700 shadow-sm" title="Adultos"></div>}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-wrap gap-2">
                      {entry.actionsTaken.slice(0, 3).map(a => (
                        <span key={a} className="text-[9px] bg-slate-800 text-slate-300 px-2 py-1 rounded-md font-black uppercase tracking-widest border border-slate-700/50">{a}</span>
                      ))}
                      {entry.actionsTaken.length > 3 && <span className="text-[9px] text-slate-600 font-black">+{entry.actionsTaken.length - 3}</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportView;
