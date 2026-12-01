/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Expense } from '../types';
import { formatLiveNumber, parseFormattedNumber } from '../lib/utils';
import { ArrowLeft, Save, Tag, DollarSign, FileText, Check } from 'lucide-react';

interface ExpenseFormViewProps {
  onSave: (expense: Omit<Expense, 'id'>) => void;
  onBack: () => void;
}

const CATEGORIES = [
  { name: 'Arriendo', icon: 'Home', color: 'violet' },
  { name: 'Alimentación', icon: 'Utensils', color: 'indigo' },
  { name: 'Transporte', icon: 'Bus', color: 'blue' },
  { name: 'Servicios públicos', icon: 'Zap', color: 'amber' },
  { name: 'Entretenimiento y ocio', icon: 'Film', color: 'emerald' },
  { name: 'Ropa y compras personales', icon: 'ShoppingBag', color: 'pink' },
];

export function ExpenseFormView({ onSave, onBack }: ExpenseFormViewProps) {
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [note, setNote] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFormattedNumber(amount);
    if (numericAmount <= 0) return;

    setIsVerifying(true);
    
    // Simulate verification
    setTimeout(() => {
      onSave({
        amount: numericAmount,
        category: category.name,
        date: 'Hoy, ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
        fullDate: new Date(),
        iconName: category.icon,
        note: note,
        type: 'expense',
      });
    }, 800);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(formatLiveNumber(e.target.value));
  };

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 bg-white dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Registrar nuevo gasto</h2>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Amount Input */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-[#111319] p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/60 dark:shadow-2xl flex flex-col items-center gap-4"
        >
          <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-500 border border-blue-500/20 mb-2">
            <DollarSign className="w-6 h-6" />
          </div>
          <div className="relative w-full text-center">
            <input 
              autoFocus
              type="text"
              placeholder="0"
              value={amount}
              onChange={handleAmountChange}
              className="bg-transparent text-slate-900 dark:text-white text-5xl font-black text-center focus:outline-none w-full placeholder:text-slate-300 dark:placeholder:text-slate-800"
            />
            <p className="text-slate-500 font-bold mt-2 tracking-widest text-sm">PESOS COLOMBIANOS (COP)</p>
          </div>
        </motion.div>

        {/* Category Selection */}
        <div className="flex flex-col gap-4">
          <label className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Tag className="w-4 h-4" />
            Categoría
          </label>
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setCategory(cat)}
                className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${
                  category.name === cat.name 
                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20' 
                    : 'bg-white dark:bg-slate-800/30 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  category.name === cat.name ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800'
                }`}>
                  <Check className={`w-4 h-4 ${category.name === cat.name ? 'opacity-100' : 'opacity-0'}`} />
                </div>
                <span className="text-sm font-bold truncate">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Note Input */}
        <div className="flex flex-col gap-4">
          <label className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Nota (Opcional)
          </label>
          <textarea 
            placeholder="¿En qué gastaste este dinero?"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 transition-colors resize-none h-24"
          ></textarea>
        </div>

        {/* Submit Button */}
        <button
          disabled={!amount || isVerifying}
          className={`w-full py-5 rounded-[2rem] font-black text-xl flex items-center justify-center gap-3 transition-all mt-4 ${
            !amount || isVerifying
              ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-2xl shadow-blue-600/30 active:scale-95'
          }`}
        >
          {isVerifying ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full"
            />
          ) : (
            <>
              <Save className="w-6 h-6" />
              Guardar gasto
            </>
          )}
        </button>
      </form>
    </div>
  );
}
