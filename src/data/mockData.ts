import { Client, LoanApplication, Loan, Payment, User, SystemConfig, AuditLog, PaymentSchedule, LoanType, AccountingAccount } from '../types';
import { generatePaymentSchedule } from '../utils/calculations';

export const mockClients: Client[] = [
  {
    id: '1',
    name: 'María García López',
    email: 'maria.garcia@example.com',
    phone: '+57 300 123 4567',
    address: 'Calle 45 #23-12, Bogotá',
    type: 'employee',
    creditScore: 750,
    guaranteeAvailable: true,
    createdAt: new Date('2023-01-15'),
    loans: ['loan-1', 'loan-26']
  },
  {
    id: '2',
    name: 'Carlos Rodríguez',
    email: 'carlos.rodriguez@example.com',
    phone: '+57 301 987 6543',
    address: 'Carrera 15 #67-89, Medellín',
    type: 'partner',
    creditScore: 680,
    guaranteeAvailable: true,
    createdAt: new Date('2023-02-10'),
    loans: ['loan-2', 'loan-27']
  },
  {
    id: '3',
    name: 'Ana Martínez',
    email: 'ana.martinez@example.com',
    phone: '+57 302 555 1234',
    address: 'Avenida 80 #34-56, Cali',
    type: 'third-party',
    creditScore: 620,
    guaranteeAvailable: false,
    createdAt: new Date('2023-03-05'),
    loans: []
  },
  {
    id: '4',
    name: 'Juan Pérez',
    email: 'juan.perez@example.com',
    phone: '+57 310 111 2222',
    address: 'Calle 10 #5-20, Barranquilla',
    type: 'employee',
    creditScore: 710,
    guaranteeAvailable: true,
    createdAt: new Date('2023-01-20'),
    loans: ['loan-3', 'loan-28']
  },
  {
    id: '5',
    name: 'Laura Sánchez',
    email: 'laura.sanchez@example.com',
    phone: '+57 311 333 4444',
    address: 'Diagonal 23 #45-67, Cartagena',
    type: 'partner',
    creditScore: 790,
    guaranteeAvailable: true,
    createdAt: new Date('2023-04-01'),
    loans: ['loan-4', 'loan-29']
  },
  {
    id: '6',
    name: 'Pedro Gómez',
    email: 'pedro.gomez@example.com',
    phone: '+57 312 444 5555',
    address: 'Transversal 20 #100-15, Bogotá',
    type: 'employee',
    creditScore: 720,
    guaranteeAvailable: true,
    createdAt: new Date('2023-02-20'),
    loans: ['loan-5']
  },
  {
    id: '7',
    name: 'Sofía Hernández',
    email: 'sofia.hernandez@example.com',
    phone: '+57 313 666 7777',
    address: 'Calle 12 #78-90, Medellín',
    type: 'third-party',
    creditScore: 650,
    guaranteeAvailable: false,
    createdAt: new Date('2023-03-15'),
    loans: []
  },
  {
    id: '8',
    name: 'Miguel Torres',
    email: 'miguel.torres@example.com',
    phone: '+57 314 888 9999',
    address: 'Avenida Principal #45-67, Cali',
    type: 'partner',
    creditScore: 780,
    guaranteeAvailable: true,
    createdAt: new Date('2023-01-10'),
    loans: ['loan-6']
  }
];

