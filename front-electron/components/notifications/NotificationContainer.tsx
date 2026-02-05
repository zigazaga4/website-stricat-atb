import React from 'react';
import { useNotification } from './NotificationContext';
import { NotificationToast } from './NotificationToast';
import { ConfirmDialog } from './ConfirmDialog';

// Container component that renders all notifications and dialogs
export const NotificationContainer: React.FC = () => {
  const { notifications, confirmDialog, removeNotification, closeConfirm } = useNotification();

  return (
    <>
      {/* Notification toasts container - positioned at top right */}
      <div
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          zIndex: 10000,
          pointerEvents: 'none',
        }}
      >
        {notifications.map((notification) => (
          <div key={notification.id} style={{ pointerEvents: 'auto' }}>
            <NotificationToast
              notification={notification}
              onClose={removeNotification}
            />
          </div>
        ))}
      </div>

      {/* Confirmation dialog */}
      {confirmDialog && (
        <ConfirmDialog dialog={confirmDialog} onClose={closeConfirm} />
      )}

      {/* CSS animations */}
      <style>
        {`
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateX(100px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          @keyframes fadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }

          @keyframes scaleIn {
            from {
              opacity: 0;
              transform: scale(0.95);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}
      </style>
    </>
  );
};
