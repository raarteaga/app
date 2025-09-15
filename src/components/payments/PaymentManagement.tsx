import React, { useState } from 'react';
import { Plus, Search, Receipt, DollarSign, Calendar, CreditCard } from 'lucide-react';
import { Loan, Client, Payment, PaymentSchedule } from '../../types';
import { formatCurrency, formatDate, calculateLateInterest } from '../../utils/calculations';

interface PaymentManagementProps {
  loans: Loan[];
  clients: Client[];
  payments: Payment[];
  onAddPayment: (payment: Omit<Payment, 'id'>) => void;
  onUpdateLoan: (id: string, updates: Partial<Loan>) => void;
}

export default function PaymentManagement({ 
  loans, 
  clients, 
  payments, 
  onAddPayment, 
  onUpdateLoan 
}: PaymentManagementProps) {
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentNotes, setPaymentNotes] = useState('');

  const activeLoans = loans.filter(loan => loan.status === 'active' || loan.status === 'overdue');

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

  const calculatePaymentApplication = (loan: Loan, amount: number) => {
    const overduePayments = getOverduePayments(loan.paymentSchedule);
    const totalOverdue = overduePayments.reduce((sum, payment) => sum + payment.totalAmount, 0);
    
    let remainingAmount = amount;
    let lateInterest = 0;
    let interest = 0;
    let principal = 0;

    // 1. Aplicar a intereses moratorios
    if (overduePayments.length > 0) {
      const totalLateInterest = overduePayments.reduce((sum, payment) => {
        const daysOverdue = Math.max(0, Math.floor((new Date().getTime() - payment.dueDate.getTime()) / (1000 * 3600 * 24)));
        return sum + calculateLateInterest(payment.totalAmount, daysOverdue, 2.5);
      }, 0);
      
      lateInterest = Math.min(remainingAmount, totalLateInterest);
      remainingAmount -= lateInterest;
    }

    // 2. Aplicar a intereses corrientes
    const totalInterest = overduePayments.reduce((sum, payment) => sum + payment.interestAmount, 0);
    interest = Math.min(remainingAmount, totalInterest);
    remainingAmount -= interest;

    // 3. Aplicar a capital
    principal = remainingAmount;

    return { lateInterest, interest, principal };
  };

  const handlePayment = () => {
    if (!selectedLoan || paymentAmount <= 0) return;

    const paymentApplication = calculatePaymentApplication(selectedLoan, paymentAmount);
    
    const nextPaymentNumber = selectedLoan.paymentSchedule.filter(p => p.status === 'paid').length + 1;
    const newPayment: Omit<Payment, 'id'> = {
      loanId: selectedLoan.id,
      paymentNumber: nextPaymentNumber,
      paymentDate: new Date(),
      amount: paymentAmount,
      appliedTo: paymentApplication,
      receiptNumber: `REC-${Date.now()}`,
      status: 'completed',
      notes: paymentNotes
    };

    onAddPayment(newPayment);

    // Actualizar el saldo del préstamo
    const newBalance = selectedLoan.balance - paymentApplication.principal;
    onUpdateLoan(selectedLoan.id, { balance: newBalance });

    setSelectedLoan(null);
    setPaymentAmount(0);
    setPaymentNotes('');
    setShowPaymentForm(false);
  };

  const getPaymentsByLoan = (loanId: string) => {
    return payments.filter(payment => payment.loanId === loanId);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Gestión de Pagos</h2>
        <button
          onClick={() => setShowPaymentForm(true)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Registrar Pago</span>
        </button>
      </div>


      {/* Lista de préstamos para pago */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Préstamos Activos</h3>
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
              {activeLoans.map((loan) => {
                const nextPayment = getNextPayment(loan.paymentSchedule);
                const overduePayments = getOverduePayments(loan.paymentSchedule);
                const loanPayments = getPaymentsByLoan(loan.id);
                
                return (
                  <tr key={loan.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {getClientName(loan.clientId)}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {loanPayments.length} pagos realizados
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        #{loan.id}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(loan.startDate)}
                      </div>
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
                            <div className="text-xs text-red-600 dark:text-red-400 font-medium">
                              {overduePayments.length} cuotas vencidas
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        overduePayments.length > 0 ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                        loan.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {overduePayments.length > 0 ? 'En Mora' : 'Al Día'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => {
                          setSelectedLoan(loan);
                          setPaymentAmount(loan.monthlyPayment);
                          setShowPaymentForm(true);
                        }}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition-colors"
                      >
                        Pagar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de registro de pago */}
      {showPaymentForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
              Registrar Pago
              {selectedLoan && ` - ${getClientName(selectedLoan.clientId)}`}
            </h3>
            
            {selectedLoan && (
              <div className="mb-6">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p><span className="font-medium">Préstamo:</span> <span className="text-gray-700 dark:text-gray-300">#{selectedLoan.id}</span></p>
                      <p><span className="font-medium">Saldo actual:</span> <span className="text-gray-700 dark:text-gray-300">{formatCurrency(selectedLoan.balance)}</span></p>
                      <p><span className="font-medium">Cuota mensual:</span> <span className="text-gray-700 dark:text-gray-300">{formatCurrency(selectedLoan.monthlyPayment)}</span></p>
                    </div>
                    <div>
                      {(() => {
                        const overduePayments = getOverduePayments(selectedLoan.paymentSchedule);
                        const application = calculatePaymentApplication(selectedLoan, paymentAmount);
                        return (
                          <div>
                            <p><span className="font-medium">Pagos vencidos:</span> <span className="text-gray-700 dark:text-gray-300">{overduePayments.length}</span></p>
                            <p><span className="font-medium">Aplicación del pago:</span></p>
                            <div className="text-xs mt-1 space-y-1">
                              {application.lateInterest > 0 && (
                                <p>• Intereses mora: {formatCurrency(application.lateInterest)}</p>
                              )}
                              {application.interest > 0 && (
                                <p>• Intereses: {formatCurrency(application.interest)}</p>
                              )}
                              {application.principal > 0 && (
                                <p>• Capital: {formatCurrency(application.principal)}</p>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Monto del pago
                </label>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  placeholder="0"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Notas (opcional)
                </label>
                <textarea
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  placeholder="Notas adicionales sobre el pago..."
                />
              </div>
            </div>

            <div className="flex space-x-3 pt-6">
              <button
                onClick={handlePayment}
                disabled={paymentAmount <= 0}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Registrar Pago
              </button>
              <button
                onClick={() => {
                  setShowPaymentForm(false);
                  setSelectedLoan(null);
                  setPaymentAmount(0);
                  setPaymentNotes('');
                }}
                className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lista de pagos recientes */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Pagos Recientes</h3>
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
                  Monto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Recibo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Aplicación
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {payments.slice(0, 20).sort((a, b) => b.paymentDate.getTime() - a.paymentDate.getTime()).map((payment) => {
                const loan = loans.find(l => l.id === payment.loanId);
                return (
                  <tr key={payment.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {formatDate(payment.paymentDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {loan ? getClientName(loan.clientId) : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      #{payment.loanId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                      {formatCurrency(payment.amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {payment.receiptNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400">
                      <div>
                        {payment.appliedTo.lateInterest > 0 && (
                          <div>Mora: {formatCurrency(payment.appliedTo.lateInterest)}</div>
                        )}
                        {payment.appliedTo.interest > 0 && (
                          <div>Int: {formatCurrency(payment.appliedTo.interest)}</div>
                        )}
                        {payment.appliedTo.principal > 0 && (
                          <div>Cap: {formatCurrency(payment.appliedTo.principal)}</div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}