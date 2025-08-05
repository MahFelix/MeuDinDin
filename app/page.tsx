'use client';

import { useEffect, useState } from 'react';
import { TransactionForm } from '@/components/transaction-form';
import { TransactionTable } from '@/components/transaction-table';
import { FinancialSummaryComponent } from '@/components/financial-summary';
import { CategoryChart } from '@/components/category-chart';
import { PeriodFilter } from '@/components/period-filter';
import { ThemeToggle } from '@/components/theme-toggle';
import { ExportButton } from '@/components/export-button';
import { StorageService } from '@/lib/storage';
import { TransactionUtils } from '@/lib/utils-transactions';
import { Transaction, FinancialSummary, CategoryData } from '@/types/transaction';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Wallet, Settings, Trash2 } from 'lucide-react';

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState('current-month');
  const [summary, setSummary] = useState<FinancialSummary>({
    totalBalance: 0,
    totalIncome: 0,
    totalExpenses: 0,
  });
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadTransactions = () => {
    try {
      const data = StorageService.getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearAllData = () => {
    if (window.confirm(
      'Tem certeza que deseja excluir TODOS os dados? Esta ação não pode ser desfeita.'
    )) {
      StorageService.clearAllData();
      setTransactions([]);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    const filtered = selectedPeriod === 'all' 
      ? transactions 
      : TransactionUtils.filterByPeriod(transactions, selectedPeriod);
    
    setFilteredTransactions(filtered);
    setSummary(TransactionUtils.calculateSummary(filtered));
    setCategoryData(TransactionUtils.getCategoryData(filtered));
  }, [transactions, selectedPeriod]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Wallet className="h-12 w-12 animate-pulse mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-primary rounded-lg p-2">
              <Wallet className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Controle de Gastos</h1>
              <p className="text-muted-foreground text-sm">
                Gerencie suas finanças pessoais
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <ExportButton transactions={filteredTransactions} currentPeriod={selectedPeriod} />
            <ThemeToggle />
            <Button
              variant="outline"
              size="icon"
              onClick={handleClearAllData}
              title="Limpar todos os dados"
              disabled={transactions.length === 0}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <div className="space-y-6">
          {/* Period Filter */}
          <PeriodFilter 
            selectedPeriod={selectedPeriod} 
            onPeriodChange={setSelectedPeriod} 
          />

          {/* Financial Summary */}
          <FinancialSummaryComponent summary={summary} />

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Transaction Form */}
            <div className="lg:col-span-1">
              <TransactionForm onTransactionAdded={loadTransactions} />
            </div>

            {/* Category Chart */}
            <div className="lg:col-span-2">
              <CategoryChart categoryData={categoryData} />
            </div>
          </div>

          <Separator />

          {/* Transaction Table */}
          <TransactionTable 
            transactions={filteredTransactions} 
            onTransactionDeleted={loadTransactions} 
          />
        </div>

        {/* Footer */}
        <footer className="mt-12 py-6 border-t text-center text-sm text-muted-foreground">
          <p>© 2025 Controle de Gastos - Gerencie suas finanças com inteligência</p>
        </footer>
      </div>
    </div>
  );
}