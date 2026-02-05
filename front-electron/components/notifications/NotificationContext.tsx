import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

// Notification types for styling
export type NotificationType = 'success' | 'error' | 'info' | 'warning';

// Notification data structure
export interface Notification {
  id: string;
  type: NotificationType;
  title?: string;
  message: string;
  duration?: number;
}

// Confirmation dialog data structure
export interface ConfirmationDialog {
  id: string;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

// Context value interface
interface NotificationContextValue {
  notifications: Notification[];
  confirmDialog: ConfirmationDialog | null;
  showNotification: (type: NotificationType, message: string, title?: string, duration?: number) => void;
  showConfirm: (title: string, message: string, onConfirm: () => void, onCancel?: () => void, confirmText?: string, cancelText?: string) => void;
  removeNotification: (id: string) => void;
  closeConfirm: () => void;
  // Convenience methods that replace window.alert
  alert: (message: string, type?: NotificationType) => void;
  alertSuccess: (message: string) => void;
  alertError: (message: string) => void;
  alertInfo: (message: string) => void;
  alertWarning: (message: string) => void;
  // Method that replaces window.confirm (returns Promise)
  confirm: (message: string, title?: string) => Promise<boolean>;
}

// Create context with undefined default
const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

// Generate unique ID for notifications
const generateId = () => `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Provider component props
interface NotificationProviderProps {
  children: ReactNode;
}

// Provider component that manages notification state
export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmationDialog | null>(null);
  // Store resolve function for Promise-based confirm
  const [confirmResolve, setConfirmResolve] = useState<((value: boolean) => void) | null>(null);

  // Add a new notification
  const showNotification = useCallback((
    type: NotificationType,
    message: string,
    title?: string,
    duration: number = 4000
  ) => {
    const id = generateId();
    const notification: Notification = { id, type, message, title, duration };

    setNotifications(prev => [...prev, notification]);

    // Auto-remove after duration
    if (duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, duration);
    }
  }, []);

  // Remove a notification by ID
  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // Show confirmation dialog
  const showConfirm = useCallback((
    title: string,
    message: string,
    onConfirm: () => void,
    onCancel?: () => void,
    confirmText: string = 'Confirm',
    cancelText: string = 'Cancel'
  ) => {
    const id = generateId();
    setConfirmDialog({
      id,
      title,
      message,
      confirmText,
      cancelText,
      onConfirm,
      onCancel
    });
  }, []);

  // Close confirmation dialog
  const closeConfirm = useCallback(() => {
    setConfirmDialog(null);
    // Resolve with false if Promise-based confirm was used
    if (confirmResolve) {
      confirmResolve(false);
      setConfirmResolve(null);
    }
  }, [confirmResolve]);

  // Convenience alert methods (replace window.alert)
  const alert = useCallback((message: string, type: NotificationType = 'info') => {
    // Parse message for type prefix (e.g., "Error: message" or "Success: message")
    let finalType = type;
    let finalMessage = message;

    if (message.startsWith('Error:')) {
      finalType = 'error';
      finalMessage = message.replace('Error:', '').trim();
    } else if (message.startsWith('Success:')) {
      finalType = 'success';
      finalMessage = message.replace('Success:', '').trim();
    } else if (message.startsWith('Warning:')) {
      finalType = 'warning';
      finalMessage = message.replace('Warning:', '').trim();
    } else if (message.startsWith('Info:')) {
      finalType = 'info';
      finalMessage = message.replace('Info:', '').trim();
    }

    showNotification(finalType, finalMessage);
  }, [showNotification]);

  const alertSuccess = useCallback((message: string) => {
    showNotification('success', message);
  }, [showNotification]);

  const alertError = useCallback((message: string) => {
    showNotification('error', message);
  }, [showNotification]);

  const alertInfo = useCallback((message: string) => {
    showNotification('info', message);
  }, [showNotification]);

  const alertWarning = useCallback((message: string) => {
    showNotification('warning', message);
  }, [showNotification]);

  // Promise-based confirm (replaces window.confirm)
  const confirm = useCallback((message: string, title: string = 'Confirm'): Promise<boolean> => {
    return new Promise((resolve) => {
      setConfirmResolve(() => resolve);
      const id = generateId();
      setConfirmDialog({
        id,
        title,
        message,
        confirmText: 'Confirm',
        cancelText: 'Cancel',
        onConfirm: () => {
          setConfirmDialog(null);
          setConfirmResolve(null);
          resolve(true);
        },
        onCancel: () => {
          setConfirmDialog(null);
          setConfirmResolve(null);
          resolve(false);
        }
      });
    });
  }, []);

  const value: NotificationContextValue = {
    notifications,
    confirmDialog,
    showNotification,
    showConfirm,
    removeNotification,
    closeConfirm,
    alert,
    alertSuccess,
    alertError,
    alertInfo,
    alertWarning,
    confirm
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Hook to use notification context
export const useNotification = (): NotificationContextValue => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
