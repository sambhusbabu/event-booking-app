import Button from '@/components/Button';
import { useAuth } from '@/lib/auth';
import { showToast } from '@/lib/constants';
import { router } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { api } from '../../lib/api';

const profile = () => {
    const { logout, token } = useAuth();
    const [profile, setProfile] = React.useState<{ email: string; name: string, role: string }>({ email: '', name: '', role: '' });

    const handleLogout = () => {
        logout().then(() => {
            console.log('Logged out successfully');
        }).catch((e) => {
            console.warn('Logout error:', e);
            showToast('Error logging out');
        });
    };

    React.useEffect(() => {
        if (token) {
            api.getProfile().then(profile => {
                // console.log('User profile:', profile);
                setProfile(profile);
            }).catch(err => {
                console.warn('Error fetching profile:', err);
                showToast('Error fetching profile');
            });
        }
    }, [token]);

    return (
        <View style={{ flex: 1 }}>
            {token === null && (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 12 }}>
                    <Text style={{ marginBottom: 20, fontSize: 16, color: '#555', textAlign: 'center' }}>You need to be logged in to view your Profile.</Text>
                    <Button title="Login" onPress={() => { router.push('/login') }} />
                </View>
            )}
            {token && (
                <View style={{ marginBottom: 20, }}>
                    <Image source={require('../../assets/images/event-placeholder.png')} style={{ width: '100%', height: 200, marginBottom: 16 }} />
                    <View style={styles.card}>
                        <Image source={require('../../assets/images/profile.png')} style={{ width: 100, height: 100, borderRadius: 50, alignSelf: 'center', marginBottom: 16, marginTop: -80 }} />
                        <Text style={{ fontSize: 20, fontWeight: '600', marginBottom: 8 }}>Welcome {profile.name}!</Text>
                        <Text style={{ marginBottom: 18, fontSize: 16, color: '#555' }}>Email: {profile.email}</Text>
                        {profile.role === 'admin' && (
                            <Text style={{ marginBottom: 18, fontSize: 16, color: '#555' }}>Role: Admin User</Text>
                        )}
                        <Button title="Logout" style={{ width: 200 }} onPress={handleLogout} />
                    </View>
                </View>
            )}
        </View>
    )
}

export default profile

const styles = StyleSheet.create({
    card: {
        marginTop: -80,
        margin: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        marginVertical: 8,
        elevation: 2,
        backgroundColor: '#fff',
        alignItems: 'center',
    },
})