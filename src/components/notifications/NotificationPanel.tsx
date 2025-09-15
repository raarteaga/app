import React, { useState } from 'react';
import { Bell, Check, CheckCheck, Trash2, Clock, AlertTriangle, CheckCircle, XCircle, Info, X, Filter } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';
import { formatDate } from '../../utils/calculations';

export default function NotificationPanel() {
  const { 
    notifications, 
    markAsRead, 
    markAllAsRead, 
    removeNotification, 
    clearAll, 
    unreadCount 
  } = useNotifications();
  
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'success' | 'warning' | 'error' | 'info'>('all');

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notification.read;
    return notification.type === filter;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error': return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'info': return <Info className="h-5 w-5 text-blue-500" />;
      default: return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  const getTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Ahora';
    if (minutes < 60) return `Hace ${minutes}m`;
    if (hours < 24) return `Hace ${hours}h`;
    return `Hace ${days}d`;
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-50 border-l-green-400 dark:bg-green-900/10 dark:border-l-green-500';
      case 'error': return 'bg-red-50 border-l-red-400 dark:bg-red-900/10 dark:border-l-red-500';
      case 'warning': return 'bg-yellow-50 border-l-yellow-400 dark:bg-yellow-900/10 dark:border-l-yellow-500';
      case 'info': return 'bg-blue-50 border-l-blue-400 dark:bg-blue-900/10 dark:border-l-blue-500';
      default: return 'bg-gray-50 border-l-gray-400 dark:bg-gray-800 dark:border-l-gray-500';
    }
  };

  const filterOptions = [
    { id: 'all', label: 'Todas', count: notifications.length },
    { id: 'unread', label: 'No leídas', count: unreadCount },
    { id: 'success', label: 'Éxito', count: notifications.filter(n => n.type === 'success').length },
    { id: 'warning', label: 'Advertencias', count: notifications.filter(n => n.type === 'warning').length },
    { id: 'error', label: 'Errores', count: notifications.filter(n => n.type === 'error').length },
    { id: 'info', label: 'Información', count: notifications.filter(n => n.type === 'info').length },
  ];

  return (
    <div className="relative">
      {/* Notification Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-700 rounded-lg transition-all duration-200 group"
        title="Notificaciones"
      >
        <Bell className={`h-5 w-5 transition-transform duration-200 ${isOpen ? 'scale-110' : 'group-hover:scale-105'}`} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 max-h-[32rem] overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Notificaciones
                  </h3>
                  {unreadCount > 0 && (
                    <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 text-xs font-medium px-2 py-1 rounded-full">
                      {unreadCount} nuevas
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center space-x-1 px-2 py-1 rounded-md hover:bg-blue-100 dark:hover:bg-blue-900/20 transition-colors"
                      title="Marcar todas como leídas"
                    >
                      <CheckCheck className="h-3 w-3" />
                      <span>Marcar todas</span>
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      onClick={clearAll}
                      className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 flex items-center space-x-1 px-2 py-1 rounded-md hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
                      title="Limpiar todas"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Limpiar</span>
                    </button>
                  )}
                </div>
              </div>
              
              {/* Filter Tabs */}
              <div className="flex flex-wrap gap-1 mt-3">
                {filterOptions.map(option => (
                  <button
                    key={option.id}
                    onClick={() => setFilter(option.id as any)}
                    className={`px-3 py-1 text-xs rounded-full transition-all duration-200 ${
                      filter === option.id
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-white text-gray-600 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600'
                    }`}
                  >
                    {option.label} ({option.count})
                  </button>
                ))}
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-80 overflow-y-auto">
              {filteredNotifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  <div className="flex flex-col items-center space-y-3">
                    <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-full">
                      <Bell className="h-8 w-8 opacity-50" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {filter === 'unread' ? 'No hay notificaciones sin leer' : 'No hay notificaciones'}
                      </p>
                      <p className="text-sm mt-1">
                        {filter === 'all' 
                          ? 'Las notificaciones aparecerán aquí cuando ocurran eventos importantes'
                          : 'Cambia el filtro para ver otras notificaciones'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filteredNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200 border-l-4 ${getTypeColor(notification.type)} ${
                        !notification.read ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-0.5">
                          {getIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <p className={`text-sm font-semibold ${
                                  !notification.read 
                                    ? 'text-gray-900 dark:text-gray-100' 
                                    : 'text-gray-700 dark:text-gray-300'
                                }`}>
                                  {notification.title}
                                </p>
                                {!notification.read && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                                {notification.message}
                              </p>
                              <div className="flex items-center justify-between mt-3">
                                <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {getTimeAgo(notification.timestamp)}
                                </span>
                                {notification.action && (
                                  <button
                                    onClick={() => {
                                      notification.action?.onClick();
                                      markAsRead(notification.id);
                                      setIsOpen(false);
                                    }}
                                    className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium px-2 py-1 rounded-md hover:bg-blue-100 dark:hover:bg-blue-900/20 transition-colors"
                                  >
                                    {notification.action.label}
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center space-x-1 ml-2">
                              {!notification.read && (
                                <button
                                  onClick={() => markAsRead(notification.id)}
                                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded-md hover:bg-blue-100 dark:hover:bg-blue-900/20 transition-colors"
                                  title="Marcar como leída"
                                >
                                  <Check className="h-3 w-3" />
                                </button>
                              )}
                              <button
                                onClick={() => removeNotification(notification.id)}
                                className="text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 p-1 rounded-md hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
                                title="Eliminar notificación"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>
                    {filteredNotifications.length} de {notifications.length} notificaciones
                  </span>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}