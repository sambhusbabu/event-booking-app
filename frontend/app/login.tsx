import Button from '@/components/Button';
import { showToast } from '@/lib/constants';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../lib/auth';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [isRegister, setIsRegister] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { login, register, token } = useAuth();
    const router = useRouter();

    React.useEffect(() => {
        if (token) {
            router.replace('/events');
        }
    }, [token]);

    const submit = async () => {
        setError(null);

        if (isRegister && (!name || name.trim() === '')) {
            showToast('Please fill Name');
            setError('Please fill Name');
            return;
        }
        if (isRegister && name.length > 50) {
            showToast('Name is too long');
            setError('Name is too long');
            return;
        }
        if (isRegister && name.trim().length < 3) {
            showToast('Name is too short');
            setError('Name is too short');
            return;
        }
        if (!email || email.trim() === '') {
            showToast('Please fill Email');
            setError('Please fill Email');
            return;
        }
        let reg = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w\w+)+$/;
        if (reg.test(email) === false) {
            console.log('Email is Not Correct');
            showToast('Invalid Email ID');
            setError('Invalid Email ID');
            return;
        }
        if (!password) {
            showToast('Please fill Password');
            setError('Please fill Password');
            return;
        }
        if (password.length < 6) {
            showToast('Too Short Password');
            setError('Too Short Password');
            return;
        }
        setError(null);

        setLoading(true);
        try {
            if (isRegister) {
                const response = await register(email, password, name);
                console.log('Register response:', response);
                router.replace('/events');
            }
            else {
                const response = await login(email, password);
                console.log('Login response:', response);
                router.replace('/events');
            }
        } catch (e: any) {
            setError(e?.error || JSON.stringify(e));
            showToast(e?.error || JSON.stringify(e));
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <KeyboardAvoidingView behavior="padding" >
                <Image source={require('../assets/images/logo.png')} style={{ width: 100, height: 100, alignSelf: 'center', marginBottom: 20 }} />
                <Text style={styles.title}>{isRegister ? 'Register' : 'Login'}</Text>
                <Text style={styles.subtitle}>Welcome to the app! Please {isRegister ? 'register' : 'login'} to continue.</Text>
                {isRegister && (
                    <TextInput
                        placeholder="Name"
                        value={name}
                        onChangeText={setName}
                        style={styles.input}
                        autoCapitalize='words'
                    />
                )}
                <TextInput
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    style={styles.input}
                    autoCapitalize='none'
                />
                <TextInput
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    style={styles.input}
                    autoCapitalize='none'
                />
                {error ? <Text style={styles.error}>{error}</Text> : <Text style={{ height: 30 }}></Text>}
                <Button
                    title={loading ? 'Please wait...' : (isRegister ? 'Register' : 'Login')}
                    disabled={loading}
                    onPress={submit}
                />
                {!isRegister ? (
                    <Text style={{ textAlign: 'center', color: '#555' }}>Don't have an account?
                        <Text style={{ fontWeight: '600', color: 'blue' }} onPress={() => setIsRegister(s => !s)}>
                            {' '}Create One
                        </Text>
                    </Text>
                ) : (
                    <Text style={{ textAlign: 'center', color: '#555' }}>Already have an account?
                        <Text style={{ fontWeight: '600', color: 'blue' }} onPress={() => setIsRegister(s => !s)}>
                            {' '}Login
                        </Text>
                    </Text>
                )}
                <Text style={{ textAlign: 'center', color: '#858585', paddingTop: 20 }}>By continuing, you agree to our Terms of Service and Privacy Policy.</Text>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        justifyContent: 'center',
        alignContent: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 8,
        marginVertical: 8,
        height: 50,
        borderRadius: 12,
    },
    title: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 12,
        textAlign: 'center',
    },
    error: {
        color: 'red',
        marginBottom: 12,
        alignSelf: 'center'
    },
    subtitle: {
        textAlign: 'center',
        marginBottom: 20,
        color: 'gray'
    },
});
