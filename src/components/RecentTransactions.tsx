/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Transaction } from '../types';
import { formatCurrency } from '../lib/utils';
import * as Icons from 'lucide-react';

interface RecentTransactionsProps {
  expenses: Transaction[];
  onSelect: (transaction: Transaction) => void;
}

export function RecentTransactions({ expenses, onSelect }: RecentTransactionsProps) {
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

  if (expenses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white dark:bg-[#111319] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/60 dark:shadow-xl dark:shadow-black/20 flex flex-col items-center justify-center text-center h-full min-h-[300px] transition-colors duration-200"
      >
        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800/50 rounded-2xl flex items-center justify-center text-slate-400 dark:text-slate-600 mb-4 border border-slate-200 dark:border-slate-700/50">
          <Icons.Inbox className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Tus gastos van a vivir aquí</h3>
        <p className="text-slate-500 text-sm max-w-[200px]">
          Cada vez que pagues algo, lo registras y aparece en esta lista.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white dark:bg-[#111319] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/60 dark:shadow-xl dark:shadow-black/20 flex flex-col h-full transition-colors duration-200"
    >
      <div className="space-y-6 flex-1">
        {expenses.map((expense, index) => {
          const isIncome = expense.type === 'income';
          const IconComponent = isIncome ? Icons.Banknote : (Icons as any)[expense.iconName] || Icons.CircleHelp;
          const colorClasses = getIconColor(expense);
          
          return (
            <motion.button
              key={expense.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => onSelect(expense)}
              className="w-full flex items-center justify-between group cursor-pointer text-left"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl ${colorClasses} flex items-center justify-center transition-all group-hover:scale-110 shadow-lg`}>
                  <IconComponent className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white text-base leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {expense.description || expense.category}
                  </p>
                  <p className="text-xs font-medium text-slate-500 mt-1">
                    {expense.date} • {isIncome ? 'Ingreso' : 'Gasto'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-bold text-base ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                  {isIncome ? '+' : '-'}{formatCurrency(expense.amount)}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-10 p-5 bg-blue-50 dark:bg-blue-500/5 rounded-2xl border border-blue-200/70 dark:border-blue-500/10">
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
            <Icons.Info className="w-5 h-5 text-blue-600 dark:text-blue-500" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-blue-900 dark:text-blue-200/90 leading-tight">
              Has realizado <span className="text-blue-600 dark:text-blue-400 font-bold">{expenses.length}</span> movimientos recientes.
            </p>
            <p className="text-xs text-blue-700/70 dark:text-blue-200/50">Mantén el control de tu presupuesto.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
