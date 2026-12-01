/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { DailySpending } from '../types';
import { formatCurrency } from '../lib/utils';

interface ExpenseChartProps {
  data: DailySpending[];
  currentMonth: string;
  theme: 'dark' | 'light';
}

function formatAxisValue(value: number) {
  if (value === 0) return '$0';
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    return `$${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `$${Math.round(value / 1000)}k`;
  }
  return `$${value}`;
}

export function ExpenseChart({ data, currentMonth, theme }: ExpenseChartProps) {
  const isDark = theme === 'dark';

  const maxExpense = Math.max(...data.map(d => d.expense), 0);
  const totalMovements = data.reduce((sum, d) => sum + d.movements, 0);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white dark:bg-[#111319] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/60 dark:shadow-xl dark:shadow-black/20 h-[480px] flex flex-col relative transition-colors duration-200"
    >
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Movimientos diarios</h3>
          <p className="text-sm text-slate-500">
            {totalMovements === 0
              ? 'Visualización de ingresos y gastos este mes'
              : `${totalMovements} ${totalMovements === 1 ? 'movimiento registrado' : 'movimientos registrados'} en ${currentMonth}`}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span className="text-xs text-slate-600 dark:text-slate-400">Ingresos</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-600"></div>
            <span className="text-xs text-slate-600 dark:text-slate-400">Gastos</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-500"></div>
            <span className="text-xs text-slate-600 dark:text-slate-400">Pico de gasto</span>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 16, right: 8, left: 0, bottom: 12 }} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#1e293b' : '#e2e8f0'} />
            <XAxis 
              dataKey="day" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
              dy={10}
              label={{ value: 'Día del mes', position: 'insideBottom', offset: -6, fill: isDark ? '#475569' : '#64748b', fontSize: 11, fontWeight: 600 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              width={60}
              tick={{ fill: '#64748b', fontSize: 11 }}
              tickFormatter={formatAxisValue}
              domain={[0, 'auto']}
            />
            <Tooltip 
              cursor={{ fill: isDark ? '#1e293b' : '#f1f5f9', radius: 8 }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const point = payload[0].payload as DailySpending;
                  return (
                    <div className="bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white p-3.5 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 text-sm font-medium min-w-[170px]">
                      <p className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2">
                        {point.day} de {currentMonth} • {point.movements} {point.movements === 1 ? 'movimiento' : 'movimientos'}
                      </p>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">Ingresos</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">+{formatCurrency(point.income)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">Gastos</span>
                          <span className="font-bold text-slate-900 dark:text-white">-{formatCurrency(point.expense)}</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar 
              dataKey="income" 
              name="Ingresos"
              fill="#10b981"
              radius={[6, 6, 0, 0]}
              maxBarSize={18}
            />
            <Bar 
              dataKey="expense" 
              name="Gastos"
              radius={[6, 6, 0, 0]}
              maxBarSize={18}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-expense-${index}`} 
                  fill={maxExpense > 0 && entry.expense === maxExpense ? '#f43f5e' : '#3b82f6'} 
                  fillOpacity={1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {totalMovements === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-slate-50/90 dark:bg-[#0f1117]/80 backdrop-blur-sm px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500">
              Aquí verás reflejados todos tus ingresos y gastos por día
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
