// Notification system exports
// Provides custom notifications and confirmation dialogs to replace window.alert and window.confirm
// This fixes the Windows Electron focus bug where native dialogs make the window unclickable

export { NotificationProvider, useNotification } from './NotificationContext';
export type { Notification, NotificationType, ConfirmationDialog } from './NotificationContext';
export { NotificationContainer } from './NotificationContainer';
export { NotificationToast } from './NotificationToast';
export { ConfirmDialog } from './ConfirmDialog';
