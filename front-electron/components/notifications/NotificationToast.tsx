import React from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'react-feather';
import { Notification, NotificationType } from './NotificationContext';

// Props for individual toast
interface NotificationToastProps {
  notification: Notification;
  onClose: (id: string) => void;
}

// Get icon based on notification type
const getIcon = (type: NotificationType) => {
  switch (type) {
    case 'success':
      return <CheckCircle size={20} />;
    case 'error':
      return <AlertCircle size={20} />;
    case 'warning':
      return <AlertTriangle size={20} />;
    case 'info':
    default:
      return <Info size={20} />;
  }
};

// Get background color based on notification type
const getBackgroundColor = (type: NotificationType): string => {
  switch (type) {
    case 'success':
      return 'rgba(34, 197, 94, 0.95)';
    case 'error':
      return 'rgba(239, 68, 68, 0.95)';
    case 'warning':
      return 'rgba(234, 179, 8, 0.95)';
    case 'info':
    default:
      return 'rgba(59, 130, 246, 0.95)';
  }
};

// Individual toast component
export const NotificationToast: React.FC<NotificationToastProps> = ({ notification, onClose }) => {
  const { id, type, title, message } = notification;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        padding: '14px 16px',
        backgroundColor: getBackgroundColor(type),
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        color: '#fff',
        minWidth: '300px',
        maxWidth: '450px',
        animation: 'slideIn 0.3s ease-out',
      }}
    >
      <div style={{ flexShrink: 0, marginTop: '2px' }}>
        {getIcon(type)}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        {title && (
          <div style={{ fontWeight: 600, marginBottom: '4px', fontSize: '14px' }}>
            {title}
          </div>
        )}
        <div style={{ fontSize: '13px', lineHeight: '1.4', wordBreak: 'break-word' }}>
          {message}
        </div>
      </div>
      <button
        onClick={() => onClose(id)}
        style={{
          background: 'none',
          border: 'none',
          color: 'rgba(255, 255, 255, 0.8)',
          cursor: 'pointer',
          padding: '0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
        onMouseOver={(e) => (e.currentTarget.style.color = '#fff')}
        onMouseOut={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)')}
      >
        <X size={18} />
      </button>
    </div>
  );
};
