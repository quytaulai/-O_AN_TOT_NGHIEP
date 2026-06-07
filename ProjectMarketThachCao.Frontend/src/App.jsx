import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import HomePage from './pages/HomePage';
import ContractorDetail from './pages/ContractorDetail';
import MarketplacePage from './pages/MarketplacePage';
import WalletPage from './pages/WalletPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminStaff from './pages/AdminStaff';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminFinancePage from './pages/AdminFinancePage';
import AdminVip from './pages/AdminVip';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PlaceholderPage from './pages/PlaceholderPage';
import ContractorListPage from './pages/ContractorListPage';
import ContractorProjectsPage from './pages/ContractorProjectsPage';
import ContractorEstimatesPage from './pages/ContractorEstimatesPage';
import ContractorInventoryPage from './pages/ContractorInventoryPage';
import ContractorCalculatorPage from './pages/ContractorCalculatorPage';
import CustomerProjectsPage from './pages/CustomerProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import ChatPage from './pages/ChatPage';
import AdminRefunds from './pages/AdminRefunds';
import ContractorKycPage from './pages/ContractorKycPage';
import AdminKycPage from './pages/AdminKycPage';
import AdminInventoryPage from './pages/AdminInventoryPage';
import ProfilePage from './pages/ProfilePage';
import { Toaster } from 'react-hot-toast';
import { NotificationProvider } from './contexts/NotificationContext';

function App() {
  return (
    <NotificationProvider>
      <Toaster position="top-right" />
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Public/Homepage Routes */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="contractors" element={<ContractorListPage />} />
            <Route path="contractors/:id" element={<ContractorDetail />} />
            <Route path="pricing" element={<PlaceholderPage title="Bảng Giá Tham Khảo" />} />
            
            {/* Customer Routes */}
            <Route path="customer/projects" element={<CustomerProjectsPage />} />
            <Route path="customer/wallet" element={<WalletPage />} />
            
            <Route path="projects/:id" element={<ProjectDetailPage />} />
            
            {/* Contractor Routes */}
            <Route path="marketplace" element={<MarketplacePage />} />
            <Route path="contractor/projects" element={<ContractorProjectsPage />} />
            <Route path="contractor/estimates" element={<ContractorEstimatesPage />} />
            <Route path="contractor/inventory" element={<ContractorInventoryPage />} />
            <Route path="contractor/calculator" element={<ContractorCalculatorPage />} />
            <Route path="contractor/wallet" element={<WalletPage />} />
            <Route path="contractor/kyc" element={<ContractorKycPage />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="finance" element={<AdminFinancePage />} />
            <Route path="staff" element={<AdminStaff />} />
            <Route path="vip" element={<AdminVip />} />
            <Route path="refunds" element={<AdminRefunds />} />
            <Route path="kyc" element={<AdminKycPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
          </Route>
        </Routes>
      </Router>
    </NotificationProvider>
  );
}

export default App;
