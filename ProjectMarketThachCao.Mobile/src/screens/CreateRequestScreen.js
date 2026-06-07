import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Platform, StatusBar, Modal, FlatList } from 'react-native';
import api from '../services/api';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft } from 'lucide-react-native';

export default function CreateRequestScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [provinceCode, setProvinceCode] = useState('');
  const [budget, setBudget] = useState('');
  const [area, setArea] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [provinces, setProvinces] = useState([]);
  const [showProvinceModal, setShowProvinceModal] = useState(false);
  const [selectedProvinceName, setSelectedProvinceName] = useState('');

  const navigation = useNavigation();

  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const response = await api.get('/location/provinces');
        setProvinces(response.data || []);
      } catch (error) {
        console.error('Lỗi lấy danh sách tỉnh thành:', error);
      }
    };
    fetchProvinces();
  }, []);

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tiêu đề và mô tả dự án.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title,
        description,
        provinceCode: provinceCode || null,
        budget: budget ? parseFloat(budget) : null,
        area: area ? parseFloat(area) : null
      };

      await api.post('/marketplace/requests', payload);
      Alert.alert('Thành công', 'Dự án của bạn đã được đăng lên Chợ Thầu.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Create request error:', error);
      Alert.alert('Lỗi', 'Không thể đăng dự án. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Đăng Dự Án Mới</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Tiêu đề dự án *</Text>
          <TextInput
            style={styles.input}
            placeholder="VD: Cần làm trần thạch cao phòng khách 30m2"
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Mô tả chi tiết *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Mô tả rõ yêu cầu thi công, tình trạng mặt bằng..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Tỉnh/Thành phố thi công</Text>
          <TouchableOpacity 
            style={[styles.input, { justifyContent: 'center' }]} 
            onPress={() => setShowProvinceModal(true)}
          >
            <Text style={{ color: selectedProvinceName ? '#0f172a' : '#94a3b8' }}>
              {selectedProvinceName || 'Bấm để chọn Tỉnh/Thành phố...'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.label}>Diện tích (m²)</Text>
            <TextInput
              style={styles.input}
              placeholder="VD: 50"
              value={area}
              onChangeText={setArea}
              keyboardType="numeric"
            />
          </View>
          <View style={[styles.formGroup, { flex: 1 }]}>
            <Text style={styles.label}>Ngân sách dự kiến</Text>
            <TextInput
              style={styles.input}
              placeholder="VD: 5000000"
              value={budget}
              onChangeText={setBudget}
              keyboardType="numeric"
            />
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]} 
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>Đăng Dự Án Ngay</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Modal Chọn Tỉnh/Thành */}
      <Modal visible={showProvinceModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chọn Tỉnh/Thành phố</Text>
              <TouchableOpacity onPress={() => setShowProvinceModal(false)}>
                <Text style={styles.modalCloseBtn}>Đóng</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={provinces}
              keyExtractor={(item) => item.provinceCode}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.provinceItem}
                  onPress={() => {
                    setProvinceCode(item.provinceCode);
                    setSelectedProvinceName(item.provinceName);
                    setShowProvinceModal(false);
                  }}
                >
                  <Text style={styles.provinceItemText}>{item.provinceName}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 15, 
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 15 : 45,
    backgroundColor: '#fff', 
    borderBottomWidth: 1, 
    borderBottomColor: '#e2e8f0' 
  },
  backBtn: { padding: 5, marginRight: 10 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#0f172a' },
  content: { padding: 15 },
  formGroup: { marginBottom: 20 },
  row: { flexDirection: 'row' },
  label: { fontSize: 14, fontWeight: '600', color: '#334155', marginBottom: 8 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, paddingHorizontal: 15, paddingVertical: 12, fontSize: 15, color: '#0f172a' },
  textArea: { height: 100 },
  submitBtn: { backgroundColor: '#2563eb', borderRadius: 8, paddingVertical: 15, alignItems: 'center', marginTop: 10 },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, height: '70%', paddingBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#0f172a' },
  modalCloseBtn: { fontSize: 16, color: '#2563eb', fontWeight: 'bold' },
  provinceItem: { paddingVertical: 15, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  provinceItemText: { fontSize: 16, color: '#334155' }
});
