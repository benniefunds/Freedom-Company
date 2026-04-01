import { useState, useCallback } from 'react';
import * as db from '@/services/database';
import type { Notification } from '@/types';

export function useNotifications(userId: string) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const loadNotifications = useCallback(() => {
    const userNotifications = db.getUserNotifications(userId);
    setNotifications(userNotifications);
    return userNotifications;
  }, [userId]);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'createdAt' | 'userId'>) => {
    const newNotification = db.createNotification({
      ...notification,
      userId
    });
    setNotifications(prev => [newNotification, ...prev]);
    return newNotification;
  }, [userId]);

  const markAsRead = useCallback((notificationId: string) => {
    db.markNotificationAsRead(notificationId);
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    notifications.forEach(n => {
      if (!n.isRead) db.markNotificationAsRead(n.id);
    });
    setNotifications(prev => 
      prev.map(n => ({ ...n, isRead: true }))
    );
  }, [notifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return {
    notifications,
    unreadCount,
    loadNotifications,
    addNotification,
    markAsRead,
    markAllAsRead
  };
}
