'use client';

import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Transaction } from '@/types/transaction';
import { CSVExporter } from '@/lib/csv-export';
import { Download, FileText, BarChart3 } from 'lucide-react';

interface ExportButtonProps {
  transactions: Transaction[];
  currentPeriod: string;
}

export function ExportButton({ transactions, currentPeriod }: ExportButtonProps) {
  const handleExportTransactions = () => {
    CSVExporter.exportTransactions(transactions);
  };

  const handleExportReport = () => {
    CSVExporter.exportSummaryReport(transactions, currentPeriod);
  };

  if (transactions.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Exportar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleExportTransactions}>
          <FileText className="mr-2 h-4 w-4" />
          Exportar Transações (CSV)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleExportReport}>
          <BarChart3 className="mr-2 h-4 w-4" />
          Exportar Relatório Completo (CSV)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}