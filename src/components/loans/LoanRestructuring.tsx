import React, { useState, useEffect } from 'react';
import { RefreshCw, Calculator, AlertTriangle, CheckCircle, Clock, Save, ArrowLeft } from 'lucide-react';
import { Loan, Client } from '../../types';
import { formatCurrency, formatDate, calculateMonthlyPayment, generatePaymentSchedule } from '../../utils/calculations';

interface LoanRestructuringProps {
  loans: Loan[];
  clients: Client[];
  onUpdateLoan: (id: string, updates: Partial<Loan>) => void;
}

export default function LoanRestructuring({ loans, clients, onUpdateLoan }: LoanRestructuringProps) {
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [restructuringType, setRestructuringType] = useState<'restructure' | 'renewal'>('restructure');
  const [newTerm, setNewTerm] = useState(0);
  const [newInterestRate, setNewInterestRate] = useState(0);
  const [additionalAmount, setAdditionalAmount] = useState(0);
  const [reason, setReason] = useState('');
  const [calculatedTerm, setCalculatedTerm] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const eligibleLoans = loans.filter(loan => 
    loan.status === 'active' || loan.status === 'overdue'
  );

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Cliente no encontrado';
  };

  const handleSelectLoan = (loan: Loan) => {
    setSelectedLoan(loan);
    setNewTerm(loan.term);
    setNewInterestRate(loan.interestRate);
    setAdditionalAmount(0);
    setReason('');
    setCalculatedTerm(0);
    setRestructuringType('restructure');
  };

  // Función para calcular el nuevo plazo manteniendo la cuota actual
  const calculateNewTermForSamePayment = (balance: number, monthlyPayment: number, interestRate: number) => {
    const monthlyRate = interestRate / 100 / 12;
    
    if (monthlyRate === 0) {
      return Math.ceil(balance / monthlyPayment);
    }
    
    // Verificar si la cuota es suficiente para cubrir los intereses
    const monthlyInterest = balance * monthlyRate;
    if (monthlyPayment <= monthlyInterest) {
      return 0; // Cuota insuficiente
    }
    
    // Fórmula para calcular el número de pagos: n = -ln(1 - (P * r) / PMT) / ln(1 + r)
    const numerator = Math.log(1 - (balance * monthlyRate) / monthlyPayment);
    const denominator = Math.log(1 + monthlyRate);
    
    if (numerator >= 0) {
      return 0; // Indica que la cuota es muy baja
    }
    
    return Math.ceil(-numerator / denominator);
  };

  // Efecto para calcular automáticamente el nuevo plazo en reestructuración
  useEffect(() => {
    if (selectedLoan && restructuringType === 'restructure') {
      const newCalculatedTerm = calculateNewTermForSamePayment(
        selectedLoan.balance,
        selectedLoan.monthlyPayment,
        newInterestRate
      );
      setCalculatedTerm(newCalculatedTerm);
      setNewTerm(newCalculatedTerm);
    }
  }, [selectedLoan, newInterestRate, restructuringType]);

  const calculateNewPayment = () => {
    if (!selectedLoan) return 0;
    
    if (restructuringType === 'restructure') {
      // En reestructuración, mantenemos la cuota actual
      return selectedLoan.monthlyPayment;
    } else {
      // En renovación, calculamos nueva cuota
      const totalAmount = selectedLoan.balance + additionalAmount;
      return calculateMonthlyPayment(totalAmount, newInterestRate, newTerm);
    }
  };

  const getTotalAmount = () => {
    if (!selectedLoan) return 0;
    return restructuringType === 'renewal' 
      ? selectedLoan.balance + additionalAmount
      : selectedLoan.balance;
  };

  const handleRestructuring = async () => {
    if (!selectedLoan || !isValidRestructuring()) return;

    setIsProcessing(true);
    
    try {
      const newPayment = calculateNewPayment();
      const totalAmount = getTotalAmount();

      const startDate = new Date();
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + newTerm);

      // Generar nuevo cronograma de pagos
      const newPaymentSchedule = generatePaymentSchedule(
        selectedLoan.id,
        totalAmount,
        newInterestRate,
        newTerm,
        startDate
      );

      const updates: Partial<Loan> = {
        amount: restructuringType === 'renewal' ? totalAmount : selectedLoan.amount,
        balance: totalAmount,
        term: newTerm,
        interestRate: newInterestRate,
        monthlyPayment: newPayment,
        status: 'restructured',
        startDate,
        endDate,
        paymentSchedule: newPaymentSchedule
      };

      // Actualizar el préstamo
      onUpdateLoan(selectedLoan.id, updates);
      
      // Limpiar formulario
      setSelectedLoan(null);
      setReason('');
      setShowConfirmation(false);
      
      // Mostrar mensaje de éxito (podrías agregar un toast aquí)
      alert(`${restructuringType === 'restructure' ? 'Reestructuración' : 'Renovación'} completada exitosamente`);
      
    } catch (error) {
      console.error('Error en la reestructuración:', error);
      alert('Error al procesar la reestructuración. Intente nuevamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  const canRestructure = (loan: Loan) => {
    // Verificar criterios de elegibilidad para reestructuración
    const hasPayments = loan.paymentSchedule.some(p => p.status === 'paid');
    const balancePercentage = (loan.balance / loan.amount) * 100;
    
    return hasPayments && balancePercentage > 20;
  };

  const canRenew = (loan: Loan) => {
    // Verificar criterios de renovación
    const balancePercentage = (loan.balance / loan.amount) * 100;
    return balancePercentage < 80; // Permitir renovación si ha pagado al menos 20%
  };

  const isValidRestructuring = () => {
    if (!selectedLoan || !reason.trim()) return false;
    
    if (restructuringType === 'restructure') {
      // Verificar que la cuota actual pueda cubrir los intereses con la nueva tasa
      const monthlyInterest = (selectedLoan.balance * newInterestRate / 100 / 12);
      return selectedLoan.monthlyPayment > monthlyInterest && 
             calculatedTerm > 0 && 
             calculatedTerm <= 120 &&
             newInterestRate > 0 &&
             newInterestRate <= 50;
    } else {
      return newTerm >= 6 && 
             newTerm <= 60 && 
             newInterestRate >= 1 && 
             newInterestRate <= 50 &&
             additionalAmount >= 0;
    }
  };

  const getTermDifference = () => {
    if (!selectedLoan) return 0;
    return newTerm - selectedLoan.term;
  };

  const getPaymentDifference = () => {
    if (!selectedLoan) return 0;
    return calculateNewPayment() - selectedLoan.monthlyPayment;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Reestructuración y Renovación</h2>

      {!selectedLoan ? (
        <div className="space-y-6">
          {/* Información sobre criterios */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-5 w-5 text-blue-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">Criterios de Elegibilidad</h3>
                <div className="mt-2 text-sm text-blue-700 dark:text-blue-400">
                  <p><strong>Reestructuración:</strong> Ajusta el plan de amortización manteniendo la cuota actual, pero modificando el plazo según la nueva tasa de interés.</p>
                  <p><strong>Renovación:</strong> Crea un nuevo préstamo con el saldo pendiente más un monto adicional opcional.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Estadísticas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
              <div className="flex items-center">
                <RefreshCw className="h-8 w-8 text-blue-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Elegibles para Reestructuración</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {eligibleLoans.filter(canRestructure).length}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Elegibles para Renovación</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {eligibleLoans.filter(canRenew).length}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
              <div className="flex items-center">
                <AlertTriangle className="h-8 w-8 text-orange-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Préstamos Reestructurados</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {loans.filter(l => l.status === 'restructured').length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Lista de préstamos elegibles */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Préstamos Elegibles</h3>
            </div>
            {eligibleLoans.length === 0 ? (
              <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                <RefreshCw className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                <p className="mt-2">No hay préstamos elegibles para reestructuración en este momento</p>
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
                        Saldo Actual
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Cuota Actual
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        % Pagado
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Opciones
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {eligibleLoans.map((loan) => {
                      const paidPercentage = ((loan.amount - loan.balance) / loan.amount) * 100;
                      const canRestr = canRestructure(loan);
                      const canRen = canRenew(loan);
                      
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
                            {formatCurrency(loan.balance)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                            {formatCurrency(loan.monthlyPayment)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 dark:text-gray-100">{paidPercentage.toFixed(1)}%</div>
                            <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${Math.min(paidPercentage, 100)}%` }}
                              ></div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col space-y-1">
                              {canRestr && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                  <RefreshCw className="h-3 w-3 mr-1" />
                                  Reestructurar
                                </span>
                              )}
                              {canRen && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Renovar
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {(canRestr || canRen) && (
                              <button
                                onClick={() => handleSelectLoan(loan)}
                                className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition-colors"
                              >
                                Procesar
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Información del préstamo seleccionado */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                Procesando préstamo #{selectedLoan.id}
              </h3>
              <button
                onClick={() => setSelectedLoan(null)}
                className="flex items-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Volver
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Información Actual</h4>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Cliente:</span> <span className="text-gray-700 dark:text-gray-300">{getClientName(selectedLoan.clientId)}</span></p>
                  <p><span className="font-medium">Monto original:</span> <span className="text-gray-700 dark:text-gray-300">{formatCurrency(selectedLoan.amount)}</span></p>
                  <p><span className="font-medium">Saldo actual:</span> <span className="text-gray-700 dark:text-gray-300">{formatCurrency(selectedLoan.balance)}</span></p>
                  <p><span className="font-medium">Cuota actual:</span> <span className="text-gray-700 dark:text-gray-300">{formatCurrency(selectedLoan.monthlyPayment)}</span></p>
                  <p><span className="font-medium">Tasa actual:</span> <span className="text-gray-700 dark:text-gray-300">{selectedLoan.interestRate}%</span></p>
                  <p><span className="font-medium">Plazo actual:</span> <span className="text-gray-700 dark:text-gray-300">{selectedLoan.term} meses</span></p>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Opciones Disponibles</h4>
                <div className="space-y-2">
                  {canRestructure(selectedLoan) && (
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="restructuringType"
                        value="restructure"
                        checked={restructuringType === 'restructure'}
                        onChange={(e) => setRestructuringType(e.target.value as any)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600"
                      />
                      <span className="ml-2 text-sm text-gray-900 dark:text-gray-100">
                        Reestructuración (mantener cuota, ajustar plazo)
                      </span>
                    </label>
                  )}
                  {canRenew(selectedLoan) && (
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="restructuringType"
                        value="renewal"
                        checked={restructuringType === 'renewal'}
                        onChange={(e) => setRestructuringType(e.target.value as any)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600"
                      />
                      <span className="ml-2 text-sm text-gray-900 dark:text-gray-100">
                        Renovación (nuevo préstamo con saldo + adicional)
                      </span>
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Formulario de reestructuración */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-4">
              {restructuringType === 'restructure' ? 'Reestructuración - Ajuste de Plan' : 'Condiciones de Renovación'}
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {restructuringType === 'restructure' ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Nueva tasa de interés (%)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      step="0.1"
                      value={newInterestRate}
                      onChange={(e) => setNewInterestRate(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Nuevo plazo calculado (meses)
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        value={calculatedTerm}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-600 text-gray-700 dark:text-gray-300"
                      />
                      <Clock className="h-5 w-5 text-blue-500" />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Calculado automáticamente para mantener la cuota actual
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Nuevo plazo (meses)
                    </label>
                    <input
                      type="number"
                      min="6"
                      max="60"
                      value={newTerm}
                      onChange={(e) => setNewTerm(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Nueva tasa de interés (%)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      step="0.1"
                      value={newInterestRate}
                      onChange={(e) => setNewInterestRate(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Monto adicional (opcional)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={additionalAmount}
                      onChange={(e) => setAdditionalAmount(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                </>
              )}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Razón de la {restructuringType === 'restructure' ? 'reestructuración' : 'renovación'} *
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  required
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  placeholder="Explique la razón para esta operación..."
                />
              </div>
            </div>

            {/* Simulación */}
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6">
              <h5 className="font-medium text-gray-900 dark:text-gray-100 mb-2 flex items-center">
                <Calculator className="h-4 w-4 mr-2" />
                Simulación de Nuevas Condiciones
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Monto a financiar:</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {formatCurrency(getTotalAmount())}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400">
                    {restructuringType === 'restructure' ? 'Cuota (sin cambio):' : 'Nueva cuota mensual:'}
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {formatCurrency(calculateNewPayment())}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Nuevo plazo:</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {newTerm} meses
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400">
                    {restructuringType === 'restructure' ? 'Diferencia en plazo:' : 'Diferencia en cuota:'}
                  </p>
                  <p className={`font-medium ${
                    restructuringType === 'restructure' 
                      ? (getTermDifference() > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-green-600 dark:text-green-400')
                      : (getPaymentDifference() > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400')
                  }`}>
                    {restructuringType === 'restructure' 
                      ? `${getTermDifference() > 0 ? '+' : ''}${getTermDifference()} meses`
                      : `${getPaymentDifference() > 0 ? '+' : ''}${formatCurrency(Math.abs(getPaymentDifference()))}`
                    }
                  </p>
                </div>
              </div>
              
              {restructuringType === 'restructure' && calculatedTerm === 0 && (
                <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-700 dark:text-red-400">
                    ⚠️ La cuota actual es insuficiente para cubrir los intereses con la nueva tasa. 
                    Considere reducir la tasa de interés o usar renovación.
                  </p>
                </div>
              )}
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowConfirmation(true)}
                disabled={!isValidRestructuring() || isProcessing}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="animate-spin h-4 w-4 mr-2" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Confirmar {restructuringType === 'restructure' ? 'Reestructuración' : 'Renovación'}
                  </>
                )}
              </button>
              <button
                onClick={() => setSelectedLoan(null)}
                disabled={isProcessing}
                className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 disabled:cursor-not-allowed transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación */}
      {showConfirmation && selectedLoan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
              Confirmar {restructuringType === 'restructure' ? 'Reestructuración' : 'Renovación'}
            </h3>
            
            <div className="mb-6">
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Resumen de Cambios</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <h5 className="font-medium text-gray-700 dark:text-gray-300">Condiciones Actuales:</h5>
                    <ul className="mt-1 space-y-1 text-gray-600 dark:text-gray-400">
                      <li>Saldo: {formatCurrency(selectedLoan.balance)}</li>
                      <li>Cuota: {formatCurrency(selectedLoan.monthlyPayment)}</li>
                      <li>Tasa: {selectedLoan.interestRate}%</li>
                      <li>Plazo restante: {selectedLoan.term} meses</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-700 dark:text-gray-300">Nuevas Condiciones:</h5>
                    <ul className="mt-1 space-y-1 text-gray-600 dark:text-gray-400">
                      <li>Monto: {formatCurrency(getTotalAmount())}</li>
                      <li>Cuota: {formatCurrency(calculateNewPayment())}</li>
                      <li>Tasa: {newInterestRate}%</li>
                      <li>Plazo: {newTerm} meses</li>
                    </ul>
                  </div>
                </div>
                
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-sm text-blue-800 dark:text-blue-300">
                    <strong>Razón:</strong> {reason}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-5 w-5 text-yellow-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-300">Importante</h3>
                  <div className="mt-2 text-sm text-yellow-700 dark:text-yellow-400">
                    <p>Esta acción:</p>
                    <ul className="list-disc list-inside mt-1">
                      <li>Modificará permanentemente las condiciones del préstamo</li>
                      <li>Generará un nuevo cronograma de pagos</li>
                      <li>Cambiará el estado del préstamo a "Reestructurado"</li>
                      <li>No se puede deshacer una vez confirmada</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleRestructuring}
                disabled={isProcessing}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="animate-spin h-4 w-4 mr-2" />
                    Procesando...
                  </>
                ) : (
                  'Confirmar y Procesar'
                )}
              </button>
              <button
                onClick={() => setShowConfirmation(false)}
                disabled={isProcessing}
                className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 disabled:cursor-not-allowed transition-colors"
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