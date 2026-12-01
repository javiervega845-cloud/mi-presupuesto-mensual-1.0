/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SummaryCards } from './components/SummaryCards';
import { ExpenseChart } from './components/ExpenseChart';
import { RecentTransactions } from './components/RecentTransactions';
import { ExpenseListView } from './components/ExpenseListView';
import { ExpenseDetailView } from './components/ExpenseDetailView';
import { ExpenseFormView } from './components/ExpenseFormView';
import { IncomeFormView } from './components/IncomeFormView';
import { AssistantDrawer } from './components/AssistantDrawer';
import { MOCK_SUMMARY } from './data';
import { LayoutDashboard, ChevronDown, Moon, Sun, PlusCircle, ArrowRight, TrendingUp, Bot, Pencil, Check, CalendarCheck } from 'lucide-react';
import { View, Transaction, DailySpending } from './types';

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

function getActualMonthYear() {
  const now = new Date();
  return {
    month: MONTHS[now.getMonth()],
    year: now.getFullYear(),
  };
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('mi_presupuesto_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    localStorage.setItem('mi_presupuesto_theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('mi_presupuesto_transactions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((t: any) => ({
          ...t,
          fullDate: new Date(t.fullDate)
        }));
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    const saved = localStorage.getItem('mi_presupuesto_budget');
    return saved ? Number(saved) : 0;
  });

  useEffect(() => {
    localStorage.setItem('mi_presupuesto_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('mi_presupuesto_budget', monthlyBudget.toString());
  }, [monthlyBudget]);

  const [isAutoDate, setIsAutoDate] = useState<boolean>(() => {
    return localStorage.getItem('mi_presupuesto_auto_date') !== 'false';
  });

  const [currentMonth, setCurrentMonth] = useState<string>(() => {
    const auto = localStorage.getItem('mi_presupuesto_auto_date') !== 'false';
    if (auto) return getActualMonthYear().month;
    return localStorage.getItem('mi_presupuesto_month') || getActualMonthYear().month;
  });

  const [currentYear, setCurrentYear] = useState<number>(() => {
    const auto = localStorage.getItem('mi_presupuesto_auto_date') !== 'false';
    if (auto) return getActualMonthYear().year;
    const saved = localStorage.getItem('mi_presupuesto_year');
    return saved ? Number(saved) : getActualMonthYear().year;
  });

  useEffect(() => {
    localStorage.setItem('mi_presupuesto_auto_date', String(isAutoDate));
  }, [isAutoDate]);

  useEffect(() => {
    localStorage.setItem('mi_presupuesto_month', currentMonth);
  }, [currentMonth]);

  useEffect(() => {
    localStorage.setItem('mi_presupuesto_year', currentYear.toString());
  }, [currentYear]);

  // Automatically keep month and year synced with system clock when auto-date is active
  useEffect(() => {
    if (!isAutoDate) return;

    const syncDate = () => {
      const actual = getActualMonthYear();
      setCurrentMonth((prev) => (prev !== actual.month ? actual.month : prev));
      setCurrentYear((prev) => (prev !== actual.year ? actual.year : prev));
    };

    syncDate();
    const intervalId = setInterval(syncDate, 60_000);
    window.addEventListener('focus', syncDate);
    document.addEventListener('visibilitychange', syncDate);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', syncDate);
      document.removeEventListener('visibilitychange', syncDate);
    };
  }, [isAutoDate]);

  const [isDateSelectorOpen, setIsDateSelectorOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [userName, setUserName] = useState(() => {
    return localStorage.getItem('mi_presupuesto_user_name') || 'Usuario';
  });
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(userName);

  useEffect(() => {
    localStorage.setItem('mi_presupuesto_user_name', userName);
    setNameInput(userName);
  }, [userName]);

  const years = useMemo(() => {
    const actualYear = getActualMonthYear().year;
    const baseYears = [actualYear - 2, actualYear - 1, actualYear, actualYear + 1, actualYear + 2];
    if (!baseYears.includes(currentYear)) {
      return [...baseYears, currentYear].sort((a, b) => a - b);
    }
    return baseYears;
  }, [currentYear]);

  const handleSelectMonth = (month: string) => {
    setCurrentMonth(month);
    const actual = getActualMonthYear();
    setIsAutoDate(month === actual.month && currentYear === actual.year);
    setIsDateSelectorOpen(false);
  };

  const handleSelectYear = (year: number) => {
    setCurrentYear(year);
    const actual = getActualMonthYear();
    setIsAutoDate(currentMonth === actual.month && year === actual.year);
    setIsDateSelectorOpen(false);
  };

  const handleUseAutoDate = () => {
    const actual = getActualMonthYear();
    setCurrentMonth(actual.month);
    setCurrentYear(actual.year);
    setIsAutoDate(true);
    setIsDateSelectorOpen(false);
  };

  const budgetSummary = useMemo(() => {
    const totalSpent = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, e) => sum + e.amount, 0);
    
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, i) => sum + i.amount, 0);

    const adjustedBudget = monthlyBudget + totalIncome;
    const availableBalance = adjustedBudget - totalSpent;
    const percentSpent = adjustedBudget > 0 ? Number(((totalSpent / adjustedBudget) * 100).toFixed(1)) : 0;

    return {
      ...MOCK_SUMMARY,
      monthlyBudget,
      totalSpent,
      availableBalance,
      percentSpent,
    };
  }, [transactions, monthlyBudget]);

  const dailySpending = useMemo(() => {
    const daysInMonth = 31;
    const dailyMap = new Map<number, { income: number; expense: number; movements: number }>();
    
    transactions.forEach(t => {
      const parsedDate = t.fullDate instanceof Date ? t.fullDate : new Date(t.fullDate);
      const day = Number.isNaN(parsedDate.getTime()) ? new Date().getDate() : parsedDate.getDate();
      const current = dailyMap.get(day) || { income: 0, expense: 0, movements: 0 };

      if (t.type === 'income') {
        current.income += t.amount;
      } else {
        current.expense += t.amount;
      }
      current.movements += 1;
      dailyMap.set(day, current);
    });
      
    const data: DailySpending[] = [];
    for (let i = 1; i <= daysInMonth; i++) {
      const entry = dailyMap.get(i) || { income: 0, expense: 0, movements: 0 };
      data.push({
        day: i,
        amount: entry.expense,
        income: entry.income,
        expense: entry.expense,
        movements: entry.movements,
      });
    }
    return data;
  }, [transactions]);

  const handleAddTransaction = (newTransaction: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newTransaction,
      id: Math.random().toString(36).substring(2, 9),
    };
    setTransactions([transaction, ...transactions]);
    setCurrentView('dashboard');
  };

  const getCategoryIcon = (category: string) => {
    const normalized = category.toLowerCase();
    if (normalized.includes('arriendo') || normalized.includes('vivienda') || normalized.includes('alquiler')) return 'Home';
    if (normalized.includes('aliment') || normalized.includes('comida')) return 'Utensils';
    if (normalized.includes('transporte')) return 'Bus';
    if (normalized.includes('servicio')) return 'Zap';
    if (normalized.includes('entretenimiento') || normalized.includes('ocio')) return 'Film';
    if (normalized.includes('ropa') || normalized.includes('compra')) return 'ShoppingBag';
    return 'Tag';
  };

  const handleAssistantRegisterExpense = (data: { amount: number; date: string; description: string; category: string }) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data.date || '');
    const parsedDate = match
      ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0)
      : new Date(data.date || Date.now());
    const safeDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    const transaction: Transaction = {
      id: Math.random().toString(36).substring(2, 9),
      amount: data.amount,
      category: data.category,
      date: safeDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
      fullDate: safeDate,
      iconName: getCategoryIcon(data.category),
      note: data.description,
      type: 'expense'
    };
    setTransactions(prev => [transaction, ...prev]);
  };

  const handleSelectTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setCurrentView('detail');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f1117] text-slate-700 dark:text-slate-300 font-sans selection:bg-blue-500/30 pb-20 transition-colors duration-200">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#0f1117]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setCurrentView('dashboard')}
          >
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-600/20 group-hover:scale-110 transition-transform">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Mi Presupuesto Mensual
            </h1>
          </div>
          <div className="flex items-center gap-3 sm:gap-6">
            <div className="relative">
              <button 
                onClick={() => setIsDateSelectorOpen(!isDateSelectorOpen)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                  isDateSelectorOpen 
                    ? 'bg-slate-200 dark:bg-slate-800 border-blue-500/50 shadow-lg shadow-blue-500/10 text-slate-900 dark:text-white' 
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700/50 text-slate-700 dark:text-slate-300'
                }`}
              >
                {isAutoDate && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500" title="Fecha automática" />
                )}
                {currentMonth} {currentYear}
                <ChevronDown className={`w-4 h-4 opacity-50 transition-transform duration-300 ${isDateSelectorOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isDateSelectorOpen && (
                  <>
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-40"
                      onClick={() => setIsDateSelectorOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl shadow-slate-300/50 dark:shadow-black/50 z-50 p-4 overflow-hidden"
                    >
                      <div className="flex flex-col gap-4">
                        <button
                          onClick={handleUseAutoDate}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                            isAutoDate
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                              : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700/50 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <CalendarCheck className="w-4 h-4" />
                            Fecha actual (Automática)
                          </span>
                          {isAutoDate && <Check className="w-4 h-4" />}
                        </button>

                        <div>
                          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-3 px-2">Seleccionar Mes</p>
                          <div className="grid grid-cols-3 gap-1">
                            {MONTHS.map(m => (
                              <button
                                key={m}
                                onClick={() => handleSelectMonth(m)}
                                className={`px-2 py-2 rounded-lg text-xs font-bold transition-all ${
                                  currentMonth === m 
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                                }`}
                              >
                                {m.slice(0, 3)}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="border-t border-slate-200 dark:border-slate-800/50 pt-4">
                          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-3 px-2">Seleccionar Año</p>
                          <div className="flex flex-wrap gap-1">
                            {years.map(y => (
                              <button
                                key={y}
                                onClick={() => handleSelectYear(y)}
                                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                                  currentYear === y 
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                                }`}
                              >
                                {y}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <button 
              onClick={() => setIsAssistantOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 rounded-xl text-sm font-bold transition-all border border-blue-500/20 group"
            >
              <Bot className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Asistente AI</span>
            </button>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50">
              <button
                type="button"
                onClick={() => setTheme('light')}
                aria-label="Modo claro"
                title="Cambiar a modo claro"
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                <Sun className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                aria-label="Modo oscuro"
                title="Cambiar a modo oscuro"
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                <Moon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <AnimatePresence mode="wait">
          {currentView === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col gap-10"
            >
              {/* Welcome & Primary Action Area */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 dark:border-slate-800/40 pb-8">
                <div className="flex flex-col gap-1.5">
                  <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                    <span>{transactions.length === 0 ? '¡Bienvenido,' : 'Hola de nuevo,'}</span>
                    {isEditingName ? (
                      <span className="inline-flex items-center gap-1.5">
                        <input
                          autoFocus
                          type="text"
                          placeholder="Tu nombre o apodo"
                          className="bg-white dark:bg-slate-800/80 border-b-2 border-blue-500 outline-none px-2.5 py-0.5 rounded-lg text-2xl w-48 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:text-base"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          onBlur={() => {
                            setUserName(nameInput.trim() || 'Usuario');
                            setIsEditingName(false);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              setUserName(nameInput.trim() || 'Usuario');
                              setIsEditingName(false);
                            } else if (e.key === 'Escape') {
                              setNameInput(userName);
                              setIsEditingName(false);
                            }
                          }}
                        />
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setUserName(nameInput.trim() || 'Usuario');
                            setIsEditingName(false);
                          }}
                          className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
                          title="Guardar nombre"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsEditingName(true)}
                        className="inline-flex items-center gap-2 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors border-b border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500/50 pb-0.5 group/name"
                        title="Haz clic para escribir tu nombre o apodo"
                      >
                        <span>{userName}{transactions.length === 0 ? '!' : ''}</span>
                        <Pencil className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover/name:text-blue-600 dark:group-hover/name:text-blue-400 transition-colors" />
                      </button>
                    )}
                    <span className="animate-bounce-slow text-2xl">👋</span>
                  </h2>
                  <p className="text-slate-500 font-medium">
                    {transactions.length === 0 
                      ? 'Registra primero tus ingresos, después registras tus gastos y empieza a ver en qué se va la plata.' 
                      : `Resumen financiero de tu mes de ${currentMonth} ${currentYear}.`}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-2.5 bg-slate-100 dark:bg-slate-900/40 p-1.5 rounded-[1.25rem] border border-slate-200 dark:border-slate-800/50 shadow-inner shrink-0">
                  <button
                    onClick={() => setCurrentView('form')}
                    className={`flex items-center justify-center gap-2 px-5 py-2.5 whitespace-nowrap transition-all active:scale-95 border rounded-xl font-bold text-sm group ${
                      transactions.length === 0 
                        ? 'bg-blue-600 hover:bg-blue-500 text-white border-blue-500/50 shadow-xl shadow-blue-600/20' 
                        : 'bg-white hover:bg-slate-50 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/50 dark:hover:border-slate-600'
                    }`}
                  >
                    <PlusCircle className={`w-4 h-4 shrink-0 ${transactions.length === 0 ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors'}`} />
                    Registrar gastos
                  </button>
                  <button
                    onClick={() => setCurrentView('income_form')}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 whitespace-nowrap bg-[#5B3DF5] hover:bg-[#4A2ED4] text-white rounded-xl font-bold text-sm shadow-xl shadow-[#5B3DF5]/20 transition-all active:scale-95 hover:scale-[1.02] border border-[#5B3DF5]/50"
                  >
                    <TrendingUp className="w-4 h-4 shrink-0" />
                    Registrar ingreso
                  </button>
                </div>
              </div>

              {/* Financial Summary */}
              <SummaryCards 
                summary={budgetSummary} 
                onBudgetChange={setMonthlyBudget}
              />

              {/* Dashboard Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <ExpenseChart data={dailySpending} currentMonth={currentMonth} theme={theme} />
                </div>
                <div className="lg:col-span-1 flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Últimos movimientos</h3>
                    <button 
                      onClick={() => setCurrentView('list')}
                      className="text-blue-600 dark:text-blue-500 hover:text-blue-500 dark:hover:text-blue-400 text-sm font-bold flex items-center gap-1 group"
                    >
                      Ver todo
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                  <RecentTransactions 
                    expenses={transactions.slice(0, 5)} 
                    onSelect={handleSelectTransaction}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {currentView === 'list' && (
            <motion.div
              key="list"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <ExpenseListView 
                expenses={transactions} 
                onBack={() => setCurrentView('dashboard')}
                onSelect={handleSelectTransaction}
                onRequestAdd={() => setCurrentView('form')}
              />
            </motion.div>
          )}

          {currentView === 'detail' && selectedTransaction && (
            <motion.div
              key="detail"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ExpenseDetailView 
                expense={selectedTransaction} 
                onBack={() => setCurrentView('list')}
              />
            </motion.div>
          )}

          {currentView === 'form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
            >
              <ExpenseFormView 
                onSave={handleAddTransaction}
                onBack={() => setCurrentView('dashboard')}
              />
            </motion.div>
          )}

          {currentView === 'income_form' && (
            <motion.div
              key="income_form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
            >
              <IncomeFormView 
                onSave={handleAddTransaction}
                onBack={() => setCurrentView('dashboard')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer / Info */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200 dark:border-slate-800/50 mt-12">
        <p className="text-center text-slate-500 text-sm">
          &copy; {currentYear} Mi Presupuesto Mensual. Control financiero inteligente en pesos colombianos (COP).
        </p>
      </footer>

      <AssistantDrawer 
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        onRegisterExpense={handleAssistantRegisterExpense}
        userName={userName}
        availableBalance={budgetSummary.availableBalance}
      />
    </div>
  );
}
