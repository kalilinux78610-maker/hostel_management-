import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { LeaveService } from '../services/api';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LogOut, Check, X } from 'lucide-react-native';

export default function WardenDashboardScreen() {
    const { user, logout } = useAuth();
    const [loading, setLoading] = useState(false);
    const [requests, setRequests] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const fetchRequests = useCallback(async () => {
        setLoading(true);
        try {
            // Server filters for current_level = 'warden'
            const data = await LeaveService.getLeaves('warden', { hostel_block: user.hostel_block });
            if (Array.isArray(data)) {
                setRequests(data);
            }
        } catch (e) {
            console.error(e);
            Alert.alert('Error', 'Failed to fetch requests');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [user]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleAction = async (id, action) => {
        // action: 'approve' | 'reject'
        // role: 'warden' -> logic: approve moves to rector, reject kills it
        const res = await LeaveService.updateStatus(id, action, 'warden');
        if (res.success || res.message) {
            Alert.alert('Success', res.message || `Request ${action}ed`);
            fetchRequests();
        } else {
            Alert.alert('Error', 'Action failed');
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View>
                    <Text style={styles.studentName}>{item.student_name}</Text>
                    <Text style={styles.subText}>ID: #{item.id} • {item.type.toUpperCase()}</Text>
                </View>
                <StatusBadge status={item.status} />
            </View>

            <View style={styles.details}>
                <Text style={styles.dateText}>📅 {item.start_date} ➔ {item.end_date}</Text>
                <Text style={styles.reasonText}>"{item.reason}"</Text>
            </View>

            {/* Warden sees things that are Pending (global) and current_level=warden */}
            {(item.status === 'Pending' && item.warden_status !== 'Approved') && (
                <View style={styles.actions}>
                    <TouchableOpacity
                        style={[styles.actionBtn, styles.rejectBtn]}
                        onPress={() => handleAction(item.id, 'reject')}
                    >
                        <X color="#fff" size={20} />
                        <Text style={styles.btnText}>Reject</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionBtn, styles.approveBtn]}
                        onPress={() => handleAction(item.id, 'approve')}
                    >
                        <Check color="#fff" size={20} />
                        <Text style={styles.btnText}>Forward to Rector</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="light" />
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Warden Dashboard</Text>
                    <Text style={styles.headerSubtitle}>Block {user?.hostel_block || 'A'}</Text>
                </View>
                <TouchableOpacity onPress={logout} style={styles.iconBtn}>
                    <LogOut color="#fff" size={24} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={requests}
                renderItem={renderItem}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchRequests(); }} />}
                ListEmptyComponent={<Text style={styles.emptyText}>No pending requests found.</Text>}
            />
        </SafeAreaView>
    );
}

// Reusing StatusBadge logic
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
    list: { padding: 16 },

    card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
    studentName: { fontSize: 18, fontWeight: 'bold', color: '#1F2937' },
    subText: { fontSize: 13, color: '#6B7280', marginTop: 2 },

    details: { backgroundColor: '#F9FAFB', padding: 12, borderRadius: 8, marginBottom: 16 },
    dateText: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 4 },
    reasonText: { fontSize: 14, fontStyle: 'italic', color: '#4B5563' },

    actions: { flexDirection: 'row', gap: 12 },
    actionBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 12, borderRadius: 8, gap: 8 },
    approveBtn: { backgroundColor: '#059669' },
    rejectBtn: { backgroundColor: '#DC2626' },
    btnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },

    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
    badgeText: { fontSize: 12, fontWeight: 'bold' },
    emptyText: { textAlign: 'center', color: '#9CA3AF', marginTop: 40 },
});
