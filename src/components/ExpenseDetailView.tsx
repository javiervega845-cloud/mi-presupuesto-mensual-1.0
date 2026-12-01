/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Transaction } from '../types';
import { formatCurrency } from '../lib/utils';
import * as Icons from 'lucide-react';
import { ArrowLeft, Edit3, Calendar, Tag, FileText, Trash2, Banknote } from 'lucide-react';

interface ExpenseDetailViewProps {
  expense?: Transaction | null;
  onBack: () => void;
}

export function ExpenseDetailView({ expense, onBack }: ExpenseDetailViewProps) {
  if (!expense) {
    return (
      <div className="max-w-2xl mx-auto flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Volver</span>
          </button>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-[#111319] p-20 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/60 dark:shadow-2xl flex flex-col items-center justify-center text-center gap-4"
        >
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800/50 rounded-2xl flex items-center justify-center text-slate-400 dark:text-slate-600 border border-slate-200 dark:border-slate-700/50 mb-2">
            <Icons.MousePointerClick className="w-8 h-8" />
          </div>
          <p className="text-slate-500 font-medium italic">
            Selecciona un gasto en Movimientos para ver el detalle
          </p>
        </motion.div>
      </div>
    );
  }

  const isIncome = expense.type === 'income';
  const IconComponent = isIncome ? Banknote : (Icons as any)[expense.iconName] || Icons.CircleHelp;

  const getIconColor = (transaction: Transaction) => {
    if (transaction.type === 'income') return 'text-emerald-500 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20';

    switch (transaction.iconName) {
      case 'Home': return 'text-violet-500 dark:text-violet-400 bg-violet-500/10 border-violet-500/20';
      case 'Utensils': return 'text-indigo-500 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
      case 'Bus': return 'text-blue-500 dark:text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'Zap': return 'text-amber-500 dark:text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'Film': return 'text-emerald-500 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'ShoppingBag': return 'text-pink-500 dark:text-pink-400 bg-pink-500/10 border-pink-500/20';
      default: return 'text-slate-500 dark:text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const colorStyles = getIconColor(expense);

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Volver</span>
        </button>
        <div className="flex items-center gap-3">
           <button className="p-2 bg-white dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl border border-slate-200 dark:border-slate-700 transition-colors">
            <Trash2 className="w-5 h-5" />
          </button>
          <button className={`flex items-center gap-2 px-5 py-2 ${isIncome ? 'bg-[#5B3DF5] hover:bg-[#4A2ED4]' : 'bg-blue-600 hover:bg-blue-500'} text-white rounded-xl font-bold transition-colors`}>
            <Edit3 className="w-5 h-5" />
            Editar
          </button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-[#111319] p-10 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/60 dark:shadow-2xl relative overflow-hidden"
      >
        <div className={`absolute top-0 right-0 w-64 h-64 opacity-10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 ${colorStyles.split(' ')[1]}`}></div>
        
        <div className="flex flex-col items-center text-center relative z-10">
          <div className={`w-24 h-24 rounded-[2rem] border-2 ${colorStyles} flex items-center justify-center mb-6 shadow-2xl`}>
            <IconComponent className="w-12 h-12" />
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-medium uppercase tracking-widest text-xs mb-2">{isIncome ? 'Ingreso registrado' : 'Gasto registrado'}</p>
          <h2 className={`text-4xl font-black mb-8 tracking-tighter ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
            {isIncome ? '+' : '-'}{formatCurrency(expense.amount)}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-200 dark:border-slate-800/50">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800/50 rounded-xl flex items-center justify-center text-slate-500 border border-slate-200 dark:border-slate-700/50">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Categoría</p>
              <p className="text-slate-900 dark:text-white font-bold">{expense.category}</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800/50 rounded-xl flex items-center justify-center text-slate-500 border border-slate-200 dark:border-slate-700/50">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Fecha y Hora</p>
              <p className="text-slate-900 dark:text-white font-bold">{expense.date}</p>
            </div>
          </div>

          {isIncome && expense.paymentMethod && (
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800/50 rounded-xl flex items-center justify-center text-slate-500 border border-slate-200 dark:border-slate-700/50">
                <Icons.CreditCard className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Medio de pago</p>
                <p className="text-slate-900 dark:text-white font-bold">{expense.paymentMethod}</p>
              </div>
            </div>
          )}

          <div className="md:col-span-2 flex items-start gap-4">
            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800/50 rounded-xl flex items-center justify-center text-slate-500 border border-slate-200 dark:border-slate-700/50">
              <FileText className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Nota</p>
              <p className="text-slate-600 dark:text-slate-300 italic">
                {expense.note || 'Sin nota adicional'}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className={`p-6 ${isIncome ? 'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/10' : 'bg-blue-50 dark:bg-blue-500/5 border-blue-200 dark:border-blue-500/10'} rounded-3xl border flex items-center gap-4`}>
        <div className={`w-12 h-12 ${isIncome ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-blue-500/20 text-blue-600 dark:text-blue-400'} rounded-2xl flex items-center justify-center`}>
          <Icons.ShieldCheck className="w-6 h-6" />
        </div>
        <p className={`text-sm ${isIncome ? 'text-emerald-800 dark:text-emerald-200/70' : 'text-blue-800 dark:text-blue-200/70'} font-medium`}>
          Este {isIncome ? 'ingreso' : 'gasto'} ha sido verificado y {isIncome ? 'sumado a' : 'descontado de'} tu <span className={`${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400'} font-bold`}>presupuesto mensual</span> automáticamente.
        </p>
      </div>
    </div>
  );
}
