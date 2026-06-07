import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AdminKycPage = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedKyc, setSelectedKyc] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [kycToApprove, setKycToApprove] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [statusFilter, setStatusFilter] = useState('0'); // 0: pending
    const [previewImage, setPreviewImage] = useState(null); // Image Modal State

    useEffect(() => {
        fetchRequests();
    }, [statusFilter]);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/admin/kyc-requests?status=${statusFilter}`);
            setRequests(res.data);
        } catch (error) {
            console.error('Error fetching KYC requests:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApproveClick = (id) => {
        setKycToApprove(id);
        setShowApproveModal(true);
    };

    const confirmApprove = async () => {
        setSubmitting(true);
        try {
            await api.post(`/admin/kyc-requests/${kycToApprove}/approve`);
            setShowApproveModal(false);
            setKycToApprove(null);
            fetchRequests();
        } catch (error) {
            alert('Lỗi: ' + (error.response?.data || error.message));
        } finally {
            setSubmitting(false);
        }
    };

    const handleRejectClick = (kyc) => {
        setSelectedKyc(kyc);
        setRejectReason('');
        setShowRejectModal(true);
    };

    const confirmReject = async () => {
        if (!rejectReason.trim()) {
            alert('Vui lòng nhập lý do từ chối.');
            return;
        }
        setSubmitting(true);
        try {
            await api.post(`/admin/kyc-requests/${selectedKyc.kycId}/reject`, { reason: rejectReason });
            setShowRejectModal(false);
            fetchRequests();
        } catch (error) {
            alert('Lỗi: ' + (error.response?.data || error.message));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
            <h2 className="text-2xl font-bold mb-4">Quản lý duyệt KYC</h2>
            
            <div className="card mb-4" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <label className="font-semibold">Lọc trạng thái:</label>
                <select 
                    value={statusFilter} 
                    onChange={e => setStatusFilter(e.target.value)} 
                    className="input" 
                    style={{ maxWidth: '200px' }}
                >
                    <option value="0">Đang chờ duyệt</option>
                    <option value="1">Đã duyệt</option>
                    <option value="2">Đã từ chối</option>
                    <option value="">Tất cả</option>
                </select>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>Đang tải dữ liệu...</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95rem' }}>
                            <thead style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid var(--color-border)' }}>
                                <tr>
                                    <th style={{ padding: '1rem', textTransform: 'uppercase', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Nhà thầu</th>
                                    <th style={{ padding: '1rem', textTransform: 'uppercase', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Thông tin User</th>
                                    <th style={{ padding: '1rem', textTransform: 'uppercase', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Hình ảnh</th>
                                    <th style={{ padding: '1rem', textTransform: 'uppercase', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Trạng thái</th>
                                    <th style={{ padding: '1rem', textTransform: 'uppercase', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {requests.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Không có dữ liệu.</td>
                                    </tr>
                                ) : requests.map((req) => (
                                    <tr key={req.kycId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                        <td style={{ padding: '1rem', fontWeight: 600 }}>{req.contractorName}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <p style={{ margin: '0 0 0.25rem 0' }}>{req.userFullName}</p>
                                            <p className="text-muted" style={{ margin: 0, fontSize: '0.85rem' }}>{req.userPhone}</p>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                <button onClick={() => setPreviewImage(req.idCardFrontUrl)} style={{ color: 'var(--color-primary)', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>CCCD Trước</button>
                                                <span style={{ color: 'var(--color-border)' }}>|</span>
                                                <button onClick={() => setPreviewImage(req.idCardBackUrl)} style={{ color: 'var(--color-primary)', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>CCCD Sau</button>
                                                {req.businessLicenseUrl && (
                                                    <>
                                                        <span style={{ color: 'var(--color-border)' }}>|</span>
                                                        <button onClick={() => setPreviewImage(req.businessLicenseUrl)} style={{ color: 'var(--color-primary)', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>GPKD</button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            {req.status === 0 && <span style={{ color: '#d97706', backgroundColor: '#fef3c7', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 500 }}>Chờ duyệt</span>}
                                            {req.status === 1 && <span style={{ color: '#16a34a', backgroundColor: '#dcfce7', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 500 }}>Đã duyệt</span>}
                                            {req.status === 2 && (
                                                <div>
                                                    <span style={{ color: '#dc2626', backgroundColor: '#fee2e2', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 500 }}>Từ chối</span>
                                                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.5rem', maxWidth: '200px' }}>{req.rejectionReason}</p>
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            {req.status === 0 && (
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button 
                                                        onClick={() => handleApproveClick(req.kycId)} 
                                                        style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500 }}
                                                    >
                                                        Duyệt
                                                    </button>
                                                    <button 
                                                        onClick={() => handleRejectClick(req)} 
                                                        style={{ backgroundColor: '#dc2626', color: 'white', border: 'none', padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500 }}
                                                    >
                                                        Từ chối
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal từ chối */}
            {showRejectModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
                    <div className="card" style={{ width: '100%', maxWidth: '400px', backgroundColor: 'white', padding: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>Từ chối KYC</h3>
                        <p style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Nhập lý do từ chối để nhà thầu biết và cập nhật lại:</p>
                        <textarea 
                            value={rejectReason} 
                            onChange={e => setRejectReason(e.target.value)} 
                            className="input"
                            style={{ width: '100%', height: '100px', marginBottom: '1rem', resize: 'vertical' }}
                            placeholder="Ví dụ: Hình ảnh bị mờ, không rõ thông tin..."
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button 
                                onClick={() => setShowRejectModal(false)} 
                                className="btn btn-secondary"
                            >
                                Hủy
                            </button>
                            <button 
                                onClick={confirmReject} 
                                disabled={submitting} 
                                className="btn"
                                style={{ backgroundColor: 'var(--color-danger)', color: 'white' }}
                            >
                                {submitting ? 'Đang lưu...' : 'Xác nhận từ chối'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal duyệt */}
            {showApproveModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
                    <div className="card" style={{ width: '100%', maxWidth: '400px', backgroundColor: 'white', padding: '1.5rem', textAlign: 'center' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', color: '#16a34a' }}>Xác nhận Duyệt</h3>
                        <p style={{ marginBottom: '1.5rem', fontSize: '1rem', color: 'var(--color-text-main)' }}>Bạn có chắc chắn muốn duyệt hồ sơ KYC này không?</p>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                            <button 
                                onClick={() => setShowApproveModal(false)} 
                                className="btn btn-secondary"
                            >
                                Hủy
                            </button>
                            <button 
                                onClick={confirmApprove} 
                                disabled={submitting} 
                                className="btn"
                                style={{ backgroundColor: '#16a34a', color: 'white' }}
                            >
                                {submitting ? 'Đang xử lý...' : 'Xác nhận duyệt'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal xem ảnh */}
            {previewImage && (
                <div 
                    style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}
                    onClick={() => setPreviewImage(null)}
                >
                    <button 
                        onClick={() => setPreviewImage(null)}
                        style={{ position: 'absolute', top: '20px', right: '30px', background: 'none', border: 'none', color: 'white', fontSize: '3rem', cursor: 'pointer', zIndex: 10000, lineHeight: 1 }}
                    >
                        &times;
                    </button>
                    <div style={{ padding: '2rem', maxWidth: '100vw', maxHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <img 
                            src={previewImage} 
                            alt="Preview" 
                            style={{ maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: '4px', boxShadow: '0 0 20px rgba(0,0,0,0.5)' }} 
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminKycPage;
