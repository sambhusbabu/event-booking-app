import Button from '@/components/Button';
import { useAuth } from '@/lib/auth';
import { formattedDateTime } from '@/lib/constants';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api } from '../../lib/api';
import EmptyState from '@/components/EmptyState';

export default function MyBookings() {
    const [bookings, setBookings] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const { token } = useAuth();


    useEffect(() => {
        fetch();
    }, [token]);

    const fetch = async () => {
        if (token === null) return;
        setLoading(true);
        try {
            const res = await api.myBookings();
            setBookings(res);
        } catch (e: any) {
            console.warn(e);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <ActivityIndicator style={{ flex: 1 }} />;
    return (
        <View style={{ flex: 1, padding: 12 }}>
            {token !== null ? <FlatList
                data={bookings}
                keyExtractor={i => i._id}
                renderItem={({ item }) => (
                    <TouchableOpacity onPress={() => { }} style={styles.card} key={item.id}>
                        <Text style={styles.title}>{item.event?.title}</Text>
                        <Text>{formattedDateTime(new Date(item.event?.date))} </Text>
                        <Text>{item.event?.venue} in {item.event?.location}</Text>
                        <Text numberOfLines={2} ellipsizeMode='tail' style={{ marginVertical: 4, color: 'gray' }}>{item.event?.description || 'No description available.'}</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' }}>
                            <FontAwesome name="ticket" size={16} color="green" style={{ marginRight: 6, marginTop: 2 }} />
                            <Text style={{ color: 'green' }}>Status: {item.status}</Text>
                        </View>
                    </TouchableOpacity>
                )}
                ListEmptyComponent={!loading ? <EmptyState message="No bookings found." /> : null}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={fetch} />}
            /> : (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text
                        style={{
                            marginBottom: 20,
                            fontSize: 16,
                            color: '#555',
                            textAlign: 'center'
                        }}
                    >You need to be logged in to view your bookings.</Text>
                    <Button title="Login" onPress={() => { router.push('/login') }} />
                </View>
            )}

        </View>
    );
}


const styles = StyleSheet.create({
    card: {
        padding: 12,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        marginVertical: 8,
        backgroundColor: '#f9f7f7ff'
    },
    title: {
        fontWeight: '800',
        fontSize: 18,
        letterSpacing: 0.5,
    }
});