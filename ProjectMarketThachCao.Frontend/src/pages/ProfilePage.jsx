import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { User, Phone, MapPin, Briefcase, Save, Edit3, Mail, X, Star, ShieldCheck, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ProfilePage = () => {
  const [profile, setProfile] = useState({
    fullName: '', email: '', phone: '', address: '', companyName: '', role: '',
    description: '', rating: 0, totalReviews: 0, totalProjects: 0, verified: false,
    services: [], serviceIds: [], experienceYears: 5
  });
  const [allServices, setAllServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => { 
    fetchProfile(); 
    api.get('/services').then(res => setAllServices(res.data)).catch(console.error);
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/auth/profile');
      setProfile({
        fullName: res.data.fullName || '',
        email: res.data.email || '',
        phone: res.data.phone || '',
        address: res.data.address || '',
        companyName: res.data.companyName || '',
        role: res.data.role || '',
        description: res.data.description || '',
        rating: res.data.rating || 0,
        totalReviews: res.data.totalReviews || 0,
        totalProjects: res.data.totalProjects || 0,
        verified: res.data.verified || false,
        services: res.data.services || [],
        serviceIds: res.data.serviceIds || [],
        experienceYears: res.data.experienceYears || 5
      });
      setLoading(false);
    } catch (error) {
      toast.error('Lỗi khi tải thông tin cá nhân.');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleServiceToggle = (serviceId) => {
    setProfile(prev => {
      const isSelected = prev.serviceIds.includes(serviceId);
      return {
        ...prev,
        serviceIds: isSelected ? prev.serviceIds.filter(id => id !== serviceId) : [...prev.serviceIds, serviceId]
      };
    });
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/profile', {
        fullName: profile.fullName, phone: profile.phone, address: profile.address,
        companyName: profile.companyName, description: profile.description,
        serviceIds: profile.serviceIds
      });
      toast.success('Cập nhật thông tin thành công!');
      setIsEditing(false);
      fetchProfile();
    } catch (error) {
      toast.error('Lỗi khi cập nhật thông tin.');
    }
    setSaving(false);
  };

  const handleCancel = () => { setIsEditing(false); fetchProfile(); };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner"></div></div>;

  if (profile.role === 'Contractor') {
    return (
      <div style={{ backgroundColor: 'var(--color-background)', minHeight: '100vh', paddingBottom: '4rem' }}>
        {/* Header Profile */}
        <div style={{ backgroundColor: '#1e1b4b', color: 'white', paddingTop: '3rem', paddingBottom: '5rem', position: 'relative' }}>
          <div className="container relative">
            {!isEditing ? (
              <button onClick={() => setIsEditing(true)} className="btn btn-primary" style={{ position: 'absolute', right: 0, top: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', color: 'white' }}>
                <Edit3 size={18} /> Chỉnh sửa hồ sơ
              </button>
            ) : (
              <div style={{ position: 'absolute', right: 0, top: 0, display: 'flex', gap: '0.5rem' }}>
                <button onClick={handleCancel} className="btn btn-outline" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>Hủy</button>
                <button onClick={handleSave} className="btn btn-success" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</button>
              </div>
            )}
            
            <div className="flex items-start gap-6 flex-wrap mt-8">
              <div style={{
                width: '120px', height: '120px', borderRadius: '50%', backgroundColor: 'white', border: '4px solid rgba(255,255,255,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', fontWeight: 'bold', color: 'var(--color-primary)'
              }}>
                {profile.fullName?.charAt(0)}
              </div>
              <div style={{ flex: 1, minWidth: '300px' }}>
                {isEditing ? (
                  <div className="flex flex-col gap-3 mb-4">
                    <input type="text" name="companyName" value={profile.companyName} onChange={handleChange} placeholder="Tên Công Ty / Nhóm Thợ" className="input-field" style={{ fontSize: '1.5rem', fontWeight: 'bold', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }} />
                    <div className="flex items-center gap-2">
                      <span style={{opacity: 0.8}}>Đại diện:</span>
                      <input type="text" name="fullName" value={profile.fullName} onChange={handleChange} placeholder="Người đại diện" className="input-field" style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }} />
                    </div>
                  </div>
                ) : (
                  <>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {profile.companyName || profile.fullName}
                      {profile.verified && <ShieldCheck size={28} color="var(--color-success)" />}
                    </h1>
                    <p style={{ fontSize: '1.2rem', opacity: 0.9, marginBottom: '1rem' }}>Đại diện: {profile.fullName}</p>
                  </>
                )}
                
                <div className="flex items-center gap-4 flex-wrap" style={{ fontSize: '0.95rem', opacity: 0.8 }}>
                  <span className="flex items-center gap-1"><MapPin size={16} /> {profile.address || 'Đang cập nhật'}</span>
                  <span className="flex items-center gap-1"><Briefcase size={16} /> {profile.experienceYears} năm kinh nghiệm</span>
                </div>
              </div>
              
              <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', backdropFilter: 'blur(10px)', minWidth: '250px', textAlign: 'center' }}>
                <div className="flex items-center justify-center gap-2 mb-2" style={{ color: '#fbbf24', fontSize: '1.5rem', fontWeight: 700 }}>
                  {profile.rating?.toFixed(1) || '0.0'} <Star size={24} fill="#fbbf24" />
                </div>
                <p style={{ opacity: 0.8, fontSize: '0.9rem' }}>{profile.totalReviews} đánh giá</p>
                <div style={{ margin: '1rem 0', borderTop: '1px solid rgba(255,255,255,0.2)' }}></div>
                <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>{profile.totalProjects} dự án hoàn thành</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container" style={{ marginTop: '-3rem', position: 'relative', zIndex: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            
            {/* Left Column */}
            <div className="flex flex-col gap-6">
              <div className="card">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-primary)' }}><FileText size={20} /> Giới thiệu chung</h3>
                {isEditing ? (
                  <textarea name="description" value={profile.description} onChange={handleChange} className="input-field" rows="6" placeholder="Viết vài dòng giới thiệu về kinh nghiệm, năng lực của bạn..."></textarea>
                ) : (
                  <p style={{ color: 'var(--color-text-main)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                    {profile.description || 'Chưa có thông tin giới thiệu. Hãy bấm Chỉnh sửa hồ sơ để thêm.'}
                  </p>
                )}
              </div>

              <div className="card">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-primary)' }}><Briefcase size={20} /> Dịch vụ cung cấp</h3>
                {isEditing ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
                    {allServices.map(s => (
                      <label key={s.serviceId} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', backgroundColor: profile.serviceIds.includes(s.serviceId) ? 'var(--color-primary-light)' : 'white' }}>
                        <input type="checkbox" checked={profile.serviceIds.includes(s.serviceId)} onChange={() => handleServiceToggle(s.serviceId)} style={{ width: '1.2rem', height: '1.2rem' }} />
                        <span style={{ fontSize: '0.9rem', fontWeight: profile.serviceIds.includes(s.serviceId) ? 600 : 400 }}>{s.name}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {profile.services && profile.services.length > 0 ? (
                      profile.services.map((s, i) => (
                        <span key={i} style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', borderRadius: 'var(--radius-full)', fontWeight: 500 }}>
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted">Chưa cập nhật dịch vụ. Hãy bấm Chỉnh sửa hồ sơ để thêm dịch vụ.</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column */}
            <div className="flex flex-col gap-6">
              <div className="card" style={{ position: 'sticky', top: '2rem' }}>
                <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--color-primary)' }}>Liên hệ nhanh</h3>
                
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem 0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <li className="flex items-center gap-3">
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Phone size={18} color="var(--color-primary)" />
                    </div>
                    {isEditing ? (
                      <input type="tel" name="phone" value={profile.phone} onChange={handleChange} className="input-field" style={{ padding: '0.25rem 0.5rem', width: '100%' }} />
                    ) : (
                      <span style={{ fontWeight: 600 }}>{profile.phone || 'Đang cập nhật'}</span>
                    )}
                  </li>
                  <li className="flex items-center gap-3">
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Mail size={18} color="var(--color-primary)" />
                    </div>
                    <span>{profile.email}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MapPin size={18} color="var(--color-primary)" />
                    </div>
                    {isEditing ? (
                      <input type="text" name="address" value={profile.address} onChange={handleChange} className="input-field" style={{ padding: '0.25rem 0.5rem', width: '100%' }} />
                    ) : (
                      <span>{profile.address || 'Đang cập nhật'}</span>
                    )}
                  </li>
                </ul>
                
                {isEditing && (
                   <button onClick={handleSave} className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
                     <Save size={16} className="inline mr-2" /> Lưu Thay Đổi
                   </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- CUSTOMER PROFILE LAYOUT ---
  return (
    <div className="container" style={{ maxWidth: '800px', padding: '2rem 1rem' }}>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '2rem', borderBottom: '1px solid var(--color-border)', background: 'linear-gradient(to right, #f0f4ff, #ffffff)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="flex items-center gap-4 mb-2">
              <div style={{ padding: '0.5rem', backgroundColor: '#e0e7ff', borderRadius: 'var(--radius-md)', color: 'var(--color-primary)' }}>
                <User size={32} />
              </div>
              <h2 className="text-2xl font-bold">Thông tin cá nhân</h2>
            </div>
            <p className="text-muted" style={{ marginLeft: '4rem', fontSize: '0.95rem' }}>Quản lý thông tin hồ sơ và tài khoản của bạn.</p>
          </div>
          {!isEditing && (
            <button className="btn btn-outline" onClick={() => setIsEditing(true)}>
              <Edit3 size={16} /> Chỉnh sửa
            </button>
          )}
        </div>

        <div style={{ padding: '2rem', backgroundColor: '#fafafa' }}>
          <form onSubmit={handleSave} className="animate-fade-in" style={{ backgroundColor: 'white', padding: '2rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--color-text-main)' }}>
                  <Mail size={16} className="text-primary" /> Email (Tài khoản)
                </label>
                {isEditing ? (
                  <><input type="email" className="input-field" value={profile.email} disabled style={{ backgroundColor: '#f3f4f6', cursor: 'not-allowed' }} />
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>Email đăng nhập không thể thay đổi.</p></>
                ) : (<p style={{ padding: '0.75rem', backgroundColor: '#f9fafb', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>{profile.email}</p>)}
              </div>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--color-text-main)' }}>
                  <User size={16} className="text-primary" /> Họ và Tên
                </label>
                {isEditing ? (<input type="text" name="fullName" className="input-field" value={profile.fullName} onChange={handleChange} required />) : 
                (<p style={{ padding: '0.75rem', backgroundColor: '#f9fafb', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>{profile.fullName || <span className="text-muted italic">Chưa cập nhật</span>}</p>)}
              </div>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--color-text-main)' }}>
                  <Phone size={16} className="text-primary" /> Số điện thoại
                </label>
                {isEditing ? (<input type="tel" name="phone" className="input-field" value={profile.phone} onChange={handleChange} required />) : 
                (<p style={{ padding: '0.75rem', backgroundColor: '#f9fafb', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>{profile.phone || <span className="text-muted italic">Chưa cập nhật</span>}</p>)}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--color-text-main)' }}>
                  <MapPin size={16} className="text-primary" /> Địa chỉ liên hệ
                </label>
                {isEditing ? (<input type="text" name="address" className="input-field" value={profile.address} onChange={handleChange} required />) : 
                (<p style={{ padding: '0.75rem', backgroundColor: '#f9fafb', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>{profile.address || <span className="text-muted italic">Chưa cập nhật</span>}</p>)}
              </div>
            </div>

            {isEditing && (
              <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
                <button type="button" className="btn btn-outline" onClick={handleCancel} disabled={saving}><X size={16} /> Hủy</button>
                <button type="submit" className="btn btn-primary" disabled={saving}><Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu Thay Đổi'}</button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
