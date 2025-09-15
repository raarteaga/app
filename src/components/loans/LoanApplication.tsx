import React, { useState, useEffect } from 'react';
import { Plus, Search, Eye, Check, X, Clock, AlertTriangle, FileText, Calculator, User, DollarSign, Calendar, Shield } from 'lucide-react';
import { LoanApplication, Client } from '../../types';
import { formatCurrency, formatDate, calculateMonthlyPayment } from '../../utils/calculations';

interface LoanApplicationProps {
  applications: LoanApplication[];
  clients: Client[];
  onAddApplication: (application: Omit<LoanApplication, 'id' | 'submittedAt'>) => void;
  onUpdateApplication: (id: string, updates: Partial<LoanApplication>) => void;
}

export default function LoanApplicationComponent({ 
  applications, 
  clients, 
  onAddApplication, 
  onUpdateApplication 
}: LoanApplicationProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<LoanApplication | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showEvaluationModal, setShowEvaluationModal] = useState(false);
  const [evaluationNotes, setEvaluationNotes] = useState('');
  const [committeeDecision, setCommitteeDecision] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const [newApplication, setNewApplication] = useState({
    clientId: '',
    amount: 0,
    term: 12,
    interestRate: 18,
    guaranteeType: 'Pagaré',
    purpose: '',
    status: 'pending' as const,
    notes: ''
  });

  // Validaciones en tiempo real
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    validateForm();
  }, [newApplication]);

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!newApplication.clientId) {
      errors.clientId = 'Debe seleccionar un cliente';
    }

    if (newApplication.amount < 500000) {
      errors.amount = 'El monto mínimo es $500,000';
    } else if (newApplication.amount > 50000000) {
      errors.amount = 'El monto máximo es $50,000,000';
    }

    if (newApplication.term < 6) {
      errors.term = 'El plazo mínimo es 6 meses';
    } else if (newApplication.term > 60) {
      errors.term = 'El plazo máximo es 60 meses';
    }

    if (newApplication.interestRate < 1) {
      errors.interestRate = 'La tasa mínima es 1%';
    } else if (newApplication.interestRate > 50) {
      errors.interestRate = 'La tasa máxima es 50%';
    }

    if (!newApplication.purpose.trim()) {
      errors.purpose = 'Debe especificar el propósito del préstamo';
    }

    setValidationErrors(errors);
  };

  const isFormValid = () => {
    return Object.keys(validationErrors).length === 0 && 
           newApplication.clientId && 
           newApplication.amount > 0 && 
           newApplication.purpose.trim();
  };

  const filteredApplications = applications.filter(app => {
    const client = clients.find(c => c.id === app.clientId);
    const matchesSearch = client?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.purpose.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || app.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid()) return;

    setIsProcessing(true);
    
    try {
      // Simular validaciones adicionales
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onAddApplication(newApplication);
      
      // Limpiar formulario
      setNewApplication({
        clientId: '',
        amount: 0,
        term: 12,
        interestRate: 18,
        guaranteeType: 'Pagaré',
        purpose: '',
        status: 'pending',
        notes: ''
      });
      
      setShowAddForm(false);
      
      // Mostrar mensaje de éxito
      alert('Solicitud creada exitosamente');
      
    } catch (error) {
      console.error('Error al crear solicitud:', error);
      alert('Error al crear la solicitud. Intente nuevamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <Check className="h-4 w-4" />;
      case 'rejected': return <X className="h-4 w-4" />;
      case 'evaluation': return <Clock className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'evaluation': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'approved': return 'Aprobado';
      case 'rejected': return 'Rechazado';
      case 'evaluation': return 'En Evaluación';
      default: return 'Pendiente';
    }
  };

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Cliente no encontrado';
  };

  const getClient = (clientId: string) => {
    return clients.find(c => c.id === clientId);
  };

  const handleStatusChange = async (applicationId: string, newStatus: string, notes?: string) => {
    setIsProcessing(true);
    
    try {
      const updates: Partial<LoanApplication> = {
        status: newStatus as any,
        evaluatedAt: new Date(),
        evaluatedBy: 'current-user'
      };

      if (notes) {
        updates.notes = notes;
      }

      if (newStatus === 'approved' || newStatus === 'rejected') {
        updates.committeeDecision = committeeDecision || `${newStatus === 'approved' ? 'Aprobado' : 'Rechazado'} por el comité de crédito`;
      }

      onUpdateApplication(applicationId, updates);
      
      setShowEvaluationModal(false);
      setSelectedApplication(null);
      setEvaluationNotes('');
      setCommitteeDecision('');
      
      alert(`Solicitud ${newStatus === 'approved' ? 'aprobada' : newStatus === 'rejected' ? 'rechazada' : 'actualizada'} exitosamente`);
      
    } catch (error) {
      console.error('Error al actualizar solicitud:', error);
      alert('Error al actualizar la solicitud. Intente nuevamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  const calculateLoanDetails = (amount: number, rate: number, term: number) => {
    if (amount <= 0 || rate <= 0 || term <= 0) return null;
    
    const monthlyPayment = calculateMonthlyPayment(amount, rate, term);
    const totalPayment = monthlyPayment * term;
    const totalInterest = totalPayment - amount;
    
    return {
      monthlyPayment,
      totalPayment,
      totalInterest
    };
  };

  const getApplicationStats = () => {
    return {
      total: applications.length,
      pending: applications.filter(app => app.status === 'pending').length,
      evaluation: applications.filter(app => app.status === 'evaluation').length,
      approved: applications.filter(app => app.status === 'approved').length,
      rejected: applications.filter(app => app.status === 'rejected').length
    };
  };

  const stats = getApplicationStats();
  const loanDetails = calculateLoanDetails(newApplication.amount, newApplication.interestRate, newApplication.term);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Solicitudes de Préstamo</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Nueva Solicitud</span>
        </button>
      </div>

      {/* KPIs hidden */}

      {/* Filtros y búsqueda */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Buscar por cliente, propósito o ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">Todos los estados</option>
            <option value="pending">Pendientes</option>
            <option value="evaluation">En Evaluación</option>
            <option value="approved">Aprobados</option>
            <option value="rejected">Rechazados</option>
          </select>
        </div>
      </div>

      {/* Lista de solicitudes */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Monto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Condiciones
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cuota Mensual
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredApplications.map((application) => {
                const client = getClient(application.clientId);
                const monthlyPayment = calculateMonthlyPayment(application.amount, application.interestRate, application.term);
                
                return (
                  <tr key={application.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-blue-600" />
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">
                            {getClientName(application.clientId)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {application.purpose}
                          </div>
                          {client && (
                            <div className="text-xs text-gray-400">
                              Score: {client.creditScore} | {client.type === 'employee' ? 'Empleado' : client.type === 'partner' ? 'Socio' : 'Tercero'}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(application.amount)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Solicitado
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {application.term} meses
                      </div>
                      <div className="text-sm text-gray-500">
                        {application.interestRate}% anual
                      </div>
                      <div className="text-xs text-gray-400">
                        {application.guaranteeType}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(monthlyPayment)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Estimada
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                        {getStatusIcon(application.status)}
                        <span className="ml-1">{getStatusLabel(application.status)}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(application.submittedAt)}
                      </div>
                      {application.evaluatedAt && (
                        <div className="text-xs text-gray-500">
                          Eval: {formatDate(application.evaluatedAt)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setSelectedApplication(application)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Ver detalles"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {application.status === 'pending' && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedApplication(application);
                                setShowEvaluationModal(true);
                              }}
                              className="text-blue-600 hover:text-blue-900 text-xs px-2 py-1 bg-blue-100 rounded"
                            >
                              Evaluar
                            </button>
                          </>
                        )}
                        {application.status === 'evaluation' && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedApplication(application);
                                setCommitteeDecision('Aprobado por el comité de crédito');
                                handleStatusChange(application.id, 'approved');
                              }}
                              className="text-green-600 hover:text-green-900 text-xs px-2 py-1 bg-green-100 rounded"
                            >
                              Aprobar
                            </button>
                            <button
                              onClick={() => {
                                setSelectedApplication(application);
                                setCommitteeDecision('Rechazado por el comité de crédito');
                                handleStatusChange(application.id, 'rejected');
                              }}
                              className="text-red-600 hover:text-red-900 text-xs px-2 py-1 bg-red-100 rounded"
                            >
                              Rechazar
                            </button>
                          </>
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

      {/* Modal para nueva solicitud */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900">Nueva Solicitud de Préstamo</h3>
              <button
                onClick={() => setShowAddForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Información del Cliente */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    Información del Cliente
                  </h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cliente *
                    </label>
                    <select
                      required
                      value={newApplication.clientId}
                      onChange={(e) => setNewApplication({ ...newApplication, clientId: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        validationErrors.clientId ? 'border-red-300' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Seleccionar cliente</option>
                      {clients.map(client => (
                        <option key={client.id} value={client.id}>
                          {client.name} - Score: {client.creditScore} ({client.type === 'employee' ? 'Empleado' : client.type === 'partner' ? 'Socio' : 'Tercero'})
                        </option>
                      ))}
                    </select>
                    {validationErrors.clientId && (
                      <p className="text-red-500 text-xs mt-1">{validationErrors.clientId}</p>
                    )}
                  </div>

                  {newApplication.clientId && (
                    <div className="bg-gray-50 p-3 rounded-lg">
                      {(() => {
                        const client = getClient(newApplication.clientId);
                        if (!client) return null;
                        return (
                          <div className="text-sm space-y-1">
                            <p><span className="font-medium">Email:</span> {client.email}</p>
                            <p><span className="font-medium">Teléfono:</span> {client.phone}</p>
                            <p><span className="font-medium">Score crediticio:</span> 
                              <span className={`ml-1 px-2 py-1 rounded text-xs ${
                                client.creditScore >= 700 ? 'bg-green-100 text-green-800' :
                                client.creditScore >= 600 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {client.creditScore}
                              </span>
                            </p>
                            <p><span className="font-medium">Garantía disponible:</span> 
                              <span className={`ml-1 px-2 py-1 rounded text-xs ${
                                client.guaranteeAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {client.guaranteeAvailable ? 'Sí' : 'No'}
                              </span>
                            </p>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Propósito del préstamo *
                    </label>
                    <input
                      type="text"
                      required
                      value={newApplication.purpose}
                      onChange={(e) => setNewApplication({ ...newApplication, purpose: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        validationErrors.purpose ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Ej: Compra de vehículo, mejoras del hogar..."
                    />
                    {validationErrors.purpose && (
                      <p className="text-red-500 text-xs mt-1">{validationErrors.purpose}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tipo de garantía
                    </label>
                    <select
                      value={newApplication.guaranteeType}
                      onChange={(e) => setNewApplication({ ...newApplication, guaranteeType: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="Pagaré">Pagaré</option>
                      <option value="Hipoteca">Hipoteca</option>
                      <option value="Prenda">Prenda</option>
                      <option value="Codeudor">Codeudor</option>
                      <option value="Fianza">Fianza</option>
                    </select>
                  </div>
                </div>

                {/* Condiciones del Préstamo */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 flex items-center">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Condiciones del Préstamo
                  </h4>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Monto solicitado *
                    </label>
                    <input
                      type="number"
                      required
                      min="500000"
                      max="50000000"
                      step="100000"
                      value={newApplication.amount || ''}
                      onChange={(e) => setNewApplication({ ...newApplication, amount: parseInt(e.target.value) || 0 })}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        validationErrors.amount ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="5000000"
                    />
                    {validationErrors.amount && (
                      <p className="text-red-500 text-xs mt-1">{validationErrors.amount}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Rango: {formatCurrency(500000)} - {formatCurrency(50000000)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Plazo (meses) *
                      </label>
                      <input
                        type="number"
                        required
                        min="6"
                        max="60"
                        value={newApplication.term || ''}
                        onChange={(e) => setNewApplication({ ...newApplication, term: parseInt(e.target.value) || 0 })}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          validationErrors.term ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {validationErrors.term && (
                        <p className="text-red-500 text-xs mt-1">{validationErrors.term}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tasa de interés (% anual) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="50"
                        step="0.1"
                        value={newApplication.interestRate || ''}
                        onChange={(e) => setNewApplication({ ...newApplication, interestRate: parseFloat(e.target.value) || 0 })}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          validationErrors.interestRate ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {validationErrors.interestRate && (
                        <p className="text-red-500 text-xs mt-1">{validationErrors.interestRate}</p>
                      )}
                    </div>
                  </div>

                  {/* Simulación de cuota */}
                  {loanDetails && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h5 className="font-medium text-blue-900 mb-2 flex items-center">
                        <Calculator className="h-4 w-4 mr-2" />
                        Simulación de Préstamo
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                        <div>
                          <p className="text-blue-700">Cuota mensual:</p>
                          <p className="font-bold text-blue-900">{formatCurrency(loanDetails.monthlyPayment)}</p>
                        </div>
                        <div>
                          <p className="text-blue-700">Total a pagar:</p>
                          <p className="font-bold text-blue-900">{formatCurrency(loanDetails.totalPayment)}</p>
                        </div>
                        <div>
                          <p className="text-blue-700">Total intereses:</p>
                          <p className="font-bold text-blue-900">{formatCurrency(loanDetails.totalInterest)}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notas adicionales
                    </label>
                    <textarea
                      value={newApplication.notes}
                      onChange={(e) => setNewApplication({ ...newApplication, notes: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Información adicional relevante para la evaluación..."
                    />
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 pt-4 border-t">
                <button
                  type="submit"
                  disabled={!isFormValid() || isProcessing}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                >
                  {isProcessing ? (
                    <>
                      <Clock className="animate-spin h-4 w-4 mr-2" />
                      Procesando...
                    </>
                  ) : (
                    'Crear Solicitud'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  disabled={isProcessing}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de evaluación */}
      {showEvaluationModal && selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Evaluación de Solicitud #{selectedApplication.id}
            </h3>
            
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Información de la Solicitud</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><span className="font-medium">Cliente:</span> {getClientName(selectedApplication.clientId)}</p>
                    <p><span className="font-medium">Monto:</span> {formatCurrency(selectedApplication.amount)}</p>
                    <p><span className="font-medium">Plazo:</span> {selectedApplication.term} meses</p>
                  </div>
                  <div>
                    <p><span className="font-medium">Tasa:</span> {selectedApplication.interestRate}%</p>
                    <p><span className="font-medium">Garantía:</span> {selectedApplication.guaranteeType}</p>
                    <p><span className="font-medium">Propósito:</span> {selectedApplication.purpose}</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notas de evaluación
                </label>
                <textarea
                  value={evaluationNotes}
                  onChange={(e) => setEvaluationNotes(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Ingrese sus observaciones sobre la evaluación..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Decisión del comité
                </label>
                <textarea
                  value={committeeDecision}
                  onChange={(e) => setCommitteeDecision(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Decisión y justificación del comité de crédito..."
                />
              </div>
            </div>

            <div className="flex space-x-3 pt-6">
              <button
                onClick={() => handleStatusChange(selectedApplication.id, 'evaluation', evaluationNotes)}
                disabled={isProcessing}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
              >
                Enviar a Evaluación
              </button>
              <button
                onClick={() => handleStatusChange(selectedApplication.id, 'approved', evaluationNotes)}
                disabled={isProcessing}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors"
              >
                Aprobar
              </button>
              <button
                onClick={() => handleStatusChange(selectedApplication.id, 'rejected', evaluationNotes)}
                disabled={isProcessing}
                className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 disabled:bg-gray-400 transition-colors"
              >
                Rechazar
              </button>
              <button
                onClick={() => {
                  setShowEvaluationModal(false);
                  setEvaluationNotes('');
                  setCommitteeDecision('');
                }}
                disabled={isProcessing}
                className="bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de detalles */}
      {selectedApplication && !showEvaluationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900">
                Detalles de la Solicitud #{selectedApplication.id}
              </h3>
              <button
                onClick={() => setSelectedApplication(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                  <User className="h-4 w-4 mr-2" />
                  Información del Cliente
                </h4>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Nombre:</span> {getClientName(selectedApplication.clientId)}</p>
                  {(() => {
                    const client = getClient(selectedApplication.clientId);
                    if (!client) return null;
                    return (
                      <>
                        <p><span className="font-medium">Email:</span> {client.email}</p>
                        <p><span className="font-medium">Teléfono:</span> {client.phone}</p>
                        <p><span className="font-medium">Tipo:</span> {client.type === 'employee' ? 'Empleado' : client.type === 'partner' ? 'Socio' : 'Tercero'}</p>
                        <p><span className="font-medium">Score crediticio:</span> {client.creditScore}</p>
                        <p><span className="font-medium">Garantía disponible:</span> {client.guaranteeAvailable ? 'Sí' : 'No'}</p>
                      </>
                    );
                  })()}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Condiciones Solicitadas
                </h4>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Monto:</span> {formatCurrency(selectedApplication.amount)}</p>
                  <p><span className="font-medium">Plazo:</span> {selectedApplication.term} meses</p>
                  <p><span className="font-medium">Tasa:</span> {selectedApplication.interestRate}% anual</p>
                  <p><span className="font-medium">Garantía:</span> {selectedApplication.guaranteeType}</p>
                  <p><span className="font-medium">Cuota estimada:</span> {formatCurrency(calculateMonthlyPayment(selectedApplication.amount, selectedApplication.interestRate, selectedApplication.term))}</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                  <FileText className="h-4 w-4 mr-2" />
                  Información Adicional
                </h4>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Propósito:</span> {selectedApplication.purpose}</p>
                  <p><span className="font-medium">Fecha de solicitud:</span> {formatDate(selectedApplication.submittedAt)}</p>
                  {selectedApplication.notes && (
                    <p><span className="font-medium">Notas:</span> {selectedApplication.notes}</p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                  <Shield className="h-4 w-4 mr-2" />
                  Estado y Evaluación
                </h4>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Estado:</span> 
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedApplication.status)}`}>
                      {getStatusLabel(selectedApplication.status)}
                    </span>
                  </p>
                  {selectedApplication.evaluatedAt && (
                    <p><span className="font-medium">Fecha de evaluación:</span> {formatDate(selectedApplication.evaluatedAt)}</p>
                  )}
                  {selectedApplication.evaluatedBy && (
                    <p><span className="font-medium">Evaluado por:</span> {selectedApplication.evaluatedBy}</p>
                  )}
                  {selectedApplication.committeeDecision && (
                    <p><span className="font-medium">Decisión del comité:</span> {selectedApplication.committeeDecision}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-6 pt-4 border-t">
              <button
                onClick={() => setSelectedApplication(null)}
                className="bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}