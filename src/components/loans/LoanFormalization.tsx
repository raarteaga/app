import React, { useState, useEffect } from 'react';
import { FileText, Check, Upload, Download, DollarSign, AlertTriangle, Clock, User, Calendar, Shield, CheckCircle, XCircle, ArrowLeft, Save, Eye, Printer, Download as DownloadIcon } from 'lucide-react';
import { LoanApplication, Client, Loan } from '../../types';
import { formatCurrency, formatDate, calculateMonthlyPayment } from '../../utils/calculations';

interface LoanFormalizationProps {
  applications: LoanApplication[];
  clients: Client[];
  onCreateLoan: (loan: Omit<Loan, 'id'>) => void;
}

interface FormalizationData {
  contractGenerated: boolean;
  contractSigned: boolean;
  promissoryUploaded: boolean;
  promissoryVerified: boolean;
  disbursementMethod: string;
  disbursementReference: string;
  disbursementAmount: number;
  disbursementDate: Date;
  notes: string;
  documents: {
    contract: File | null;
    promissory: File | null;
    identification: File | null;
    incomeProof: File | null;
  };
}

interface ContractPreviewProps {
  contractContent: string;
  onClose: () => void;
  onPrint: () => void;
  onDownload: () => void;
}

export default function LoanFormalization({ applications, clients, onCreateLoan }: LoanFormalizationProps) {
  const [selectedApplication, setSelectedApplication] = useState<LoanApplication | null>(null);
  const [formalizationStep, setFormalizationStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const [formalizationData, setFormalizationData] = useState<FormalizationData>({
    contractGenerated: false,
    contractSigned: false,
    promissoryUploaded: false,
    promissoryVerified: false,
    disbursementMethod: 'transfer',
    disbursementReference: '',
    disbursementAmount: 0,
    disbursementDate: new Date(),
    notes: '',
    documents: {
      contract: null,
      promissory: null,
      identification: null,
      incomeProof: null
    }
  });

  const [contractContent, setContractContent] = useState('');
  const [showContractPreview, setShowContractPreview] = useState(false);

  const approvedApplications = applications.filter(app => app.status === 'approved');

  useEffect(() => {
    if (selectedApplication) {
      setFormalizationData(prev => ({
        ...prev,
        disbursementAmount: selectedApplication.amount,
        disbursementDate: new Date(),
        disbursementReference: `DESEMB-${selectedApplication.id}-${Date.now()}`
      }));
    }
  }, [selectedApplication]);

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Cliente no encontrado';
  };

  const getClient = (clientId: string) => {
    return clients.find(c => c.id === clientId);
  };

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formalizationData.contractGenerated) {
          errors.contract = 'Debe generar el contrato';
        }
        if (!formalizationData.contractSigned) {
          errors.contractSigned = 'El contrato debe estar firmado';
        }
        break;
      case 2:
        if (!formalizationData.promissoryUploaded) {
          errors.promissory = 'Debe cargar el pagaré firmado';
        }
        if (!formalizationData.promissoryVerified) {
          errors.promissoryVerified = 'Debe verificar el pagaré';
        }
        break;
      case 3:
        if (!formalizationData.disbursementMethod) {
          errors.disbursementMethod = 'Debe seleccionar método de desembolso';
        }
        if (!formalizationData.disbursementReference.trim()) {
          errors.disbursementReference = 'Debe ingresar número de referencia';
        }
        if (formalizationData.disbursementAmount <= 0) {
          errors.disbursementAmount = 'El monto debe ser mayor a 0';
        }
        break;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleStartFormalization = (application: LoanApplication) => {
    setSelectedApplication(application);
    setFormalizationStep(1);
    setFormalizationData({
      contractGenerated: false,
      contractSigned: false,
      promissoryUploaded: false,
      promissoryVerified: false,
      disbursementMethod: 'transfer',
      disbursementReference: `DESEMB-${application.id}-${Date.now()}`,
      disbursementAmount: application.amount,
      disbursementDate: new Date(),
      notes: '',
      documents: {
        contract: null,
        promissory: null,
        identification: null,
        incomeProof: null
      }
    });
    setValidationErrors({});
  };

  const handleNextStep = () => {
    if (validateStep(formalizationStep)) {
      if (formalizationStep < 3) {
        setFormalizationStep(formalizationStep + 1);
      } else {
        setShowConfirmation(true);
      }
    }
  };

  const handlePreviousStep = () => {
    if (formalizationStep > 1) {
      setFormalizationStep(formalizationStep - 1);
    }
  };

  const generateContract = async () => {
    if (!selectedApplication) return;

    setIsProcessing(true);
    try {
      // Simular generación de contrato
      await new Promise(resolve => setTimeout(resolve, 2000));

      const client = getClient(selectedApplication.clientId);
      if (!client) throw new Error('Cliente no encontrado');

      const monthlyPayment = calculateMonthlyPayment(
        selectedApplication.amount,
        selectedApplication.interestRate,
        selectedApplication.term
      );

      const startDate = new Date();
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + selectedApplication.term);

      const contractHTML = `
        <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.6;">
          <div style="text-align: center; border-bottom: 2px solid #007bff; padding-bottom: 20px; margin-bottom: 30px;">
            <h1 style="color: #007bff; font-size: 24px; margin: 0;">COOPGAS S.A.</h1>
            <p style="color: #666; margin: 5px 0 0;">Cooperativa de Ahorro y Crédito</p>
            <p style="color: #666; margin: 0;">Contrato de Préstamo No. ${selectedApplication.id}</p>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 30px;">
            <div>
              <h2 style="color: #333; font-size: 18px; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">DATOS DEL PRESTAMISTA</h2>
              <p><strong>Entidad:</strong> COOPGAS S.A.</p>
              <p><strong>NIT:</strong> 123456789-0</p>
              <p><strong>Dirección:</strong> Carrera 7 # 45-20, Bogotá, Colombia</p>
              <p><strong>Teléfono:</strong> (57) 1 234 5678</p>
              <p><strong>Email:</strong> contacto@coopegas.com</p>
            </div>

            <div>
              <h2 style="color: #333; font-size: 18px; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">DATOS DEL PRESTATARIO</h2>
              <p><strong>Nombre:</strong> ${client.name}</p>
              <p><strong>Tipo de Documento:</strong> Cédula de Ciudadanía</p>
              <p><strong>Número:</strong> ${client.id}</p>
              <p><strong>Dirección:</strong> ${client.address}</p>
              <p><strong>Teléfono:</strong> ${client.phone}</p>
              <p><strong>Email:</strong> ${client.email}</p>
            </div>
          </div>

          <h2 style="color: #333; font-size: 18px; margin: 20px 0 10px 0; border-bottom: 1px solid #ddd; padding-bottom: 5px;">CLÁUSULAS DEL CONTRATO</h2>

          <div style="margin-bottom: 20px;">
            <h3 style="color: #007bff; font-size: 16px; margin-bottom: 8px;">1. OBJETO DEL CONTRATO</h3>
            <p>El Prestamista otorga al Prestatario un préstamo por valor de <strong>${formatCurrency(selectedApplication.amount)}</strong> (COP ${selectedApplication.amount.toLocaleString()}) destinado a ${selectedApplication.purpose}.</p>
          </div>

          <div style="margin-bottom: 20px;">
            <h3 style="color: #007bff; font-size: 16px; margin-bottom: 8px;">2. CONDICIONES FINANCIERAS</h3>
            <p><strong>Monto del Préstamo:</strong> ${formatCurrency(selectedApplication.amount)}</p>
            <p><strong>Plazo:</strong> ${selectedApplication.term} meses</p>
            <p><strong>Tasa de Interés:</strong> ${selectedApplication.interestRate}% E.A. (Efectiva Anual)</p>
            <p><strong>Cuota Mensual:</strong> ${formatCurrency(monthlyPayment)}</p>
            <p><strong>Fecha de Inicio:</strong> ${formatDate(startDate)}</p>
            <p><strong>Fecha de Finalización:</strong> ${formatDate(endDate)}</p>
            <p><strong>Garantía:</strong> ${selectedApplication.guaranteeType}</p>
          </div>

          <div style="margin-bottom: 20px;">
            <h3 style="color: #007bff; font-size: 16px; margin-bottom: 8px;">3. CRONOGRAMA DE PAGOS</h3>
            <p>Las cuotas mensuales de ${formatCurrency(monthlyPayment)} se pagarán el día 15 de cada mes, comenzando el ${formatDate(new Date(startDate.getFullYear(), startDate.getMonth() + 1, 15))}.</p>
            <p>En caso de mora, se aplicará una penalidad del 2.5% mensual sobre el saldo vencido.</p>
          </div>

          <div style="margin-bottom: 20px;">
            <h3 style="color: #007bff; font-size: 16px; margin-bottom: 8px;">4. GARANTÍAS</h3>
            <p>El Prestatario se obliga a presentar las garantías requeridas: ${selectedApplication.guaranteeType}.</p>
          </div>

          <div style="margin-bottom: 30px;">
            <h3 style="color: #007bff; font-size: 16px; margin-bottom: 8px;">5. CLAUSULAS GENERALES</h3>
            <p>El Prestatario declara conocer y aceptar todas las condiciones del presente contrato. Cualquier modificación deberá hacerse por escrito y firmada por ambas partes.</p>
            <p>En caso de incumplimiento, el Prestamista podrá declarar vencido el saldo total del préstamo y proceder a la ejecución de garantías.</p>
          </div>

          <div style="border-top: 2px solid #007bff; padding-top: 20px; margin-top: 30px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px;">
              <div style="text-align: center;">
                <p style="margin-bottom: 60px; border-bottom: 1px solid #000;">Firma del Prestatario</p>
                <p style="color: #666; font-size: 14px;">${client.name}</p>
                <p style="color: #666; font-size: 14px;">Fecha: ${formatDate(new Date())}</p>
              </div>
              <div style="text-align: center;">
                <p style="margin-bottom: 60px; border-bottom: 1px solid #000;">Firma del Representante Legal</p>
                <p style="color: #666; font-size: 14px;">COOPGAS S.A.</p>
                <p style="color: #666; font-size: 14px;">Fecha: ${formatDate(new Date())}</p>
              </div>
            </div>

            <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd;">
              <p style="color: #666; font-size: 12px;">Este documento ha sido generado electrónicamente por el sistema de COOPGAS S.A.</p>
              <p style="color: #666; font-size: 12px;">No requiere firma física para validez legal según normativas vigentes.</p>
            </div>
          </div>
        </div>
      `;

      setContractContent(contractHTML);
      setFormalizationData(prev => ({
        ...prev,
        contractGenerated: true
      }));
      
      alert('Contrato generado exitosamente');
    } catch (error) {
      console.error('Error generando contrato:', error);
      alert('Error al generar el contrato');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrintContract = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow && contractContent) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Contrato de Préstamo - COOPGAS</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              @media print { body { margin: 0; } }
            </style>
          </head>
          <body>
            ${contractContent}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleDownloadContract = () => {
    if (!contractContent) return;

    const blob = new Blob([contractContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Contrato_Prestamo_${selectedApplication?.id || 'unknown'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const ContractPreviewModal: React.FC<ContractPreviewProps> = ({ contractContent, onClose, onPrint, onDownload }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto relative">
        <div className="sticky top-0 bg-white z-10 border-b p-4 flex justify-between items-center">
          <h3 className="text-lg font-medium">Vista Previa del Contrato</h3>
          <div className="flex space-x-2">
            <button
              onClick={onDownload}
              className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
            >
              <DownloadIcon className="h-4 w-4" />
              <span>Descargar</span>
            </button>
            <button
              onClick={onPrint}
              className="flex items-center space-x-1 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              <Printer className="h-4 w-4" />
              <span>Imprimir</span>
            </button>
            <button
              onClick={onClose}
              aria-label="Cerrar vista previa"
              className="px-3 py-1 text-gray-600 hover:text-gray-900"
            >
              <XCircle className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div
          className="p-6"
          dangerouslySetInnerHTML={{ __html: contractContent }}
        />
      </div>
    </div>
  );

  const handleFileUpload = (fileType: keyof FormalizationData['documents'], file: File) => {
    setFormalizationData(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [fileType]: file
      }
    }));

    if (fileType === 'promissory') {
      setFormalizationData(prev => ({
        ...prev,
        promissoryUploaded: true
      }));
    }
  };

  const handleFinalizeLoan = async () => {
    if (!selectedApplication || !validateStep(3)) return;

    setIsProcessing(true);
    
    try {
      const monthlyPayment = calculateMonthlyPayment(
        formalizationData.disbursementAmount,
        selectedApplication.interestRate,
        selectedApplication.term
      );

      const startDate = formalizationData.disbursementDate;
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + selectedApplication.term);

      const newLoan: Omit<Loan, 'id'> = {
        clientId: selectedApplication.clientId,
        applicationId: selectedApplication.id,
        amount: formalizationData.disbursementAmount,
        term: selectedApplication.term,
        interestRate: selectedApplication.interestRate,
        monthlyPayment,
        balance: formalizationData.disbursementAmount,
        status: 'active',
        startDate,
        endDate,
        paymentSchedule: [],
        contractSigned: formalizationData.contractSigned,
        promissoryNote: formalizationData.promissoryVerified,
        disbursed: true
      };

      // Simular proceso de desembolso
      await new Promise(resolve => setTimeout(resolve, 2000));

      onCreateLoan(newLoan);
      
      // Limpiar estado
      setSelectedApplication(null);
      setFormalizationStep(1);
      setFormalizationData({
        contractGenerated: false,
        contractSigned: false,
        promissoryUploaded: false,
        promissoryVerified: false,
        disbursementMethod: 'transfer',
        disbursementReference: '',
        disbursementAmount: 0,
        disbursementDate: new Date(),
        notes: '',
        documents: {
          contract: null,
          promissory: null,
          identification: null,
          incomeProof: null
        }
      });
      setShowConfirmation(false);
      
      alert('Préstamo formalizado y desembolsado exitosamente');
      
    } catch (error) {
      console.error('Error finalizando préstamo:', error);
      alert('Error al finalizar el préstamo. Intente nuevamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  const steps = [
    {
      number: 1,
      title: 'Contrato',
      description: 'Generar y firmar contrato',
      icon: FileText,
      completed: formalizationData.contractSigned
    },
    {
      number: 2,
      title: 'Pagaré',
      description: 'Cargar y verificar pagaré',
      icon: Shield,
      completed: formalizationData.promissoryVerified
    },
    {
      number: 3,
      title: 'Desembolso',
      description: 'Autorizar desembolso',
      icon: DollarSign,
      completed: false
    }
  ];

  const getFormalizationStats = () => {
    return {
      pending: approvedApplications.length,
      inProgress: 0, // Podrías agregar un estado "in_formalization"
      completed: 0   // Préstamos creados hoy
    };
  };

  const stats = getFormalizationStats();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Formalización de Préstamos</h2>
        {selectedApplication && (
          <button
            onClick={() => setSelectedApplication(null)}
            className="flex items-center text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Volver a la lista
          </button>
        )}
      </div>

      {!selectedApplication ? (
        <div className="space-y-6">
          {/* KPIs hidden */}

          {/* Información del proceso */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-5 w-5 text-blue-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">Proceso de Formalización</h3>
                <div className="mt-2 text-sm text-blue-700">
                  <p>La formalización incluye tres pasos obligatorios:</p>
                  <ol className="list-decimal list-inside mt-1 space-y-1">
                    <li><strong>Contrato:</strong> Generar, revisar y obtener firma del contrato de préstamo</li>
                    <li><strong>Pagaré:</strong> Cargar pagaré firmado y verificar su validez</li>
                    <li><strong>Desembolso:</strong> Autorizar y ejecutar el desembolso de fondos</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Lista de solicitudes aprobadas */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                Solicitudes Aprobadas Pendientes de Formalización
              </h3>
            </div>
            {approvedApplications.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2">No hay solicitudes aprobadas pendientes de formalización</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Cliente
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Solicitud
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
                        Fecha Aprobación
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {approvedApplications.map((application) => {
                      const client = getClient(application.clientId);
                      const monthlyPayment = calculateMonthlyPayment(
                        application.amount,
                        application.interestRate,
                        application.term
                      );
                      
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
                                  {client?.email}
                                </div>
                                {client && (
                                  <div className="text-xs text-gray-400">
                                    Score: {client.creditScore}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              #{application.id}
                            </div>
                            <div className="text-sm text-gray-500">
                              {application.purpose}
                            </div>
                            <div className="text-xs text-gray-400">
                              {application.guaranteeType}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {formatCurrency(application.amount)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {application.term} meses
                            </div>
                            <div className="text-sm text-gray-500">
                              {application.interestRate}% anual
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {formatCurrency(monthlyPayment)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {application.evaluatedAt ? formatDate(application.evaluatedAt) : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleStartFormalization(application)}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-1"
                              >
                                <FileText className="h-4 w-4" />
                                <span>Formalizar</span>
                              </button>
                            </div>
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
          {/* Información del préstamo */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Formalizando préstamo para {getClientName(selectedApplication.clientId)}
                </h3>
                <p className="text-sm text-gray-600">Solicitud #{selectedApplication.id}</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600">Paso {formalizationStep} de 3</div>
                <div className="text-xs text-gray-500">
                  {Math.round((formalizationStep / 3) * 100)}% completado
                </div>
              </div>
            </div>
            
            {/* Resumen del préstamo */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-xs text-gray-600">Monto</p>
                <p className="font-medium text-gray-900">{formatCurrency(selectedApplication.amount)}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-xs text-gray-600">Plazo</p>
                <p className="font-medium text-gray-900">{selectedApplication.term} meses</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-xs text-gray-600">Tasa</p>
                <p className="font-medium text-gray-900">{selectedApplication.interestRate}%</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-xs text-gray-600">Cuota mensual</p>
                <p className="font-medium text-gray-900">
                  {formatCurrency(calculateMonthlyPayment(selectedApplication.amount, selectedApplication.interestRate, selectedApplication.term))}
                </p>
              </div>
            </div>
            
            {/* Navegación de pasos */}
            <div className="flex items-center justify-between">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = formalizationStep === step.number;
                const isCompleted = step.completed;
                
                return (
                  <div key={step.number} className="flex items-center">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                      isCompleted 
                        ? 'bg-green-500 border-green-500 text-white'
                        : isActive
                        ? 'border-blue-500 text-blue-500 bg-blue-50'
                        : 'border-gray-300 text-gray-300'
                    }`}>
                      {isCompleted ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </div>
                    <div className="ml-3">
                      <div className={`text-sm font-medium ${
                        isCompleted ? 'text-green-600' : 
                        isActive ? 'text-blue-600' : 'text-gray-500'
                      }`}>
                        {step.title}
                      </div>
                      <div className="text-xs text-gray-500">{step.description}</div>
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`flex-1 h-0.5 mx-4 ${
                        isCompleted ? 'bg-green-500' : 'bg-gray-300'
                      }`} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Contenido del paso actual */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            {formalizationStep === 1 && (
              <div className="space-y-6">
                <h4 className="text-lg font-medium text-gray-900 flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Generación y Firma de Contrato
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Detalles del Contrato</h5>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium">Cliente:</span> {getClientName(selectedApplication.clientId)}</p>
                      <p><span className="font-medium">Monto:</span> {formatCurrency(selectedApplication.amount)}</p>
                      <p><span className="font-medium">Plazo:</span> {selectedApplication.term} meses</p>
                      <p><span className="font-medium">Tasa:</span> {selectedApplication.interestRate}% anual</p>
                      <p><span className="font-medium">Cuota mensual:</span> {formatCurrency(calculateMonthlyPayment(selectedApplication.amount, selectedApplication.interestRate, selectedApplication.term))}</p>
                      <p><span className="font-medium">Garantía:</span> {selectedApplication.guaranteeType}</p>
                      <p><span className="font-medium">Propósito:</span> {selectedApplication.purpose}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Acciones del Contrato</h5>
                    <div className="space-y-3">
                      <button
                        onClick={generateContract}
                        disabled={isProcessing || formalizationData.contractGenerated}
                        className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                      >
                        {isProcessing ? (
                          <>
                            <Clock className="animate-spin h-4 w-4" />
                            <span>Generando...</span>
                          </>
                        ) : formalizationData.contractGenerated ? (
                          <>
                            <CheckCircle className="h-4 w-4" />
                            <span>Contrato Generado</span>
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4" />
                            <span>Generar Contrato</span>
                          </>
                        )}
                      </button>
                      
                      {formalizationData.contractGenerated && (
                        <>
                          <button
                            onClick={() => setShowContractPreview(true)}
                            className="w-full flex items-center justify-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                            <span>Revisar Contrato</span>
                          </button>
                          
                          <button
                            onClick={handlePrintContract}
                            className="w-full flex items-center justify-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                          >
                            <Printer className="h-4 w-4" />
                            <span>Imprimir Contrato</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {formalizationData.contractGenerated && (
                  <div className="border-t pt-4">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="contractSigned"
                        checked={formalizationData.contractSigned}
                        onChange={(e) => setFormalizationData(prev => ({
                          ...prev,
                          contractSigned: e.target.checked
                        }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="contractSigned" className="text-sm font-medium text-gray-900">
                        Confirmo que el contrato ha sido firmado por el cliente
                      </label>
                    </div>
                    {validationErrors.contractSigned && (
                      <p className="text-red-500 text-xs mt-1">{validationErrors.contractSigned}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {formalizationStep === 2 && (
              <div className="space-y-6">
                <h4 className="text-lg font-medium text-gray-900 flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Carga y Verificación de Pagaré
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Cargar Documentos</h5>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Pagaré Firmado *
                        </label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                          <Upload className="mx-auto h-8 w-8 text-gray-400" />
                          <div className="mt-2">
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleFileUpload('promissory', file);
                                }
                              }}
                              className="hidden"
                              id="promissory-upload"
                            />
                            <label
                              htmlFor="promissory-upload"
                              className="cursor-pointer text-blue-600 hover:text-blue-700"
                            >
                              {formalizationData.documents.promissory ? 
                                formalizationData.documents.promissory.name : 
                                'Seleccionar archivo'
                              }
                            </label>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            PDF, JPG, PNG hasta 10MB
                          </p>
                        </div>
                        {validationErrors.promissory && (
                          <p className="text-red-500 text-xs mt-1">{validationErrors.promissory}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Cédula de Ciudadanía
                        </label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                          <Upload className="mx-auto h-8 w-8 text-gray-400" />
                          <div className="mt-2">
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleFileUpload('identification', file);
                                }
                              }}
                              className="hidden"
                              id="identification-upload"
                            />
                            <label
                              htmlFor="identification-upload"
                              className="cursor-pointer text-blue-600 hover:text-blue-700"
                            >
                              {formalizationData.documents.identification ? 
                                formalizationData.documents.identification.name : 
                                'Seleccionar archivo'
                              }
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Verificación</h5>
                    
                    {formalizationData.promissoryUploaded && (
                      <div className="space-y-4">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <div className="flex">
                            <CheckCircle className="h-5 w-5 text-green-400" />
                            <div className="ml-3">
                              <h3 className="text-sm font-medium text-green-800">
                                Pagaré Cargado
                              </h3>
                              <div className="mt-2 text-sm text-green-700">
                                <p>El pagaré ha sido cargado exitosamente.</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex items-center space-x-3">
                            <input
                              type="checkbox"
                              id="promissoryVerified"
                              checked={formalizationData.promissoryVerified}
                              onChange={(e) => setFormalizationData(prev => ({
                                ...prev,
                                promissoryVerified: e.target.checked
                              }))}
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <label htmlFor="promissoryVerified" className="text-sm font-medium text-gray-900">
                              He verificado que el pagaré está correctamente diligenciado y firmado
                            </label>
                          </div>
                          {validationErrors.promissoryVerified && (
                            <p className="text-red-500 text-xs">{validationErrors.promissoryVerified}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {formalizationStep === 3 && (
              <div className="space-y-6">
                <h4 className="text-lg font-medium text-gray-900 flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Autorización de Desembolso
                </h4>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <AlertTriangle className="h-5 w-5 text-yellow-400" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-yellow-800">
                        Confirmar Desembolso
                      </h3>
                      <div className="mt-2 text-sm text-yellow-700">
                        <p>Se realizará el desembolso de {formatCurrency(formalizationData.disbursementAmount)} al cliente {getClientName(selectedApplication.clientId)}.</p>
                        <p className="mt-1">Esta acción no se puede deshacer una vez confirmada.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="disbursementMethod" className="block text-sm font-medium text-gray-700 mb-1">
                      Método de desembolso *
                    </label>
                    <select
                      id="disbursementMethod"
                      value={formalizationData.disbursementMethod}
                      onChange={(e) => setFormalizationData(prev => ({
                        ...prev,
                        disbursementMethod: e.target.value
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="transfer">Transferencia bancaria</option>
                      <option value="check">Cheque</option>
                      <option value="cash">Efectivo</option>
                    </select>
                    {validationErrors.disbursementMethod && (
                      <p className="text-red-500 text-xs mt-1">{validationErrors.disbursementMethod}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="disbursementReference" className="block text-sm font-medium text-gray-700 mb-1">
                      Número de referencia *
                    </label>
                    <input
                      id="disbursementReference"
                      type="text"
                      value={formalizationData.disbursementReference}
                      onChange={(e) => setFormalizationData(prev => ({
                        ...prev,
                        disbursementReference: e.target.value
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Ej: REF-2024-001"
                    />
                    {validationErrors.disbursementReference && (
                      <p className="text-red-500 text-xs mt-1">{validationErrors.disbursementReference}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="disbursementAmount" className="block text-sm font-medium text-gray-700 mb-1">
                      Monto a desembolsar *
                    </label>
                    <input
                      id="disbursementAmount"
                      type="number"
                      placeholder="Ej: 5000000"
                      value={formalizationData.disbursementAmount}
                      onChange={(e) => setFormalizationData(prev => ({
                        ...prev,
                        disbursementAmount: parseFloat(e.target.value) || 0
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    {validationErrors.disbursementAmount && (
                      <p className="text-red-500 text-xs mt-1">{validationErrors.disbursementAmount}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="disbursementDate" className="block text-sm font-medium text-gray-700 mb-1">
                      Fecha de desembolso
                    </label>
                    <input
                      id="disbursementDate"
                      type="date"
                      value={formalizationData.disbursementDate.toISOString().split('T')[0]}
                      onChange={(e) => setFormalizationData(prev => ({
                        ...prev,
                        disbursementDate: new Date(e.target.value)
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notas del desembolso
                  </label>
                  <textarea
                    value={formalizationData.notes}
                    onChange={(e) => setFormalizationData(prev => ({
                      ...prev,
                      notes: e.target.value
                    }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Notas adicionales sobre el desembolso..."
                  />
                </div>
              </div>
            )}

            {/* Navegación entre pasos */}
            <div className="flex justify-between pt-6 border-t">
              <button
                onClick={handlePreviousStep}
                disabled={formalizationStep === 1 || isProcessing}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Anterior</span>
              </button>
              
              <button
                onClick={handleNextStep}
                disabled={isProcessing}
                className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {formalizationStep === 3 ? (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Finalizar Formalización</span>
                  </>
                ) : (
                  <>
                    <span>Siguiente</span>
                    <ArrowLeft className="h-4 w-4 rotate-180" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de vista previa del contrato */}
      {showContractPreview && (
        <ContractPreviewModal
          contractContent={contractContent}
          onClose={() => setShowContractPreview(false)}
          onPrint={handlePrintContract}
          onDownload={handleDownloadContract}
        />
      )}

      {/* Modal de confirmación final */}
      {showConfirmation && selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Confirmar Formalización y Desembolso
            </h3>
            
            <div className="mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Resumen Final</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><span className="font-medium">Cliente:</span> {getClientName(selectedApplication.clientId)}</p>
                    <p><span className="font-medium">Monto:</span> {formatCurrency(formalizationData.disbursementAmount)}</p>
                    <p><span className="font-medium">Plazo:</span> {selectedApplication.term} meses</p>
                    <p><span className="font-medium">Tasa:</span> {selectedApplication.interestRate}%</p>
                  </div>
                  <div>
                    <p><span className="font-medium">Método:</span> {formalizationData.disbursementMethod === 'transfer' ? 'Transferencia' : formalizationData.disbursementMethod === 'check' ? 'Cheque' : 'Efectivo'}</p>
                    <p><span className="font-medium">Referencia:</span> {formalizationData.disbursementReference}</p>
                    <p><span className="font-medium">Fecha:</span> {formatDate(formalizationData.disbursementDate)}</p>
                    <p><span className="font-medium">Cuota mensual:</span> {formatCurrency(calculateMonthlyPayment(formalizationData.disbursementAmount, selectedApplication.interestRate, selectedApplication.term))}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Importante</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>Al confirmar esta acción:</p>
                    <ul className="list-disc list-inside mt-1">
                      <li>Se creará el préstamo en el sistema</li>
                      <li>Se ejecutará el desembolso de fondos</li>
                      <li>Se iniciará el cronograma de pagos</li>
                      <li>Esta acción no se puede deshacer</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleFinalizeLoan}
                disabled={isProcessing}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {isProcessing ? (
                  <>
                    <Clock className="animate-spin h-4 w-4 mr-2" />
                    Procesando...
                  </>
                ) : (
                  'Confirmar y Desembolsar'
                )}
              </button>
              <button
                onClick={() => setShowConfirmation(false)}
                disabled={isProcessing}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 disabled:cursor-not-allowed transition-colors"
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