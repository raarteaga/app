import React, { useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Header from './components/layout/Header';
import Dashboard from './components/dashboard/Dashboard';
import ClientManagement from './components/clients/ClientManagement';
import LoanApplicationComponent from './components/loans/LoanApplication';
import LoanFormalization from './components/loans/LoanFormalization';
import ActiveLoans from './components/loans/ActiveLoans';
import PaymentManagement from './components/payments/PaymentManagement';
import LoanRestructuring from './components/loans/LoanRestructuring';
import LoanClosure from './components/loans/LoanClosure';
import Reports from './components/reports/Reports';
import SystemAdmin from './components/admin/SystemAdmin';
import ToastContainer from './components/notifications/ToastContainer';
import { 
  mockClients, 
  mockLoanApplications, 
  mockLoans, 
  mockUsers,
  systemConfig,
  mockAuditLogs
} from './data/mockData';
import { 
  Client, 
  LoanApplication, 
  Loan, 
  Payment, 
  User, 
  SystemConfig, 
  AuditLog 
} from './types';
import { generatePaymentSchedule } from './utils/calculations';

function AppContent() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [clients, setClients] = useLocalStorage<Client[]>('loan-system-clients', mockClients);
  const [applications, setApplications] = useLocalStorage<LoanApplication[]>('loan-system-applications', mockLoanApplications);
  const [loans, setLoans] = useLocalStorage<Loan[]>('loan-system-loans', mockLoans);
  const [payments, setPayments] = useLocalStorage<Payment[]>('loan-system-payments', []);
  const [users, setUsers] = useLocalStorage<User[]>('loan-system-users', mockUsers);
  const [config, setConfig] = useLocalStorage<SystemConfig>('loan-system-config', systemConfig);
  const [auditLogs, setAuditLogs] = useLocalStorage<AuditLog[]>('loan-system-audit', mockAuditLogs);

  const handleAddClient = (clientData: Omit<Client, 'id' | 'createdAt' | 'loans'>) => {
    const newClient: Client = {
      ...clientData,
      id: `client-${Date.now()}`,
      createdAt: new Date(),
      loans: []
    };
    setClients([...clients, newClient]);
  };

  const handleUpdateClient = (id: string, updates: Partial<Client>) => {
    setClients(clients.map(client => 
      client.id === id ? { ...client, ...updates } : client
    ));
  };

  const handleAddApplication = (applicationData: Omit<LoanApplication, 'id' | 'submittedAt'>) => {
    const newApplication: LoanApplication = {
      ...applicationData,
      id: `app-${Date.now()}`,
      submittedAt: new Date()
    };
    setApplications([...applications, newApplication]);
  };

  const handleUpdateApplication = (id: string, updates: Partial<LoanApplication>) => {
    setApplications(applications.map(app => 
      app.id === id ? { ...app, ...updates } : app
    ));
  };

  const handleCreateLoan = (loanData: Omit<Loan, 'id'>) => {
    const newLoan: Loan = {
      ...loanData,
      id: `loan-${Date.now()}`,
      paymentSchedule: generatePaymentSchedule(
        `loan-${Date.now()}`,
        loanData.amount,
        loanData.interestRate,
        loanData.term,
        loanData.startDate
      )
    };
    setLoans([...loans, newLoan]);
    
    // Update client's loans array
    setClients(clients.map(client => 
      client.id === newLoan.clientId 
        ? { ...client, loans: [...client.loans, newLoan.id] }
        : client
    ));
  };

  const handleUpdateLoan = (id: string, updates: Partial<Loan>) => {
    setLoans(loans.map(loan => 
      loan.id === id ? { ...loan, ...updates } : loan
    ));
  };

  const handleAddPayment = (paymentData: Omit<Payment, 'id'>) => {
    const newPayment: Payment = {
      ...paymentData,
      id: `payment-${Date.now()}`
    };
    setPayments([...payments, newPayment]);
  };

  const handleAddUser = (userData: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...userData,
      id: `user-${Date.now()}`,
      createdAt: new Date()
    };
    setUsers([...users, newUser]);
  };

  const handleUpdateUser = (id: string, updates: Partial<User>) => {
    setUsers(users.map(user =>
      user.id === id ? { ...user, ...updates } : user
    ));
  };

  const handleUpdateConfig = (updates: Partial<SystemConfig>) => {
    setConfig({ ...config, ...updates });
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard clients={clients} loans={loans} applications={applications} />;
      case 'clients':
        return (
          <ClientManagement 
            clients={clients} 
            onAddClient={handleAddClient}
            onUpdateClient={handleUpdateClient}
          />
        );
      case 'applications':
        return (
          <LoanApplicationComponent 
            applications={applications}
            clients={clients}
            onAddApplication={handleAddApplication}
            onUpdateApplication={handleUpdateApplication}
          />
        );
      case 'formalization':
        return (
          <LoanFormalization 
            applications={applications}
            clients={clients}
            onCreateLoan={handleCreateLoan}
          />
        );
      case 'active-loans':
        return (
          <ActiveLoans 
            loans={loans}
            clients={clients}
            onUpdateLoan={handleUpdateLoan}
          />
        );
      case 'payments':
        return (
          <PaymentManagement 
            loans={loans}
            clients={clients}
            payments={payments}
            onAddPayment={handleAddPayment}
            onUpdateLoan={handleUpdateLoan}
          />
        );
      case 'restructuring':
        return (
          <LoanRestructuring 
            loans={loans}
            clients={clients}
            onUpdateLoan={handleUpdateLoan}
          />
        );
      case 'closure':
        return (
          <LoanClosure 
            loans={loans}
            clients={clients}
            onUpdateLoan={handleUpdateLoan}
          />
        );
      case 'reports':
        return (
          <Reports 
            loans={loans}
            clients={clients}
            payments={payments}
          />
        );
      case 'admin':
        return (
          <SystemAdmin 
            users={users}
            config={config}
            auditLogs={auditLogs}
            onUpdateConfig={handleUpdateConfig}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
          />
        );
      default:
        return <Dashboard clients={clients} loans={loans} applications={applications} />;
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
        <Header 
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {renderContent()}
        </main>
        <ToastContainer />
      </div>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;