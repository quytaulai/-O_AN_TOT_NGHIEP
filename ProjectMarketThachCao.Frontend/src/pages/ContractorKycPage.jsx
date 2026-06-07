import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ShieldCheck, UploadCloud, CheckCircle, AlertTriangle, Clock, Info, XCircle, User, Briefcase, Mail, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

const ContractorKycPage = () => {
    const [kyc, setKyc] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [idFront, setIdFront] = useState('');
    const [idBack, setIdBack] = useState('');
    const [businessLicense, setBusinessLicense] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [kycRes, profileRes] = await Promise.all([
                api.get('/contractors/kyc').catch(e => ({ error: true, data: e.response?.data })),
                api.get('/contractors/me').catch(e => ({ error: true, data: null }))
            ]);

            if (kycRes.data?.status === -1 || kycRes.error) {
                setKyc(null); // Not submitted yet
            } else {
                setKyc(kycRes.data);
            }

            if (!profileRes.error) {
                setProfile(profileRes.data);
            }
        } catch (err) {
            console.error(err);
            toast.error('Lỗi khi tải thông tin');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e, setter) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setter(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        if (!idFront || !idBack) {
            toast.error('Vui lòng tải lên đầy đủ CMND/CCCD hai mặt.');
            setSubmitting(false);
            return;
        }

        try {
            await api.post('/contractors/kyc', {
                idCardFrontUrl: idFront,
                idCardBackUrl: idBack,
                businessLicenseUrl: businessLicense || null
            });
            toast.success('Gửi hồ sơ KYC thành công. Vui lòng chờ duyệt.');
            fetchData();
        } catch (err) {
            toast.error(err.response?.data || 'Lỗi khi gửi hồ sơ.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                <p>Đang tải dữ liệu...</p>
            </div>
        );
    }

    const renderStatus = () => {
        if (!kyc) return (
            <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e40af', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <Info style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                    <p className="font-bold">Bắt buộc xác thực danh tính</p>
                    <p style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>Để đảm bảo an toàn và uy tín cho nền tảng, thợ cần cung cấp CCCD/CMND để xác thực trước khi nhận việc.</p>
                </div>
            </div>
        );

        switch (kyc.status) {
            case 0:
                return (
                    <div style={{ backgroundColor: '#fefce8', border: '1px solid #fef08a', color: '#854d0e', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <Clock style={{ flexShrink: 0, marginTop: '2px' }} />
                        <div>
                            <p className="font-bold text-lg">Đang chờ phê duyệt</p>
                            <p style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>Hồ sơ của bạn đã được tiếp nhận và đang được quản trị viên kiểm tra. Thường mất khoảng 1-2 ngày làm việc.</p>
                        </div>
                    </div>
                );
            case 1:
                return (
                    <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', padding: '2rem', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', textAlign: 'center' }}>
                        <CheckCircle size={48} style={{ color: 'var(--color-success)', marginBottom: '1rem' }} />
                        <h3 className="font-bold text-xl mb-4">Tài khoản đã được Xác Thực</h3>
                        <p>Chúc mừng! Bạn đã hoàn thành xác thực danh tính. Bây giờ bạn có thể tự tin báo giá và nhận dự án.</p>
                    </div>
                );
            case 2:
                return (
                    <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <AlertTriangle style={{ flexShrink: 0, marginTop: '2px' }} />
                        <div>
                            <p className="font-bold text-lg">Hồ sơ bị từ chối</p>
                            <p style={{ marginTop: '0.25rem' }}><strong>Lý do:</strong> {kyc.rejectionReason}</p>
                            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', fontWeight: 500 }}>Vui lòng cập nhật lại hình ảnh rõ nét và chính xác theo yêu cầu bên dưới.</p>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    const FileUploadBox = ({ title, setter, value, required }) => (
        <div style={{ position: 'relative' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>
                {title} {required && <span style={{ color: 'var(--color-danger)' }}>*</span>}
            </label>
            <div style={{
                border: value ? '2px dashed var(--color-primary)' : '2px dashed var(--color-border)',
                backgroundColor: value ? 'var(--color-primary-light)' : '#f8fafc',
                borderRadius: 'var(--radius-md)',
                height: '180px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden',
                cursor: 'pointer'
            }}>
                {value ? (
                    <>
                        <img src={value} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <div style={{ position: 'absolute', top: 5, right: 5 }}>
                            <button 
                                type="button"
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setter(''); }}
                                style={{ background: 'white', border: 'none', borderRadius: '50%', padding: '4px', cursor: 'pointer', display: 'flex', boxShadow: 'var(--shadow-sm)' }}
                            >
                                <XCircle size={20} color="var(--color-danger)" />
                            </button>
                        </div>
                    </>
                ) : (
                    <div style={{ textAlign: 'center', padding: '1rem' }}>
                        <UploadCloud size={32} color="var(--color-text-muted)" style={{ margin: '0 auto 0.5rem' }} />
                        <p style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--color-text-main)' }}>Bấm để tải ảnh lên</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>PNG, JPG tối đa 5MB</p>
                    </div>
                )}
                <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => handleFileChange(e, setter)}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                />
            </div>
        </div>
    );

    const showForm = !kyc || kyc.status === 2;

    return (
        <div className="container" style={{ maxWidth: '800px', padding: '2rem 1rem' }}>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '2rem', borderBottom: '1px solid var(--color-border)', background: 'linear-gradient(to right, #f0f4ff, #ffffff)' }}>
                    <div className="flex items-center gap-4 mb-2">
                        <div style={{ padding: '0.5rem', backgroundColor: '#e0e7ff', borderRadius: 'var(--radius-md)', color: 'var(--color-primary)' }}>
                            <ShieldCheck size={32} />
                        </div>
                        <h2 className="text-2xl font-bold">Hồ Sơ & Xác Thực (KYC)</h2>
                    </div>
                    <p className="text-muted" style={{ marginLeft: '4rem', fontSize: '0.95rem' }}>Thông tin cá nhân và tài liệu định danh của bạn.</p>
                </div>

                <div style={{ padding: '2rem', backgroundColor: '#fafafa' }}>
                    
                    {/* User Profile Section */}
                    {profile && (
                        <div className="card mb-4" style={{ backgroundColor: 'white' }}>
                            <h3 className="font-bold flex items-center gap-2" style={{ fontSize: '1.1rem', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>
                                <User size={20} className="text-primary" /> Thông tin của tôi
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                                <div>
                                    <p className="text-muted flex items-center gap-2 mb-2" style={{ fontSize: '0.9rem' }}><User size={16} /> Họ và tên</p>
                                    <p className="font-semibold">{profile.fullName || 'Chưa cập nhật'}</p>
                                </div>
                                <div>
                                    <p className="text-muted flex items-center gap-2 mb-2" style={{ fontSize: '0.9rem' }}><Briefcase size={16} /> Công ty / Nhóm thợ</p>
                                    <p className="font-semibold">{profile.companyName || 'Cá nhân'}</p>
                                </div>
                                <div>
                                    <p className="text-muted flex items-center gap-2 mb-2" style={{ fontSize: '0.9rem' }}><Phone size={16} /> Số điện thoại</p>
                                    <p className="font-semibold">{profile.phone || 'Chưa cập nhật'}</p>
                                </div>
                                <div>
                                    <p className="text-muted flex items-center gap-2 mb-2" style={{ fontSize: '0.9rem' }}><Mail size={16} /> Email</p>
                                    <p className="font-semibold">{profile.email || 'Chưa cập nhật'}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {renderStatus()}

                    {showForm && (
                        <form onSubmit={handleSubmit} className="animate-fade-in">
                            <div className="card mb-4" style={{ backgroundColor: 'white' }}>
                                <h3 className="font-bold" style={{ fontSize: '1.1rem', marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>Tài liệu cá nhân</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                                    <FileUploadBox title="CMND/CCCD mặt trước" setter={setIdFront} value={idFront} required />
                                    <FileUploadBox title="CMND/CCCD mặt sau" setter={setIdBack} value={idBack} required />
                                </div>
                            </div>

                            <div className="card mb-4" style={{ backgroundColor: 'white' }}>
                                <h3 className="font-bold flex items-center gap-2" style={{ fontSize: '1.1rem', marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>
                                    Hồ sơ doanh nghiệp <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--color-text-muted)' }}>(Nếu là công ty)</span>
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                                    <FileUploadBox title="Giấy phép kinh doanh" setter={setBusinessLicense} value={businessLicense} />
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
                                <button 
                                    type="submit" 
                                    disabled={submitting || (!idFront || !idBack)}
                                    className={`btn ${(!idFront || !idBack) ? 'btn-secondary' : 'btn-primary'}`}
                                    style={{ 
                                        padding: '0.75rem 2rem', 
                                        fontSize: '1rem',
                                        opacity: (!idFront || !idBack) ? 0.6 : 1,
                                        cursor: (!idFront || !idBack) ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    {submitting ? 'Đang xử lý...' : (
                                        <>
                                            <ShieldCheck size={20} />
                                            Gửi Yêu Cầu Xác Thực
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ContractorKycPage;
