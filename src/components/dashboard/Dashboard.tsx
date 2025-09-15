import React from 'react';
import { TrendingUp, TrendingDown, Users, DollarSign, AlertTriangle, CheckCircle } from 'lucide-react';
import { formatCurrency } from '../../utils/calculations';

interface DashboardProps {
  clients: any[];
  loans: any[];
  applications: any[];
}

export default function Dashboard({ clients, loans, applications }: DashboardProps) {
  const totalPortfolio = loans.reduce((sum, loan) => sum + loan.balance, 0);
  const overdueLoans = loans.filter(loan => loan.status === 'overdue').length;
  const activeLoans = loans.filter(loan => loan.status === 'active').length;
  const pendingApplications = applications.filter(app => app.status === 'pending').length;

  const stats = [
    {
      title: 'Cartera Total',
      value: formatCurrency(totalPortfolio),
      icon: DollarSign,
      color: 'bg-green-500',
      trend: '+12.5%'
    },
    {
      title: 'Préstamos Activos',
      value: activeLoans.toString(),
      icon: CheckCircle,
      color: 'bg-blue-500',
      trend: '+3'
    },
    {
      title: 'Clientes',
      value: clients.length.toString(),
      icon: Users,
      color: 'bg-purple-500',
      trend: '+8'
    },
    {
      title: 'Préstamos en Mora',
      value: overdueLoans.toString(),
      icon: AlertTriangle,
      color: 'bg-red-500',
      trend: '-2'
    }
  ];

  return (
    <div className="space-y-6">
      {/* KPIs hidden */}

      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">Sistema de Préstamos</h1>
        <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">Gestión integral de préstamos y cartera</p>
      </div>

      {/* KPIs hidden */}
    </div>
  );
}