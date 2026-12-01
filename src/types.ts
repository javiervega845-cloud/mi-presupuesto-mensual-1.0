/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type View = 'dashboard' | 'list' | 'detail' | 'form' | 'income_form';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  date: string; // Display date
  fullDate: Date; // For sorting
  iconName: string;
  note?: string;
  type: 'income' | 'expense';
  paymentMethod?: string;
  description?: string;
}

export type Expense = Transaction; // For backward compatibility if needed

export interface DailySpending {
  day: number;
  amount: number;
  income: number;
  expense: number;
  movements: number;
}

export interface BudgetSummary {
  monthlyBudget: number;
  totalSpent: number;
  availableBalance: number;
  percentSpent: number;
}
