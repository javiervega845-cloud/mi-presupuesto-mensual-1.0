/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BudgetSummary, DailySpending, Expense } from './types';

export const MOCK_SUMMARY: BudgetSummary = {
  monthlyBudget: 3500000,
  totalSpent: 2150000,
  availableBalance: 1350000,
  percentSpent: 61.4,
};

export const MOCK_EXPENSES: Expense[] = [
  {
    id: '1',
    amount: 125000,
    category: 'Alimentación',
    date: 'Hoy, 2:30 PM',
    fullDate: new Date(),
    iconName: 'Utensils',
    note: 'Almuerzo con el equipo de trabajo',
    type: 'expense',
  },
  {
    id: '2',
    amount: 45000,
    category: 'Transporte',
    date: 'Hoy, 8:15 AM',
    fullDate: new Date(),
    iconName: 'Bus',
    note: 'Uber a la oficina',
    type: 'expense',
  },
  {
    id: '3',
    amount: 280000,
    category: 'Servicios públicos',
    date: 'Ayer',
    fullDate: new Date(Date.now() - 86400000),
    iconName: 'Zap',
    note: 'Pago de energía EPM',
    type: 'expense',
  },
  {
    id: '4',
    amount: 85000,
    category: 'Entretenimiento y ocio',
    date: '10 Jul',
    fullDate: new Date('2026-07-10'),
    iconName: 'Film',
    note: 'Cine y palomitas',
    type: 'expense',
  },
  {
    id: '5',
    amount: 150000,
    category: 'Ropa y compras personales',
    date: '09 Jul',
    fullDate: new Date('2026-07-09'),
    iconName: 'ShoppingBag',
    note: 'Camiseta nueva',
    type: 'expense',
  },
];

export const MOCK_DAILY_SPENDING: DailySpending[] = [
  { day: 1, amount: 95000, income: 0, expense: 95000, movements: 1 },
  { day: 2, amount: 165000, income: 0, expense: 165000, movements: 1 },
  { day: 3, amount: 45000, income: 0, expense: 45000, movements: 1 },
  { day: 4, amount: 280000, income: 0, expense: 280000, movements: 1 },
  { day: 5, amount: 115000, income: 0, expense: 115000, movements: 1 },
  { day: 6, amount: 65000, income: 0, expense: 65000, movements: 1 },
  { day: 7, amount: 320000, income: 0, expense: 320000, movements: 1 },
  { day: 8, amount: 105000, income: 0, expense: 105000, movements: 1 },
  { day: 9, amount: 82000, income: 0, expense: 82000, movements: 1 },
  { day: 10, amount: 145000, income: 0, expense: 145000, movements: 1 },
  { day: 11, amount: 245000, income: 0, expense: 245000, movements: 1 },
  { day: 12, amount: 125000, income: 0, expense: 125000, movements: 1 },
];
