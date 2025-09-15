import React, { useState } from 'react';
import { Users, Settings, Shield, Activity, Key, Database } from 'lucide-react';
import { User, SystemConfig, AuditLog, AccountingAccount } from '../../types';
import { mockAccountingAccounts } from '../../data/mockData';

interface SystemAdminProps {
  users: User[];
  config: SystemConfig;
  auditLogs: AuditLog[];
  onUpdateConfig: (config: Partial<SystemConfig>) => void;
  onAddUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  onUpdateUser?: (id: string, updates: Partial<User>) => void;
}

interface UserFormData {
  name: string;
  email: string;
  role: User['role'];
  permissions: string[];
}

export default function SystemAdmin({ users, config, auditLogs, onUpdateConfig, onAddUser, onUpdateUser }: SystemAdminProps) {
  const [activeTab, setActiveTab] = useState('users');
  const [showAddUser, setShowAddUser] = useState(false);
  const [showEditUser, setShowEditUser] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userForm, setUserForm] = useState<UserFormData>({
    name: '',
    email: '',
    role: 'evaluator',
    permissions: []
  });

  const [accountingLinks, setAccountingLinks] = useState<{ loansAccount: string; penaltyAccount: string; incomeAccount: string; capitalAccount: string }>(config.accountingLinks ?? {
    loansAccount: '',
    penaltyAccount: '',
    incomeAccount: '',
    capitalAccount: ''
  });

  const tabs = [
    { id: 'users', name: 'Usuarios', icon: Users },
    { id: 'config', name: 'Configuración', icon: Settings },
    { id: 'security', name: 'Seguridad', icon: Shield },
    { id: 'audit', name: 'Auditoría', icon: Activity },
    { id: 'accounting', name: 'Enlaces contables', icon: Database }
  ];

  const rolePermissions: Record<User['role'], string[]> = {
    admin: ['all'],
    evaluator: ['evaluate', 'read', 'applications'],
    cashier: ['payments', 'read'],
    committee: ['evaluate', 'approve', 'read']
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const userWithPermissions = {
      ...userForm,
      permissions: rolePermissions[userForm.role] || [],
      role: userForm.role
    } as Omit<User, 'id' | 'createdAt'>;
    onAddUser(userWithPermissions);
    setUserForm({
      name: '',
      email: '',
      role: 'evaluator',
      permissions: []
    });
    setShowAddUser(false);
  };

  const handleEditUser = (user: User) => {
    setEditingUserId(user.id);
    setUserForm({
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: user.permissions
    } as UserFormData);
    setShowEditUser(true);
  };

  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUserId && onUpdateUser) {
      const updatedUser = {
        ...userForm,
        permissions: rolePermissions[userForm.role] || userForm.permissions
      } as Partial<User>;
      if (onUpdateUser) {
        onUpdateUser(editingUserId, updatedUser);
      }
      setShowEditUser(false);
      setEditingUserId(null);
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'evaluator': return 'Evaluador';
      case 'cashier': return 'Cajero';
      case 'committee': return 'Comité';
      default: return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'evaluator': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'cashier': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'committee': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Administración del Sistema</h2>

      {/* Navegación de pestañas */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Gestión de Usuarios</h3>
                <button
                  onClick={() => setShowAddUser(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Nuevo Usuario
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Usuario
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Rol
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Permisos
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Último Acceso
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
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 dark:text-blue-400 font-medium text-sm">
                                {user.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                              </span>
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{user.name}</div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRoleColor(user.role)}`}>
                            {getRoleLabel(user.role)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {user.permissions.includes('all') ? 'Todos' : user.permissions.join(', ')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {user.lastLogin ? user.lastLogin.toLocaleDateString() : 'Nunca'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                            Activo
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleEditUser(user)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-3"
                          >
                            Editar
                          </button>
                          <button className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300">
                            Desactivar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'config' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Configuración del Sistema</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Parámetros de Préstamos</h4>
                  <div>
                    <label htmlFor="defaultInterestRate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Tasa de interés por defecto (%)
                    </label>
                    <input
                      id="defaultInterestRate"
                      type="number"
                      placeholder="Ej: 18.0"
                      value={config.defaultInterestRate}
                      onChange={(e) => onUpdateConfig({ defaultInterestRate: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="penaltyRate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Tasa de penalidad (%)
                    </label>
                    <input
                      id="penaltyRate"
                      type="number"
                      placeholder="Ej: 2.5"
                      value={config.penaltyRate}
                      onChange={(e) => onUpdateConfig({ penaltyRate: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="maxLoanAmount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Monto máximo de préstamo
                    </label>
                    <input
                      id="maxLoanAmount"
                      type="number"
                      placeholder="Ej: 50000000"
                      value={config.maxLoanAmount}
                      onChange={(e) => onUpdateConfig({ maxLoanAmount: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="minLoanAmount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Monto mínimo de préstamo
                    </label>
                    <input
                      id="minLoanAmount"
                      type="number"
                      placeholder="Ej: 500000"
                      value={config.minLoanAmount}
                      onChange={(e) => onUpdateConfig({ minLoanAmount: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Plazos</h4>
                  <div>
                    <label htmlFor="maxLoanTerm" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Plazo máximo (meses)
                    </label>
                    <input
                      id="maxLoanTerm"
                      type="number"
                      placeholder="Ej: 60"
                      value={config.maxLoanTerm}
                      onChange={(e) => onUpdateConfig({ maxLoanTerm: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="minLoanTerm" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Plazo mínimo (meses)
                    </label>
                    <input
                      id="minLoanTerm"
                      type="number"
                      placeholder="Ej: 6"
                      value={config.minLoanTerm}
                      onChange={(e) => onUpdateConfig({ minLoanTerm: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Tipos de Garantía</h4>
                    <div className="space-y-2">
                      {config.guaranteeTypes.map((type, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                          <span className="text-sm text-gray-900 dark:text-gray-100">{type}</span>
                          <button className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-sm">
                            Eliminar
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Configuración de Seguridad</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <div className="flex items-center mb-3">
                    <Key className="h-5 w-5 text-blue-500 mr-2" />
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">Autenticación</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700 dark:text-gray-300">Autenticación de dos factores</span>
                      <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm">
                        Configurar
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="sessionTimeout" className="text-sm text-gray-700 dark:text-gray-300">Tiempo de sesión (minutos)</label>
                      <input
                        id="sessionTimeout"
                        type="number"
                        placeholder="60"
                        defaultValue={60}
                        className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-600 text-gray-900 dark:text-gray-100"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <div className="flex items-center mb-3">
                    <Database className="h-5 w-5 text-green-500 mr-2" />
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">Respaldo de Datos</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700 dark:text-gray-300">Último respaldo</span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">Hace 2 horas</span>
                    </div>
                    <button className="w-full bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700">
                      Crear Respaldo Ahora
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Registro de Auditoría</h3>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Fecha/Hora
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Usuario
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Acción
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Entidad
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Detalles
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {auditLogs.slice(0, 20).map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {log.timestamp.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {users.find(u => u.id === log.userId)?.name || 'Usuario desconocido'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                            {log.action}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {log.entity} #{log.entityId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {Object.keys(log.changes).length} cambios
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'accounting' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Enlaces Contables</h3>
              
              <div className="space-y-6">
                <div>
                  <label htmlFor="loansAccount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Cuenta para Préstamos
                  </label>
                  <select
                    id="loansAccount"
                    value={accountingLinks.loansAccount || ''}
                    onChange={(e) => setAccountingLinks({ ...accountingLinks, loansAccount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Seleccionar cuenta</option>
                    {mockAccountingAccounts
                      .filter((acc: AccountingAccount) => ['Activo', 'Pasivo'].includes(acc.type))
                      .map((acc: AccountingAccount) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.code} - {acc.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="penaltyAccount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Cuenta para Mora (Penalidades)
                  </label>
                  <select
                    id="penaltyAccount"
                    value={accountingLinks.penaltyAccount || ''}
                    onChange={(e) => setAccountingLinks({ ...accountingLinks, penaltyAccount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Seleccionar cuenta</option>
                    {mockAccountingAccounts
                      .filter((acc: AccountingAccount) => acc.type === 'Gasto')
                      .map((acc: AccountingAccount) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.code} - {acc.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="incomeAccount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Cuenta para Ingresos
                  </label>
                  <select
                    id="incomeAccount"
                    value={accountingLinks.incomeAccount || ''}
                    onChange={(e) => setAccountingLinks({ ...accountingLinks, incomeAccount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Seleccionar cuenta</option>
                    {mockAccountingAccounts
                      .filter((acc: AccountingAccount) => acc.type === 'Ingreso')
                      .map((acc: AccountingAccount) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.code} - {acc.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="capitalAccount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Cuenta para Capital
                  </label>
                  <select
                    id="capitalAccount"
                    value={accountingLinks.capitalAccount || ''}
                    onChange={(e) => setAccountingLinks({ ...accountingLinks, capitalAccount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Seleccionar cuenta</option>
                    {mockAccountingAccounts
                      .filter((acc: AccountingAccount) => acc.type === 'Patrimonio')
                      .map((acc: AccountingAccount) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.code} - {acc.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="pt-4">
                  <button
                    onClick={() => {
                      // Simulate save
                      console.log('Guardando enlaces contables:', accountingLinks);
                      alert('Configuración de enlaces contables guardada exitosamente.');
                      // Optionally update config
                      onUpdateConfig({ accountingLinks });
                    }}
                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Guardar Configuración
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal para agregar usuario */}
      {showAddUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Nuevo Usuario</h3>
            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label htmlFor="userName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nombre completo
                </label>
                <input
                  id="userName"
                  type="text"
                  placeholder="Ej: Juan Pérez"
                  required
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label htmlFor="userEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  id="userEmail"
                  type="email"
                  placeholder="Ej: usuario@ejemplo.com"
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label htmlFor="userRole" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Rol
                </label>
                <select
                  id="userRole"
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value as User['role'] })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                >
                  <option value="evaluator">Evaluador</option>
                  <option value="cashier">Cajero</option>
                  <option value="committee">Comité</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Crear Usuario
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddUser(false)}
                  className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditUser && editingUserId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Editar Usuario</h3>
            <form onSubmit={handleUpdateUser} className="space-y-4">
              <div>
                <label htmlFor="editUserName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nombre completo
                </label>
                <input
                  id="editUserName"
                  type="text"
                  placeholder="Ej: Juan Pérez"
                  required
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label htmlFor="editUserEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  id="editUserEmail"
                  type="email"
                  placeholder="Ej: usuario@ejemplo.com"
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label htmlFor="editUserRole" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Rol
                </label>
                <select
                  id="editUserRole"
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value as User['role'] })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                >
                  <option value="evaluator">Evaluador</option>
                  <option value="cashier">Cajero</option>
                  <option value="committee">Comité</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Actualizar Usuario
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditUser(false);
                    setEditingUserId(null);
                  }}
                  className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}