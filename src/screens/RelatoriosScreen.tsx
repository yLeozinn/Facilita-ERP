import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Rectangle } from 'recharts';
import { apiFetch } from '@/services/api';

type Venda = {
  id: string;
  valorTotal: number;
  metodoPagamento: 'credito' | 'debito' | 'dinheiro';
  dataHora: string;
};

export default function RelatoriosScreen() {
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [filtro, setFiltro] = useState<'hoje' | 'semana' | 'mes'>('mes');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const buscarVendas = async () => {
      try {
        const response = await apiFetch('/api/vendas/historico');
        if (response.ok) {
          const data = await response.json();
          setVendas(data);
        }
      } catch (error) {
        console.error('Erro ao buscar relatórios:', error);
      } finally {
        setIsLoading(false);
      }
    };
    buscarVendas();
  }, []);

  // Filtra as vendas com base no período selecionado
  const vendasFiltradas = vendas.filter(venda => {
    const dataVenda = new Date(venda.dataHora);
    const hoje = new Date();
    
    if (filtro === 'hoje') {
      return dataVenda.toDateString() === hoje.toDateString();
    } else if (filtro === 'semana') {
      const seteDiasAtras = new Date();
      seteDiasAtras.setDate(hoje.getDate() - 7);
      return dataVenda >= seteDiasAtras;
    } else {
      return dataVenda.getMonth() === hoje.getMonth() && dataVenda.getFullYear() === hoje.getFullYear();
    }
  });

  // Cálculos do Dashboard
  const faturamentoTotal = vendasFiltradas.reduce((acc, v) => acc + v.valorTotal, 0);
  const qtdVendas = vendasFiltradas.length;
  const ticketMedio = qtdVendas > 0 ? faturamentoTotal / qtdVendas : 0;

  // Dados para o Gráfico de Formas de Pagamento
  const vendasPorMetodo = [
    { name: 'Crédito', value: vendasFiltradas.filter(v => v.metodoPagamento === 'credito').reduce((acc, v) => acc + v.valorTotal, 0), color: '#3B82F6' },
    { name: 'Débito', value: vendasFiltradas.filter(v => v.metodoPagamento === 'debito').reduce((acc, v) => acc + v.valorTotal, 0), color: '#10B981' },
    { name: 'Dinheiro', value: vendasFiltradas.filter(v => v.metodoPagamento === 'dinheiro').reduce((acc, v) => acc + v.valorTotal, 0), color: '#F59E0B' },
  ];

  const formatCurrency = (value: number) => `R$ ${value.toFixed(2).replace('.', ',')}`;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-500">
        Carregando painel financeiro...
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 pb-24 bg-gray-50/50 dark:bg-gray-900 min-h-screen transition-colors animate-fade-in">
      
      {/* Filtros de Período */}
      <div className="flex bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border border-gray-100 dark:border-gray-700">
        {(['hoje', 'semana', 'mes'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFiltro(f)}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all capitalize ${
              filtro === f 
              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shadow-sm' 
              : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50'
            }`}
          >
            {f === 'mes' ? 'Este Mês' : f === 'semana' ? '7 Dias' : 'Hoje'}
          </button>
        ))}
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col justify-center">
          <span className="text-xs font-bold text-gray-400 mb-1">Faturamento</span>
          <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{formatCurrency(faturamentoTotal)}</span>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col justify-center">
          <span className="text-xs font-bold text-gray-400 mb-1">Total de Vendas</span>
          <span className="text-lg font-bold text-gray-800 dark:text-gray-100">{qtdVendas}</span>
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-gray-400">Ticket Médio</span>
          <span className="text-sm font-bold text-gray-700 dark:text-gray-200">{formatCurrency(ticketMedio)}</span>
        </div>
      </div>

      {/* Gráfico: Formas de Pagamento */}
      <section className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <h3 className="text-xs font-bold text-gray-500 uppercase mb-4 text-center">Receitas por Pagamento</h3>
        
        {faturamentoTotal === 0 ? (
          <div className="h-[200px] flex items-center justify-center text-xs text-gray-400">
            Nenhuma venda neste período.
          </div>
        ) : (
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vendasPorMetodo} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9CA3AF', fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} tickFormatter={(val) => `R$${val}`} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold' }}
                  formatter={(value: any) => [formatCurrency(Number(value) || 0), 'Faturamento']}
                />
                <Bar 
                  dataKey="value" 
                  maxBarSize={40}
                  shape={(props: any) => <Rectangle {...props} fill={props.payload.color} radius={[6, 6, 0, 0]} />}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

    </div>
  );
}