export const mockLoanApplications: LoanApplication[] = [
  {
    id: 'app-1',
    clientId: '1',
    amount: 50000,
    term: 12,
    interestRate: 8.5,
    guaranteeType: 'personal',
    purpose: 'Home improvement',
    status: 'pending',
    submittedAt: new Date('2023-05-10')
  },
  {
    id: 'app-2',
    clientId: '2',
    amount: 75000,
    term: 24,
    interestRate: 9.2,
    guaranteeType: 'collateral',
    purpose: 'Business expansion',
    status: 'approved',
    submittedAt: new Date('2023-06-15')
  },
  {
    id: 'app-3',
    clientId: '3',
    amount: 30000,
    term: 6,
    interestRate: 7.8,
    guaranteeType: 'none',
    purpose: 'Education',
    status: 'rejected',
    submittedAt: new Date('2023-07-01')
  },
  {
    id: 'app-4',
    clientId: '4',
    amount: 100000,
    term: 36,
    interestRate: 10.0,
    guaranteeType: 'personal',
    purpose: 'Vehicle purchase',
    status: 'pending',
    submittedAt: new Date('2023-08-20')
  },
  {
    id: 'app-5',
    clientId: '5',
    amount: 45000,
    term: 18,
    interestRate: 9.0,
    guaranteeType: 'personal',
    purpose: 'Business expansion',
    status: 'pending',
    submittedAt: new Date('2023-09-01')
  },
  {
    id: 'app-6',
    clientId: '6',
    amount: 25000,
    term: 8,
    interestRate: 8.0,
    guaranteeType: 'collateral',
    purpose: 'Education expenses',
    status: 'approved',
    submittedAt: new Date('2023-09-05')
  },
  {
    id: 'app-7',
    clientId: '7',
    amount: 80000,
    term: 36,
    interestRate: 10.5,
    guaranteeType: 'none',
    purpose: 'Home improvement',
    status: 'rejected',
    submittedAt: new Date('2023-09-10')
  },
  {
    id: 'app-8',
    clientId: '8',
    amount: 120000,
    term: 24,
    interestRate: 8.8,
    guaranteeType: 'personal',
    purpose: 'Vehicle purchase',
    status: 'pending',
    submittedAt: new Date('2023-09-12')
  },
  {
    id: 'app-9',
    clientId: '1',
    amount: 60000,
    term: 12,
    interestRate: 7.5,
    guaranteeType: 'collateral',
    purpose: 'Debt refinance',
    status: 'approved',
    submittedAt: new Date('2023-09-15')
  },
  {
    id: 'app-10',
    clientId: '3',
    amount: 35000,
    term: 10,
    interestRate: 9.2,
    guaranteeType: 'personal',
    purpose: 'Medical expenses',
    status: 'pending',
    submittedAt: new Date('2023-09-18')
  }
];

const calculateEndDate = (startDate: Date, term: number): Date => {
  const end = new Date(startDate);
  end.setMonth(end.getMonth() + term);
  return end;
};

const calculateMonthlyPayment = (amount: number, interestRate: number, term: number): number => {
  const monthlyRate = interestRate / 100 / 12;
  return (amount * monthlyRate * Math.pow(1 + monthlyRate, term)) / (Math.pow(1 + monthlyRate, term) - 1);
};

export const mockLoans: Loan[] = [
  {
    id: 'loan-1',
    clientId: '1',
    applicationId: 'app-1',
    amount: 50000,
    term: 12,
    interestRate: 8.5,
    monthlyPayment: calculateMonthlyPayment(50000, 8.5, 12),
    balance: 50000,
    status: 'active',
    startDate: new Date('2023-05-15'),
    endDate: calculateEndDate(new Date('2023-05-15'), 12),
    paymentSchedule: generatePaymentSchedule('loan-1', 50000, 8.5, 12, new Date('2023-05-15')),
    contractSigned: true,
    promissoryNote: true,
    disbursed: true
  },
  {
    id: 'loan-2',
    clientId: '2',
    applicationId: 'app-2',
    amount: 75000,
    term: 24,
    interestRate: 9.2,
    monthlyPayment: calculateMonthlyPayment(75000, 9.2, 24),
    balance: 75000,
    status: 'active',
    startDate: new Date('2023-06-20'),
    endDate: calculateEndDate(new Date('2023-06-20'), 24),
    paymentSchedule: generatePaymentSchedule('loan-2', 75000, 9.2, 24, new Date('2023-06-20')),
    contractSigned: true,
    promissoryNote: true,
    disbursed: true
  },
  {
    id: 'loan-3',
    clientId: '4',
    applicationId: 'app-4',
    amount: 60000,
    term: 18,
    interestRate: 7.5,
    monthlyPayment: calculateMonthlyPayment(60000, 7.5, 18),
    balance: 0,
    status: 'closed',
    startDate: new Date('2023-04-10'),
    endDate: calculateEndDate(new Date('2023-04-10'), 18),
    paymentSchedule: generatePaymentSchedule('loan-3', 60000, 7.5, 18, new Date('2023-04-10')),
    contractSigned: true,
    promissoryNote: true,
    disbursed: true
  },
  {
    id: 'loan-4',
    clientId: '5',
    applicationId: 'app-2',
    amount: 90000,
    term: 30,
    interestRate: 8.0,
    monthlyPayment: calculateMonthlyPayment(90000, 8.0, 30),
    balance: 90000,
    status: 'active',
    startDate: new Date('2023-03-05'),
    endDate: calculateEndDate(new Date('2023-03-05'), 30),
    paymentSchedule: generatePaymentSchedule('loan-4', 90000, 8.0, 30, new Date('2023-03-05')),
    contractSigned: true,
    promissoryNote: true,
    disbursed: true
  },
  {
    id: 'loan-5',
    clientId: '6',
    applicationId: 'app-1',
    amount: 40000,
    term: 12,
    interestRate: 9.0,
    monthlyPayment: calculateMonthlyPayment(40000, 9.0, 12),
    balance: 40000,
    status: 'active',
    startDate: new Date('2023-07-12'),
    endDate: calculateEndDate(new Date('2023-07-12'), 12),
    paymentSchedule: generatePaymentSchedule('loan-5', 40000, 9.0, 12, new Date('2023-07-12')),
    contractSigned: true,
    promissoryNote: true,
    disbursed: true
  }
];

