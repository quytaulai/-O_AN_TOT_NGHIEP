import React, { useState, useEffect } from 'react';
import { Calculator } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const ContractorCalculatorPage = () => {
  const [area, setArea] = useState('');
  const [laborCost, setLaborCost] = useState('');
  const [quotedPrice, setQuotedPrice] = useState('');
  
  const [constructionTypes, setConstructionTypes] = useState([]);
  const [selectedType, setSelectedType] = useState('');
  
  const [inventory, setInventory] = useState([]);
  const [norms, setNorms] = useState([]);
  
  const [calculatedItems, setCalculatedItems] = useState([]); // [{ categoryId, categoryName, requiredQty, selectedMaterialId, materialPrice }]
  
  const [isCalculated, setIsCalculated] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [typesRes, invRes] = await Promise.all([
        api.get('/public/construction-types'),
        api.get('/contractor/inventory/materials')
      ]);
      setConstructionTypes(typesRes.data || []);
      setInventory(invRes.data || []);
    } catch (error) {
      toast.error('Lỗi tải dữ liệu ban đầu');
    }
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    const a = parseFloat(area);
    if (!a || a <= 0 || !selectedType) {
      toast.error('Vui lòng nhập diện tích và chọn loại thi công');
      return;
    }

    try {
      // Tải công thức định mức cho Loại hình này
      const res = await api.get(`/public/construction-types/${selectedType}/norms`);
      const fetchedNorms = res.data || [];
      
      if (fetchedNorms.length === 0) {
        toast.error('Admin chưa cấu hình định mức cho loại công trình này.');
        return;
      }

      // Xây dựng mảng tính toán ban đầu
      const initialCalc = fetchedNorms.map(norm => {
        const requiredQty = Math.ceil(a * norm.coefficient); // Tự động làm tròn lên hoặc dùng công thức phức tạp hơn tùy ý
        
        // Tìm các vật tư trong kho thuộc Category này
        const availableMaterials = inventory.filter(m => m.categoryId === norm.categoryId);
        
        // Mặc định chọn vật tư đầu tiên (nếu có)
        const defaultMaterial = availableMaterials.length > 0 ? availableMaterials[0] : null;

        return {
          categoryId: norm.categoryId,
          categoryName: norm.categoryName,
          requiredQty: requiredQty,
          availableMaterials: availableMaterials,
          selectedMaterialId: defaultMaterial ? defaultMaterial.materialId : '',
          materialPrice: defaultMaterial ? defaultMaterial.unitPrice : 0,
        };
      });

      setCalculatedItems(initialCalc);
      setIsCalculated(true);
      toast.success('Dự toán thành công');
    } catch (error) {
      toast.error('Lỗi tính toán định mức');
    }
  };

  const handleMaterialChange = (index, materialId) => {
    const newItems = [...calculatedItems];
    const material = newItems[index].availableMaterials.find(m => m.materialId === materialId);
    
    newItems[index].selectedMaterialId = materialId;
    newItems[index].materialPrice = material ? material.unitPrice : 0;
    
    setCalculatedItems(newItems);
  };

  // Tổng hợp chi phí
  const totalMaterialCost = calculatedItems.reduce((acc, item) => acc + (item.requiredQty * item.materialPrice), 0);
  const totalLaborCost = parseFloat(area || 0) * parseFloat(laborCost || 0);
  const totalEstimatedCost = totalMaterialCost + totalLaborCost;
  const totalRevenue = parseFloat(area || 0) * parseFloat(quotedPrice || 0);
  const estimatedProfit = totalRevenue - totalEstimatedCost;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
        <Calculator size={32} color="var(--color-primary)" />
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600 }}>Dự Toán Lãi Lỗ Vật Tư (Dựa trên Kho)</h1>
      </div>

      <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <p style={{ marginBottom: '1.5rem', color: 'var(--color-text-muted)' }}>
          Hệ thống sẽ lấy công thức chuẩn do Admin cài đặt, tính ra khối lượng và nhân với giá tiền thực tế của vật tư trong Kho của bạn.
        </p>
        
        <form onSubmit={handleCalculate} style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Loại hình thi công</label>
            <select 
              className="input-field" required
              value={selectedType} onChange={e => setSelectedType(e.target.value)}
            >
              <option value="">-- Chọn Loại --</option>
              {constructionTypes.map(c => <option key={c.typeId} value={c.typeId}>{c.name}</option>)}
            </select>
          </div>

          <div style={{ flex: '1 1 150px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Diện tích (m²)</label>
            <input 
              type="number" className="input-field" required min="1" step="0.1"
              placeholder="VD: 50"
              value={area} onChange={e => setArea(e.target.value)}
            />
          </div>

          <div style={{ flex: '1 1 150px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Giá công thợ/m²</label>
            <input 
              type="number" className="input-field" required min="0"
              placeholder="VD: 40000"
              value={laborCost} onChange={e => setLaborCost(e.target.value)}
            />
          </div>

          <div style={{ flex: '1 1 150px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Giá báo khách/m²</label>
            <input 
              type="number" className="input-field" required min="0"
              placeholder="VD: 180000"
              value={quotedPrice} onChange={e => setQuotedPrice(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
            Bắt đầu tính toán
          </button>
        </form>
      </div>

      {isCalculated && (
        <div className="card animate-fade-in" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>
            Danh Sách Vật Tư Cần Cho {area} m² ({constructionTypes.find(t=>t.typeId === selectedType)?.name})
          </h2>
          
          <table className="table" style={{ width: '100%', marginBottom: '2rem' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Yêu cầu từ Admin</th>
                <th style={{ textAlign: 'center', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Số lượng cần</th>
                <th style={{ textAlign: 'left', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Chọn vật tư trong kho (để lấy giá)</th>
                <th style={{ textAlign: 'right', padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Thành tiền (Vật tư)</th>
              </tr>
            </thead>
            <tbody>
              {calculatedItems.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '1rem', fontWeight: 500 }}>{item.categoryName}</td>
                  <td style={{ padding: '1rem', textAlign: 'center', color: 'var(--color-primary)', fontWeight: 600 }}>{item.requiredQty}</td>
                  <td style={{ padding: '1rem' }}>
                    {item.availableMaterials.length === 0 ? (
                      <span style={{ color: 'var(--color-danger)', fontSize: '0.9rem' }}>Kho của bạn chưa có loại vật tư này!</span>
                    ) : (
                      <select 
                        className="input-field" 
                        style={{ padding: '0.4rem', fontSize: '0.9rem' }}
                        value={item.selectedMaterialId}
                        onChange={e => handleMaterialChange(idx, e.target.value)}
                      >
                        <option value="">-- Chọn vật tư kho --</option>
                        {item.availableMaterials.map(m => (
                          <option key={m.materialId} value={m.materialId}>
                            {m.name} - Giá: {m.unitPrice.toLocaleString('vi-VN')} đ
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600 }}>
                    {(item.requiredQty * item.materialPrice).toLocaleString('vi-VN')} đ
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ 
            background: 'var(--color-background)', 
            padding: '1.5rem', 
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)'
          }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>Bảng Tổng Hợp Lãi Lỗ Dự Kiến</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px dashed var(--color-border)' }}>
                <span>Tiền vật tư:</span>
                <span style={{ fontWeight: 600 }}>{totalMaterialCost.toLocaleString('vi-VN')} đ</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px dashed var(--color-border)' }}>
                <span>Doanh thu (Báo khách):</span>
                <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{totalRevenue.toLocaleString('vi-VN')} đ</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px dashed var(--color-border)' }}>
                <span>Tiền nhân công:</span>
                <span style={{ fontWeight: 600 }}>{totalLaborCost.toLocaleString('vi-VN')} đ</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px dashed var(--color-border)' }}>
                <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>Tiền lời dự kiến:</span>
                <span style={{ 
                  fontWeight: 800, fontSize: '1.2rem', 
                  color: estimatedProfit >= 0 ? 'var(--color-success)' : 'var(--color-danger)' 
                }}>
                  {estimatedProfit.toLocaleString('vi-VN')} đ
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', gridColumn: '1 / span 2', background: 'white', padding: '1rem', borderRadius: '4px', marginTop: '0.5rem' }}>
                <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>TỔNG CHI PHÍ THI CÔNG:</span>
                <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--color-danger)' }}>{totalEstimatedCost.toLocaleString('vi-VN')} đ</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractorCalculatorPage;
