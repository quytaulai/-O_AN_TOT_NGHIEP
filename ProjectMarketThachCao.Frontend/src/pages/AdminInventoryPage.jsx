import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Layers, PlusCircle, Trash2, Edit, Save, X, Hammer } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminInventoryPage = () => {
  const [activeTab, setActiveTab] = useState('categories'); // 'categories' or 'constructionTypes'

  // Categories state
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);

  // Construction Types state
  const [constructionTypes, setConstructionTypes] = useState([]);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeDesc, setNewTypeDesc] = useState('');
  const [editingType, setEditingType] = useState(null);

  // Norms state
  const [selectedTypeForNorm, setSelectedTypeForNorm] = useState('');
  const [norms, setNorms] = useState([]);
  const [newNormCategory, setNewNormCategory] = useState('');
  const [newNormCoefficient, setNewNormCoefficient] = useState('');

  useEffect(() => {
    if (activeTab === 'categories') {
      fetchCategories();
    } else if (activeTab === 'constructionTypes') {
      fetchConstructionTypes();
    } else if (activeTab === 'norms') {
      fetchCategories();
      fetchConstructionTypes();
    }
  }, [activeTab]);

  useEffect(() => {
    if (selectedTypeForNorm) {
      fetchNorms(selectedTypeForNorm);
    } else {
      setNorms([]);
    }
  }, [selectedTypeForNorm]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/categories');
      setCategories(res.data || []);
    } catch (error) {
      toast.error('Lỗi tải danh mục vật tư');
    } finally {
      setLoading(false);
    }
  };

  const fetchConstructionTypes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/construction-types');
      setConstructionTypes(res.data || []);
    } catch (error) {
      toast.error('Lỗi tải loại công trình');
    } finally {
      setLoading(false);
    }
  };

  const fetchNorms = async (typeId) => {
    try {
      const res = await api.get(`/admin/construction-types/${typeId}/norms`);
      setNorms(res.data || []);
    } catch (error) {
      toast.error('Lỗi tải định mức');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await api.post('/admin/categories', { name: newCatName.trim(), description: newCatDesc.trim() });
      toast.success('Thêm danh mục thành công');
      setNewCatName(''); setNewCatDesc('');
      fetchCategories();
    } catch (error) {
      toast.error('Lỗi khi thêm danh mục');
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    if (!editingCategory.name.trim()) return;
    try {
      await api.put(`/admin/categories/${editingCategory.categoryId}`, { name: editingCategory.name.trim(), description: editingCategory.description?.trim() });
      toast.success('Cập nhật danh mục thành công');
      setEditingCategory(null);
      fetchCategories();
    } catch (error) {
      toast.error('Lỗi cập nhật danh mục');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      toast.success('Xóa danh mục thành công');
      fetchCategories();
    } catch (error) {
      toast.error('Lỗi khi xóa danh mục');
    }
  };

  const handleAddType = async (e) => {
    e.preventDefault();
    if (!newTypeName.trim()) return;
    try {
      await api.post('/admin/construction-types', { name: newTypeName.trim(), description: newTypeDesc.trim() });
      toast.success('Thêm loại công trình thành công');
      setNewTypeName(''); setNewTypeDesc('');
      fetchConstructionTypes();
    } catch (error) {
      toast.error('Lỗi khi thêm loại công trình');
    }
  };

  const handleUpdateType = async (e) => {
    e.preventDefault();
    if (!editingType.name.trim()) return;
    try {
      await api.put(`/admin/construction-types/${editingType.typeId}`, { name: editingType.name.trim(), description: editingType.description?.trim() });
      toast.success('Cập nhật thành công');
      setEditingType(null);
      fetchConstructionTypes();
    } catch (error) {
      toast.error('Lỗi cập nhật');
    }
  };

  const handleDeleteType = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa loại công trình này?')) return;
    try {
      await api.delete(`/admin/construction-types/${id}`);
      toast.success('Xóa thành công');
      fetchConstructionTypes();
      if (selectedTypeForNorm === id) setSelectedTypeForNorm('');
    } catch (error) {
      toast.error('Lỗi khi xóa');
    }
  };

  const handleAddNorm = async (e) => {
    e.preventDefault();
    if (!selectedTypeForNorm || !newNormCategory || !newNormCoefficient) return;
    try {
      await api.post(`/admin/construction-types/${selectedTypeForNorm}/norms`, {
        categoryId: newNormCategory,
        coefficient: parseFloat(newNormCoefficient)
      });
      toast.success('Thêm định mức thành công');
      setNewNormCategory('');
      setNewNormCoefficient('');
      fetchNorms(selectedTypeForNorm);
    } catch (error) {
      toast.error('Lỗi thêm định mức');
    }
  };

  const handleDeleteNorm = async (normId) => {
    if (!window.confirm('Xóa định mức này?')) return;
    try {
      await api.delete(`/admin/norms/${normId}`);
      toast.success('Đã xóa định mức');
      fetchNorms(selectedTypeForNorm);
    } catch (error) {
      toast.error('Lỗi xóa định mức');
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <Layers size={32} color="var(--color-primary)" />
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600 }}>Quản Lý Cấu Hình (Master Data)</h1>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--color-border)' }}>
        <button 
          onClick={() => setActiveTab('categories')}
          style={{ 
            padding: '0.75rem 1.5rem', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500,
            borderBottom: activeTab === 'categories' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'categories' ? 'var(--color-primary)' : 'var(--color-text-main)'
          }}
        >
          Danh Mục Vật Tư
        </button>
        <button 
          onClick={() => setActiveTab('constructionTypes')}
          style={{ 
            padding: '0.75rem 1.5rem', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500,
            borderBottom: activeTab === 'constructionTypes' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'constructionTypes' ? 'var(--color-primary)' : 'var(--color-text-main)'
          }}
        >
          Loại Công Trình (Thi công)
        </button>
        <button 
          onClick={() => setActiveTab('norms')}
          style={{ 
            padding: '0.75rem 1.5rem', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500,
            borderBottom: activeTab === 'norms' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'norms' ? 'var(--color-primary)' : 'var(--color-text-main)'
          }}
        >
          Cấu Hình Định Mức
        </button>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '2rem' }}>Đang tải dữ liệu...</div>}

      {!loading && activeTab === 'categories' && (
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
          <div className="card" style={{ padding: '1.5rem', flex: 1 }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>{editingCategory ? 'Sửa Danh Mục' : 'Thêm Danh Mục Mới'}</h2>
            <form onSubmit={editingCategory ? handleUpdateCategory : handleAddCategory} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Tên danh mục <span style={{ color: 'red' }}>*</span></label>
                <input 
                  type="text" className="input-field" required
                  placeholder="Vd: Tấm thạch cao Vĩnh Tường"
                  value={editingCategory ? editingCategory.name : newCatName} 
                  onChange={e => editingCategory ? setEditingCategory({...editingCategory, name: e.target.value}) : setNewCatName(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Mô tả</label>
                <input 
                  type="text" className="input-field"
                  placeholder="Mô tả ngắn gọn (không bắt buộc)"
                  value={editingCategory ? (editingCategory.description || '') : newCatDesc} 
                  onChange={e => editingCategory ? setEditingCategory({...editingCategory, description: e.target.value}) : setNewCatDesc(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  {editingCategory ? <><Save size={18} /> Cập Nhật</> : <><PlusCircle size={18} /> Thêm Danh Mục</>}
                </button>
                {editingCategory && (
                  <button type="button" className="btn btn-outline" onClick={() => setEditingCategory(null)} style={{ padding: '0.5rem' }}>
                    <X size={18} />
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="card" style={{ padding: '1.5rem', flex: 2 }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Danh Sách Danh Mục Hiện Có</h2>
            {categories.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>Chưa có danh mục nào.</p>
            ) : (
              <table className="table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Tên Danh Mục</th>
                    <th style={{ textAlign: 'left', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Mô Tả</th>
                    <th style={{ textAlign: 'center', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Thao Tác</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map(c => (
                    <tr key={c.categoryId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '1rem', fontWeight: 500 }}>{c.name}</td>
                      <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>{c.description || '-'}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <button onClick={() => setEditingCategory(c)} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', marginRight: '1rem' }}>
                          <Edit size={18} />
                        </button>
                        <button onClick={() => handleDeleteCategory(c.categoryId)} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}>
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {!loading && activeTab === 'constructionTypes' && (
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
          <div className="card" style={{ padding: '1.5rem', flex: 1 }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>{editingType ? 'Sửa Loại Công Trình' : 'Thêm Loại Công Trình'}</h2>
            <form onSubmit={editingType ? handleUpdateType : handleAddType} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Tên loại <span style={{ color: 'red' }}>*</span></label>
                <input 
                  type="text" className="input-field" required
                  placeholder="Vd: Trần thạch cao chìm"
                  value={editingType ? editingType.name : newTypeName} 
                  onChange={e => editingType ? setEditingType({...editingType, name: e.target.value}) : setNewTypeName(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Mô tả</label>
                <input 
                  type="text" className="input-field"
                  placeholder="Mô tả ngắn gọn"
                  value={editingType ? (editingType.description || '') : newTypeDesc} 
                  onChange={e => editingType ? setEditingType({...editingType, description: e.target.value}) : setNewTypeDesc(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  {editingType ? <><Save size={18} /> Cập Nhật</> : <><PlusCircle size={18} /> Thêm Loại</>}
                </button>
                {editingType && (
                  <button type="button" className="btn btn-outline" onClick={() => setEditingType(null)} style={{ padding: '0.5rem' }}>
                    <X size={18} />
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="card" style={{ padding: '1.5rem', flex: 2 }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Danh Sách Loại Công Trình Hiện Có</h2>
            {constructionTypes.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>Chưa có dữ liệu.</p>
            ) : (
              <table className="table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Loại Công Trình</th>
                    <th style={{ textAlign: 'left', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Mô Tả</th>
                    <th style={{ textAlign: 'center', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Thao Tác</th>
                  </tr>
                </thead>
                <tbody>
                  {constructionTypes.map(t => (
                    <tr key={t.typeId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '1rem', fontWeight: 500 }}>{t.name}</td>
                      <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>{t.description || '-'}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <button onClick={() => setEditingType(t)} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', marginRight: '1rem' }}>
                          <Edit size={18} />
                        </button>
                        <button onClick={() => handleDeleteType(t.typeId)} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}>
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {!loading && activeTab === 'norms' && (
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
          <div className="card" style={{ padding: '1.5rem', flex: 1 }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Thêm Định Mức</h2>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Chọn Loại Công Trình</label>
              <select 
                className="input-field"
                value={selectedTypeForNorm} 
                onChange={e => setSelectedTypeForNorm(e.target.value)}
              >
                <option value="">-- Chọn Loại Công Trình --</option>
                {constructionTypes.map(c => <option key={c.typeId} value={c.typeId}>{c.name}</option>)}
              </select>
            </div>

            {selectedTypeForNorm && (
              <form onSubmit={handleAddNorm} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Danh mục vật tư <span style={{ color: 'red' }}>*</span></label>
                  <select 
                    className="input-field" required
                    value={newNormCategory} onChange={e => setNewNormCategory(e.target.value)}
                  >
                    <option value="">-- Chọn Danh Mục --</option>
                    {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Hệ số tiêu hao (trên 1 m²) <span style={{ color: 'red' }}>*</span></label>
                  <input 
                    type="number" step="0.0001" className="input-field" required
                    placeholder="VD: 0.35 (Tấm/m2) hoặc 0.8 (m/m2)"
                    value={newNormCoefficient} onChange={e => setNewNormCoefficient(e.target.value)}
                  />
                  <small style={{ color: 'var(--color-text-muted)', display: 'block', marginTop: '0.25rem' }}>Số lượng dự toán = Diện tích * Hệ số này</small>
                </div>
                <button type="submit" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <PlusCircle size={18} /> Thêm Định Mức
                </button>
              </form>
            )}
          </div>

          <div className="card" style={{ padding: '1.5rem', flex: 2 }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
              Danh Sách Định Mức {selectedTypeForNorm ? `(${constructionTypes.find(t => t.typeId === selectedTypeForNorm)?.name})` : ''}
            </h2>
            {!selectedTypeForNorm ? (
              <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>Vui lòng chọn loại công trình ở bên trái.</p>
            ) : norms.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>Chưa có cấu hình định mức cho loại công trình này.</p>
            ) : (
              <table className="table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Danh Mục Vật Tư</th>
                    <th style={{ textAlign: 'center', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Hệ Số (Qty/m²)</th>
                    <th style={{ textAlign: 'center', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Thao Tác</th>
                  </tr>
                </thead>
                <tbody>
                  {norms.map(n => (
                    <tr key={n.normId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '1rem', fontWeight: 500 }}>{n.categoryName}</td>
                      <td style={{ padding: '1rem', textAlign: 'center', color: 'var(--color-primary)', fontWeight: 'bold' }}>{n.coefficient}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <button onClick={() => handleDeleteNorm(n.normId)} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}>
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventoryPage;
