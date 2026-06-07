import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, View } from 'react-native';
import { Home, MessageCircle, User, ClipboardList } from 'lucide-react-native';

// Import Screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import MarketplaceScreen from './src/screens/MarketplaceScreen';
import ContractorsListScreen from './src/screens/ContractorsListScreen';
import CustomerProjectsScreen from './src/screens/CustomerProjectsScreen';
import ContractorProjectsScreen from './src/screens/ContractorProjectsScreen';
import CreateRequestScreen from './src/screens/CreateRequestScreen';
import MessagesScreen from './src/screens/MessagesScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ChatRoomScreen from './src/screens/ChatRoomScreen';
import WalletScreen from './src/screens/WalletScreen';
import ProjectDetailScreen from './src/screens/ProjectDetailScreen';
import RequestQuotesScreen from './src/screens/RequestQuotesScreen';
import { decodeJWT } from './src/utils/jwt';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          const payload = decodeJWT(token);
          if (payload) {
            const role = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role;
            setUserRole(role);
          }
        }
      } catch (e) {
        console.error('Failed to get role', e);
      }
    };
    fetchRole();
  }, []);

  if (!userRole) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const isCustomer = userRole === 'Customer';

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#64748b',
        headerShown: true, // Show header for tabs
        headerStyle: { backgroundColor: '#3b82f6' },
        headerTintColor: '#fff',
        tabBarStyle: { 
          paddingBottom: 15, 
          paddingTop: 10, 
          height: 70, // Nâng cao thanh Tab lên để tránh 3 nút điều hướng của Android
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e2e8f0'
        }
      }}
    >
      {isCustomer ? (
        <>
          <Tab.Screen 
            name="FindContractors" 
            component={ContractorsListScreen} 
            options={{
              title: 'Tìm Thợ',
              tabBarIcon: ({ color, size }) => <Home color={color} size={size} />
            }} 
          />
          <Tab.Screen 
            name="MyProjects" 
            component={CustomerProjectsScreen} 
            options={{
              title: 'Dự án của tôi',
              tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} />
            }} 
          />
        </>
      ) : (
        <>
          <Tab.Screen 
            name="Marketplace" 
            component={MarketplaceScreen} 
            options={{
              title: 'Chợ Thầu',
              tabBarIcon: ({ color, size }) => <Home color={color} size={size} />
            }} 
          />
          <Tab.Screen 
            name="MyProjects" 
            component={ContractorProjectsScreen} 
            options={{
              title: 'Dự án thi công',
              tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} />
            }} 
          />
        </>
      )}
      
      <Tab.Screen 
        name="Messages" 
        component={MessagesScreen} 
        options={{
          title: 'Tin Nhắn',
          tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} />
        }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{
          title: 'Cài Đặt',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />
        }} 
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    // Auth Guard
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          setInitialRoute('Main');
        } else {
          setInitialRoute('Login');
        }
      } catch (e) {
        setInitialRoute('Login');
      }
    };
    checkAuth();
  }, []);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen 
          name="ChatRoom" 
          component={ChatRoomScreen} 
          options={{ headerShown: false }} // Màn hình chat sẽ tự vẽ Header
        />
        <Stack.Screen 
          name="CreateRequest" 
          component={CreateRequestScreen} 
          options={{ title: 'Đăng dự án', headerShown: false }}
        />
        <Stack.Screen 
          name="WalletScreen" 
          component={WalletScreen} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="ProjectDetailScreen" 
          component={ProjectDetailScreen} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="RequestQuotesScreen" 
          component={RequestQuotesScreen} 
          options={{ title: 'Báo Giá Dự Án' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
