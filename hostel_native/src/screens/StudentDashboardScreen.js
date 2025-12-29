import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    TextInput, RefreshControl, Alert, ActivityIndicator, Modal
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { LeaveService, OtherService } from '../services/api';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LogOut, AlertTriangle, Send, RefreshCw, MessageSquare, Calendar, QrCode, X } from 'lucide-react-native';
import QRCode from 'react-native-qrcode-svg';

export default function StudentDashboardScreen() {
    const { user, logout } = useAuth();

    const [activeTab, setActiveTab] = useState('leaves');
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedPass, setSelectedPass] = useState(null); // For Gate Pass Modal

    const [leaves, setLeaves] = useState([]);
    const [complaints, setComplaints] = useState([]);

    const [leaveForm, setLeaveForm] = useState({
        type: 'home',
        start_date: '',
        end_date: '',
        reason: ''
    });

    const fetchData = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const leavesData = await LeaveService.getLeaves('student', { user_id: user.id });
            if (Array.isArray(leavesData)) setLeaves(leavesData);
            const complaintsData = await OtherService.getComplaints('student', user.id);
            if (Array.isArray(complaintsData)) setComplaints(complaintsData);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [user]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const handleApplyLeave = async () => {
        if (!leaveForm.start_date || !leaveForm.end_date || !leaveForm.reason) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }
        setLoading(true);
        const payload = {
            student_id: user.id,
            student_name: user.name,
            ...leaveForm,
            start_time: '09:00',
            end_time: '18:00'
        };
        const res = await LeaveService.applyLeave(payload);
        setLoading(false);
        if (res.success || res.message) {
            Alert.alert('Success', res.message || 'Leave Applied');
            setLeaveForm({ type: 'home', start_date: '', end_date: '', reason: '' });
            fetchData();
        } else {
            Alert.alert('Error', 'Failed to apply');
        }
    };

    const handleSOS = async () => {
        Alert.alert(
            '🚨 EMERGENCY SOS',
            'Are you sure you want to alert Security?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'YES, HELP ME',
                    style: 'destructive',
                    onPress: async () => {
                        const res = await OtherService.triggerSOS({
                            student_id: user.id,
                            student_name: user.name,
                            room_number: user.room_number || 'Unknown',
                            hostel_block: user.hostel_block || 'Unknown'
                        });
                        Alert.alert(res.success ? 'SOS SENT!' : 'Failed to send SOS');
                    }
                }
            ]
        );
    };

    const renderLeaveItem = (item) => (
        <View key={item.id} style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.type.toUpperCase()}</Text>
                <StatusBadge status={item.status} />
            </View>
            <Text style={styles.dateText}>{item.start_date} → {item.end_date}</Text>
            <Text style={styles.reasonText}>{item.reason}</Text>

            <View style={styles.workflow}>
                <Text style={styles.workflowText}>Current: {item.current_level}</Text>
                {item.actual_out_time && <Text style={styles.logText}>exit: {item.actual_out_time}</Text>}
            </View>

            {item.status === 'Approved' && (
                <TouchableOpacity
                    style={styles.gatePassBtn}
                    onPress={() => setSelectedPass(item)}
                >
                    <QrCode color="#1E3A8A" size={18} />
                    <Text style={styles.gatePassText}>View Gate Pass</Text>
                </TouchableOpacity>
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="light" />

            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>RNGPIT Hostel</Text>
                    <Text style={styles.headerSubtitle}>Welcome, {user?.name}</Text>
                </View>
                <TouchableOpacity onPress={logout} style={styles.iconBtn}>
                    <LogOut color="#fff" size={24} />
                </TouchableOpacity>
            </View>

            <View style={styles.tabs}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'leaves' && styles.activeTab]}
                    onPress={() => setActiveTab('leaves')}
                >
                    <Calendar color={activeTab === 'leaves' ? '#1E3A8A' : '#666'} size={20} />
                    <Text style={[styles.tabText, activeTab === 'leaves' && styles.activeTabText]}>Leaves</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'complaints' && styles.activeTab]}
                    onPress={() => setActiveTab('complaints')}
                >
                    <MessageSquare color={activeTab === 'complaints' ? '#1E3A8A' : '#666'} size={20} />
                    <Text style={[styles.tabText, activeTab === 'complaints' && styles.activeTabText]}>Complaints</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {activeTab === 'leaves' ? (
                    <>
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Apply for Leave</Text>

                            <View style={styles.radioGroup}>
                                {['home', 'outing', 'emergency'].map(type => (
                                    <TouchableOpacity
                                        key={type}
                                        style={[styles.radioBtn, leaveForm.type === type && styles.radioBtnActive]}
                                        onPress={() => setLeaveForm({ ...leaveForm, type })}
                                    >
                                        <Text style={[styles.radioText, leaveForm.type === type && styles.radioTextActive]}>
                                            {type.toUpperCase()}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <View style={styles.row}>
                                <TextInput
                                    style={[styles.input, { flex: 1, marginRight: 8 }]}
                                    placeholder="Start (YYYY-MM-DD)"
                                    value={leaveForm.start_date}
                                    onChangeText={t => setLeaveForm({ ...leaveForm, start_date: t })}
                                />
                                <TextInput
                                    style={[styles.input, { flex: 1 }]}
                                    placeholder="End (YYYY-MM-DD)"
                                    value={leaveForm.end_date}
                                    onChangeText={t => setLeaveForm({ ...leaveForm, end_date: t })}
                                />
                            </View>

                            <TextInput
                                style={[styles.input, { height: 80 }]}
                                placeholder="Reason..."
                                multiline
                                value={leaveForm.reason}
                                onChangeText={t => setLeaveForm({ ...leaveForm, reason: t })}
                            />

                            <TouchableOpacity style={styles.primaryBtn} onPress={handleApplyLeave} disabled={loading}>
                                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Submit Request</Text>}
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.sectionTitle}>My Requests</Text>
                        {leaves.map(renderLeaveItem)}
                        {leaves.length === 0 && <Text style={styles.emptyText}>No history found.</Text>}
                    </>
                ) : (
                    <View style={styles.section}>
                        <Text>Complaint Box Logic Here...</Text>
                    </View>
                )}
            </ScrollView>

            <TouchableOpacity style={styles.sosBtn} onPress={handleSOS}>
                <AlertTriangle color="#fff" size={28} />
                <Text style={styles.sosText}>SOS</Text>
            </TouchableOpacity>

            {/* Gate Pass Modal */}
            <Modal visible={!!selectedPass} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Digital Gate Pass</Text>
                            <TouchableOpacity onPress={() => setSelectedPass(null)}>
                                <X color="#fff" size={24} />
                            </TouchableOpacity>
                        </View>

                        {selectedPass && (
                            <View style={styles.modalContent}>
                                <View style={styles.qrContainer}>
                                    <QRCode value={selectedPass.id.toString()} size={150} />
                                </View>

                                <Text style={styles.passName}>{user?.name}</Text>
                                <Text style={styles.passDetail}>Room: {user?.room_number} • Block {user?.hostel_block}</Text>

                                <View style={styles.passInfoBox}>
                                    <Text style={styles.passLabel}>LEAVE TYPE</Text>
                                    <Text style={styles.passValue}>{selectedPass.type.toUpperCase()}</Text>

                                    <View style={styles.passRow}>
                                        <View>
                                            <Text style={styles.passLabel}>FROM</Text>
                                            <Text style={styles.passValue}>{selectedPass.start_date}</Text>
                                        </View>
                                        <View>
                                            <Text style={styles.passLabel}>TO</Text>
                                            <Text style={styles.passValue}>{selectedPass.end_date}</Text>
                                        </View>
                                    </View>
                                </View>

                                <View style={styles.verifiedBadge}>
                                    <Text style={styles.verifiedText}>✅ APPROVED & VERIFIED</Text>
                                    <Text style={styles.passId}>Pass #{selectedPass.id}</Text>
                                </View>
                            </View>
                        )}
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
}

