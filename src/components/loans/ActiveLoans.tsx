import React, { useState } from 'react';
import { Search, Eye, Edit, AlertTriangle, CheckCircle, Calendar } from 'lucide-react';
import { Loan, Client, PaymentSchedule } from '../../types';
import { formatCurrency, formatDate, calculateDaysOverdue } from '../../utils/calculations';

interface ActiveLoansProps {
  loans: Loan[];
  clients: Client[];
  onUpdateLoan: (id: string, updates: Partial<Loan>) => void;
}

export default function ActiveLoans({ loans, clients, onUpdateLoan }: ActiveLoansProps) {
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Cliente no encontrado';
  };

  const getNextPayment = (paymentSchedule: PaymentSchedule[]) => {
    return paymentSchedule.find(payment => payment.status === 'pending');
  };

  const getOverduePayments = (paymentSchedule: PaymentSchedule[]) => {
    const today = new Date();
    return paymentSchedule.filter(payment => 
      payment.status === 'pending' && payment.dueDate < today
    );
  };

  const filteredLoans = loans.filter(loan => {
    const client = clients.find(c => c.id === loan.clientId);
    const matchesSearch = client?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         loan.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || loan.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'overdue': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'restructured': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'closed': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Activo';
      case 'overdue': return 'En Mora';
      case 'restructured': return 'Reestructurado';
      case 'closed': return 'Cerrado';
      default: return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'overdue': return <AlertTriangle className="h-4 w-4" />;
      case 'restructured': return <Edit className="h-4 w-4" />;
      default: return <CheckCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Préstamos Activos</h2>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Total: {filteredLoans.length} préstamos
          </span>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-4 w-4" />
              <input
                type="text"
                placeholder="Buscar por cliente o ID de préstamo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="overdue">En Mora</option>
            <option value="restructured">Reestructurados</option>
          </select>
        </div>
      </div>

      {/* KPIs hidden */}

      {/* Lista de préstamos */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Préstamo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Monto Original
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Saldo Actual
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Cuota Mensual
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Próxima Cuota
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredLoans.map((loan) => {
                const nextPayment = getNextPayment(loan.paymentSchedule);
                const overduePayments = getOverduePayments(loan.paymentSchedule);
                
                return (
                  <tr key={loan.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        #{loan.id}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(loan.startDate)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {getClientName(loan.clientId)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {formatCurrency(loan.amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {formatCurrency(loan.balance)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {formatCurrency(loan.monthlyPayment)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {nextPayment ? (
                        <div>
                          <div className="text-sm text-gray-900 dark:text-gray-100">
                            {formatDate(nextPayment.dueDate)}
                          </div>
                          {overduePayments.length > 0 && (
                            <div className="text-xs text-red-600 dark:text-red-400">
                              {overduePayments.length} cuotas vencidas
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(loan.status)}`}>
                        {getStatusIcon(loan.status)}
                        <span className="ml-1">{getStatusLabel(loan.status)}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setSelectedLoan(loan)}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300">
                          <Edit className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de detalles del préstamo */}
      {selectedLoan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                Detalles del Préstamo #{selectedLoan.id}
              </h3>
              <button
                onClick={() => setSelectedLoan(null)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Información del Préstamo</h4>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Cliente:</span> <span className="text-gray-700 dark:text-gray-300">{getClientName(selectedLoan.clientId)}</span></p>
                  <p><span className="font-medium">Monto original:</span> <span className="text-gray-700 dark:text-gray-300">{formatCurrency(selectedLoan.amount)}</span></p>
                  <p><span className="font-medium">Saldo actual:</span> <span className="text-gray-700 dark:text-gray-300">{formatCurrency(selectedLoan.balance)}</span></p>
                  <p><span className="font-medium">Tasa de interés:</span> <span className="text-gray-700 dark:text-gray-300">{selectedLoan.interestRate}%</span></p>
                  <p><span className="font-medium">Cuota mensual:</span> <span className="text-gray-700 dark:text-gray-300">{formatCurrency(selectedLoan.monthlyPayment)}</span></p>
                  <p><span className="font-medium">Plazo:</span> <span className="text-gray-700 dark:text-gray-300">{selectedLoan.term} meses</span></p>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Fechas Importantes</h4>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Fecha de inicio:</span> <span className="text-gray-700 dark:text-gray-300">{formatDate(selectedLoan.startDate)}</span></p>
                  <p><span className="font-medium">Fecha de vencimiento:</span> <span className="text-gray-700 dark:text-gray-300">{formatDate(selectedLoan.endDate)}</span></p>
                  <p><span className="font-medium">Estado:</span> <span className="text-gray-700 dark:text-gray-300">{getStatusLabel(selectedLoan.status)}</span></p>
                  <p><span className="font-medium">Contrato firmado:</span> <span className="text-gray-700 dark:text-gray-300">{selectedLoan.contractSigned ? 'Sí' : 'No'}</span></p>
                  <p><span className="font-medium">Pagaré:</span> <span className="text-gray-700 dark:text-gray-300">{selectedLoan.promissoryNote ? 'Sí' : 'No'}</span></p>
                  <p><span className="font-medium">Desembolsado:</span> <span className="text-gray-700 dark:text-gray-300">{selectedLoan.disbursed ? 'Sí' : 'No'}</span></p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-4">Cronograma de Pagos</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Cuota
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Fecha Vencimiento
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Capital
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Interés
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Total
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Estado
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {selectedLoan.paymentSchedule.slice(0, 12).map((payment) => (
                      <tr key={payment.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">
                          {payment.paymentNumber}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">
                          {formatDate(payment.dueDate)}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(payment.principalAmount)}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(payment.interestAmount)}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(payment.totalAmount)}
                        </td>
                        <td className="px-4 py-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            payment.status === 'paid' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                            payment.status === 'overdue' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                            'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                          }`}>
                            {payment.status === 'paid' ? 'Pagado' :
                             payment.status === 'overdue' ? 'Vencido' : 'Pendiente'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {selectedLoan.paymentSchedule.length > 12 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Mostrando las primeras 12 cuotas de {selectedLoan.paymentSchedule.length} total
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}