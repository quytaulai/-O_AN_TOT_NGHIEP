import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WorkerDashboardScreen from '../screens/worker/WorkerDashboardScreen';
import BrowseJobsScreen from '../screens/worker/BrowseJobsScreen';
import JobDetailScreen from '../screens/worker/JobDetailScreen';
import SubmitBidScreen from '../screens/worker/SubmitBidScreen';
import MyBidsScreen from '../screens/worker/MyBidsScreen';
import ActiveContractScreen from '../screens/worker/ActiveContractScreen';
import UpdateProgressScreen from '../screens/worker/UpdateProgressScreen';
import CompletedJobsScreen from '../screens/worker/CompletedJobsScreen';
import RequestReleaseScreen from '../screens/worker/RequestReleaseScreen';
import EarningsScreen from '../screens/worker/EarningsScreen';
import WithdrawScreen from '../screens/worker/WithdrawScreen';
import WorkerProfileSetupScreen from '../screens/worker/WorkerProfileSetupScreen';
import PortfolioScreen from '../screens/worker/PortfolioScreen';
import MyReviewsScreen from '../screens/worker/MyReviewsScreen';
import WorkerSettingsScreen from '../screens/worker/WorkerSettingsScreen';
import ChatListScreen from '../screens/homeowner/ChatListScreen';
import ChatDetailScreen from '../screens/homeowner/ChatDetailScreen';
import NotificationsScreen from '../screens/NotificationsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function DashboardStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="WorkerDashboard" component={WorkerDashboardScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ headerShown: true, title: 'Thông báo', headerTintColor: '#6366f1' }} />
    </Stack.Navigator>
  );
}

function FindJobsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: '#6366f1' }}>
      <Stack.Screen name="BrowseJobs" component={BrowseJobsScreen} options={{ title: 'Tìm việc làm' }} />
      <Stack.Screen name="JobDetail" component={JobDetailScreen} options={{ title: 'Chi tiết việc làm' }} />
      <Stack.Screen name="SubmitBid" component={SubmitBidScreen} options={{ title: 'Gửi báo giá' }} />
    </Stack.Navigator>
  );
}

function WorkStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: '#6366f1' }}>
      <Stack.Screen name="MyBids" component={MyBidsScreen} options={{ title: 'Công việc' }} />
      <Stack.Screen name="ActiveContract" component={ActiveContractScreen} options={{ title: 'Hợp đồng' }} />
      <Stack.Screen name="UpdateProgress" component={UpdateProgressScreen} options={{ title: 'Cập nhật tiến độ' }} />
      <Stack.Screen name="CompletedJobs" component={CompletedJobsScreen} options={{ title: 'Đã hoàn thành' }} />
      <Stack.Screen name="RequestRelease" component={RequestReleaseScreen} options={{ title: 'Yêu cầu giải phóng tiền' }} />
    </Stack.Navigator>
  );
}

function EarningsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: '#6366f1' }}>
      <Stack.Screen name="Earnings" component={EarningsScreen} options={{ title: 'Thu nhập' }} />
      <Stack.Screen name="Withdraw" component={WithdrawScreen} options={{ title: 'Rút tiền' }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: '#6366f1' }}>
      <Stack.Screen name="WorkerProfileSetup" component={WorkerProfileSetupScreen} options={{ title: 'Hồ sơ của tôi' }} />
      <Stack.Screen name="Portfolio" component={PortfolioScreen} options={{ title: 'Portfolio' }} />
      <Stack.Screen name="MyReviews" component={MyReviewsScreen} options={{ title: 'Đánh giá' }} />
      <Stack.Screen name="WorkerSettings" component={WorkerSettingsScreen} options={{ title: 'Cài đặt' }} />
      <Stack.Screen name="ChatList" component={ChatListScreen} options={{ title: 'Tin nhắn' }} />
      <Stack.Screen name="ChatDetail" component={ChatDetailScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}

export default function WorkerNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: '#e2e8f0', elevation: 10, shadowOpacity: 0.1, height: 60, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, string> = { 'Dashboard': '📊', 'Tìm việc': '🔍', 'Công việc': '📁', 'Thu nhập': '💰', 'Hồ sơ': '👤' };
          return <Text style={{ fontSize: size - 2 }}>{icons[route.name] ?? '●'}</Text>;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardStack} />
      <Tab.Screen name="Tìm việc" component={FindJobsStack} />
      <Tab.Screen name="Công việc" component={WorkStack} />
      <Tab.Screen name="Thu nhập" component={EarningsStack} />
      <Tab.Screen name="Hồ sơ" component={ProfileStack} />
    </Tab.Navigator>
  );
}