const StatusBadge = ({ status }) => {
    let color = '#F59E0B';
    if (status === 'Approved') color = '#10B981';
    if (status === 'Rejected') color = '#EF4444';
    return (
        <View style={[styles.badge, { backgroundColor: color + '20' }]}>
            <Text style={[styles.badgeText, { color }]}>{status}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F4F6' },
    header: { backgroundColor: '#1E3A8A', padding: 20, paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
    headerSubtitle: { color: '#BFDBFE', fontSize: 14 },
    iconBtn: { padding: 8 },
    tabs: { flexDirection: 'row', backgroundColor: '#fff', padding: 4 },
    tab: { flex: 1, alignItems: 'center', padding: 12, flexDirection: 'row', justifyContent: 'center', gap: 8 },
    activeTab: { borderBottomWidth: 3, borderBottomColor: '#1E3A8A' },
    tabText: { color: '#666', fontWeight: '600' },
    activeTabText: { color: '#1E3A8A' },
    content: { padding: 16, paddingBottom: 100 },
    section: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, color: '#1F2937' },
    input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
    row: { flexDirection: 'row' },
    radioGroup: { flexDirection: 'row', marginBottom: 12, gap: 8 },
    radioBtn: { flex: 1, padding: 10, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, alignItems: 'center' },
    radioBtnActive: { backgroundColor: '#EFF6FF', borderColor: '#1E3A8A' },
    radioText: { color: '#6B7280', fontWeight: '600' },
    radioTextActive: { color: '#1E3A8A' },
    primaryBtn: { backgroundColor: '#1E3A8A', padding: 16, borderRadius: 10, alignItems: 'center' },
    btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, borderLeftWidth: 4, borderLeftColor: '#1E3A8A', elevation: 2 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    cardTitle: { fontWeight: 'bold', fontSize: 16, color: '#374151' },
    dateText: { color: '#4B5563', marginBottom: 4 },
    reasonText: { color: '#6B7280', fontStyle: 'italic', marginBottom: 8 },
    workflow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
    workflowText: { fontSize: 12, color: '#9CA3AF' },
    logText: { fontSize: 12, color: '#059669', fontWeight: 'bold' },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
    badgeText: { fontSize: 12, fontWeight: 'bold' },
    emptyText: { textAlign: 'center', color: '#9CA3AF', marginTop: 20 },
    sosBtn: { position: 'absolute', bottom: 24, right: 24, backgroundColor: '#EF4444', width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', shadowColor: '#EF4444', shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 },
    sosText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
    gatePassBtn: { marginTop: 12, padding: 10, backgroundColor: '#EFF6FF', borderRadius: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: '#BFDBFE' },
    gatePassText: { color: '#1E3A8A', fontWeight: 'bold', fontSize: 14 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    modalCard: { backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden' },
    modalHeader: { backgroundColor: '#1E3A8A', padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    modalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    modalContent: { padding: 24, alignItems: 'center' },
    qrContainer: { padding: 16, backgroundColor: '#fff', borderRadius: 12, elevation: 4, marginBottom: 20 },
    passName: { fontSize: 24, fontWeight: 'bold', color: '#1F2937' },
    passDetail: { fontSize: 14, color: '#6B7280', marginBottom: 20 },
    passInfoBox: { width: '100%', backgroundColor: '#F9FAFB', padding: 16, borderRadius: 12, gap: 8 },
    passLabel: { fontSize: 10, fontWeight: 'bold', color: '#9CA3AF' },
    passValue: { fontSize: 16, fontWeight: 'bold', color: '#374151' },
    passRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
    verifiedBadge: { marginTop: 24, alignItems: 'center', backgroundColor: '#ECFDF5', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#A7F3D0' },
    verifiedText: { color: '#059669', fontWeight: 'bold', fontSize: 14 },
    passId: { color: '#059669', fontSize: 10, marginTop: 2 }
});