export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'Admin User',
    email: 'admin@coopegas.com',
    role: 'admin',
    permissions: ['read:users', 'write:users', 'read:loans', 'write:loans', 'admin:config'],
    createdAt: new Date('2023-01-01'),
    lastLogin: new Date('2023-09-10')
  },
  {
    id: 'user-2',
    name: 'Evaluator López',
    email: 'evaluator@coopegas.com',
    role: 'evaluator',
    permissions: ['read:applications', 'write:applications', 'read:clients'],
    createdAt: new Date('2023-01-15')
  },
  {
    id: 'user-3',
    name: 'Cashier García',
    email: 'cashier@coopegas.com',
    role: 'cashier',
    permissions: ['read:loans', 'write:payments', 'read:clients'],
    createdAt: new Date('2023-02-01')
  },
  {
    id: 'user-4',
    name: 'Committee Martínez',
    email: 'committee@coopegas.com',
    role: 'committee',
    permissions: ['read:applications', 'write:applications', 'read:loans'],
    createdAt: new Date('2023-03-10')
  }
];

export const systemConfig: SystemConfig = {
  baseInterestRate: 5.0,
  defaultInterestRate: 8.0,
  penaltyRate: 2.0,
  maxLoanAmount: 1000000,
  minLoanAmount: 10000,
  maxLoanTerm: 60,
  minLoanTerm: 6,
  guaranteeTypes: ['personal', 'collateral', 'none'],
  currency: 'COP',
  notificationsEnabled: true,
  auditLogging: true,
  accountingLinks: {
    loansAccount: '1001',
    penaltyAccount: '2001',
    incomeAccount: '4001',
    capitalAccount: '3001'
  }
};

export const mockAuditLogs: AuditLog[] = [
  {
    id: 'audit-1',
    action: 'login',
    userId: 'user-1',
    timestamp: new Date('2023-09-01T10:00:00Z'),
    entity: 'user',
    entityId: 'user-1',
    details: 'Admin user logged in',
    changes: { sessionId: 'sess-123' }
  },
  {
    id: 'audit-2',
    action: 'create_loan',
    userId: 'user-2',
    timestamp: new Date('2023-09-02T14:30:00Z'),
    entity: 'loan',
    entityId: 'loan-1',
    details: 'Created loan loan-1 for client 1',
    changes: { amount: 50000, status: 'active' }
  },
  {
    id: 'audit-3',
    action: 'update_client',
    userId: 'user-3',
    timestamp: new Date('2023-09-03T09:15:00Z'),
    entity: 'client',
    entityId: '2',
    details: 'Updated client 2 information',
    changes: { phone: '+57 301 987 6543' }
  },
  {
    id: 'audit-4',
    action: 'approve_application',
    userId: 'user-1',
    timestamp: new Date('2023-09-04T16:45:00Z'),
    entity: 'application',
    entityId: 'app-2',
    details: 'Approved application app-2',
    changes: { status: 'approved' }
  },
  {
    id: 'audit-5',
    action: 'generate_report',
    userId: 'user-4',
    timestamp: new Date('2023-09-05T11:20:00Z'),
    entity: 'report',
    entityId: 'report-1',
    details: 'Generated monthly loans report',
    changes: { period: '2023-09' }
  }
];

