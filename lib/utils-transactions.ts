import { Transaction, FinancialSummary, CategoryData } from '@/types/transaction';

export class TransactionUtils {
  static calculateSummary(transactions: Transaction[]): FinancialSummary {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      totalBalance: totalIncome - totalExpenses,
      totalIncome,
      totalExpenses,
    };
  }

  static filterByPeriod(transactions: Transaction[], period: string): Transaction[] {
    const now = new Date();
    const startOfPeriod = new Date();
    
    switch (period) {
      case 'current-month':
        startOfPeriod.setDate(1);
        startOfPeriod.setHours(0, 0, 0, 0);
        break;
      case 'last-month':
        startOfPeriod.setMonth(now.getMonth() - 1);
        startOfPeriod.setDate(1);
        startOfPeriod.setHours(0, 0, 0, 0);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
        return transactions.filter(t => {
          const transactionDate = new Date(t.date);
          return transactionDate >= startOfPeriod && transactionDate <= endOfLastMonth;
        });
      case 'last-3-months':
        startOfPeriod.setMonth(now.getMonth() - 3);
        break;
      case 'current-year':
        startOfPeriod.setMonth(0);
        startOfPeriod.setDate(1);
        startOfPeriod.setHours(0, 0, 0, 0);
        break;
      default:
        return transactions;
    }
    
    return transactions.filter(t => new Date(t.date) >= startOfPeriod);
  }

  static getCategoryData(transactions: Transaction[]): CategoryData[] {
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    const categoryTotals = new Map<string, number>();
    
    expenseTransactions.forEach(transaction => {
      const current = categoryTotals.get(transaction.category) || 0;
      categoryTotals.set(transaction.category, current + transaction.amount);
    });

    const colors = [
      '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444',
      '#EC4899', '#84CC16', '#6366F1', '#14B8A6', '#F97316'
    ];

    return Array.from(categoryTotals.entries())
      .map(([category, amount], index) => ({
        category,
        amount,
        color: colors[index % colors.length],
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  static formatCurrency(amount: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount);
  }

  static formatDate(date: string): string {
    return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
  }

  static sortTransactions(transactions: Transaction[], sortBy: 'date' | 'amount' | 'category', order: 'asc' | 'desc' = 'desc'): Transaction[] {
    return [...transactions].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case 'amount':
          comparison = a.amount - b.amount;
          break;
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
      }
      
      return order === 'asc' ? comparison : -comparison;
    });
  }
}