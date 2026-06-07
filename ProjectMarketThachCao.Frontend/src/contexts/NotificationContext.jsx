import React, { createContext, useContext, useEffect, useState } from 'react';
import * as signalR from '@microsoft/signalr';
import toast from 'react-hot-toast';
import api from '../services/api';

const NotificationContext = createContext();

export const useNotification = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
    const [connection, setConnection] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            if (res.data) {
                const mapped = res.data.notifications.map(n => ({
                    id: n.notificationId,
                    title: n.title,
                    message: n.content,
                    type: n.notificationType,
                    date: new Date(n.createdAt),
                    read: n.isRead
                }));
                setNotifications(mapped);
                setUnreadCount(res.data.unreadCount);
            }
        } catch (error) {
            console.error("Error fetching notifications:", error);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        fetchNotifications();

        const newConnection = new signalR.HubConnectionBuilder()
            .withUrl(`http://${window.location.hostname}:5207/hubs/notification`, {
                accessTokenFactory: () => token
            })
            .withAutomaticReconnect()
            .build();

        setConnection(newConnection);
    }, []);

    useEffect(() => {
        if (connection) {
            const handleReceiveNotification = (notification) => {
                const newNotification = {
                    id: notification.notificationId || Date.now(),
                    title: notification.title || 'Thông báo mới',
                    message: notification.content || notification.message || '',
                    type: notification.notificationType || notification.type || 'System',
                    date: notification.createdAt ? new Date(notification.createdAt) : new Date(),
                    read: false
                };
                
                setNotifications(prev => [newNotification, ...prev]);
                setUnreadCount(prev => prev + 1);
                
                toast(newNotification.message, {
                    icon: '🔔',
                    style: {
                        borderRadius: '10px',
                        background: '#333',
                        color: '#fff',
                    },
                });
            };

            connection.on('ReceiveNotification', handleReceiveNotification);

            connection.start()
                .then(() => {
                    console.log('Connected to NotificationHub!');
                })
                .catch(e => console.log('Connection failed: ', e));
        }

        return () => {
            if (connection) {
                connection.off('ReceiveNotification');
                connection.stop();
            }
        };
    }, [connection]);

    const markAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error("Error marking all as read:", error);
        }
    };

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, markAllAsRead }}>
            {children}
        </NotificationContext.Provider>
    );
};
