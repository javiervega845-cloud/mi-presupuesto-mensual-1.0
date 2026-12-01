/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Transaction } from '../types';
import { formatCurrency } from '../lib/utils';
import * as Icons from 'lucide-react';
import { ArrowLeft, Search, Banknote } from 'lucide-react';

interface ExpenseListViewProps {
  expenses: Transaction[];
  onBack: () => void;
  onSelect: (transaction: Transaction) => void;
  onRequestAdd?: () => void;
}

export function ExpenseListView({ expenses, onBack, onSelect, onRequestAdd }: ExpenseListViewProps) {
  const getIconColor = (transaction: Transaction) => {
    if (transaction.type === 'income') return 'bg-emerald-500/20 text-emerald-400';

    switch (transaction.iconName) {
      case 'Home': return 'bg-violet-500/20 text-violet-500 dark:text-violet-400';
      case 'Utensils': return 'bg-indigo-500/20 text-indigo-400';
      case 'Bus': return 'bg-blue-500/20 text-blue-400';
      case 'Zap': return 'bg-amber-500/20 text-amber-400';
      case 'Film': return 'bg-emerald-500/20 text-emerald-400';
      case 'ShoppingBag': return 'bg-pink-500/20 text-pink-400';
      default: return 'bg-slate-500/20 text-slate-400';
    }
  };

  const isEmpty = expenses.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Volver</span>
        </button>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Movimientos</h2>
        <div className="w-10 h-10 bg-white dark:bg-slate-800/50 rounded-xl flex items-center justify-center border border-slate-200 dark:border-slate-700/50">
          <Search className="w-5 h-5 text-slate-500 dark:text-slate-400" />
        </div>
      </div>

      {isEmpty ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-[#111319] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/60 dark:shadow-xl p-12 flex flex-col items-center text-center gap-6"
        >
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800/50 rounded-3xl flex items-center justify-center text-slate-400 dark:text-slate-600 border border-slate-200 dark:border-slate-700/50">
            <Icons.Layers className="w-10 h-10" />
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Tus gastos van a vivir aquí</h3>
            <p className="text-slate-500 max-w-sm">
              Cada vez que pagues algo, lo registras y aparece en esta lista.
            </p>
          </div>
          <button
            onClick={onRequestAdd}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black transition-all hover:scale-105 active:scale-95"
          >
            Registrar gasto
          </button>
        </motion.div>
      ) : (
        <div className="bg-white dark:bg-[#111319] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/60 dark:shadow-xl overflow-hidden">
          <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
            {expenses.sort((a, b) => b.fullDate.getTime() - a.fullDate.getTime()).map((expense, index) => {
            const isIncome = expense.type === 'income';
            const IconComponent = isIncome ? Banknote : (Icons as any)[expense.iconName] || Icons.CircleHelp;
            const colorClasses = getIconColor(expense);
            
            return (
              <motion.button
                key={expense.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => onSelect(expense)}
                className="w-full flex items-center justify-between p-6 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all text-left group"
              >
                <div className="flex items-center gap-5">
                  <div className={`w-14 h-14 rounded-2xl ${colorClasses} flex items-center justify-center shadow-lg`}>
                    <IconComponent className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white text-lg leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {expense.description || expense.category}
                    </p>
                    <p className="text-sm font-medium text-slate-500 mt-1">
                      {expense.date} • {isIncome ? 'Ingreso' : 'Gasto'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <p className={`font-bold text-xl ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                    {isIncome ? '+' : '-'}{formatCurrency(expense.amount)}
                  </p>
                  <Icons.ChevronRight className="w-5 h-5 text-slate-400 dark:text-slate-600 group-hover:text-slate-600 dark:group-hover:text-slate-400" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    )}
  </div>
);
}
