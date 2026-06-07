import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeownerHomeScreen from '../screens/homeowner/HomeownerHomeScreen';
import MyJobsScreen from '../screens/homeowner/MyJobsScreen';
import PostJobScreen from '../screens/homeowner/PostJobScreen';
import BidsListScreen from '../screens/homeowner/BidsListScreen';
import WorkerPublicProfileScreen from '../screens/homeowner/WorkerPublicProfileScreen';
import ContractScreen from '../screens/homeowner/ContractScreen';
import PaymentScreen from '../screens/homeowner/PaymentScreen';
import JobProgressScreen from '../screens/homeowner/JobProgressScreen';
import ConfirmCompleteScreen from '../screens/homeowner/ConfirmCompleteScreen';
import ReviewWorkerScreen from '../screens/homeowner/ReviewWorkerScreen';
import DisputeScreen from '../screens/homeowner/DisputeScreen';
import ChatListScreen from '../screens/homeowner/ChatListScreen';
import ChatDetailScreen from '../screens/homeowner/ChatDetailScreen';
import HomeownerProfileScreen from '../screens/homeowner/HomeownerProfileScreen';
import NotificationsScreen from '../screens/NotificationsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeownerHome" component={HomeownerHomeScreen} />
    </Stack.Navigator>
  );
}

function JobsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: '#6366f1' }}>
      <Stack.Screen name="MyJobs" component={MyJobsScreen} options={{ title: 'Việc của tôi' }} />
      <Stack.Screen name="PostJob" component={PostJobScreen} options={{ title: 'Đăng việc mới' }} />
      <Stack.Screen name="BidsList" component={BidsListScreen} options={{ title: 'Báo giá nhận được' }} />
      <Stack.Screen name="WorkerPublicProfile" component={WorkerPublicProfileScreen} options={{ title: 'Hồ sơ thợ' }} />
      <Stack.Screen name="Contract" component={ContractScreen} options={{ title: 'Hợp đồng' }} />
      <Stack.Screen name="Payment" component={PaymentScreen} options={{ title: 'Thanh toán' }} />
      <Stack.Screen name="JobProgress" component={JobProgressScreen} options={{ title: 'Tiến độ' }} />
      <Stack.Screen name="ConfirmComplete" component={ConfirmCompleteScreen} options={{ title: 'Xác nhận hoàn thành' }} />
      <Stack.Screen name="ReviewWorker" component={ReviewWorkerScreen} options={{ title: 'Đánh giá thợ' }} />
      <Stack.Screen name="Dispute" component={DisputeScreen} options={{ title: 'Tranh chấp' }} />
    </Stack.Navigator>
  );
}

function ChatStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: '#6366f1' }}>
      <Stack.Screen name="ChatList" component={ChatListScreen} options={{ title: 'Tin nhắn' }} />
      <Stack.Screen name="ChatDetail" component={ChatDetailScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}

export default function HomeownerNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: '#e2e8f0', elevation: 10, shadowOpacity: 0.1, height: 60, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, string> = { 'Trang chủ': '🏠', 'Việc làm': '📋', 'Chat': '💬', 'Thông báo': '🔔', 'Tài khoản': '👤' };
          return <Text style={{ fontSize: size - 2 }}>{icons[route.name] ?? '●'}</Text>;
        },
      })}
    >
      <Tab.Screen name="Trang chủ" component={HomeStack} />
      <Tab.Screen name="Việc làm" component={JobsStack} />
      <Tab.Screen name="Chat" component={ChatStack} />
      <Tab.Screen name="Thông báo" component={NotificationsScreen} />
      <Tab.Screen name="Tài khoản" component={HomeownerProfileScreen} />
    </Tab.Navigator>
  );
}
