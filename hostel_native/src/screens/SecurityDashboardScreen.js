import React from 'react';
import { View, Text, Button } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function SecurityDashboardScreen() {
    const { logout } = useAuth();
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Security Dashboard (Coming Soon)</Text>
            <Button title="Logout" onPress={logout} />
        </View>
    );
}
