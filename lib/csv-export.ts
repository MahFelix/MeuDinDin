import { Transaction } from '@/types/transaction';
import { TransactionUtils } from './utils-transactions';

export class CSVExporter {
  static exportTransactions(transactions: Transaction[], filename?: string): void {
    if (transactions.length === 0) {
      alert('Não há transações para exportar.');
      return;
    }

    const headers = ['Data', 'Descrição', 'Tipo', 'Categoria', 'Valor'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(transaction => [
        TransactionUtils.formatDate(transaction.date),
        `"${transaction.description}"`, // Wrapped in quotes to handle commas
        transaction.type === 'income' ? 'Entrada' : 'Saída',
        `"${transaction.category}"`,
        transaction.amount.toFixed(2).replace('.', ',') // Brazilian decimal format
      ].join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' }); // BOM for Excel compatibility
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename || `transacoes-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  }

  static exportSummaryReport(transactions: Transaction[], period: string): void {
    const summary = TransactionUtils.calculateSummary(transactions);
    const categoryData = TransactionUtils.getCategoryData(transactions);
    
    const reportContent = [
      'RELATÓRIO FINANCEIRO',
      '===================',
      '',
      `Período: ${this.getPeriodLabel(period)}`,
      `Data do relatório: ${new Date().toLocaleDateString('pt-BR')}`,
      '',
      'RESUMO FINANCEIRO',
      '-----------------',
      `Total de Entradas: R$ ${summary.totalIncome.toFixed(2).replace('.', ',')}`,
      `Total de Saídas: R$ ${summary.totalExpenses.toFixed(2).replace('.', ',')}`,
      `Saldo: R$ ${summary.totalBalance.toFixed(2).replace('.', ',')}`,
      '',
      'GASTOS POR CATEGORIA',
      '--------------------',
      ...categoryData.map(cat => 
        `${cat.category}: R$ ${cat.amount.toFixed(2).replace('.', ',')}`
      ),
      '',
      'DETALHAMENTO DAS TRANSAÇÕES',
      '===========================',
      'Data,Descrição,Tipo,Categoria,Valor',
      ...transactions.map(t => [
        TransactionUtils.formatDate(t.date),
        `"${t.description}"`,
        t.type === 'income' ? 'Entrada' : 'Saída',
        `"${t.category}"`,
        t.amount.toFixed(2).replace('.', ',')
      ].join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + reportContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `relatorio-financeiro-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  }

  private static getPeriodLabel(period: string): string {
    switch (period) {
      case 'current-month': return 'Mês Atual';
      case 'last-month': return 'Mês Passado';
      case 'last-3-months': return 'Últimos 3 Meses';
      case 'current-year': return 'Ano Atual';
      default: return 'Todos os Períodos';
    }
  }
}