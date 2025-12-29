import { Platform } from 'react-native';

// Use 10.0.2.2 for Android Emulator, localhost for iOS/Web
// For physical device, you should change this to your machine's LAN IP (e.g., 192.168.1.X)
const BASE_URL = Platform.OS === 'android' ? 'http://10.0.2.2:3000/api' : 'http://localhost:3000/api';

export const apiCall = async (endpoint, method = 'GET', body = null) => {
    try {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: body ? JSON.stringify(body) : null,
        };

        console.log(`📡 API Request: ${method} ${BASE_URL}${endpoint}`);
        const response = await fetch(`${BASE_URL}${endpoint}`, options);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error(`❌ API Error [${endpoint}]:`, error);
        return { success: false, message: 'Network Error' };
    }
};

export const AuthService = {
    login: (username, password) => apiCall('/login', 'POST', { username, password }),
};

export const LeaveService = {
    getLeaves: (role, params = {}) => {
        // Convert params object to query string
        const query = new URLSearchParams({ role, ...params }).toString();
        return apiCall(`/leaves?${query}`);
    },
    applyLeave: (leaveData) => apiCall('/leaves', 'POST', leaveData),
    updateStatus: (id, action, role) => apiCall(`/leaves/${id}`, 'PUT', { action, role }),
};

export const SecurityService = {
    scanPass: (leaveId) => apiCall('/security/scan', 'POST', { leave_id: leaveId }),
    logAction: (leaveId, action) => apiCall('/security/log', 'POST', { leave_id: leaveId, action }),
};

export const OtherService = {
    getComplaints: (role, id) => {
        // simplified for now
        return apiCall('/complaints');
    },
    submitComplaint: (data) => apiCall('/complaints', 'POST', data),
    triggerSOS: (data) => apiCall('/sos', 'POST', data),
};
