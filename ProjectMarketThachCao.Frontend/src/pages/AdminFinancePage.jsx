import React, { useState, useEffect } from 'react';
import { Wallet, TrendingUp, TrendingDown, DollarSign, Filter, Search } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminFinancePage() {
  const [stats, setStats] = useState({ totalDeposits: 0, totalWithdrawals: 0, totalLeadRevenue: 0, totalVipRevenue: 0 });
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStats();
    fetchTransactions();
  }, [filterType]);

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/finance/stats');
      setStats(res.data);
    } catch (error) {
      console.error("Lỗi lấy thống kê tài chính", error);
    }
  };

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const url = filterType ? `/admin/transactions?type=${filterType}` : '/admin/transactions';
      const res = await api.get(url);
      setTransactions(res.data);
    } catch (error) {
      toast.error('Lỗi lấy lịch sử giao dịch');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const handleApproveWithdrawal = async (transactionId) => {
    if (!window.confirm('Bạn xác nhận đã chuyển tiền thành công cho tài khoản này?')) return;
    
    try {
      await api.post(`/wallets/transactions/${transactionId}/approve-withdrawal`);
      toast.success('Xác nhận rút tiền thành công!');
      fetchTransactions();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data || 'Lỗi khi duyệt rút tiền');
    }
  };

  const handleRejectWithdrawal = async (transactionId) => {
    if (!window.confirm('Từ chối rút tiền: Tiền sẽ được hoàn lại vào ví người dùng. Chắc chắn không?')) return;
    
    try {
      await api.post(`/wallets/transactions/${transactionId}/reject-withdrawal`);
      toast.success('Đã từ chối rút tiền và hoàn tiền vào ví!');
      fetchTransactions();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data || 'Lỗi khi từ chối rút tiền');
    }
  };

  const filteredTransactions = transactions.filter(t => 
    (t.userName && t.userName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (t.userEmail && t.userEmail.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
          <Wallet size={28} />
          Tài Chính & Dòng Tiền
        </h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-muted">Tổng Nạp Tiền</p>
            <h3 className="text-xl font-bold">{formatCurrency(stats.totalDeposits || 0)}</h3>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-purple-100 text-purple-600 rounded-full">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-muted">Doanh thu mua Lead</p>
            <h3 className="text-xl font-bold">{formatCurrency(stats.totalLeadRevenue || 0)}</h3>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-green-100 text-green-600 rounded-full">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-muted">Doanh thu gói VIP</p>
            <h3 className="text-xl font-bold">{formatCurrency(stats.totalVipRevenue || 0)}</h3>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-red-100 text-red-600 rounded-full">
            <TrendingDown size={24} />
          </div>
          <div>
            <p className="text-sm text-muted">Tổng Rút Tiền</p>
            <h3 className="text-xl font-bold">{formatCurrency(stats.totalWithdrawals || 0)}</h3>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="card mb-6 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[250px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên, email hoặc mô tả..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10 w-full"
            style={{ margin: 0 }}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-muted" />
          <select 
            className="input-field" 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            style={{ margin: 0, minWidth: '150px' }}
          >
            <option value="">Tất cả giao dịch</option>
            <option value="Deposit">Nạp tiền</option>
            <option value="Withdrawal">Rút tiền (Đã duyệt)</option>
            <option value="PendingWithdrawal">Chờ duyệt rút tiền</option>
            <option value="LeadPurchase">Mua Lead</option>
            <option value="BuyLead">Mua Lead (Cũ)</option>
            <option value="VipSubscription">Mua gói VIP</option>
            <option value="ProjectPayment">Thanh toán công trình</option>
            <option value="RefundLead">Hoàn tiền Lead</option>
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', textAlign: 'left' }}>
              <tr>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Thời gian</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Khách / Thợ</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Loại Giao Dịch</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Số Tiền</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Mô tả</th>
                <th style={{ padding: '1rem', fontWeight: 600, textAlign: 'center' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-muted">Đang tải dữ liệu...</td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-muted">Không tìm thấy giao dịch nào.</td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.transactionId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem', fontSize: '0.9rem' }}>
                      {new Date(tx.createdAt).toLocaleString('vi-VN')}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div className="font-medium">{tx.userName}</div>
                      <div className="text-xs text-muted">{tx.userEmail} ({tx.userRole})</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        padding: '0.25rem 0.5rem',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        backgroundColor: tx.type === 'Deposit' ? '#dcfce7' : 
                                         tx.type === 'Withdrawal' ? '#fee2e2' : 
                                         tx.type === 'PendingWithdrawal' ? '#fef3c7' :
                                         tx.type === 'RejectedWithdrawal' ? '#f1f5f9' :
                                         (tx.type === 'LeadPurchase' || tx.type === 'BuyLead') ? '#f3e8ff' : '#e0f2fe',
                        color: tx.type === 'Deposit' ? '#16a34a' : 
                               tx.type === 'Withdrawal' ? '#ef4444' : 
                               tx.type === 'PendingWithdrawal' ? '#d97706' :
                               tx.type === 'RejectedWithdrawal' ? '#64748b' :
                               (tx.type === 'LeadPurchase' || tx.type === 'BuyLead') ? '#9333ea' : '#0284c7'
                      }}>
                        {tx.type === 'RejectedWithdrawal' ? 'Từ chối Rút' : tx.type}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 'bold', color: tx.amount < 0 || tx.type === 'Withdrawal' || tx.type === 'PendingWithdrawal' ? '#ef4444' : '#16a34a' }}>
                      {tx.amount > 0 && tx.type !== 'Withdrawal' && tx.type !== 'PendingWithdrawal' ? '+' : ''}{formatCurrency(Math.abs(tx.amount))}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                      {tx.description}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      {tx.type === 'PendingWithdrawal' && (
                        <div className="flex gap-2 justify-center">
                          <button 
                            onClick={() => handleApproveWithdrawal(tx.transactionId)}
                            className="btn btn-primary"
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                          >
                            Duyệt
                          </button>
                          <button 
                            onClick={() => handleRejectWithdrawal(tx.transactionId)}
                            style={{ 
                              padding: '0.4rem 0.8rem', 
                              fontSize: '0.85rem',
                              backgroundColor: '#ef4444',
                              color: 'white',
                              borderRadius: 'var(--radius-md)'
                            }}
                          >
                            Từ chối
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
