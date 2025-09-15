export interface LoanType {
  id: string;
  name: string;
  description: string;
  segment: string;
  minAmount: number;
  maxAmount: number;
  minTerm: number;
  maxTerm: number;
  guaranteeType: string;
  amortizationTemplate: string;
  isActive: boolean;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  type: 'employee' | 'partner' | 'third-party';
  creditScore: number;
  guaranteeAvailable: boolean;
  createdAt: Date;
  loans: string[];
}

export interface LoanApplication {
  id: string;
  clientId: string;
  amount: number;
  term: number; // months
  interestRate: number;
  guaranteeType: string;
  purpose: string;
  status: 'pending' | 'evaluation' | 'approved' | 'rejected';
  submittedAt: Date;
  evaluatedAt?: Date;
  evaluatedBy?: string;
  committeeDecision?: string;
  notes?: string;
}

export interface Loan {
  id: string;
  clientId: string;
  applicationId: string;
  amount: number;
  term: number;
  interestRate: number;
  monthlyPayment: number;
  balance: number;
  status: 'active' | 'restructured' | 'closed' | 'overdue';
  startDate: Date;
  endDate: Date;
  paymentSchedule: PaymentSchedule[];
  contractSigned: boolean;
  promissoryNote: boolean;
  disbursed: boolean;
}

export interface PaymentSchedule {
  id: string;
  loanId: string;
  paymentNumber: number;
  dueDate: Date;
  principalAmount: number;
  interestAmount: number;
  totalAmount: number;
  status: 'pending' | 'paid' | 'overdue';
  paidDate?: Date;
  paidAmount?: number;
}

export interface Payment {
  id: string;
  loanId: string;
  paymentNumber: number;
  paymentDate: Date;
  amount: number;
  appliedTo: {
    lateInterest: number;
    interest: number;
    principal: number;
  };
  receiptNumber: string;
  status: 'completed' | 'pending' | 'failed';
  notes?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'evaluator' | 'cashier' | 'committee';
  permissions: string[];
  createdAt: Date;
  lastLogin?: Date;
}

export interface SystemConfig {
  baseInterestRate: number;
  defaultInterestRate: number;
  penaltyRate: number;
  maxLoanAmount: number;
  minLoanAmount: number;
  maxLoanTerm: number;
  minLoanTerm: number;
  guaranteeTypes: string[];
  currency: string;
  notificationsEnabled: boolean;
  auditLogging: boolean;
  accountingLinks?: {
    loansAccount: string;
    penaltyAccount: string;
    incomeAccount: string;
    capitalAccount: string;
  };
}

export interface AuditLog {
  id: string;
  action: string;
  userId: string;
  timestamp: Date;
  entity: string;
  entityId: string;
  details: string;
  changes: Record<string, unknown>;
}

export interface AccountingAccount {
  id: string;
  code: string;
  name: string;
  type: 'Activo' | 'Pasivo' | 'Gasto' | 'Ingreso' | 'Patrimonio';
}