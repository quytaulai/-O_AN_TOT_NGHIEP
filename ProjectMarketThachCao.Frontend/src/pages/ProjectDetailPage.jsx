import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { FileText, PlusCircle, CheckCircle2, Clock, Download, MessageSquare, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

const ProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Modals
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showContractModal, setShowContractModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [contractDetail, setContractDetail] = useState(null);
  const [payments, setPayments] = useState([]);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  
  // Forms
  const [taskForm, setTaskForm] = useState({ customTaskName: '', startDate: '', endDate: '' });
  const [logForm, setLogForm] = useState({ description: '' });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [paymentForm, setPaymentForm] = useState({ amount: '', paymentMethod: 'Tiền mặt', transactionNo: '' });
  const [disputeForm, setDisputeForm] = useState({ paymentId: null, reason: '' });

  const fetchProjectData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/projects/${id}`);
      setProject(res.data);
      
      // Auto fetch contract
      if (res.data.contractId) {
        try {
          const contractRes = await api.get(`/projects/contracts/${res.data.contractId}/preview`);
          setContractDetail(contractRes.data);
        } catch (e) {
          console.error("Không thể tải hợp đồng", e);
        }
      }

      // Fetch payments
      try {
        const paymentRes = await api.get(`/finance/projects/${id}/payments`);
        setPayments(paymentRes.data);
      } catch (e) {
        console.error("Không thể tải lịch sử thanh toán", e);
      }

    } catch (error) {
      toast.error('Lỗi tải dữ liệu dự án');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const payload = parseJwt(token);
      if (payload) {
        const roleClaim = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role;
        setUserRole(roleClaim);
      }
    }
    fetchProjectData();
  }, [id]);

  const handleDownloadContract = async () => {
    try {
      toast.loading('Đang tạo PDF...', { id: 'pdf' });
      const res = await api.get(`/projects/contracts/${project.contractId}/export-pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `HopDong_${project.contractId.substring(0, 8)}.pdf`);
      document.body.appendChild(link);
      link.click();
      toast.success('Đã tải xuống Hợp đồng PDF', { id: 'pdf' });
    } catch (error) {
      toast.error('Lỗi tải hợp đồng', { id: 'pdf' });
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      const dummyTemplateId = '00000000-0000-0000-0000-000000000000';
      await api.post(`/projects/${id}/tasks`, { 
        taskTemplateId: '11111111-1111-1111-1111-111111111111',
        customTaskName: taskForm.customTaskName,
        startDate: taskForm.startDate || null,
        endDate: taskForm.endDate || null
      });
      toast.success('Đã thêm công việc');
      setShowTaskModal(false);
      setTaskForm({ customTaskName: '', startDate: '', endDate: '' });
      fetchProjectData();
    } catch (error) {
      toast.error('Lỗi thêm công việc (Cần cấu hình TaskTemplate trong DB)');
    }
  };

  const handleAddLog = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${id}/logs`, { description: logForm.description });
      toast.success('Đã thêm nhật ký thi công');
      setShowLogModal(false);
      setLogForm({ description: '' });
      fetchProjectData();
    } catch (error) {
      toast.error('Lỗi thêm nhật ký');
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await api.put(`/projects/${id}/tasks/${taskId}/status`, { status: newStatus });
      toast.success('Cập nhật trạng thái thành công');
      fetchProjectData();
    } catch (error) {
      toast.error('Lỗi cập nhật trạng thái');
    }
  };

  const handleCompleteProject = async () => {
    if(!window.confirm('Bạn xác nhận dự án đã hoàn thành 100% và đồng ý nghiệm thu?')) return;
    try {
      await api.put(`/projects/${id}/status`, { status: 4 });
      toast.success('Đã nghiệm thu dự án! Hệ thống đã kích hoạt Phiếu Bảo Hành.');
      fetchProjectData();
      setShowReviewModal(true);
    } catch (error) {
      toast.error('Lỗi cập nhật trạng thái dự án');
    }
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/finance/payments`, {
        projectId: id,
        amount: parseFloat(paymentForm.amount),
        paymentMethod: paymentForm.paymentMethod,
        transactionNo: paymentForm.transactionNo
      });
      toast.success('Đã ghi nhận thanh toán thành công!');
      setShowPaymentModal(false);
      setPaymentForm({ amount: '', paymentMethod: 'Tiền mặt', transactionNo: '' });
      fetchProjectData(); // reload to get new payments
    } catch (error) {
      toast.error('Lỗi ghi nhận thanh toán');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/reviews/projects/${id}`, reviewForm);
      toast.success('Cảm ơn bạn đã đánh giá nhà thầu!');
      setShowReviewModal(false);
    } catch (error) {
      toast.error(error.response?.data || 'Có lỗi xảy ra khi gửi đánh giá');
    }
  };

  const handleChatWithPartner = async () => {
    try {
      if (!project) return;
      await api.post('/chat/rooms', {
        requestId: null,
        projectId: project.projectId,
        customerUserId: project.customer.userId,
        contractorUserId: project.contractor.userId
      });
      navigate('/chat');
    } catch (error) {
      toast.error('Lỗi khi tạo/vào phòng chat.');
    }
  };

  const handleRequestDisbursement = async (scheduleId) => {
    try {
      await api.post(`/escrow/request-disbursement/${scheduleId}`);
      toast.success('Đã gửi yêu cầu giải ngân đến khách hàng');
      fetchProjectData();
    } catch (error) {
      toast.error('Lỗi khi yêu cầu giải ngân.');
    }
  };

  const handleEscrowPayment = async (scheduleId, amount, paymentMethod = 'WALLET') => {
    try {
      setSubmitting(true);
      const res = await api.post('/escrow/deposit', {
        projectId: id,
        scheduleId: scheduleId,
        amount: amount,
        paymentMethod: paymentMethod
      });
      if (res.data.paymentUrl) {
        window.location.assign(res.data.paymentUrl);
      } else {
        toast.success('Đã nộp tiền vào hệ thống an toàn (Escrow) thành công!');
        fetchProjectData();
      }
    } catch (error) {
      toast.error(error.response?.data || 'Lỗi khi nộp tiền Escrow.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateProgress = async (newProgress) => {
    try {
      setSubmitting(true);
      await api.put(`/projects/${id}/progress`, { progressPercent: newProgress });
      toast.success('Đã cập nhật tiến độ tổng thể!');
      fetchProjectData();
    } catch (error) {
      toast.error(error.response?.data || 'Lỗi khi cập nhật tiến độ.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReleaseEscrow = async (scheduleId) => {
    try {
      setSubmitting(true);
      await api.post(`/escrow/release-by-schedule/${scheduleId}`);
      toast.success('Giải ngân thành công cho nhà thầu!');
      fetchProjectData();
    } catch (error) {
      toast.error('Lỗi khi giải ngân.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDispute = (scheduleId) => {
    const payment = payments.find(p => p.scheduleId === scheduleId && p.status === 1);
    if (!payment) {
      toast.error('Không tìm thấy giao dịch Escrow hợp lệ để khiếu nại.');
      return;
    }
    setDisputeForm({ paymentId: payment.paymentId, reason: '' });
    setShowDisputeModal(true);
  };

  const handleSubmitDispute = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post('/dispute/raise', {
        paymentId: disputeForm.paymentId,
        reason: disputeForm.reason,
        evidenceUrls: []
      });
      toast.success('Đã gửi yêu cầu khiếu nại. Khoản tiền đã bị khóa.');
      setShowDisputeModal(false);
      fetchProjectData();
    } catch (error) {
      toast.error(error.response?.data || 'Lỗi khi gửi khiếu nại.');
    } finally {
      setSubmitting(false);
    }
  };



  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Đang tải dữ liệu dự án...</div>;
  if (!project) return <div style={{ padding: '2rem', textAlign: 'center' }}>Không tìm thấy dự án!</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={28} color="var(--color-primary)" /> Chi tiết Dự Án Thi Công
        </h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-outline" onClick={handleDownloadContract} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Download size={18} /> Tải PDF Hợp Đồng
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        {/* Left Column: Progress & Details */}
        <div style={{ flex: '1 1 450px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', fontWeight: 600 }}>Tiến độ tổng thể</h3>
            <div style={{ width: '100%', backgroundColor: 'var(--color-border)', height: '20px', borderRadius: '10px', overflow: 'hidden', position: 'relative' }}>
              <div style={{ width: `${project.progressPercent}%`, backgroundColor: 'var(--color-success)', height: '100%', transition: 'width 0.5s ease' }}></div>
            </div>
            
            {userRole === 'Contractor' && project.status !== 4 && (
              <div style={{ marginTop: '1rem' }}>
                <input 
                  type="range" 
                  min="0" max="100" 
                  value={project.progressPercent} 
                  onChange={handleUpdateProgress}
                  style={{ width: '100%', cursor: 'pointer' }}
                />
              </div>
            )}
            <div style={{ marginTop: '0.5rem', textAlign: 'right', fontWeight: 600 }}>{project.progressPercent}% Hoàn thành</div>
            
            {project.status === 4 && (
              <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'rgba(34, 197, 94, 0.1)', color: 'var(--color-success)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={20} /> Dự án đã nghiệm thu và đang trong thời gian bảo hành.
              </div>
            )}

            {userRole === 'Customer' && project.status === 4 && !project.hasReviewed && (
              <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <button className="btn btn-outline" onClick={() => setShowReviewModal(true)}>
                  Đánh giá Nhà Thầu
                </button>
              </div>
            )}
            
            {userRole === 'Customer' && project.status !== 4 && project.progressPercent === 100 && (
              <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <button className="btn btn-success" onClick={handleCompleteProject}>
                  Xác nhận Nghiệm Thu & Kích hoạt Bảo Hành
                </button>
              </div>
            )}
          </div>

          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Danh sách Hạng mục (Tasks)</h3>
              {userRole === 'Contractor' && project.status !== 4 && (
                <button className="btn btn-outline" onClick={() => setShowTaskModal(true)} style={{ padding: '0.3rem 0.8rem', fontSize: '0.9rem' }}>
                  <PlusCircle size={16} /> Thêm hạng mục
                </button>
              )}
            </div>
            
            {project.tasks?.length === 0 ? (
              <div style={{ color: 'var(--color-text-muted)' }}>Chưa có hạng mục công việc nào.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', maxHeight: '300px', overflowY: 'auto' }}>
                {project.tasks?.map(task => (
                  <div key={task.taskId} style={{ padding: '1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 500 }}>{task.customTaskName || task.templateName}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                        {task.startDate ? new Date(task.startDate).toLocaleDateString() : 'N/A'} - {task.endDate ? new Date(task.endDate).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                    <div>
                      {task.status === 2 || task.status === 3 ? (
                        <span className="badge badge-success"><CheckCircle2 size={14}/> Hoàn thành</span>
                      ) : (
                        userRole === 'Contractor' ? (
                          <button className="btn btn-primary" onClick={() => handleUpdateTaskStatus(task.taskId, 2)} style={{ padding: '0.3rem 0.8rem', fontSize: '0.85rem' }}>
                            Đánh dấu Xong
                          </button>
                        ) : (
                          <span className="badge badge-warning"><Clock size={14}/> Đang thi công</span>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ padding: '1.5rem', backgroundColor: '#fff', borderLeft: '4px solid var(--color-success)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Tài chính & Thanh toán tự động (Escrow)</h3>
              {userRole === 'Contractor' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f3f4f6', padding: '0.5rem', borderRadius: '8px' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Cập nhật tiến độ:</span>
                  <select 
                    className="input-field" 
                    style={{ padding: '0.25rem', width: 'auto' }} 
                    value={project.progressPercent} 
                    onChange={(e) => handleUpdateProgress(Number(e.target.value))}
                    disabled={submitting}
                  >
                    {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(val => (
                      <option key={val} value={val}>{val}%</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {(!project.schedules || project.schedules.length === 0) ? (
              <div style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '1rem 0' }}>Chưa có tiến độ thanh toán.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {project.schedules.map((schedule, idx) => {
                  const isDot1 = idx === 0;
                  const isDot2 = idx === 1;

                  return (
                    <div key={schedule.scheduleId} style={{ padding: '1rem', border: '1px solid var(--color-border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: schedule.status === 2 ? 'rgba(34, 197, 94, 0.05)' : 'white' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: '0.3rem' }}>{schedule.phaseName}</div>
                        <div style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{schedule.amount.toLocaleString()} VNĐ</div>
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                        {schedule.status === 0 && <span className="badge badge-warning">Chưa nộp tiền</span>}
                        {schedule.status === 1 && <span className="badge badge-info">Tiền đang giữ (Escrow)</span>}
                        {schedule.status === 2 && <span className="badge badge-success">Đã giải ngân</span>}
                        {schedule.status === 3 && <span className="badge badge-error">Đang Yêu Cầu Giải Ngân</span>}

                        {/* Customer Actions */}
                        {userRole === 'Customer' && (
                          <>
                            {isDot1 && schedule.status === 0 && (
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button className="btn btn-outline" onClick={() => handleEscrowPayment(schedule.scheduleId, schedule.amount, 'WALLET')} disabled={submitting}>
                                  Nộp (Ví nội bộ)
                                </button>
                                <button className="btn btn-primary" onClick={() => handleEscrowPayment(schedule.scheduleId, schedule.amount, 'VNPAY')} disabled={submitting}>
                                  Nộp (VNPay)
                                </button>
                              </div>
                            )}
                            {isDot1 && schedule.status === 3 && (
                              <button className="btn btn-success" onClick={() => handleReleaseEscrow(schedule.scheduleId)} disabled={submitting}>
                                Giải Ngân Đợt 1
                              </button>
                            )}
                            
                            {isDot2 && schedule.status === 0 && (
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button className="btn btn-outline" onClick={() => handleEscrowPayment(schedule.scheduleId, schedule.amount, 'WALLET')} disabled={submitting}>
                                  Nộp Đợt 2 (Ví nội bộ)
                                </button>
                                <button className="btn btn-primary" onClick={() => handleEscrowPayment(schedule.scheduleId, schedule.amount, 'VNPAY')} disabled={submitting}>
                                  Nộp Đợt 2 (VNPay)
                                </button>
                              </div>
                            )}
                            {isDot2 && schedule.status === 1 && (
                              <button className="btn btn-success" onClick={() => handleReleaseEscrow(schedule.scheduleId)} disabled={submitting}>
                                Giải Ngân Đợt 2 (Kết thúc)
                              </button>
                            )}
                            {isDot2 && schedule.status === 3 && (
                              <button className="btn btn-success" onClick={() => handleReleaseEscrow(schedule.scheduleId)} disabled={submitting}>
                                Giải Ngân Đợt 2 (Kết thúc)
                              </button>
                            )}
                            {schedule.status === 1 && (
                              <button className="btn btn-outline" style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }} onClick={() => handleOpenDispute(schedule.scheduleId)} disabled={submitting}>
                                Báo cáo Sự Cố / Khiếu Nại
                              </button>
                            )}
                          </>
                        )}

                        {/* Contractor Actions */}
                        {userRole === 'Contractor' && (
                          <>
                            {isDot1 && schedule.status === 1 && project.progressPercent >= 50 && (
                              <button className="btn btn-outline" onClick={() => handleRequestDisbursement(schedule.scheduleId)}>
                                Yêu Cầu Giải Ngân Đợt 1
                              </button>
                            )}
                            {isDot2 && schedule.status === 1 && project.progressPercent === 100 && (
                              <button className="btn btn-outline" onClick={() => handleRequestDisbursement(schedule.scheduleId)}>
                                Yêu Cầu Giải Ngân Đợt 2
                              </button>
                            )}
                            {schedule.status === 1 && (
                              <button className="btn btn-outline" style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }} onClick={() => handleOpenDispute(schedule.scheduleId)} disabled={submitting}>
                                Khiếu Nại / Yêu cầu Admin can thiệp
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div className="card" style={{ flex: '1 1 200px', padding: '1.5rem', backgroundColor: 'rgba(59, 130, 246, 0.05)' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MessageSquare size={20} /> Kênh Trao Đổi
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
                Trao đổi trực tiếp, gửi ảnh thực tế và thương lượng phát sinh với {userRole === 'Customer' ? 'nhà thầu' : 'khách hàng'}.
              </p>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleChatWithPartner}>
                Vào Phòng Chat
              </button>
            </div>

            <div className="card" style={{ flex: '1 1 200px', padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Nhật ký thi công</h3>
                {userRole === 'Contractor' && project.status !== 4 && (
                  <button className="btn btn-outline" onClick={() => setShowLogModal(true)} style={{ padding: '0.3rem 0.8rem', fontSize: '0.9rem' }}>
                    <PlusCircle size={16} /> Ghi
                  </button>
                )}
              </div>

              {project.logs?.length === 0 ? (
                <div style={{ color: 'var(--color-text-muted)' }}>Chưa có nhật ký.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '200px', overflowY: 'auto' }}>
                  {project.logs?.map(log => (
                    <div key={log.logId} style={{ borderLeft: '2px solid var(--color-primary)', paddingLeft: '1rem' }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem' }}>
                        {new Date(log.createdAt).toLocaleString('vi-VN')}
                      </div>
                      <div style={{ fontSize: '0.95rem' }}>{log.description}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Contract UI */}
        <div style={{ flex: '1 1 450px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '2rem', maxHeight: '800px', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <FileText size={24} color="var(--color-primary)" /> Hợp Đồng Thi Công
            </h3>
            
            {!project?.contractId ? (
              <div style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '3rem 1rem', border: '1px dashed var(--color-border)', borderRadius: '8px' }}>
                <AlertCircle size={32} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                Dự án này hiện chưa có hợp đồng được ký kết.
              </div>
            ) : !contractDetail ? (
              <div style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>
                Đang tải hợp đồng...
              </div>
            ) : (
              <div style={{ padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px', backgroundColor: '#fff', color: '#333', fontFamily: 'Times New Roman, serif', lineHeight: '1.6' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: 0 }}>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h3>
                  <h4 style={{ fontSize: '1rem', fontWeight: 'bold', margin: '0.5rem 0', textDecoration: 'underline' }}>Độc lập - Tự do - Hạnh phúc</h4>
                </div>

                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 'bold', margin: 0 }}>HỢP ĐỒNG THI CÔNG THẠCH CAO</h2>
                  <p style={{ margin: '0.5rem 0' }}>Số: {contractDetail.contractNo}</p>
                  <p style={{ fontStyle: 'italic', fontSize: '0.9rem' }}>Hôm nay, ngày {new Date(contractDetail.signedDate).getDate()} tháng {new Date(contractDetail.signedDate).getMonth() + 1} năm {new Date(contractDetail.signedDate).getFullYear()}</p>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>BÊN A (KHÁCH HÀNG):</h4>
                  <ul style={{ listStyle: 'none', paddingLeft: '1rem', margin: 0, fontSize: '0.95rem' }}>
                    <li>- Ông/Bà: <strong>{contractDetail.customerName}</strong></li>
                    <li>- Điện thoại: {contractDetail.customerPhone || 'Chưa cập nhật'}</li>
                    <li>- Địa chỉ: {contractDetail.customerAddress || 'Chưa cập nhật'}</li>
                  </ul>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>BÊN B (NHÀ THẦU):</h4>
                  <ul style={{ listStyle: 'none', paddingLeft: '1rem', margin: 0, fontSize: '0.95rem' }}>
                    <li>- Đơn vị/Cá nhân: <strong>{contractDetail.contractorName}</strong></li>
                    <li>- Điện thoại: {contractDetail.contractorPhone || 'Chưa cập nhật'}</li>
                  </ul>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>ĐIỀU 1: NỘI DUNG CÔNG VIỆC & GIÁ TRỊ HỢP ĐỒNG</h4>
                  <ul style={{ listStyle: 'none', paddingLeft: '1rem', margin: 0, fontSize: '0.95rem' }}>
                    <li>- Nội dung thi công: <strong>'{contractDetail.projectTitle}'</strong></li>
                    <li>- Diện tích: <strong>{contractDetail.projectArea} m²</strong></li>
                    <li>- Giá trị hợp đồng (tạm tính): <strong>{contractDetail.totalAmount.toLocaleString()} VNĐ</strong></li>
                  </ul>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>ĐIỀU 2: TIẾN ĐỘ THI CÔNG & THANH TOÁN</h4>
                  <ul style={{ listStyle: 'none', paddingLeft: '1rem', margin: 0, fontSize: '0.95rem' }}>
                    <li>- Thanh toán làm các đợt theo Tiến độ Thỏa thuận trên hệ thống.</li>
                  </ul>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <h4 style={{ fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>ĐIỀU 3: ĐIỀU KHOẢN CAM KẾT & BẢO HÀNH</h4>
                  <ul style={{ listStyle: 'none', paddingLeft: '1rem', margin: 0, fontSize: '0.95rem' }}>
                    <li>- Bên B cam kết thi công đúng kỹ thuật, đúng chủng loại vật tư đã thỏa thuận.</li>
                    <li>- Công trình được bảo hành sau khi nghiệm thu hoàn thành.</li>
                  </ul>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '2rem', textAlign: 'center' }}>
                  <div>
                    <h4 style={{ fontWeight: 'bold', margin: 0, fontSize: '0.9rem' }}>ĐẠI DIỆN BÊN A</h4>
                    <p style={{ fontWeight: 'bold', marginTop: '3rem', fontSize: '0.9rem' }}>{contractDetail.customerName}</p>
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 'bold', margin: 0, fontSize: '0.9rem' }}>ĐẠI DIỆN BÊN B</h4>
                    <p style={{ fontWeight: 'bold', marginTop: '3rem', fontSize: '0.9rem' }}>{contractDetail.contractorName}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Thêm hạng mục công việc mới</h2>
            <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Tên hạng mục <span style={{ color: 'red' }}>*</span></label>
                <input type="text" className="input-field" required placeholder="VD: Bắn khung xương tầng 1" value={taskForm.customTaskName} onChange={e => setTaskForm({...taskForm, customTaskName: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem' }}>Ngày bắt đầu</label>
                  <input type="date" className="input-field" value={taskForm.startDate} onChange={e => setTaskForm({...taskForm, startDate: e.target.value})} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem' }}>Ngày kết thúc</label>
                  <input type="date" className="input-field" value={taskForm.endDate} onChange={e => setTaskForm({...taskForm, endDate: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowTaskModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Thêm hạng mục</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Modal */}
      {showLogModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Ghi nhật ký thi công</h2>
            <form onSubmit={handleAddLog} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Nội dung công việc hôm nay <span style={{ color: 'red' }}>*</span></label>
                <textarea className="input-field" rows="4" required placeholder="Hôm nay đã hoàn thành 50m2 trần giật cấp..." value={logForm.description} onChange={e => setLogForm({...logForm, description: e.target.value})} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowLogModal(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary">Lưu nhật ký</button>
            </div>
          </form>
        </div>
      </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
        <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: 'var(--color-success)' }}>💰</span> Ghi nhận thanh toán
          </h2>
          <form onSubmit={handleAddPayment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Số tiền (VNĐ) <span style={{ color: 'red' }}>*</span></label>
              <input type="number" className="input-field" required min="1000" placeholder="VD: 5000000" value={paymentForm.amount} onChange={e => setPaymentForm({...paymentForm, amount: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Phương thức <span style={{ color: 'red' }}>*</span></label>
              <select className="input-field" value={paymentForm.paymentMethod} onChange={e => setPaymentForm({...paymentForm, paymentMethod: e.target.value})}>
                <option value="Tiền mặt">Tiền mặt</option>
                <option value="Chuyển khoản">Chuyển khoản</option>
                <option value="VNPay">VNPay / Ví điện tử</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Mã giao dịch / Ghi chú (Nếu có)</label>
              <input type="text" className="input-field" placeholder="VD: CK Đợt 1..." value={paymentForm.transactionNo} onChange={e => setPaymentForm({...paymentForm, transactionNo: e.target.value})} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowPaymentModal(false)}>Hủy bỏ</button>
              <button type="submit" className="btn btn-success">Lưu thanh toán</button>
            </div>
          </form>
        </div>
      </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Đánh giá Nhà thầu</h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Vui lòng để lại nhận xét để giúp cộng đồng Sàn Thạch Cao tốt hơn.</p>
            <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Đánh giá (Số sao) <span style={{ color: 'red' }}>*</span></label>
                <select className="input-field" value={reviewForm.rating} onChange={e => setReviewForm({...reviewForm, rating: parseInt(e.target.value)})}>
                  <option value={5}>⭐⭐⭐⭐⭐ (5) Tuyệt vời</option>
                  <option value={4}>⭐⭐⭐⭐ (4) Rất tốt</option>
                  <option value={3}>⭐⭐⭐ (3) Bình thường</option>
                  <option value={2}>⭐⭐ (2) Kém</option>
                  <option value={1}>⭐ (1) Rất kém</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Nhận xét chi tiết</label>
                <textarea className="input-field" rows="4" placeholder="Thợ làm cẩn thận, nhiệt tình..." value={reviewForm.comment} onChange={e => setReviewForm({...reviewForm, comment: e.target.value})} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowReviewModal(false)}>Bỏ qua</button>
                <button type="submit" className="btn btn-primary">Gửi đánh giá</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {showDisputeModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--color-danger)' }}>Khiếu Nại / Báo cáo sự cố</h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Khoản tiền Escrow sẽ được khóa lại cho đến khi Ban quản trị (Admin) giải quyết xong tranh chấp.</p>
            <form onSubmit={handleSubmitDispute} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Lý do khiếu nại <span style={{ color: 'red' }}>*</span></label>
                <textarea className="input-field" rows="4" required placeholder="Nhà thầu không làm đúng tiến độ, chất lượng kém..." value={disputeForm.reason} onChange={e => setDisputeForm({...disputeForm, reason: e.target.value})} disabled={submitting} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowDisputeModal(false)} disabled={submitting}>Hủy bỏ</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} disabled={submitting}>Gửi Khiếu Nại</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProjectDetailPage;
