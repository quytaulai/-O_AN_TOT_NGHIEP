import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Star, Award, ShieldCheck, MapPin, Filter } from 'lucide-react';
import api from '../services/api';

export default function ContractorListPage() {
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [province, setProvince] = useState('');
  const [provinces, setProvinces] = useState([]);

  useEffect(() => {
    api.get('/location/provinces')
      .then(res => setProvinces(res.data))
      .catch(err => console.error('Error fetching provinces:', err));
  }, []);

  // Lấy keyword từ Header nếu có
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const q = searchParams.get('q');
    if (q) {
      setSearchTerm(q);
    }
  }, [location.search]);

  useEffect(() => {
    fetchContractors();
    // eslint-disable-next-line
  }, [province]);

  const fetchContractors = async () => {
    setLoading(true);
    try {
      let url = '/public/home/contractors';
      if (province) url += `?provinceCode=${province}`;
      const response = await api.get(url);
      setContractors(response.data.items || []);
    } catch (error) {
      console.error("Lỗi lấy danh sách thợ:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredContractors = contractors.filter(c => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const nameMatch = c.fullName && c.fullName.toLowerCase().includes(term);
    const companyMatch = c.companyName && c.companyName.toLowerCase().includes(term);
    return nameMatch || companyMatch;
  });

  return (
    <div style={{ backgroundColor: 'var(--color-background)', minHeight: '100vh', padding: '2rem 0' }}>
      <div className="container">
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '2rem', color: 'var(--color-text-main)' }}>
          Tìm Thợ Uy Tín
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '2rem' }}>
          
          {/* Sidebar Filters */}
          <div className="card" style={{ height: 'fit-content' }}>
            <div className="flex items-center gap-2 mb-4">
              <Filter size={20} color="var(--color-primary)" />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>Bộ Lọc</h3>
            </div>
            
            <div className="mb-4">
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Từ khóa tìm kiếm</label>
              <div style={{ position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', top: '50%', left: '10px', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                <input 
                  type="text" 
                  className="input-field"
                  placeholder="Tên thợ, công ty..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  style={{ paddingLeft: '2.2rem' }}
                />
              </div>
            </div>

            <div className="mb-4">
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Khu vực thi công</label>
              <select 
                className="input-field"
                value={province}
                onChange={e => setProvince(e.target.value)}
              >
                <option value="">Tất cả khu vực</option>
                {provinces.map(p => (
                  <option key={p.provinceCode} value={p.provinceCode}>{p.provinceName}</option>
                ))}
              </select>
            </div>
          </div>

          {/* List of Contractors */}
          <div>
            {loading ? (
              <div className="text-center my-12 text-muted text-lg">Đang tải danh sách nhà thầu...</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {filteredContractors.length > 0 ? filteredContractors.map((c) => (
                  <div key={c.contractorId} className="card hover-up" style={{ position: 'relative', overflow: 'hidden', padding: '1.5rem' }}>
                    
                    {c.maxPriorityScore > 0 && (
                      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #fbbf24, #f59e0b)' }}></div>
                    )}
                    {c.maxPriorityScore > 0 && (
                      <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%)', color: 'white', fontSize: '0.75rem', fontWeight: 700, padding: '4px 12px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Award size={14} /> TÀI TRỢ
                      </div>
                    )}

                    <div className="flex items-center gap-4 mb-4 mt-2">
                      <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: c.maxPriorityScore > 0 ? '#fef3c7' : 'var(--color-background)', border: c.maxPriorityScore > 0 ? '2px solid #fbbf24' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: c.maxPriorityScore > 0 ? '#b45309' : 'var(--color-primary)' }}>
                        {c.fullName?.charAt(0) || 'T'}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg flex items-center gap-2" style={{ margin: 0 }}>
                          {c.fullName}
                          {c.verified && <ShieldCheck size={18} color="var(--color-success)" />}
                        </h3>
                        <div className="flex items-center gap-1 text-sm text-muted mt-1">
                          <Star size={16} fill="#fbbf24" color="#fbbf24" /> 
                          <span className="font-bold" style={{ color: 'var(--color-text-main)' }}>{c.rating ? c.rating.toFixed(1) : '4.5'}</span>
                          <span style={{ margin: '0 4px' }}>•</span>
                          <span>{c.totalProjects} dự án hoàn thành</span>
                        </div>
                      </div>
                    </div>

                    <div className="mb-5 text-sm" style={{ padding: '0.75rem', backgroundColor: 'var(--color-background)', borderRadius: 'var(--radius-md)' }}>
                      <p className="flex items-center gap-2" style={{ margin: 0, color: 'var(--color-text-muted)' }}>
                        <MapPin size={16} color="var(--color-text-muted)" />
                        {c.companyName || 'Cá nhân độc lập'}
                      </p>
                    </div>

                    <Link to={`/contractors/${c.contractorId}`} className="btn btn-outline" style={{ width: '100%', justifyContent: 'center', textDecoration: 'none' }}>
                      Xem Hồ Sơ & Liên Hệ
                    </Link>
                  </div>
                )) : (
                  <div className="text-center text-muted" style={{ gridColumn: '1 / -1', padding: '4rem 0', backgroundColor: 'white', borderRadius: 'var(--radius-lg)' }}>
                    {searchTerm ? `Không tìm thấy nhà thầu nào phù hợp với từ khóa "${searchTerm}".` : "Hiện tại hệ thống chưa có nhà thầu nào."}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
