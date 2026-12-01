/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BudgetSummary } from '../types';
import { formatCurrency, formatLiveNumber, parseFormattedNumber } from '../lib/utils';
import { Wallet, CreditCard, Banknote, Edit2, Check, X, AlertCircle, CheckCircle2 } from 'lucide-react';

interface SummaryCardsProps {
  summary: BudgetSummary;
  onBudgetChange: (val: number) => void;
}

export function SummaryCards({ summary, onBudgetChange }: SummaryCardsProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempBudget, setTempBudget] = useState(formatLiveNumber(summary.monthlyBudget.toString()));

  useEffect(() => {
    setTempBudget(formatLiveNumber(summary.monthlyBudget.toString()));
  }, [summary.monthlyBudget]);

  const handleSave = () => {
    const val = parseFormattedNumber(tempBudget);
    if (val > 0) {
      onBudgetChange(val);
      setIsEditing(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempBudget(formatLiveNumber(e.target.value));
  };

  const isPositive = summary.availableBalance >= 0;

  const cards = [
    {
      id: 'budget',
      title: 'Presupuesto mensual',
      value: summary.monthlyBudget,
      icon: Wallet,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
      isEditable: true,
    },
    {
      id: 'spent',
      title: 'Total gastado',
      value: summary.totalSpent,
      icon: CreditCard,
      color: 'text-rose-500',
      bgColor: 'bg-rose-500/10',
      borderColor: 'border-rose-500/20',
    },
    {
      id: 'available',
      title: 'Saldo disponible',
      value: summary.availableBalance,
      icon: Banknote,
      color: isPositive ? 'text-emerald-500' : 'text-rose-500',
      bgColor: isPositive ? 'bg-emerald-500/10' : 'bg-rose-500/10',
      borderColor: isPositive ? 'border-emerald-500/20' : 'border-rose-500/20',
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`bg-white dark:bg-[#111319] p-7 rounded-3xl border ${card.borderColor} flex ${card.isEditable && isEditing ? 'flex-col items-stretch' : 'items-center justify-between'} shadow-lg shadow-slate-200/60 dark:shadow-xl dark:shadow-black/20 group relative min-h-[140px] transition-colors duration-200`}
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{card.title}</p>
                {card.isEditable && !isEditing && (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              
              <AnimatePresence mode="wait">
                {card.isEditable && isEditing ? (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex items-center gap-2"
                  >
                    <div className="flex flex-col gap-4 w-full">
                      <div className="relative group/input w-full">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-bold text-xl">$</div>
                        <input 
                          autoFocus
                          type="text"
                          value={tempBudget}
                          onChange={handleInputChange}
                          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                          className="bg-slate-50 dark:bg-slate-900/50 border-2 border-slate-200 dark:border-slate-700 rounded-2xl pl-10 pr-4 py-4 text-slate-900 dark:text-white font-black text-2xl w-full focus:outline-none focus:border-blue-500/50 transition-all shadow-inner"
                          placeholder="0"
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={handleSave} 
                          className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95 flex items-center justify-center gap-2"
                        >
                          <Check className="w-5 h-5" />
                          Guardar
                        </button>
                        <button 
                          onClick={() => setIsEditing(false)} 
                          className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.h3 
                    key="value"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`text-2xl font-bold tracking-tight ${card.id === 'available' && !isPositive ? 'text-rose-500' : 'text-slate-900 dark:text-white'}`}
                  >
                    {formatCurrency(card.value)}
                  </motion.h3>
                )}
              </AnimatePresence>
            </div>
            {!(card.isEditable && isEditing) && (
              <div className={`${card.bgColor} p-4 rounded-2xl shrink-0`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white dark:bg-[#111319] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/60 dark:shadow-xl dark:shadow-black/20 transition-colors duration-200"
      >
        <div className="flex justify-between items-center mb-6">
          <div className="flex flex-col gap-1">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">Progreso del presupuesto</h4>
            <div className="flex items-center gap-2">
              {isPositive ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-bold uppercase tracking-wider border border-emerald-500/20">
                  <CheckCircle2 className="w-3 h-3" />
                  Balance positivo
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-full text-[10px] font-bold uppercase tracking-wider border border-rose-500/20">
                  <AlertCircle className="w-3 h-3" />
                  Balance negativo
                </div>
              )}
            </div>
          </div>
          <span className="text-base font-bold text-slate-500 dark:text-slate-400">
            <span className="text-slate-900 dark:text-white">{summary.percentSpent}%</span> gastado
          </span>
        </div>
        
        <div className="w-full bg-slate-100 dark:bg-slate-800/50 h-4 rounded-full overflow-hidden p-1 border border-slate-200 dark:border-slate-800">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(summary.percentSpent, 100)}%` }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className={`h-full rounded-full shadow-[0_0_15px_rgba(59,130,246,0.3)] ${
              summary.percentSpent > 100 ? 'bg-rose-600' :
              summary.percentSpent > 90 ? 'bg-rose-500' : 
              summary.percentSpent > 75 ? 'bg-amber-500' : 'bg-blue-600'
            }`}
          />
        </div>
        <div className="flex justify-between mt-4">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-600">0%</span>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-600">100%</span>
        </div>
      </motion.div>
    </div>
  );
}
