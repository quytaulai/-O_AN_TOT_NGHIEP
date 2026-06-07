import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Package, PlusCircle, Edit, Trash2, ArrowDownCircle, ArrowUpCircle, History } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ContractorInventoryPage = () => {
  const [materials, setMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]); // Cho chức năng xuất theo công trình
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [modalOpen, setModalOpen] = useState(false); // Modal thêm/sửa vật tư
  const [transactionModalOpen, setTransactionModalOpen] = useState(false); // Modal Nhập/Xuất
  const [historyModalOpen, setHistoryModalOpen] = useState(false); // Modal Lịch sử

  const [formData, setFormData] = useState({
    materialId: null,
    categoryId: '',
    name: '',
    unit: '',
    unitPrice: '',
    initialQuantity: 0 // Dùng khi tạo mới
  });

  const [transactionData, setTransactionData] = useState({
    materialId: null,
    materialName: '',
    type: 1, // 1: Nhập, 2: Xuất
    quantity: '',
    unitPrice: '',
    note: '',
    projectId: ''
  });

  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [matRes, catRes, projRes] = await Promise.all([
        api.get('/contractor/inventory/materials'),
        api.get('/contractor/inventory/categories'),
        api.get('/projects?pageSize=100') // Lấy danh sách dự án
      ]);
      setMaterials(matRes.data || []);
      setCategories(catRes.data || []);
      // Chỉ lấy dự án đang thi công (Status = 2)
      setProjects((projRes.data.items || []).filter(p => p.status === 2));
    } catch (error) {
      toast.error('Lỗi tải dữ liệu kho vật tư');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (material = null) => {
    if (material) {
      setFormData({
        materialId: material.materialId,
        categoryId: material.categoryId,
        name: material.name,
        unit: material.unit,
        unitPrice: material.unitPrice,
        initialQuantity: 0
      });
    } else {
      setFormData({
        materialId: null,
        categoryId: categories.length > 0 ? categories[0].categoryId : '',
        name: '',
        unit: '',
        unitPrice: '',
        initialQuantity: 0
      });
    }
    setModalOpen(true);
  };

  const handleOpenTransaction = (material, type) => {
    setTransactionData({
      materialId: material.materialId,
      materialName: material.name,
      type: type, // 1 for Import, 2 for Export
      quantity: '',
      unitPrice: type === 1 ? material.unitPrice : 0, // Nhập thì gợi ý giá, Xuất không cần
      note: '',
      projectId: ''
    });
    setTransactionModalOpen(true);
  };

  const handleOpenHistory = async (materialId) => {
    try {
      const res = await api.get(`/contractor/inventory/materials/${materialId}/transactions`);
      setTransactions(res.data || []);
      setHistoryModalOpen(true);
    } catch (error) {
      toast.error('Lỗi tải lịch sử giao dịch');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.materialId) {
        await api.put(`/contractor/inventory/materials/${formData.materialId}`, {
          categoryId: formData.categoryId,
          name: formData.name,
          unit: formData.unit,
          unitPrice: parseFloat(formData.unitPrice)
        });
        toast.success('Cập nhật vật tư thành công');
      } else {
        await api.post('/contractor/inventory/materials', {
          categoryId: formData.categoryId,
          name: formData.name,
          unit: formData.unit,
          unitPrice: parseFloat(formData.unitPrice),
          initialQuantity: parseFloat(formData.initialQuantity || 0)
        });
        toast.success('Thêm mới vật tư thành công');
      }
      setModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi lưu vật tư');
    }
  };

  const handleTransactionSubmit = async (e) => {
    e.preventDefault();
    try {
      if (transactionData.type === 2 && !transactionData.projectId) {
        toast.error('Vui lòng chọn công trình khi xuất vật tư!');
        return;
      }

      await api.post(`/contractor/inventory/materials/${transactionData.materialId}/transactions`, {
        type: transactionData.type,
        quantity: parseFloat(transactionData.quantity),
        unitPrice: parseFloat(transactionData.unitPrice || 0),
        note: transactionData.note,
        projectId: transactionData.type === 2 ? transactionData.projectId : null
      });
      toast.success(transactionData.type === 1 ? 'Nhập kho thành công' : 'Xuất kho thành công');
      setTransactionModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data || 'Lỗi xử lý giao dịch');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa vật tư này?')) return;
    try {
      await api.delete(`/contractor/inventory/materials/${id}`);
      toast.success('Xóa vật tư thành công');
      fetchData();
    } catch (error) {
      toast.error('Lỗi khi xóa vật tư');
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Đang tải dữ liệu kho...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Package size={32} color="var(--color-primary)" /> Kho Vật Tư
        </h1>
        <button className="btn btn-primary" onClick={() => handleOpenModal()} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PlusCircle size={18} /> Thêm Danh Mục Vật Tư
        </button>
      </div>

      <div className="card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        {materials.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
            Kho vật tư trống. Hãy thêm vật tư.
          </div>
        ) : (
          <table className="table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Tên Vật Tư</th>
                <th style={{ textAlign: 'left', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Danh Mục</th>
                <th style={{ textAlign: 'center', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Đơn Vị</th>
                <th style={{ textAlign: 'right', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Đơn Giá (VNĐ)</th>
                <th style={{ textAlign: 'right', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Tồn Kho</th>
                <th style={{ textAlign: 'center', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Nhập/Xuất</th>
                <th style={{ textAlign: 'center', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Sửa/Xóa</th>
              </tr>
            </thead>
            <tbody>
              {materials.map(m => (
                <tr key={m.materialId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '1rem', fontWeight: 500 }}>{m.name}</td>
                  <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>{m.categoryName}</td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>{m.unit}</td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600 }}>{m.unitPrice?.toLocaleString()}đ</td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600, color: m.quantity > 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                    {m.quantity}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                      <button onClick={() => handleOpenTransaction(m, 1)} title="Nhập Kho" style={{ background: 'none', border: 'none', color: 'var(--color-success)', cursor: 'pointer' }}>
                        <ArrowDownCircle size={20} />
                      </button>
                      <button onClick={() => handleOpenTransaction(m, 2)} title="Xuất Kho" style={{ background: 'none', border: 'none', color: 'var(--color-warning)', cursor: 'pointer' }}>
                        <ArrowUpCircle size={20} />
                      </button>
                      <button onClick={() => handleOpenHistory(m.materialId)} title="Lịch sử" style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}>
                        <History size={20} />
                      </button>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <button onClick={() => handleOpenModal(m)} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', marginRight: '1rem' }}>
                      <Edit size={18} />
                    </button>
                    <button onClick={() => handleDelete(m.materialId)} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}>
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Thêm/Sửa Vật Tư */}
      {modalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>
              {formData.materialId ? 'Cập Nhật Thông Tin Vật Tư' : 'Thêm Vật Tư Mới'}
            </h2>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Tên vật tư <span style={{ color: 'red' }}>*</span></label>
                <input 
                  type="text" className="input-field" required
                  placeholder="Vd: Tấm thạch cao tiêu chuẩn Vĩnh Tường"
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Danh mục <span style={{ color: 'red' }}>*</span></label>
                <select 
                  className="input-field" required
                  value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})}
                >
                  {categories.length === 0 && <option value="">Chưa có danh mục nào</option>}
                  {categories.map(c => (
                    <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Đơn vị tính <span style={{ color: 'red' }}>*</span></label>
                  <input 
                    type="text" className="input-field" required
                    placeholder="Vd: Tấm, Thanh, Kg"
                    value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Đơn giá (VNĐ) <span style={{ color: 'red' }}>*</span></label>
                  <input 
                    type="number" className="input-field" required min="0"
                    placeholder="Vd: 150000"
                    value={formData.unitPrice} onChange={e => setFormData({...formData, unitPrice: e.target.value})}
                  />
                </div>
              </div>

              {!formData.materialId && (
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Số lượng tồn kho ban đầu</label>
                  <input 
                    type="number" className="input-field" min="0" step="0.01"
                    placeholder="Nhập số lượng ban đầu (tùy chọn)"
                    value={formData.initialQuantity} onChange={e => setFormData({...formData, initialQuantity: e.target.value})}
                  />
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary" disabled={categories.length === 0}>
                  {formData.materialId ? 'Lưu Thay Đổi' : 'Thêm Vật Tư'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Nhập/Xuất Kho */}
      {transactionModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', color: transactionData.type === 1 ? 'var(--color-success)' : 'var(--color-warning)' }}>
              {transactionData.type === 1 ? 'Nhập Thêm Vật Tư' : 'Xuất Vật Tư Vào Công Trình'}
            </h2>
            <p style={{ marginBottom: '1.5rem', fontWeight: 600 }}>Vật tư: {transactionData.materialName}</p>

            <form onSubmit={handleTransactionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Số lượng {transactionData.type === 1 ? 'Nhập' : 'Xuất'} <span style={{ color: 'red' }}>*</span></label>
                <input 
                  type="number" className="input-field" required min="0.01" step="0.01"
                  value={transactionData.quantity} onChange={e => setTransactionData({...transactionData, quantity: e.target.value})}
                />
              </div>

              {transactionData.type === 1 && (
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Đơn giá nhập (VNĐ)</label>
                  <input 
                    type="number" className="input-field" min="0"
                    value={transactionData.unitPrice} onChange={e => setTransactionData({...transactionData, unitPrice: e.target.value})}
                  />
                </div>
              )}

              {transactionData.type === 2 && (
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Công trình áp dụng <span style={{ color: 'red' }}>*</span></label>
                  <select 
                    className="input-field" required
                    value={transactionData.projectId} onChange={e => setTransactionData({...transactionData, projectId: e.target.value})}
                  >
                    <option value="">-- Chọn công trình --</option>
                    {projects.map(p => (
                      <option key={p.projectId} value={p.projectId}>Dự án mã: {p.projectId.substring(0,8)}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Ghi chú</label>
                <textarea 
                  className="input-field" rows="3"
                  value={transactionData.note} onChange={e => setTransactionData({...transactionData, note: e.target.value})}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setTransactionModalOpen(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: transactionData.type === 1 ? 'var(--color-success)' : 'var(--color-warning)', borderColor: transactionData.type === 1 ? 'var(--color-success)' : 'var(--color-warning)' }}>
                  Xác Nhận {transactionData.type === 1 ? 'Nhập' : 'Xuất'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Lịch sử Giao Dịch */}
      {historyModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '800px', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Lịch Sử Nhập/Xuất Vật Tư</h2>
            
            {transactions.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>Chưa có giao dịch nào.</p>
            ) : (
              <table className="table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>Ngày</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>Loại</th>
                    <th style={{ textAlign: 'right', padding: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>Số Lượng</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>Công Trình</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>Ghi Chú</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(t => (
                    <tr key={t.transactionId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '0.75rem' }}>{new Date(t.transactionDate).toLocaleString('vi-VN')}</td>
                      <td style={{ padding: '0.75rem', fontWeight: 600, color: t.type === 1 ? 'var(--color-success)' : 'var(--color-warning)' }}>
                        {t.type === 1 ? 'Nhập' : 'Xuất'}
                      </td>
                      <td style={{ padding: '0.75rem', textAlign: 'right' }}>{t.quantity}</td>
                      <td style={{ padding: '0.75rem', color: 'var(--color-text-muted)' }}>{t.projectName || '-'}</td>
                      <td style={{ padding: '0.75rem', color: 'var(--color-text-muted)' }}>{t.note || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button className="btn btn-outline" onClick={() => setHistoryModalOpen(false)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractorInventoryPage;
