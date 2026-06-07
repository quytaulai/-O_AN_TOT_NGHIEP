import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput, Platform, StatusBar } from 'react-native';
import { ArrowLeft, Clock, CheckCircle, ListTodo, FileText, Image as ImageIcon, Send, Upload, DollarSign, ShieldAlert, BadgeCheck } from 'lucide-react-native';
import api from '../services/api';
import { decodeJWT } from '../utils/jwt';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProjectDetailScreen({ route, navigation }) {
  const { projectId } = route.params;
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);

  // Modal Thêm Nhật Ký (Dành cho Thầu)
  const [showLogModal, setShowLogModal] = useState(false);
  const [logContent, setLogContent] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [addingLog, setAddingLog] = useState(false);

  useEffect(() => {
    fetchProjectDetail();
    getUserRole();
  }, []);

  const getUserRole = async () => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      const payload = decodeJWT(token);
      setRole(payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role);
    }
  };

  const fetchProjectDetail = async () => {
    try {
      const response = await api.get(`/projects/${projectId}`);
      const projData = response.data;
      
      // Fetch contract details to get contract status
      try {
        const contractRes = await api.get(`/project-management/contracts/${projData.contractId}`);
        projData.contract = contractRes.data;
      } catch (err) {
        console.error('Failed to fetch contract for project');
      }
      
      setProject(projData);
    } catch (error) {
      console.error('Failed to fetch project detail:', error);
      Alert.alert('Lỗi', 'Không thể lấy thông tin dự án.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 1: return 'Mới';
      case 2: return 'Đang thực hiện';
      case 3: return 'Hoàn thành';
      case 4: return 'Đã hủy';
      default: return 'Không rõ';
    }
  };

  const getTaskStatusColor = (status) => {
    switch (status) {
      case 1: return '#94a3b8'; // Pending
      case 2: return '#f59e0b'; // InProgress
      case 3: return '#10b981'; // Completed
      default: return '#94a3b8';
    }
  };

  const handleUpdateTaskStatus = async (taskId, currentStatus) => {
    if (role !== 'Contractor') return;
    
    // Tạm thời cho phép click để tự đổi trạng thái vòng tròn: Pending -> InProgress -> Completed
    const nextStatus = currentStatus === 1 ? 2 : currentStatus === 2 ? 3 : 1;
    
    try {
      await api.put(`/projects/${projectId}/tasks/${taskId}/status`, nextStatus, {
        headers: { 'Content-Type': 'application/json' }
      });
      fetchProjectDetail(); // Refresh list
    } catch (error) {
      console.error('Lỗi cập nhật task:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật trạng thái công việc.');
    }
  };

  const handleAddLog = async () => {
    if (!logContent.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập nội dung nhật ký.');
      return;
    }
    setAddingLog(true);
    try {
      let finalDescription = logContent;
      if (selectedTaskId && project?.tasks) {
        const t = project.tasks.find(x => x.taskId === selectedTaskId);
        if (t) {
          finalDescription = `[Hạng mục: ${t.customTaskName || t.templateName}] ${logContent}`;
        }
      }

      await api.post(`/projects/${projectId}/logs`, {
        description: finalDescription
      });
      setShowLogModal(false);
      setLogContent('');
      setSelectedTaskId('');
      fetchProjectDetail();
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể thêm nhật ký thi công.');
    } finally {
      setAddingLog(false);
    }
  };

  const handleSignAndDeposit = () => {
    Alert.alert(
      "Ký Hợp Đồng & Đặt Cọc",
      "Hệ thống sẽ tiến hành ký hợp đồng và trích xuất tiền từ Ví của bạn để đặt cọc (40% giá trị hợp đồng). Quá trình này sẽ đóng băng số tiền trong hệ thống.",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xác nhận",
          onPress: async () => {
            setLoading(true);
            try {
              // 1. Ký hợp đồng
              await api.put(`/project-management/contracts/${project.contractId}/sign`);
              
              // 2. Tìm đợt cọc đầu tiên (ScheduleId)
              const depositSchedule = project.schedules?.find(s => s.status === 0 && s.amount > 0);
              
              if (depositSchedule) {
                // 3. Gọi API Escrow Deposit
                await api.post('/escrow/deposit', {
                  projectId: project.projectId,
                  scheduleId: depositSchedule.scheduleId,
                  amount: depositSchedule.amount,
                  paymentMethod: 'WALLET'
                });
                Alert.alert('Thành công', 'Đã ký hợp đồng và đặt cọc thành công!');
              } else {
                Alert.alert('Thành công', 'Đã ký hợp đồng.');
              }
              fetchProjectDetail();
            } catch (error) {
              Alert.alert('Lỗi', error.response?.data || 'Số dư không đủ hoặc có lỗi xảy ra.');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleRequestDisbursement = (scheduleId) => {
    Alert.alert("Yêu cầu Giải Ngân", "Bạn muốn yêu cầu khách hàng duyệt giải ngân cho đợt này?", [
      { text: "Hủy", style: "cancel" },
      { text: "Đồng ý", onPress: async () => {
          try {
            await api.post(`/escrow/request-disbursement/${scheduleId}`);
            Alert.alert("Thành công", "Đã gửi yêu cầu giải ngân.");
            fetchProjectDetail();
          } catch (e) {
            Alert.alert("Lỗi", "Không thể gửi yêu cầu giải ngân.");
          }
        }
      }
    ]);
  };

  const handleApproveDisbursement = (scheduleId) => {
    Alert.alert("Duyệt Giải Ngân", "Xác nhận giải ngân cho thợ? Tiền sẽ được chuyển ngay lập tức.", [
      { text: "Hủy", style: "cancel" },
      { text: "Đồng ý", onPress: async () => {
          try {
            await api.post(`/escrow/release-by-schedule/${scheduleId}`);
            Alert.alert("Thành công", "Đã giải ngân thành công.");
            fetchProjectDetail();
          } catch (e) {
            Alert.alert("Lỗi", "Không thể giải ngân.");
          }
        }
      }
    ]);
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!project) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.errorText}>Dự án không tồn tại</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonInline}>
          <Text style={styles.backButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft color="#fff" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi Tiết Dự Án</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Warning / Actions Banner */}
        {role === 'Customer' && project.contract?.status === 1 && (
          <View style={styles.warningBanner}>
            <ShieldAlert size={24} color="#b45309" />
            <View style={styles.warningContent}>
              <Text style={styles.warningTitle}>Chờ Ký Hợp Đồng & Đặt Cọc</Text>
              <Text style={styles.warningDesc}>Dự án đã được lên hợp đồng. Bạn cần ký và đặt cọc để thợ bắt đầu thi công.</Text>
            </View>
            <TouchableOpacity style={styles.warningActionBtn} onPress={handleSignAndDeposit}>
              <Text style={styles.warningActionText}>Ký & Đặt Cọc</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Project Summary */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.projectTitle}>Dự án Thi Công</Text>
            <View style={[styles.statusBadge, { backgroundColor: project.status === 3 ? '#d1fae5' : '#dbeafe' }]}>
              <Text style={[styles.statusText, { color: project.status === 3 ? '#059669' : '#2563eb' }]}>
                {getStatusText(project.status)}
              </Text>
            </View>
          </View>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Tiến độ tổng thể</Text>
              <Text style={styles.progressValue}>{project.progressPercent}%</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${project.progressPercent}%` }]} />
            </View>
          </View>

          <View style={styles.infoRow}>
            <Clock size={16} color="#64748b" />
            <Text style={styles.infoText}>Bắt đầu: {new Date(project.startDate).toLocaleDateString('vi-VN')}</Text>
          </View>
          <View style={styles.infoRow}>
            <CheckCircle size={16} color="#64748b" />
            <Text style={styles.infoText}>Dự kiến xong: {new Date(project.endDate).toLocaleDateString('vi-VN')}</Text>
          </View>
        </View>

        {/* Tasks Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ListTodo size={20} color="#334155" />
            <Text style={styles.sectionTitle}>Hạng Mục Thi Công</Text>
          </View>
          {project.tasks && project.tasks.length > 0 ? (
            project.tasks.map((task) => (
              <TouchableOpacity 
                key={task.taskId} 
                style={styles.taskItem}
                onPress={() => handleUpdateTaskStatus(task.taskId, task.status)}
                disabled={role !== 'Contractor'}
              >
                <View style={[styles.taskStatusDot, { backgroundColor: getTaskStatusColor(task.status) }]} />
                <View style={styles.taskInfo}>
                  <Text style={styles.taskName}>{task.templateName || task.customTaskName}</Text>
                  <Text style={styles.taskDate}>
                    {new Date(task.startDate).toLocaleDateString('vi-VN')} - {new Date(task.endDate).toLocaleDateString('vi-VN')}
                  </Text>
                </View>
                {task.status === 3 && <CheckCircle size={20} color="#10b981" />}
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>Chưa có hạng mục công việc nào.</Text>
          )}
        </View>

        {/* Payment Schedules Section */}
        {project.schedules && project.schedules.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <DollarSign size={20} color="#334155" />
              <Text style={styles.sectionTitle}>Tiến Độ Thanh Toán (Giải Ngân)</Text>
            </View>
            {project.schedules.map((schedule, index) => (
              <View key={schedule.scheduleId} style={styles.scheduleItem}>
                <View style={styles.scheduleInfo}>
                  <Text style={styles.schedulePhase}>{schedule.phaseName}</Text>
                  <Text style={styles.scheduleAmount}>{new Intl.NumberFormat('vi-VN').format(schedule.amount)} VNĐ</Text>
                  <View style={styles.scheduleStatusBadge}>
                    <Text style={styles.scheduleStatusText}>
                      {schedule.status === 0 ? 'Chưa thanh toán' : 
                       schedule.status === 1 || schedule.status === 2 ? 'Đang tạm giữ (Escrow)' : 
                       schedule.status === 3 ? 'Thợ đang yêu cầu' : 'Đã giải ngân cho thợ'}
                    </Text>
                  </View>
                </View>
                
                {role === 'Contractor' && schedule.status === 1 && (
                  <TouchableOpacity 
                    style={[
                      styles.scheduleBtn, 
                      // Mốc 1 (Cọc): Yêu cầu tiến độ >= 50%. Mốc 2 (Cuối): Yêu cầu tiến độ 100%.
                      (index === 0 && project.progressPercent < 50) || (index === 1 && project.progressPercent < 100) 
                        ? { backgroundColor: '#cbd5e1' } : {}
                    ]} 
                    onPress={() => {
                      if (index === 0 && project.progressPercent < 50) {
                        Alert.alert('Chưa đủ điều kiện', 'Cần đạt 50% tiến độ dự án để giải ngân cọc.');
                        return;
                      }
                      if (index === 1 && project.progressPercent < 100) {
                        Alert.alert('Chưa đủ điều kiện', 'Cần hoàn thành 100% tiến độ dự án để giải ngân đợt cuối.');
                        return;
                      }
                      handleRequestDisbursement(schedule.scheduleId);
                    }}
                  >
                    <Text style={styles.scheduleBtnText}>Yêu Cầu Giải Ngân</Text>
                  </TouchableOpacity>
                )}

                {role === 'Customer' && schedule.status === 3 && (
                  <TouchableOpacity style={[styles.scheduleBtn, { backgroundColor: '#10b981' }]} onPress={() => handleApproveDisbursement(schedule.scheduleId)}>
                    <Text style={styles.scheduleBtnText}>Duyệt Giải Ngân</Text>
                  </TouchableOpacity>
                )}
                
                {schedule.status === 99 && <BadgeCheck size={28} color="#10b981" />}
              </View>
            ))}
          </View>
        )}

        {/* Logs Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <FileText size={20} color="#334155" />
            <Text style={styles.sectionTitle}>Nhật Ký Công Trình</Text>
          </View>
          
          {role === 'Contractor' && (
            <TouchableOpacity style={styles.addLogBtn} onPress={() => setShowLogModal(true)}>
              <Text style={styles.addLogBtnText}>+ Thêm nhật ký thi công</Text>
            </TouchableOpacity>
          )}

          {project.logs && project.logs.length > 0 ? (
            project.logs.map((log) => (
              <View key={log.logId} style={styles.logItem}>
                <View style={styles.logHeader}>
                  <Clock size={14} color="#94a3b8" />
                  <Text style={styles.logDate}>{new Date(log.createdAt).toLocaleString('vi-VN')}</Text>
                </View>
                <Text style={styles.logContent}>{log.description}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>Chưa có nhật ký nào được ghi lại.</Text>
          )}
        </View>
      </ScrollView>

      {/* Add Log Modal */}
      <Modal visible={showLogModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Thêm Nhật Ký Thi Công</Text>
            
            {project?.tasks && project.tasks.length > 0 && (
              <View style={{ marginBottom: 15 }}>
                <Text style={styles.modalLabel}>Chọn Hạng Mục (Tùy chọn):</Text>
                <View style={styles.pickerContainer}>
                  {project.tasks.map(t => (
                    <TouchableOpacity 
                      key={t.taskId} 
                      style={[styles.taskOption, selectedTaskId === t.taskId && styles.taskOptionSelected]}
                      onPress={() => setSelectedTaskId(selectedTaskId === t.taskId ? '' : t.taskId)}
                    >
                      <Text style={[styles.taskOptionText, selectedTaskId === t.taskId && styles.taskOptionTextSelected]}>
                        {t.customTaskName || t.templateName}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <Text style={styles.modalLabel}>Nội dung tiến độ:</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Nhập tiến độ công việc hôm nay..."
              multiline={true}
              numberOfLines={4}
              value={logContent}
              onChangeText={setLogContent}
            />

            <TouchableOpacity style={styles.uploadBtn}>
              <Upload size={20} color="#475569" />
              <Text style={styles.uploadBtnText}>Đính kèm ảnh (Tùy chọn)</Text>
            </TouchableOpacity>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => {
                setShowLogModal(false);
                setSelectedTaskId('');
              }}>
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleAddLog} disabled={addingLog}>
                {addingLog ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalSubmitText}>Gửi Nhật Ký</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: { backgroundColor: '#2563eb', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 15 : 50, paddingBottom: 15, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { padding: 5 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  scrollContent: { padding: 15, paddingBottom: 40 },
  
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 20, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  projectTitle: { fontSize: 18, fontWeight: 'bold', color: '#0f172a' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  
  progressContainer: { marginBottom: 20 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 14, color: '#475569', fontWeight: '500' },
  progressValue: { fontSize: 14, color: '#2563eb', fontWeight: 'bold' },
  progressBarBg: { height: 8, backgroundColor: '#e2e8f0', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#2563eb', borderRadius: 4 },
  
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
  infoText: { fontSize: 14, color: '#475569' },

  section: { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 20, elevation: 2 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, gap: 8 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#0f172a' },
  
  taskItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  taskStatusDot: { width: 12, height: 12, borderRadius: 6, marginRight: 15 },
  taskInfo: { flex: 1 },
  taskName: { fontSize: 15, color: '#334155', fontWeight: '500', marginBottom: 4 },
  taskDate: { fontSize: 12, color: '#94a3b8' },

  addLogBtn: { backgroundColor: '#eff6ff', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 15, borderWidth: 1, borderColor: '#bfdbfe', borderStyle: 'dashed' },
  addLogBtnText: { color: '#2563eb', fontWeight: 'bold', fontSize: 14 },
  
  logItem: { borderLeftWidth: 2, borderLeftColor: '#e2e8f0', paddingLeft: 15, paddingBottom: 20, marginLeft: 6 },
  logHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 5 },
  logDate: { fontSize: 12, color: '#64748b' },
  logContent: { fontSize: 14, color: '#334155', lineHeight: 22 },
  logImagePlaceholder: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', padding: 10, borderRadius: 8, marginTop: 10, gap: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  logImageText: { fontSize: 12, color: '#64748b' },

  emptyText: { textAlign: 'center', color: '#94a3b8', fontStyle: 'italic', marginVertical: 10 },
  errorText: { fontSize: 16, color: '#ef4444', marginBottom: 20 },
  backButtonInline: { backgroundColor: '#2563eb', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  backButtonText: { color: '#fff', fontWeight: 'bold' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#0f172a', marginBottom: 20, textAlign: 'center' },
  modalLabel: { fontSize: 14, fontWeight: 'bold', color: '#334155', marginBottom: 8 },
  pickerContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  taskOption: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#cbd5e1' },
  taskOptionSelected: { backgroundColor: '#eff6ff', borderColor: '#2563eb' },
  taskOptionText: { fontSize: 13, color: '#475569' },
  taskOptionTextSelected: { color: '#2563eb', fontWeight: 'bold' },
  modalInput: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, padding: 15, fontSize: 15, marginBottom: 15, textAlignVertical: 'top' },
  uploadBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#cbd5e1', borderStyle: 'dashed', marginBottom: 20, gap: 10 },
  uploadBtnText: { color: '#475569', fontWeight: '500' },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalCancelBtn: { flex: 1, padding: 15, borderRadius: 12, backgroundColor: '#f1f5f9', alignItems: 'center' },
  modalCancelText: { color: '#64748b', fontWeight: 'bold', fontSize: 16 },
  modalSubmitBtn: { flex: 1, padding: 15, borderRadius: 12, backgroundColor: '#2563eb', alignItems: 'center' },
  modalSubmitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  
  warningBanner: { backgroundColor: '#fef3c7', padding: 15, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#fde68a' },
  warningContent: { marginVertical: 10 },
  warningTitle: { fontSize: 16, fontWeight: 'bold', color: '#b45309', marginBottom: 4 },
  warningDesc: { fontSize: 13, color: '#92400e', lineHeight: 18 },
  warningActionBtn: { backgroundColor: '#d97706', padding: 12, borderRadius: 8, alignItems: 'center' },
  warningActionText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  
  scheduleItem: { backgroundColor: '#f8fafc', padding: 15, borderRadius: 12, marginBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#e2e8f0' },
  scheduleInfo: { flex: 1 },
  schedulePhase: { fontSize: 15, fontWeight: 'bold', color: '#1e293b', marginBottom: 4 },
  scheduleAmount: { fontSize: 14, color: '#10b981', fontWeight: 'bold', marginBottom: 6 },
  scheduleStatusBadge: { backgroundColor: '#e2e8f0', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  scheduleStatusText: { fontSize: 11, color: '#475569', fontWeight: 'bold' },
  scheduleBtn: { backgroundColor: '#2563eb', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginLeft: 10 },
  scheduleBtnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' }
});
