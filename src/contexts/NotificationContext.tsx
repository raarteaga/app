import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  unreadCount: number;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'info',
      title: 'Bienvenido al Sistema',
      message: 'Sistema de préstamos iniciado correctamente. Todas las funcionalidades están disponibles.',
      timestamp: new Date(),
      read: false
    },
    {
      id: '2',
      type: 'warning',
      title: 'Préstamos Vencidos',
      message: '3 préstamos tienen cuotas vencidas que requieren atención inmediata. Revise la sección de pagos.',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      read: false,
      action: {
        label: 'Ver Préstamos',
        onClick: () => console.log('Navigate to overdue loans')
      }
    },
    {
      id: '3',
      type: 'success',
      title: 'Pago Recibido',
      message: 'Se ha registrado exitosamente un pago de $456,330 para el préstamo #loan-1 de María García.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      read: false,
      action: {
        label: 'Ver Detalles',
        onClick: () => console.log('Navigate to payment details')
      }
    },
    {
      id: '4',
      type: 'error',
      title: 'Error en Procesamiento',
      message: 'No se pudo procesar la solicitud de préstamo #app-5. Verifique la información del cliente.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      read: true
    },
    {
      id: '5',
      type: 'info',
      title: 'Nuevo Cliente Registrado',
      message: 'Se ha registrado un nuevo cliente: Carlos Rodríguez. Puede proceder con la evaluación crediticia.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
      read: true,
      action: {
        label: 'Ver Cliente',
        onClick: () => console.log('Navigate to client details')
      }
    },
    {
      id: '6',
      type: 'warning',
      title: 'Respaldo Programado',
      message: 'El respaldo automático del sistema se ejecutará en 30 minutos. Guarde cualquier trabajo pendiente.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
      read: true
    }
  ]);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notification-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications,
      addNotification,
      markAsRead,
      markAllAsRead,
      removeNotification,
      clearAll,
      unreadCount
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

// Minimalist Toast Component
export const Toast: React.FC<{ 
  notification: Notification; 
  onClose: () => void;
}> = ({ notification, onClose }) => {
  const getIcon = () => {
    switch (notification.type) {
      case 'success': return <CheckCircle className="h-4 w-4" />;
      case 'error': return <XCircle className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      case 'info': return <Info className="h-4 w-4" />;
    }
  };

  const getColors = () => {
    switch (notification.type) {
      case 'success': return {
        bg: 'bg-white dark:bg-gray-800',
        border: 'border-green-200 dark:border-green-800',
        icon: 'text-green-500',
        accent: 'border-l-green-500'
      };
      case 'error': return {
        bg: 'bg-white dark:bg-gray-800',
        border: 'border-red-200 dark:border-red-800',
        icon: 'text-red-500',
        accent: 'border-l-red-500'
      };
      case 'warning': return {
        bg: 'bg-white dark:bg-gray-800',
        border: 'border-yellow-200 dark:border-yellow-800',
        icon: 'text-yellow-500',
        accent: 'border-l-yellow-500'
      };
      case 'info': return {
        bg: 'bg-white dark:bg-gray-800',
        border: 'border-blue-200 dark:border-blue-800',
        icon: 'text-blue-500',
        accent: 'border-l-blue-500'
      };
    }
  };

  const colors = getColors();

  return (
    <div className={`
      ${colors.bg} ${colors.border} ${colors.accent}
      border border-l-4 rounded-lg shadow-lg backdrop-blur-sm
      p-4 max-w-sm w-full
      transform transition-all duration-300 ease-out
      animate-slide-up hover:shadow-xl
    `}>
      <div className="flex items-start space-x-3">
        <div className={`flex-shrink-0 ${colors.icon} mt-0.5`}>
          {getIcon()}
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 leading-tight">
            {notification.title}
          </p>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            {notification.message}
          </p>
          
          {notification.action && (
            <button
              onClick={() => {
                notification.action?.onClick();
                onClose();
              }}
              className="mt-2 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
            >
              {notification.action.label}
            </button>
          )}
        </div>
        
        <button
          onClick={onClose}
          className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-400 transition-colors p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};