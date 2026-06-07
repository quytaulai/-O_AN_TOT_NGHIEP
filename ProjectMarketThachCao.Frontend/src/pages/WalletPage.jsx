import React, { useState, useEffect } from 'react';
import { getMyWallet, createDepositUrl, requestWithdraw } from '../services/walletApi';
import { Wallet, ArrowDownCircle, ArrowUpCircle, History, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function WalletPage() {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawForm, setWithdrawForm] = useState({ amount: '', bankName: '', accountNumber: '', accountName: '' });

  const [toastMessage, setToastMessage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchWallet = async () => {
    setLoading(true);
    try {
      const data = await getMyWallet();
      setWallet(data);
    } catch (err) {
      console.error('Failed to fetch wallet', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleDeposit = async () => {
    if (!depositAmount || Number(depositAmount) < 10000) {
      setToastMessage({ type: 'error', text: 'Số tiền nạp tối thiểu là 10,000 VNĐ' });
      return;
    }
    
    setIsProcessing(true);
    try {
      const res = await createDepositUrl(Number(depositAmount));
      if (res.paymentUrl) {
        window.location.assign(res.paymentUrl); // Chuyển hướng sang VNPay
      }
    } catch (err) {
      setToastMessage({ type: 'error', text: 'Có lỗi xảy ra khi tạo giao dịch Nạp tiền' });
      setIsProcessing(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawForm.amount || Number(withdrawForm.amount) < 50000) {
      setToastMessage({ type: 'error', text: 'Số tiền rút tối thiểu là 50,000 VNĐ' });
      return;
    }
    if (!withdrawForm.bankName || !withdrawForm.accountNumber || !withdrawForm.accountName) {
      setToastMessage({ type: 'error', text: 'Vui lòng điền đầy đủ thông tin ngân hàng' });
      return;
    }

    setIsProcessing(true);
    try {
      await requestWithdraw({
        amount: Number(withdrawForm.amount),
        bankName: withdrawForm.bankName,
        accountNumber: withdrawForm.accountNumber,
        accountName: withdrawForm.accountName
      });
      setToastMessage({ type: 'success', text: 'Yêu cầu rút tiền đã được gửi. Chờ Admin duyệt.' });
      setShowWithdrawModal(false);
      setWithdrawForm({ amount: '', bankName: '', accountNumber: '', accountName: '' });
      fetchWallet();
    } catch (err) {
      const errorMsg = err.response?.data || 'Không thể gửi yêu cầu rút tiền';
      setToastMessage({ type: 'error', text: typeof errorMsg === 'string' ? errorMsg : 'Lỗi hệ thống' });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('vi-VN');
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '4px solid var(--color-border)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 1rem', maxWidth: '800px' }}>
      
      {/* Toast */}
      {toastMessage && (
        <div className="animate-fade-in" style={{
          position: 'fixed', top: '90px', right: '1rem', zIndex: 100,
          background: toastMessage.type === 'success' ? '#10b981' : '#ef4444',
          color: 'white', padding: '1rem 1.5rem', borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem'
        }}>
          {toastMessage.type === 'success' ? <CheckCircle2 /> : <AlertCircle />}
          <span>{toastMessage.text}</span>
          <button onClick={() => setToastMessage(null)} style={{ background: 'none', border: 'none', color: 'white', marginLeft: '1rem', cursor: 'pointer' }}>✕</button>
        </div>
      )}

      {/* Header */}
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Wallet size={28} color="var(--color-primary)" /> Quản Lý Ví Điện Tử
      </h1>

      {/* Balance Card */}
      <div className="card" style={{ 
        background: 'linear-gradient(135deg, var(--color-primary) 0%, #3b82f6 100%)', 
        color: 'white', border: 'none', padding: '2rem', marginBottom: '2rem',
        boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.4)'
      }}>
        <p style={{ margin: 0, fontSize: '1rem', opacity: 0.9 }}>Số dư hiện tại</p>
        <h2 style={{ fontSize: '3rem', fontWeight: 800, margin: '0.5rem 0 1.5rem 0', letterSpacing: '-1px' }}>
          {formatCurrency(wallet?.balance)}
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            onClick={() => setShowDepositModal(true)}
            style={{ 
              background: 'white', color: 'var(--color-primary)', border: 'none', 
              padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-full)', fontWeight: 600,
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', transition: 'transform 0.2s'
            }}
            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <ArrowDownCircle size={18} /> Nạp Tiền
          </button>
          
          <button 
            onClick={() => setShowWithdrawModal(true)}
            style={{ 
              background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.4)', 
              padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-full)', fontWeight: 600,
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
              backdropFilter: 'blur(4px)', transition: 'background 0.2s'
            }}
            onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
            onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
          >
            <ArrowUpCircle size={18} /> Rút Tiền
          </button>
        </div>
      </div>

      {/* Transaction History */}
      <div className="card">
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <History size={20} /> Lịch sử giao dịch gần đây
        </h3>

        {(!wallet?.recentTransactions || wallet.recentTransactions.length === 0) ? (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--color-text-muted)' }}>
            Chưa có giao dịch nào
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {wallet.recentTransactions.map((tx) => {
              const isPositive = tx.amount > 0;
              return (
                <div key={tx.transactionId} style={{ 
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  paddingBottom: '1rem', borderBottom: '1px solid var(--color-border)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ 
                      width: '40px', height: '40px', borderRadius: '50%',
                      backgroundColor: isPositive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      color: isPositive ? 'var(--color-success)' : 'var(--color-danger)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {isPositive ? <ArrowDownCircle size={20} /> : <ArrowUpCircle size={20} />}
                    </div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600, color: 'var(--color-text-main)' }}>{tx.description}</p>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{formatDate(tx.createdAt)}</p>
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem', color: isPositive ? 'var(--color-success)' : 'var(--color-danger)' }}>
                    {isPositive ? '+' : ''}{formatCurrency(tx.amount)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Nạp tiền vào ví
            </h3>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Số tiền (VNĐ)</label>
              <input 
                type="number" 
                className="input" 
                placeholder="Ví dụ: 100000" 
                value={depositAmount}
                onChange={e => setDepositAmount(e.target.value)}
              />
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                {[50000, 100000, 500000].map(amt => (
                  <button 
                    key={amt} 
                    className="btn btn-outline" 
                    style={{ flex: 1, padding: '0.25rem', fontSize: '0.85rem' }}
                    onClick={() => setDepositAmount(amt.toString())}
                  >
                    {amt / 1000}k
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-between gap-4">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowDepositModal(false)}>Hủy</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleDeposit} disabled={isProcessing}>
                {isProcessing ? 'Đang xử lý...' : 'Thanh toán VNPay'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Yêu cầu Rút tiền
            </h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem', fontWeight: 600 }}>Số tiền cần rút</label>
              <input type="number" className="input" placeholder="Tối thiểu 50.000đ" value={withdrawForm.amount} onChange={e => setWithdrawForm({...withdrawForm, amount: e.target.value})} />
            </div>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem', fontWeight: 600 }}>Ngân hàng</label>
              <input type="text" className="input" placeholder="VD: Vietcombank, Techcombank..." value={withdrawForm.bankName} onChange={e => setWithdrawForm({...withdrawForm, bankName: e.target.value})} />
            </div>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem', fontWeight: 600 }}>Số tài khoản</label>
              <input type="text" className="input" placeholder="Nhập số tài khoản" value={withdrawForm.accountNumber} onChange={e => setWithdrawForm({...withdrawForm, accountNumber: e.target.value})} />
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem', fontWeight: 600 }}>Tên chủ tài khoản</label>
              <input type="text" className="input" placeholder="VD: NGUYEN VAN A" value={withdrawForm.accountName} onChange={e => setWithdrawForm({...withdrawForm, accountName: e.target.value})} />
            </div>

            <div className="flex justify-between gap-4">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowWithdrawModal(false)}>Hủy</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleWithdraw} disabled={isProcessing}>
                {isProcessing ? 'Đang gửi...' : 'Gửi yêu cầu'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
