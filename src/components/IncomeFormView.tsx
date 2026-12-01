/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction } from '../types';
import { formatLiveNumber, parseFormattedNumber } from '../lib/utils';
import { 
  ArrowLeft, 
  Save, 
  Tag, 
  DollarSign, 
  FileText, 
  Check, 
  Calendar as CalendarIcon, 
  CreditCard,
  X,
  CheckCircle2
} from 'lucide-react';

interface IncomeFormViewProps {
  onSave: (income: Omit<Transaction, 'id'>) => void;
  onBack: () => void;
}

const CATEGORIES = [
  { name: 'Salario', icon: 'Wallet' },
  { name: 'Trabajo independiente', icon: 'Briefcase' },
  { name: 'Negocio', icon: 'Store' },
  { name: 'Inversiones', icon: 'TrendingUp' },
  { name: 'Regalo', icon: 'Gift' },
  { name: 'Bonificación', icon: 'Award' },
  { name: 'Reembolso', icon: 'RotateCcw' },
  { name: 'Otro', icon: 'CircleEllipsis' },
];

const PAYMENT_METHODS = [
  'Efectivo',
  'Cuenta bancaria',
  'Nequi',
  'Daviplata',
  'Tarjeta',
  'Otro',
];

export function IncomeFormView({ onSave, onBack }: IncomeFormViewProps) {
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [note, setNote] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFormattedNumber(amount);
    if (numericAmount <= 0) return;

    setIsVerifying(true);
    
    // Simulate verification and save
    setTimeout(() => {
      setIsVerifying(false);
      setShowSuccess(true);
      
      setTimeout(() => {
        const [y, m, d] = date.split('-').map(Number);
        const localDate = y && m && d ? new Date(y, m - 1, d, 12, 0, 0) : new Date();
        onSave({
          amount: numericAmount,
          category: category.name,
          description: description || category.name,
          date: localDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
          fullDate: localDate,
          iconName: 'Banknote',
          note: note,
          type: 'income',
          paymentMethod: paymentMethod,
        });
      }, 1500);
    }, 800);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(formatLiveNumber(e.target.value));
  };

  if (showSuccess) {
    return (
      <div className="max-w-xl mx-auto min-h-[60vh] flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          className="w-24 h-24 bg-emerald-500/20 rounded-[2.5rem] flex items-center justify-center mb-8 border-4 border-emerald-500/30 shadow-2xl shadow-emerald-500/20"
        >
          <CheckCircle2 className="w-12 h-12 text-emerald-500" />
        </motion.div>
        <motion.h2 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-black text-slate-900 dark:text-white mb-4"
        >
          ¡Ingreso registrado!
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-slate-500 dark:text-slate-400 text-lg"
        >
          ✅ Ingreso registrado correctamente. Volviendo al dashboard...
        </motion.p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-10">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-3 bg-white dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-2xl border border-slate-200 dark:border-slate-700 transition-all hover:scale-110"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Registrar nuevo ingreso</h2>
          <p className="text-slate-500 font-medium">Aumenta tu presupuesto mensual</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-8 pb-10">
        {/* Amount Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-[#111319] p-10 rounded-[3rem] border-2 border-[#5B3DF5]/20 shadow-lg shadow-[#5B3DF5]/10 dark:shadow-2xl flex flex-col items-center gap-6 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#5B3DF5]/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2"></div>
          
          <div className="w-16 h-16 bg-[#5B3DF5]/20 rounded-[1.5rem] flex items-center justify-center text-[#5B3DF5] border-2 border-[#5B3DF5]/30 mb-2 shadow-xl shadow-[#5B3DF5]/20">
            <DollarSign className="w-8 h-8" />
          </div>
          <div className="relative w-full text-center">
            <input 
              autoFocus
              type="text"
              placeholder="0"
              value={amount}
              onChange={handleAmountChange}
              className="bg-transparent text-slate-900 dark:text-white text-6xl font-black text-center focus:outline-none w-full placeholder:text-slate-300 dark:placeholder:text-slate-800 tracking-tighter"
            />
            <p className="text-[#5B3DF5] font-black mt-3 tracking-[0.2em] text-sm uppercase opacity-80">PESOS COLOMBIANOS (COP)</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Description */}
          <div className="flex flex-col gap-4">
            <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Descripción
            </label>
            <input 
              type="text"
              placeholder="Ej: Salario Julio"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-white dark:bg-[#111319] border-2 border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 text-slate-900 dark:text-white focus:outline-none focus:border-[#5B3DF5]/50 transition-all font-bold"
            />
          </div>

          {/* Date */}
          <div className="flex flex-col gap-4">
            <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
              <CalendarIcon className="w-4 h-4" />
              Fecha del ingreso
            </label>
            <input 
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-white dark:bg-[#111319] border-2 border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 text-slate-900 dark:text-white focus:outline-none focus:border-[#5B3DF5]/50 transition-all font-bold appearance-none"
            />
          </div>

          {/* Category */}
          <div className="flex flex-col gap-4">
            <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Categoría
            </label>
            <select
              value={category.name}
              onChange={(e) => setCategory(CATEGORIES.find(c => c.name === e.target.value) || CATEGORIES[0])}
              className="bg-white dark:bg-[#111319] border-2 border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 text-slate-900 dark:text-white focus:outline-none focus:border-[#5B3DF5]/50 transition-all font-bold appearance-none cursor-pointer"
            >
              {CATEGORIES.map(cat => (
                <option key={cat.name} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Payment Method */}
          <div className="flex flex-col gap-4">
            <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Medio de pago
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="bg-white dark:bg-[#111319] border-2 border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 text-slate-900 dark:text-white focus:outline-none focus:border-[#5B3DF5]/50 transition-all font-bold appearance-none cursor-pointer"
            >
              {PAYMENT_METHODS.map(method => (
                <option key={method} value={method}>{method}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Observations */}
        <div className="flex flex-col gap-4">
          <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Observaciones
          </label>
          <textarea 
            placeholder="Información adicional sobre este ingreso..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="bg-white dark:bg-[#111319] border-2 border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-slate-900 dark:text-white focus:outline-none focus:border-[#5B3DF5]/50 transition-all resize-none h-32 font-medium"
          ></textarea>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-4 mt-4">
          <button
            disabled={!amount || isVerifying}
            className={`w-full py-6 rounded-[2.5rem] font-black text-xl flex items-center justify-center gap-3 transition-all shadow-2xl ${
              !amount || isVerifying
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                : 'bg-[#5B3DF5] hover:bg-[#4A2ED4] text-white shadow-[#5B3DF5]/30 hover:scale-[1.02] active:scale-95'
            }`}
          >
            {isVerifying ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="w-7 h-7 border-3 border-white/20 border-t-white rounded-full"
              />
            ) : (
              <>
                <Save className="w-6 h-6" />
                Guardar ingreso
              </>
            )}
          </button>
          
          <button
            type="button"
            onClick={onBack}
            className="w-full py-6 rounded-[2.5rem] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all flex items-center justify-center gap-2 hover:bg-slate-200/60 dark:hover:bg-slate-800/50"
          >
            <X className="w-5 h-5" />
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