export const mockAccountingAccounts: AccountingAccount[] = [
  // Activos
  { id: '1001', code: '1001', name: 'Caja General', type: 'Activo' },
  { id: '1002', code: '1002', name: 'Bancos', type: 'Activo' },
  { id: '1003', code: '1003', name: 'Cuentas por Cobrar - Préstamos', type: 'Activo' },
  
  // Pasivos
  { id: '2001', code: '2001', name: 'Cuentas por Pagar', type: 'Pasivo' },
  { id: '2002', code: '2002', name: 'Préstamos Recibidos', type: 'Pasivo' },
  
  // Gastos
  { id: '3001', code: '3001', name: 'Gastos de Administración', type: 'Gasto' },
  { id: '3002', code: '3002', name: 'Penalidades por Mora', type: 'Gasto' },
  
  // Ingresos
  { id: '4001', code: '4001', name: 'Intereses por Préstamos', type: 'Ingreso' },
  { id: '4002', code: '4002', name: 'Comisiones por Servicios', type: 'Ingreso' },
  
  // Patrimonio
  { id: '5001', code: '5001', name: 'Capital Social', type: 'Patrimonio' },
  { id: '5002', code: '5002', name: 'Reservas Legales', type: 'Patrimonio' },
];

export const mockPayments: Payment[] = [
  {
    id: 'pay-1',
    loanId: 'loan-1',
    paymentNumber: 1,
    paymentDate: new Date('2023-06-15'),
    amount: 4500,
    appliedTo: { lateInterest: 0, interest: 354, principal: 4146 },
    receiptNumber: 'REC-1686792900000',
    status: 'completed',
    notes: 'Pago puntual'
  },
  {
    id: 'pay-2',
    loanId: 'loan-1',
    paymentNumber: 2,
    paymentDate: new Date('2023-07-15'),
    amount: 4500,
    appliedTo: { lateInterest: 50, interest: 350, principal: 4100 },
    receiptNumber: 'REC-1689431100000',
    status: 'completed',
    notes: 'Pago con pequeño retraso'
  },
  {
    id: 'pay-3',
    loanId: 'loan-2',
    paymentNumber: 1,
    paymentDate: new Date('2023-07-20'),
    amount: 3500,
    appliedTo: { lateInterest: 0, interest: 575, principal: 2925 },
    receiptNumber: 'REC-1689865200000',
    status: 'completed',
    notes: 'Primer pago'
  },
  {
    id: 'pay-4',
    loanId: 'loan-2',
    paymentNumber: 2,
    paymentDate: new Date('2023-08-20'),
    amount: 3500,
    appliedTo: { lateInterest: 100, interest: 550, principal: 2850 },
    receiptNumber: 'REC-1692503600000',
    status: 'completed',
    notes: 'Pago parcial por mora'
  },
  {
    id: 'pay-5',
    loanId: 'loan-3',
    paymentNumber: 1,
    paymentDate: new Date('2023-05-10'),
    amount: 3500,
    appliedTo: { lateInterest: 0, interest: 375, principal: 3125 },
    receiptNumber: 'REC-1683702000000',
    status: 'completed',
    notes: ''
  },
  {
    id: 'pay-6',
    loanId: 'loan-3',
    paymentNumber: 2,
    paymentDate: new Date('2023-06-10'),
    amount: 3500,
    appliedTo: { lateInterest: 0, interest: 375, principal: 3125 },
    receiptNumber: 'REC-1686340400000',
    status: 'completed',
    notes: 'Pago automático'
  },
  {
    id: 'pay-7',
    loanId: 'loan-4',
    paymentNumber: 1,
    paymentDate: new Date('2023-04-05'),
    amount: 3000,
    appliedTo: { lateInterest: 0, interest: 600, principal: 2400 },
    receiptNumber: 'REC-1680643200000',
    status: 'completed',
    notes: 'Pago inicial'
  },
  {
    id: 'pay-8',
    loanId: 'loan-4',
    paymentNumber: 2,
    paymentDate: new Date('2023-05-05'),
    amount: 3000,
    appliedTo: { lateInterest: 0, interest: 600, principal: 2400 },
    receiptNumber: 'REC-1683281600000',
    status: 'completed',
    notes: ''
  },
  {
    id: 'pay-9',
    loanId: 'loan-5',
    paymentNumber: 1,
    paymentDate: new Date('2023-08-12'),
    amount: 3800,
    appliedTo: { lateInterest: 0, interest: 300, principal: 3500 },
    receiptNumber: 'REC-1691836800000',
    status: 'completed',
    notes: 'Pago adelantado'
  },
  {
    id: 'pay-10',
    loanId: 'loan-1',
    paymentNumber: 3,
    paymentDate: new Date('2023-08-15'),
    amount: 5000,
    appliedTo: { lateInterest: 200, interest: 300, principal: 4500 },
    receiptNumber: 'REC-1692086400000',
    status: 'completed',
    notes: 'Pago extra para reducir mora'
  },
  {
    id: 'pay-11',
    loanId: 'loan-2',
    paymentNumber: 3,
    paymentDate: new Date('2023-09-15'),
    amount: 4000,
    appliedTo: { lateInterest: 150, interest: 500, principal: 3350 },
    receiptNumber: 'REC-1694724800000',
    status: 'completed',
    notes: 'Regularización de cuenta'
  },
  {
    id: 'pay-12',
    loanId: 'loan-4',
    paymentNumber: 3,
    paymentDate: new Date('2023-06-05'),
    amount: 3500,
    appliedTo: { lateInterest: 50, interest: 650, principal: 2800 },
    receiptNumber: 'REC-1685923200000',
    status: 'completed',
    notes: 'Pago con penalidad'
  },
  {
    id: 'pay-13',
    loanId: 'loan-1',
    paymentNumber: 4,
    paymentDate: new Date('2023-09-10'),
    amount: 4500,
    appliedTo: { lateInterest: 0, interest: 354, principal: 4146 },
    receiptNumber: 'REC-1694310400000',
    status: 'completed',
    notes: 'Pago mensual'
  },
  {
    id: 'pay-14',
    loanId: 'loan-2',
    paymentNumber: 4,
    paymentDate: new Date('2023-09-20'),
    amount: 3600,
    appliedTo: { lateInterest: 0, interest: 575, principal: 3025 },
    receiptNumber: 'REC-1695187200000',
    status: 'completed',
    notes: 'Pago puntual'
  },
  {
    id: 'pay-15',
    loanId: 'loan-3',
    paymentNumber: 3,
    paymentDate: new Date('2023-07-10'),
    amount: 3500,
    appliedTo: { lateInterest: 0, interest: 375, principal: 3125 },
    receiptNumber: 'REC-1688976000000',
    status: 'completed',
    notes: 'Pago histórico'
  },
  {
    id: 'pay-16',
    loanId: 'loan-4',
    paymentNumber: 4,
    paymentDate: new Date('2023-07-05'),
    amount: 3000,
    appliedTo: { lateInterest: 0, interest: 600, principal: 2400 },
    receiptNumber: 'REC-1688544000000',
    status: 'completed',
    notes: ''
  },
  {
    id: 'pay-17',
    loanId: 'loan-5',
    paymentNumber: 2,
    paymentDate: new Date('2023-09-12'),
    amount: 3800,
    appliedTo: { lateInterest: 100, interest: 250, principal: 3450 },
    receiptNumber: 'REC-1694470400000',
    status: 'completed',
    notes: 'Pago con mora'
  },
  {
    id: 'pay-18',
    loanId: 'loan-1',
    paymentNumber: 5,
    paymentDate: new Date('2023-09-25'),
    amount: 5000,
    appliedTo: { lateInterest: 0, interest: 400, principal: 4600 },
    receiptNumber: 'REC-1695619200000',
    status: 'completed',
    notes: 'Pago extra'
  },
  {
    id: 'pay-19',
    loanId: 'loan-2',
    paymentNumber: 5,
    paymentDate: new Date('2023-09-25'),
    amount: 4000,
    appliedTo: { lateInterest: 200, interest: 500, principal: 3300 },
    receiptNumber: 'REC-1695619200001',
    status: 'completed',
    notes: 'Regularización'
  },
  {
    id: 'pay-20',
    loanId: 'loan-5',
    paymentNumber: 3,
    paymentDate: new Date('2023-09-30'),
    amount: 4000,
    appliedTo: { lateInterest: 0, interest: 300, principal: 3700 },
    receiptNumber: 'REC-1696012800000',
    status: 'completed',
    notes: 'Pago final del mes'
  },
  {
    id: 'pay-21',
    loanId: 'loan-1',
    paymentNumber: 6,
    paymentDate: new Date('2023-10-05'),
    amount: 4500,
    appliedTo: { lateInterest: 75, interest: 350, principal: 4075 },
    receiptNumber: 'REC-1696473600000',
    status: 'completed',
    notes: 'Pago de octubre con mora leve'
  },
  {
    id: 'pay-22',
    loanId: 'loan-2',
    paymentNumber: 6,
    paymentDate: new Date('2023-10-10'),
    amount: 3700,
    appliedTo: { lateInterest: 0, interest: 575, principal: 3125 },
    receiptNumber: 'REC-1696896000000',
    status: 'completed',
    notes: 'Pago puntual octubre'
  },
  {
    id: 'pay-23',
    loanId: 'loan-3',
    paymentNumber: 4,
    paymentDate: new Date('2023-10-15'),
    amount: 3500,
    appliedTo: { lateInterest: 0, interest: 375, principal: 3125 },
    receiptNumber: 'REC-1697318400000',
    status: 'completed',
    notes: ''
  },
  {
    id: 'pay-24',
    loanId: 'loan-4',
    paymentNumber: 5,
    paymentDate: new Date('2023-10-20'),
    amount: 3200,
    appliedTo: { lateInterest: 100, interest: 600, principal: 2500 },
    receiptNumber: 'REC-1697740800000',
    status: 'completed',
    notes: 'Pago con penalidad'
  },
  {
    id: 'pay-25',
    loanId: 'loan-5',
    paymentNumber: 4,
    paymentDate: new Date('2023-10-25'),
    amount: 3800,
    appliedTo: { lateInterest: 0, interest: 300, principal: 3500 },
    receiptNumber: 'REC-1698163200000',
    status: 'completed',
    notes: 'Pago mensual'
  },
  {
    id: 'pay-26',
    loanId: 'loan-1',
    paymentNumber: 7,
    paymentDate: new Date('2023-10-30'),
    amount: 5000,
    appliedTo: { lateInterest: 0, interest: 400, principal: 4600 },
    receiptNumber: 'REC-1698659200000',
    status: 'completed',
    notes: 'Pago extra octubre'
  },
  {
    id: 'pay-27',
    loanId: 'loan-2',
    paymentNumber: 7,
    paymentDate: new Date('2023-11-05'),
    amount: 4000,
    appliedTo: { lateInterest: 150, interest: 500, principal: 3350 },
    receiptNumber: 'REC-1699120000000',
    status: 'completed',
    notes: 'Regularización noviembre'
  },
  {
    id: 'pay-28',
    loanId: 'loan-3',
    paymentNumber: 5,
    paymentDate: new Date('2023-11-10'),
    amount: 3600,
    appliedTo: { lateInterest: 0, interest: 400, principal: 3200 },
    receiptNumber: 'REC-1699542400000',
    status: 'completed',
    notes: 'Pago con aumento'
  },
  {
    id: 'pay-29',
    loanId: 'loan-4',
    paymentNumber: 6,
    paymentDate: new Date('2023-11-15'),
    amount: 3000,
    appliedTo: { lateInterest: 0, interest: 600, principal: 2400 },
    receiptNumber: 'REC-1699964800000',
    status: 'completed',
    notes: 'Pago puntual'
  },
  {
    id: 'pay-30',
    loanId: 'loan-5',
    paymentNumber: 5,
    paymentDate: new Date('2023-11-20'),
    amount: 4000,
    appliedTo: { lateInterest: 200, interest: 250, principal: 3550 },
    receiptNumber: 'REC-1700387200000',
    status: 'completed',
    notes: 'Pago con mora noviembre'
  }
];
