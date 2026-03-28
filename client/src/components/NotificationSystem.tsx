import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Icon } from '../utils/iconManager';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface Notification {
  id: string;
  user_id: string;
  type: 'achievement' | 'leaderboard' | 'reminder' | 'system';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  data?: any;
}

interface NotificationSystemProps {
  compact?: boolean;
}

const NotificationSystem = ({ compact = false }: NotificationSystemProps) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadNotifications();
      setupRealtimeSubscription();
    }
  }, [user]);

  const loadNotifications = async () => {
    if (!user) return;

    try {
      // For demo purposes, create some sample notifications
      const sampleNotifications: Notification[] = [
        {
          id: '1',
          user_id: user.id,
          type: 'achievement',
          title: '🎉 Achievement Unlocked!',
          message: 'You earned the "First Steps" badge for completing your first test!',
          read: false,
          created_at: new Date().toISOString(),
          data: { achievement_id: 'first-test' }
        },
        {
          id: '2',
          user_id: user.id,
          type: 'leaderboard',
          title: '📈 Leaderboard Update',
          message: 'You moved up 3 positions on the JavaScript leaderboard!',
          read: false,
          created_at: new Date(Date.now() - 3600000).toISOString(),
          data: { skill: 'javascript', new_rank: 7, old_rank: 10 }
        },
        {
          id: '3',
          user_id: user.id,
          type: 'reminder',
          title: '⏰ Daily Practice Reminder',
          message: "Don't break your streak! Take a quick practice test today.",
          read: true,
          created_at: new Date(Date.now() - 7200000).toISOString(),
          data: { streak_days: 5 }
        },
        {
          id: '4',
          user_id: user.id,
          type: 'system',
          title: '🆕 New Features Available',
          message: 'Check out the new Advanced Analytics dashboard!',
          read: true,
          created_at: new Date(Date.now() - 86400000).toISOString(),
          data: { feature: 'advanced-analytics' }
        }
      ];

      setNotifications(sampleNotifications);
      setUnreadCount(sampleNotifications.filter(n => !n.read).length);

    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    // In a real app, you'd set up a real-time subscription here
    // For demo, we'll simulate new notifications
    const interval = setInterval(() => {
      if (Math.random() > 0.95) { // 5% chance every interval
        addNewNotification();
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  };

  const addNewNotification = () => {
    const newNotifications = [
      {
        type: 'achievement' as const,
        title: '🏆 New Achievement!',
        message: 'You earned the "Consistent Learner" badge!',
        data: { achievement_id: 'consistent' }
      },
      {
        type: 'leaderboard' as const,
        title: '🚀 Rank Up!',
        message: 'You climbed to #5 on the global leaderboard!',
        data: { new_rank: 5 }
      },
      {
        type: 'system' as const,
        title: '💡 Tip of the Day',
        message: 'Practice in the morning for better retention!',
        data: { tip_id: 'morning-practice' }
      }
    ];

    const randomNotification = newNotifications[Math.floor(Math.random() * newNotifications.length)];
    
    const notification: Notification = {
      id: Date.now().toString(),
      user_id: user?.id || '',
      ...randomNotification,
      read: false,
      created_at: new Date().toISOString()
    };

    setNotifications(prev => [notification, ...prev]);
    setUnreadCount(prev => prev + 1);

    // Show toast
    toast.success(notification.title, {
      description: notification.message,
      duration: 5000,
    });
  };

  const markAsRead = async (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'achievement': return '🏆';
      case 'leaderboard': return '📈';
      case 'reminder': return '⏰';
      case 'system': return '🔔';
      default: return '📢';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'achievement': return 'border-yellow-200 bg-yellow-50';
      case 'leaderboard': return 'border-blue-200 bg-blue-50';
      case 'reminder': return 'border-orange-200 bg-orange-50';
      case 'system': return 'border-gray-200 bg-gray-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (compact) {
    return (
      <div className="relative">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="relative"
        >
          <Icon name="bell" size={18} />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
            >
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">Notifications</h3>
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={markAllAsRead}
                      className="text-xs"
                    >
                      Mark all read
                    </Button>
                  )}
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    No notifications yet
                  </div>
                ) : (
                  <div className="space-y-1">
                    {notifications.slice(0, 5).map(notification => (
                      <div
                        key={notification.id}
                        className={`p-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                          !notification.read ? 'bg-blue-50' : ''
                        }`}
                        onClick={() => markAsRead(notification.id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className="text-lg">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {notification.title}
                              </p>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mt-1">
                              {notification.message}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {formatTimeAgo(notification.created_at)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {notifications.length > 5 && (
                <div className="p-3 border-t border-gray-200 text-center">
                  <Button variant="ghost" size="sm" className="text-xs">
                    View all notifications
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Notifications</h2>
        {unreadCount > 0 && (
          <Badge variant="destructive">{unreadCount} unread</Badge>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Icon name="bell" size={48} className="mx-auto mb-4 text-gray-300" />
          <p>No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map(notification => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-lg border-2 transition-all ${
                !notification.read 
                  ? getNotificationColor(notification.type) + ' shadow-md'
                  : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="text-2xl">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">
                        {notification.title}
                      </h3>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      )}
                    </div>
                    <p className="text-gray-600 mb-2">{notification.message}</p>
                    <p className="text-sm text-gray-400">
                      {formatTimeAgo(notification.created_at)}
                    </p>
                  </div>
                </div>
                
                {!notification.read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markAsRead(notification.id)}
                  >
                    Mark read
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {unreadCount > 0 && (
        <div className="mt-4 text-center">
          <Button variant="outline" onClick={markAllAsRead}>
            Mark All as Read
          </Button>
        </div>
      )}
    </Card>
  );
};

export default NotificationSystem;