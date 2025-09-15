import React, { useState } from 'react';
import { User, Settings, ChevronDown, LogOut, Home, Users, FileText, CheckCircle, Activity, CreditCard, RefreshCw, XCircle, BarChart3, Shield, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import NotificationPanel from '../notifications/NotificationPanel';

interface HeaderProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const navigationItems = [
  { id: 'dashboard', label: 'Inicio', icon: Home },
  { 
    id: 'clients', 
    label: 'Clientes', 
    icon: Users,
    submenu: [
      { id: 'clients', label: 'Gestión de Clientes', icon: Users }
    ]
  },
  { 
    id: 'loans', 
    label: 'Préstamos', 
    icon: FileText,
    submenu: [
      { id: 'applications', label: 'Solicitudes', icon: FileText },
      { id: 'formalization', label: 'Formalización', icon: CheckCircle },
      { id: 'active-loans', label: 'Préstamos Activos', icon: Activity },
      { id: 'restructuring', label: 'Reestructuración', icon: RefreshCw },
      { id: 'closure', label: 'Cierre', icon: XCircle }
    ]
  },
  { 
    id: 'payments', 
    label: 'Pagos', 
    icon: CreditCard,
    submenu: [
      { id: 'payments', label: 'Gestión de Pagos', icon: CreditCard }
    ]
  },
  { 
    id: 'reports', 
    label: 'Reportes', 
    icon: BarChart3,
    submenu: [
      { id: 'reports', label: 'Reportes y Cartera', icon: BarChart3 }
    ]
  },
  { 
    id: 'admin', 
    label: 'Admin', 
    icon: Shield,
    submenu: [
      { id: 'admin', label: 'Administración', icon: Shield }
    ]
  }
];

export default function Header({ activeSection, onSectionChange }: HeaderProps) {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { user, logout } = useAuth();

  const handleMenuClick = (itemId: string, hasSubmenu: boolean) => {
    if (hasSubmenu) {
      setActiveDropdown(activeDropdown === itemId ? null : itemId);
    } else {
      onSectionChange(itemId);
      setActiveDropdown(null);
    }
  };

  const handleSubmenuClick = (sectionId: string) => {
    onSectionChange(sectionId);
    setActiveDropdown(null);
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
  };

  const getActiveParent = () => {
    for (const item of navigationItems) {
      if (item.submenu) {
        if (item.submenu.some(sub => sub.id === activeSection)) {
          return item.id;
        }
      } else if (item.id === activeSection) {
        return item.id;
      }
    }
    return 'dashboard';
  };

  const activeParent = getActiveParent();

  const getUserInitials = (name?: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getRoleLabel = (role?: string) => {
    if (!role) return 'Usuario';
    switch (role) {
      case 'admin': return 'Administrador';
      case 'evaluator': return 'Evaluador';
      case 'cashier': return 'Cajero';
      case 'committee': return 'Comité';
      default: return role;
    }
  };

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 sticky top-0 z-40 transition-colors">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center h-14 px-6">
          {/* Logo */}
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              Sistema de Préstamos
            </h1>
          </div>

          {/* Navegación principal */}
          <nav className="hidden md:flex items-center space-x-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeParent === item.id;
              const hasSubmenu = !!item.submenu && item.submenu.length > 0;
              
              return (
                <div key={item.id} className="relative">
                  <button
                    onClick={() => handleMenuClick(item.id, hasSubmenu)}
                    className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-300 dark:hover:text-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {item.label}
                    {hasSubmenu && (
                      <ChevronDown className={`h-3 w-3 ml-1 transition-transform duration-200 ${
                        activeDropdown === item.id ? 'rotate-180' : ''
                      }`} />
                    )}
                  </button>

                  {/* Dropdown menu */}
                  {hasSubmenu && activeDropdown === item.id && (
                    <div className="absolute top-full left-0 mt-1 w-52 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700 py-1 z-50">
                      {item.submenu?.map((subItem) => {
                        const SubIcon = subItem.icon;
                        return (
                          <button
                            key={subItem.id}
                            onClick={() => handleSubmenuClick(subItem.id)}
                            className={`w-full flex items-center px-4 py-2 text-sm transition-colors ${
                              activeSection === subItem.id
                                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700'
                            }`}
                          >
                            <SubIcon className="h-4 w-4 mr-3 text-gray-400 dark:text-gray-500" />
                            {subItem.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Acciones del usuario */}
          <div className="flex items-center space-x-2">
            {/* Notificaciones */}
            <NotificationPanel />
            
            {/* Toggle Dark Mode */}
            <button 
              onClick={toggleDarkMode}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-800 rounded-md transition-colors"
              title={isDarkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            >
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            
            {/* Configuración */}
            <button
              title="Configuración"
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-800 rounded-md transition-colors"
            >
              <Settings className="h-5 w-5" />
            </button>
            
            {/* Menú de usuario */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {getUserInitials(user?.name)}
                  </span>
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {user?.name || 'Usuario'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {getRoleLabel(user?.role)}
                  </p>
                </div>
                <ChevronDown className={`h-3 w-3 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${
                  showUserMenu ? 'rotate-180' : ''
                }`} />
              </button>

              {/* Dropdown del usuario */}
              {showUserMenu && (
                <div className="absolute top-full right-0 mt-1 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700 py-1 z-50">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-medium">
                          {getUserInitials(user?.name)}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {user?.name || 'Usuario'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {user?.email || 'usuario@sistema.com'}
                        </p>
                        <p className="text-xs text-blue-600 dark:text-blue-400">
                          {getRoleLabel(user?.role)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <button className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">
                    <User className="h-4 w-4 mr-3 text-gray-400 dark:text-gray-500" />
                    Mi Perfil
                  </button>
                  <button className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">
                    <Settings className="h-4 w-4 mr-3 text-gray-400 dark:text-gray-500" />
                    Configuración
                  </button>
                  <div className="border-t border-gray-100 dark:border-gray-700 mt-1 pt-1">
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <LogOut className="h-4 w-4 mr-3" />
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navegación móvil */}
        <div className="md:hidden border-t border-gray-100 dark:border-gray-800">
          <div className="px-4 py-3">
            <select
              aria-label="Seleccionar sección"
              value={activeSection}
              onChange={(e) => onSectionChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            >
              <option value="dashboard">Dashboard</option>
              <optgroup label="Clientes">
                <option value="clients">Gestión de Clientes</option>
              </optgroup>
              <optgroup label="Préstamos">
                <option value="applications">Solicitudes</option>
                <option value="formalization">Formalización</option>
                <option value="active-loans">Préstamos Activos</option>
                <option value="restructuring">Reestructuración</option>
                <option value="closure">Cierre de Préstamos</option>
              </optgroup>
              <optgroup label="Pagos">
                <option value="payments">Gestión de Pagos</option>
              </optgroup>
              <optgroup label="Reportes">
                <option value="reports">Reportes y Cartera</option>
              </optgroup>
              <optgroup label="Administración">
                <option value="admin">Administración</option>
              </optgroup>
            </select>
          </div>
        </div>
      </div>

      {/* Overlay para cerrar dropdowns */}
      {(activeDropdown || showUserMenu) && (
        <div 
          className="fixed inset-0 z-30" 
          onClick={() => {
            setActiveDropdown(null);
            setShowUserMenu(false);
          }}
        />
      )}
    </header>
  );
}