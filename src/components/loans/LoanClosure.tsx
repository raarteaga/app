import React, { useState } from 'react';
import { CheckCircle, XCircle, FileText, AlertTriangle } from 'lucide-react';
import { Loan, Client } from '../../types';
import { formatCurrency, formatDate } from '../../utils/calculations';

interface LoanClosureProps {
  loans: Loan[];
  clients: Client[];
  onUpdateLoan: (id: string, updates: Partial<Loan>) => void;
}

export default function LoanClosure({ loans, clients, onUpdateLoan }: LoanClosureProps) {
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [closureNotes, setClosureNotes] = useState('');

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Cliente no encontrado';
  };

  const getLoansReadyForClosure = () => {
    return loans.filter(loan => {
      // Préstamos con saldo 0 o muy cercano a 0
      return loan.balance <= 1000 && loan.status === 'active';
    });
  };

  const getPaidPayments = (loan: Loan) => {
    return loan.paymentSchedule.filter(payment => payment.status === 'paid');
  };

  const getTotalPaid = (loan: Loan) => {
    return getPaidPayments(loan).reduce((sum, payment) => sum + (payment.paidAmount || payment.totalAmount), 0);
  };

  const handleCloseLoan = () => {
    if (!selectedLoan) return;

    const updates: Partial<Loan> = {
      status: 'closed',
      balance: 0
    };

    onUpdateLoan(selectedLoan.id, updates);
    setSelectedLoan(null);
    setShowConfirmation(false);
    setClosureNotes('');
  };

  const loansReadyForClosure = getLoansReadyForClosure();
  const closedLoans = loans.filter(loan => loan.status === 'closed');

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Cierre de Préstamos</h2>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 text-green-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Listos para Cierre</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{loansReadyForClosure.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
          <div className="flex items-center">
            <XCircle className="h-8 w-8 text-blue-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Préstamos Cerrados</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{closedLoans.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-purple-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pagarés por Devolver</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{loansReadyForClosure.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Información sobre el proceso */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-blue-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">Proceso de Cierre</h3>
            <div className="mt-2 text-sm text-blue-700 dark:text-blue-400">
              <p>El cierre de un préstamo incluye:</p>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>Verificación de saldo final = 0</li>
                <li>Confirmación de última cuota pagada</li>
                <li>Devolución del pagaré al cliente</li>
                <li>Cambio de estado a "Cerrado"</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Préstamos listos para cierre */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Préstamos Listos para Cierre</h3>
        </div>
        {loansReadyForClosure.length === 0 ? (
          <div className="p-6 text-center text-gray-500 dark:text-gray-400">
            <CheckCircle className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
            <p className="mt-2">No hay préstamos listos para cierre en este momento</p>
          </div>
        ) : (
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
                    Total Pagado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Saldo Restante
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Cuotas Pagadas
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {loansReadyForClosure.map((loan) => {
                  const paidPayments = getPaidPayments(loan);
                  const totalPaid = getTotalPaid(loan);
                  
                  return (
                    <tr key={loan.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {getClientName(loan.clientId)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">#{loan.id}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{formatDate(loan.startDate)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {formatCurrency(loan.amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {formatCurrency(totalPaid)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${
                          loan.balance <= 0 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'
                        }`}>
                          {formatCurrency(loan.balance)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {paidPayments.length} / {loan.paymentSchedule.length}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => {
                            setSelectedLoan(loan);
                            setShowConfirmation(true);
                          }}
                          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition-colors"
                        >
                          Cerrar Préstamo
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Préstamos cerrados recientes */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Préstamos Cerrados Recientemente</h3>
        </div>
        {closedLoans.length === 0 ? (
          <div className="p-6 text-center text-gray-500 dark:text-gray-400">
            <p>No hay préstamos cerrados aún</p>
          </div>
        ) : (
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
                    Monto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Duración
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {closedLoans.slice(0, 10).map((loan) => {
                  const duration = Math.floor((loan.endDate.getTime() - loan.startDate.getTime()) / (1000 * 3600 * 24 * 30));
                  
                  return (
                    <tr key={loan.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                        {getClientName(loan.clientId)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">#{loan.id}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{formatDate(loan.startDate)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {formatCurrency(loan.amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {duration} meses
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Cerrado
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de confirmación */}
      {showConfirmation && selectedLoan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Confirmar Cierre de Préstamo</h3>
            
            <div className="mb-6">
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Detalles del Préstamo</h4>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Cliente:</span> <span className="text-gray-700 dark:text-gray-300">{getClientName(selectedLoan.clientId)}</span></p>
                  <p><span className="font-medium">Préstamo:</span> <span className="text-gray-700 dark:text-gray-300">#{selectedLoan.id}</span></p>
                  <p><span className="font-medium">Monto original:</span> <span className="text-gray-700 dark:text-gray-300">{formatCurrency(selectedLoan.amount)}</span></p>
                  <p><span className="font-medium">Saldo restante:</span> <span className="text-gray-700 dark:text-gray-300">{formatCurrency(selectedLoan.balance)}</span></p>
                  <p><span className="font-medium">Total pagado:</span> <span className="text-gray-700 dark:text-gray-300">{formatCurrency(getTotalPaid(selectedLoan))}</span></p>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Notas de cierre (opcional)
              </label>
              <textarea
                value={closureNotes}
                onChange={(e) => setClosureNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                placeholder="Notas adicionales sobre el cierre del préstamo..."
              />
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-5 w-5 text-yellow-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-300">Recordatorio</h3>
                  <div className="mt-2 text-sm text-yellow-700 dark:text-yellow-400">
                    <p>Al cerrar este préstamo:</p>
                    <ul className="list-disc list-inside mt-1">
                      <li>Se marcará como completamente pagado</li>
                      <li>Se debe devolver el pagaré al cliente</li>
                      <li>Esta acción no se puede deshacer</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleCloseLoan}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
              >
                Confirmar Cierre
              </button>
              <button
                onClick={() => {
                  setShowConfirmation(false);
                  setSelectedLoan(null);
                  setClosureNotes('');
                }}
                className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}