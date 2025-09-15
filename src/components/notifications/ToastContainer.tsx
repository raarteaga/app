import React, { useEffect, useState } from 'react';
import { useNotifications, Toast } from '../../contexts/NotificationContext';

export default function ToastContainer() {
  const { notifications, removeNotification } = useNotifications();
  const [toasts, setToasts] = useState<string[]>([]);

  useEffect(() => {
    // Show toast for new notifications
    const newNotifications = notifications.filter(n => !n.read && !toasts.includes(n.id));
    
    newNotifications.forEach(notification => {
      setToasts(prev => [...prev, notification.id]);
      
      // Auto remove toast after 5 seconds
      setTimeout(() => {
        setToasts(prev => prev.filter(id => id !== notification.id));
      }, 5000);
    });
  }, [notifications, toasts]);

  const visibleToasts = notifications.filter(n => toasts.includes(n.id));

  if (visibleToasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none">
      <div className="space-y-2 pointer-events-auto">
        {visibleToasts.map(notification => (
          <Toast
            key={notification.id}
            notification={notification}
            onClose={() => {
              setToasts(prev => prev.filter(id => id !== notification.id));
              removeNotification(notification.id);
            }}
          />
        ))}
      </div>
    </div>
  );
}