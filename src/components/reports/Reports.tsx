import React, { useState } from 'react';
import { Download, Calendar, TrendingUp, AlertTriangle, Users, DollarSign } from 'lucide-react';
import { Loan, Client, Payment } from '../../types';
import { formatCurrency, formatDate, calculateDaysOverdue } from '../../utils/calculations';

interface ReportsProps {
  loans: Loan[];
  clients: Client[];
  payments: Payment[];
}

export default function Reports({ loans, clients, payments }: ReportsProps) {
  const [selectedReport, setSelectedReport] = useState('portfolio');
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Activo';
      case 'overdue': return 'En Mora';
      case 'restructured': return 'Reestructurado';
      case 'closed': return 'Cerrado';
      default: return status;
    }
  };

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Cliente no encontrado';
  };

  const exportToCSV = (data: any[], filename: string, headers: string[]) => {
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${(row[header] || '').toString().replace(/"/g, '""')}"}`).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPortfolioToCSV = (summary: any, loanDetails: Loan[]) => {
    const headers = ['Cliente', 'Préstamo ID', 'Monto Original', 'Saldo Actual', '% Pagado', 'Estado'];
    const data = loanDetails.map(loan => {
      const paidPercentage = ((loan.amount - loan.balance) / loan.amount) * 100;
      return {
        Cliente: getClientName(loan.clientId),
        'Préstamo ID': loan.id,
        'Monto Original': formatCurrency(loan.amount).replace(/[$,]/g, ''),
        'Saldo Actual': formatCurrency(loan.balance).replace(/[$,]/g, ''),
        '% Pagado': paidPercentage.toFixed(1),
        Estado: getStatusLabel(loan.status)
      };
    });
    exportToCSV(data, 'Cartera_General', headers);
  };

  const exportClientsToCSV = (clientsData: Client[], loansData: Loan[], paymentsData: Payment[], range: { start: string; end: string }) => {
    const headers = ['Cliente', 'Tipo', 'Préstamos Activos', 'Saldo Total', 'Score Crediticio', 'Último Pago'];
    const data = clientsData.map(client => {
      const clientLoans = loansData.filter(loan => loan.clientId === client.id);
      const activeLoans = clientLoans.filter(loan => loan.status === 'active');
      const totalBalance = activeLoans.reduce((sum, loan) => sum + loan.balance, 0);
      const clientPayments = paymentsData.filter(payment => {
        const loan = loansData.find(l => l.id === payment.loanId);
        return loan && loan.clientId === client.id && payment.paymentDate >= new Date(range.start) && payment.paymentDate <= new Date(range.end);
      });
      const lastPayment = clientPayments.sort((a, b) => b.paymentDate.getTime() - a.paymentDate.getTime())[0];
      const typeLabel = client.type === 'employee' ? 'Empleado' : client.type === 'partner' ? 'Socio' : 'Tercero';
      return {
        Cliente: client.name,
        Tipo: typeLabel,
        'Préstamos Activos': activeLoans.length,
        'Saldo Total': formatCurrency(totalBalance).replace(/[$,]/g, ''),
        'Score Crediticio': client.creditScore,
        'Último Pago': lastPayment ? formatDate(lastPayment.paymentDate) : 'Sin pagos'
      };
    });
    exportToCSV(data, 'Clientes', headers);
  };

  const handlePrintReport = (reportType: string) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      let content = `<html><head><title>Reporte ${reportType} - COOPGAS</title><style>body { font-family: Arial, sans-serif; margin: 20px; } table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #ddd; padding: 8px; text-align: left; } th { background-color: #f2f2f2; } .summary { margin-bottom: 20px; }</style></head><body><h1>Reporte de ${reportType}</h1><p>Fecha: ${new Date().toLocaleDateString()}</p>`;
      if (reportType === 'portfolio') {
        content += `<div class="summary"><h2>Resumen</h2><p>Total Cartera: ${formatCurrency(portfolioReport.totalPortfolio)}</p><p>Préstamos Activos: ${portfolioReport.activeLoans}</p><p>En Mora: ${portfolioReport.overdueLoans}</p><p>Cerrados: ${portfolioReport.closedLoans}</p></div><h2>Detalle</h2><table><tr><th>Cliente</th><th>Préstamo</th><th>Monto Original</th><th>Saldo Actual</th><th>% Pagado</th><th>Estado</th></tr>${loans.map(loan => `<tr><td>${getClientName(loan.clientId)}</td><td>${loan.id}</td><td>${formatCurrency(loan.amount)}</td><td>${formatCurrency(loan.balance)}</td><td>${(((loan.amount - loan.balance) / loan.amount) * 100).toFixed(1)}%</td><td>${getStatusLabel(loan.status)}</td></tr>`).join('')}</table>`;
      } else if (reportType === 'overdue') {
        content += `<div class="summary"><h2>Resumen de Morosidad</h2>${Object.entries(overdueReport).map(([days, loans]) => `<p>${days === '90+' ? 'Más de 90 días' : `${days} días`}: ${loans.length} préstamos - ${formatCurrency(loans.reduce((sum, l) => sum + l.balance, 0))}</p>`).join('')}</div><h2>Detalle</h2><table><tr><th>Cliente</th><th>Préstamo</th><th>Saldo</th><th>Días de Mora</th><th>Cuotas Vencidas</th><th>Última Cuota</th></tr>${Object.values(overdueReport).flat().map(loan => {
          const today = new Date();
          const overduePayments = loan.paymentSchedule.filter(p => p.status === 'pending' && p.dueDate < today);
          const oldestOverdue = overduePayments.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())[0];
          const daysOverdue = oldestOverdue ? calculateDaysOverdue(oldestOverdue.dueDate) : 0;
          return `<tr><td>${getClientName(loan.clientId)}</td><td>${loan.id}</td><td>${formatCurrency(loan.balance)}</td><td>${daysOverdue}</td><td>${overduePayments.length}</td><td>${oldestOverdue ? formatDate(oldestOverdue.dueDate) : '-'}</td></tr>`;
        }).join('')}</table>`;
      } else if (reportType === 'restructured') {
        content += `<div class="summary"><h2>Resumen de Reestructurados</h2><p>Total Reestructurados: ${restructuredReport.totalRestructured}</p><p>Saldo Total: ${formatCurrency(restructuredReport.totalBalance)}</p></div><h2>Detalle</h2><table><tr><th>Cliente</th><th>Préstamo</th><th>Monto Original</th><th>Saldo Actual</th><th>Tasa Interés</th><th>Meses Reestructurado</th></tr>${restructuredReport.loans.map(loan => {
          const today = new Date();
          const monthsSinceRestructured = Math.floor((today.getTime() - loan.startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
          return `<tr><td>${getClientName(loan.clientId)}</td><td>${loan.id}</td><td>${formatCurrency(loan.amount)}</td><td>${formatCurrency(loan.balance)}</td><td>${loan.interestRate}%</td><td>${monthsSinceRestructured} meses</td></tr>`;
        }).join('')}</table>`;
      } else if (reportType === 'payments') {
        content += `<div class="summary"><h2>Resumen de Pagos</h2><p>Total Recibido: ${formatCurrency(paymentsReport.totalAmount)}</p><p>Capital: ${formatCurrency(paymentsReport.totalPrincipal)}</p><p>Intereses: ${formatCurrency(paymentsReport.totalInterest)}</p><p>Número de Pagos: ${paymentsReport.count}</p><p>Rango: ${dateRange.start} a ${dateRange.end}</p></div><h2>Detalle</h2><table><tr><th>Fecha</th><th>Cliente</th><th>Préstamo</th><th>Monto Total</th><th>Capital</th><th>Interés</th><th>Recibo</th></tr>${paymentsReport.payments.map(payment => {
          const loan = loans.find(l => l.id === payment.loanId);
          return `<tr><td>${formatDate(payment.paymentDate)}</td><td>${loan ? getClientName(loan.clientId) : '-'}</td><td>${payment.loanId}</td><td>${formatCurrency(payment.amount)}</td><td>${formatCurrency(payment.appliedTo.principal)}</td><td>${formatCurrency(payment.appliedTo.interest + payment.appliedTo.lateInterest)}</td><td>${payment.receiptNumber}</td></tr>`;
        }).join('')}</table>`;
      } else if (reportType === 'clients') {
        content += `<div class="summary"><h2>Resumen de Clientes</h2><p>Total Clientes: ${clients.length}</p><p>Rango: ${dateRange.start} a ${dateRange.end}</p></div><h2>Detalle</h2><table><tr><th>Cliente</th><th>Tipo</th><th>Préstamos Activos</th><th>Saldo Total</th><th>Score Crediticio</th><th>Último Pago</th></tr>${clients.map(client => {
          const clientLoans = loans.filter(loan => loan.clientId === client.id);
          const activeLoans = clientLoans.filter(loan => loan.status === 'active');
          const totalBalance = activeLoans.reduce((sum, loan) => sum + loan.balance, 0);
          const clientPayments = payments.filter(payment => {
            const loan = loans.find(l => l.id === payment.loanId);
            return loan && loan.clientId === client.id && payment.paymentDate >= new Date(dateRange.start) && payment.paymentDate <= new Date(dateRange.end);
          });
          const lastPayment = clientPayments.sort((a, b) => b.paymentDate.getTime() - a.paymentDate.getTime())[0];
          const typeLabel = client.type === 'employee' ? 'Empleado' : client.type === 'partner' ? 'Socio' : 'Tercero';
          return `<tr><td>${client.name}</td><td>${typeLabel}</td><td>${activeLoans.length}</td><td>${formatCurrency(totalBalance)}</td><td>${client.creditScore}</td><td>${lastPayment ? formatDate(lastPayment.paymentDate) : 'Sin pagos'}</td></tr>`;
        }).join('')}</table>`;
      }
      content += '</body></html>';
      printWindow.document.write(content);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const getPortfolioReport = () => {
    const totalPortfolio = loans.reduce((sum, loan) => sum + loan.balance, 0);
    const activeLoans = loans.filter(loan => loan.status === 'active').length;
    const overdueLoans = loans.filter(loan => loan.status === 'overdue').length;
    const closedLoans = loans.filter(loan => loan.status === 'closed').length;
    
    return {
      totalPortfolio,
      activeLoans,
      overdueLoans,
      closedLoans,
      totalLoans: loans.length
    };
  };

  const getOverdueReport = () => {
    const today = new Date();
    const overdueLoans = loans.filter(loan => {
      const overduePayments = loan.paymentSchedule.filter(payment => 
        payment.status === 'pending' && payment.dueDate < today
      );
      return overduePayments.length > 0;
    });

    const categorized = {
      '30': overdueLoans.filter(loan => {
        const oldestOverdue = loan.paymentSchedule
          .filter(p => p.status === 'pending' && p.dueDate < today)
          .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())[0];
        if (!oldestOverdue) return false;
        const days = calculateDaysOverdue(oldestOverdue.dueDate);
        return days >= 1 && days <= 30;
      }),
      '60': overdueLoans.filter(loan => {
        const oldestOverdue = loan.paymentSchedule
          .filter(p => p.status === 'pending' && p.dueDate < today)
          .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())[0];
        if (!oldestOverdue) return false;
        const days = calculateDaysOverdue(oldestOverdue.dueDate);
        return days >= 31 && days <= 60;
      }),
      '90': overdueLoans.filter(loan => {
        const oldestOverdue = loan.paymentSchedule
          .filter(p => p.status === 'pending' && p.dueDate < today)
          .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())[0];
        if (!oldestOverdue) return false;
        const days = calculateDaysOverdue(oldestOverdue.dueDate);
        return days >= 61 && days <= 90;
      }),
      '90+': overdueLoans.filter(loan => {
        const oldestOverdue = loan.paymentSchedule
          .filter(p => p.status === 'pending' && p.dueDate < today)
          .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())[0];
        if (!oldestOverdue) return false;
        const days = calculateDaysOverdue(oldestOverdue.dueDate);
        return days > 90;
      })
    };

    return categorized;
  };

  const getPaymentsReport = () => {
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    
    const filteredPayments = payments.filter(payment => 
      payment.paymentDate >= startDate && payment.paymentDate <= endDate
    );

    const totalAmount = filteredPayments.reduce((sum, payment) => sum + payment.amount, 0);
    const totalPrincipal = filteredPayments.reduce((sum, payment) => sum + payment.appliedTo.principal, 0);
    const totalInterest = filteredPayments.reduce((sum, payment) => sum + payment.appliedTo.interest, 0);
    const totalLateInterest = filteredPayments.reduce((sum, payment) => sum + payment.appliedTo.lateInterest, 0);

    return {
      payments: filteredPayments,
      totalAmount,
      totalPrincipal,
      totalInterest,
      totalLateInterest,
      count: filteredPayments.length
    };
  };

  const portfolioReport = getPortfolioReport();
  const overdueReport = getOverdueReport();
  const paymentsReport = getPaymentsReport();

  const getRestructuredReport = () => {
    const today = new Date();
    const restructuredLoans = loans.filter(loan => loan.status === 'restructured');
    const totalBalance = restructuredLoans.reduce((sum, loan) => sum + loan.balance, 0);
    const restructuringAge = restructuredLoans.map(loan => {
      const monthsSinceRestructured = Math.floor((today.getTime() - loan.startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
      return { ...loan, monthsSinceRestructured };
    });

    const categorized = {
      '0-6': restructuringAge.filter(loan => loan.monthsSinceRestructured <= 6),
      '7-12': restructuringAge.filter(loan => loan.monthsSinceRestructured > 6 && loan.monthsSinceRestructured <= 12),
      '12+': restructuringAge.filter(loan => loan.monthsSinceRestructured > 12)
    };

    return {
      totalRestructured: restructuredLoans.length,
      totalBalance,
      categorized,
      loans: restructuredLoans
    };
  };

  const restructuredReport = getRestructuredReport();

  const reportTypes = [
    { id: 'portfolio', name: 'Cartera General', icon: DollarSign },
    { id: 'restructured', name: 'Préstamos Reestructurados', icon: AlertTriangle },
    { id: 'overdue', name: 'Reporte de Morosidad', icon: AlertTriangle },
    { id: 'payments', name: 'Reporte de Pagos', icon: TrendingUp },
    { id: 'clients', name: 'Reporte de Clientes', icon: Users }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Reportes y Cartera</h2>
        <div className="flex items-center space-x-2">
          {selectedReport === 'portfolio' && (
            <div className="flex items-center space-x-2">
              <button onClick={() => exportPortfolioToCSV(portfolioReport, loans)} className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-1 transition-colors text-sm">
                <Download className="h-3 w-3" />
                <span>Excel</span>
              </button>
              <button onClick={() => handlePrintReport('portfolio')} className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-1 transition-colors text-sm">
                <Download className="h-3 w-3" />
                <span>PDF</span>
              </button>
            </div>
          )}
          {selectedReport === 'overdue' && (
            <div className="flex items-center space-x-2">
              <button onClick={() => exportToCSV(Object.values(overdueReport).flat().map(loan => ({
                Cliente: getClientName(loan.clientId),
                'Préstamo ID': loan.id,
                Saldo: formatCurrency(loan.balance).replace(/[$,]/g, ''),
                'Días de Mora': calculateDaysOverdue(loan.paymentSchedule.find(p => p.status === 'pending' && p.dueDate < new Date())?.dueDate || new Date()),
                'Cuotas Vencidas': loan.paymentSchedule.filter(p => p.status === 'pending' && p.dueDate < new Date()).length,
                'Última Cuota': formatDate(loan.paymentSchedule.find(p => p.status === 'pending' && p.dueDate < new Date())?.dueDate || new Date())
              })), 'Morosidad', ['Cliente', 'Préstamo ID', 'Saldo', 'Días de Mora', 'Cuotas Vencidas', 'Última Cuota'])} className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-1 transition-colors text-sm">
                <Download className="h-3 w-3" />
                <span>Excel</span>
              </button>
              <button onClick={() => handlePrintReport('overdue')} className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-1 transition-colors text-sm">
                <Download className="h-3 w-3" />
                <span>PDF</span>
              </button>
            </div>
          )}
          {selectedReport === 'restructured' && (
            <div className="flex items-center space-x-2">
              <button onClick={() => exportToCSV(restructuredReport.loans.map(loan => {
                const today = new Date();
                const monthsSinceRestructured = Math.floor((today.getTime() - loan.startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
                return {
                  Cliente: getClientName(loan.clientId),
                  'Préstamo ID': loan.id,
                  'Monto Original': formatCurrency(loan.amount).replace(/[$,]/g, ''),
                  'Saldo Actual': formatCurrency(loan.balance).replace(/[$,]/g, ''),
                  'Tasa Interés': `${loan.interestRate}%`,
                  'Meses Reestructurado': monthsSinceRestructured
                };
              }), 'Reestructurados', ['Cliente', 'Préstamo ID', 'Monto Original', 'Saldo Actual', 'Tasa Interés', 'Meses Reestructurado'])} className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-1 transition-colors text-sm">
                <Download className="h-3 w-3" />
                <span>Excel</span>
              </button>
              <button onClick={() => handlePrintReport('restructured')} className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-regreend-700 flex items-center space-x-1 transition-colors text-sm">
                <Download className="h-3 w-3" />
                <span>PDF</span>
              </button>
            </div>
          )}
          {selectedReport === 'payments' && (
            <div className="flex items-center space-x-2">
              <button onClick={() => exportToCSV(paymentsReport.payments.map(payment => {
                const loan = loans.find(l => l.id === payment.loanId);
                return {
                  Fecha: formatDate(payment.paymentDate),
                  Cliente: loan ? getClientName(loan.clientId) : '',
                  'Préstamo ID': payment.loanId,
                  'Monto Total': formatCurrency(payment.amount).replace(/[$,]/g, ''),
                  Capital: formatCurrency(payment.appliedTo.principal).replace(/[$,]/g, ''),
                  Interés: formatCurrency(payment.appliedTo.interest + payment.appliedTo.lateInterest).replace(/[$,]/g, ''),
                  Recibo: payment.receiptNumber
                };
              }), 'Pagos', ['Fecha', 'Cliente', 'Préstamo ID', 'Monto Total', 'Capital', 'Interés', 'Recibo'])} className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-1 transition-colors text-sm">
                <Download className="h-3 w-3" />
                <span>Excel</span>
              </button>
              <button onClick={() => handlePrintReport('payments')} className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-1 transition-colors text-sm">
                <Download className="h-3 w-3" />
                <span>PDF</span>
              </button>
            </div>
          )}
          {selectedReport === 'clients' && (
            <div className="flex items-center space-x-2">
              <button onClick={() => exportClientsToCSV(clients, loans, payments, dateRange)} className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-1 transition-colors text-sm">
                <Download className="h-3 w-3" />
                <span>Excel</span>
              </button>
              <button onClick={() => handlePrintReport('clients')} className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-1 transition-colors text-sm">
                <Download className="h-3 w-3" />
                <span>PDF</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Selector de reportes */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
        <div className="flex flex-wrap gap-2">
          {reportTypes.map((type) => {
            const Icon = type.icon;
            return (
              <button
                key={type.id}
                onClick={() => setSelectedReport(type.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  selectedReport === type.id
                    ? 'bg-blue-100 text-blue-700 border border-blue-300 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{type.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtros de fecha */}
      {(selectedReport === 'payments' || selectedReport === 'clients') && (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Rango de fechas:</span>
            </div>
            <label htmlFor="startDate" className="sr-only">Fecha inicio</label>
            <input
              id="startDate"
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
            <span className="text-gray-500 dark:text-gray-400">hasta</span>
            <label htmlFor="endDate" className="sr-only">Fecha fin</label>
            <input
              id="endDate"
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </div>
        </div>
      )}

      {/* Contenido del reporte */}
      {selectedReport === 'portfolio' && (
        <div className="space-y-6">

          {/* Detalle de cartera */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Detalle de Cartera</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Préstamo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Monto Original
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Saldo Actual
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      % Pagado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {loans.map((loan) => {
                    const paidPercentage = ((loan.amount - loan.balance) / loan.amount) * 100;
                    return (
                      <tr key={loan.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                          {getClientName(loan.clientId)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          #{loan.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(loan.amount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(loan.balance)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {paidPercentage.toFixed(1)}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            loan.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                            loan.status === 'overdue' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                            loan.status === 'closed' ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' :
                            'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                          }`}>
                            {getStatusLabel(loan.status)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {selectedReport === 'overdue' && (
        <div className="space-y-6">

          {/* Detalle de morosidad */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Préstamos en Mora</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Préstamo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Saldo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Días de Mora
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Cuotas Vencidas
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Última Cuota
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {Object.values(overdueReport).flat().map((loan) => {
                    const today = new Date();
                    const overduePayments = loan.paymentSchedule.filter(payment => 
                      payment.status === 'pending' && payment.dueDate < today
                    );
                    const oldestOverdue = overduePayments.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())[0];
                    const daysOverdue = oldestOverdue ? calculateDaysOverdue(oldestOverdue.dueDate) : 0;
                    
                    return (
                      <tr key={loan.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                          {getClientName(loan.clientId)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          #{loan.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(loan.balance)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            daysOverdue <= 30 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                            daysOverdue <= 60 ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' :
                            'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                          }`}>
                            {daysOverdue} días
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {overduePayments.length}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {oldestOverdue ? formatDate(oldestOverdue.dueDate) : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {selectedReport === 'restructured' && (
        <div className="space-y-6">

          {/* Detalle de reestructurados */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Detalle de Préstamos Reestructurados</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Préstamo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Monto Original
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Saldo Actual
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Tasa Interés
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Meses Reestructurado
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {restructuredReport.loans.map((loan) => {
                    const today = new Date();
                    const monthsSinceRestructured = Math.floor((today.getTime() - loan.startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
                    return (
                      <tr key={loan.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                          {getClientName(loan.clientId)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          #{loan.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(loan.amount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(loan.balance)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {loan.interestRate}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            monthsSinceRestructured <= 6 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                            monthsSinceRestructured <= 12 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                            'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                          }`}>
                            {monthsSinceRestructured} meses
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {selectedReport === 'payments' && (
        <div className="space-y-6">

          {/* Detalle de pagos */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Detalle de Pagos</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Fecha
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Préstamo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Monto Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Capital
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Interés
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Recibo
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {paymentsReport.payments.map((payment) => {
                    const loan = loans.find(l => l.id === payment.loanId);
                    return (
                      <tr key={payment.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatDate(payment.paymentDate)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                          {loan ? getClientName(loan.clientId) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          #{payment.loanId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                          {formatCurrency(payment.amount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(payment.appliedTo.principal)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(payment.appliedTo.interest + payment.appliedTo.lateInterest)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {payment.receiptNumber}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {selectedReport === 'clients' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Reporte de Clientes</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Tipo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Préstamos Activos
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Saldo Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Score Crediticio
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Último Pago
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {clients.map((client) => {
                    const clientLoans = loans.filter(loan => loan.clientId === client.id);
                    const activeLoans = clientLoans.filter(loan => loan.status === 'active');
                    const totalBalance = activeLoans.reduce((sum, loan) => sum + loan.balance, 0);
                    const clientPayments = payments.filter(payment => {
                      const loan = loans.find(l => l.id === payment.loanId);
                      return loan && loan.clientId === client.id && payment.paymentDate >= new Date(dateRange.start) && payment.paymentDate <= new Date(dateRange.end);
                    });
                    const lastPayment = clientPayments.sort((a, b) => b.paymentDate.getTime() - a.paymentDate.getTime())[0];
                    const typeLabel = client.type === 'employee' ? 'Empleado' : client.type === 'partner' ? 'Socio' : 'Tercero';
                    
                    return (
                      <tr key={client.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{client.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">{client.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                            {typeLabel}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {activeLoans.length}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(totalBalance)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            client.creditScore >= 700 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                            client.creditScore >= 600 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                            'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                          }`}>
                            {client.creditScore}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {lastPayment ? formatDate(lastPayment.paymentDate) : 'Sin pagos'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}