import { formattedDateTime } from '@/lib/constants';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';

export default function EventDetails() {
  const params = useLocalSearchParams();
  const id = String(params.id);
  const [event, setEvent] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => { fetch(); }, [id]);

  const fetch = async () => {
    setLoading(true);
    try { const res = await api.getEvent(id); setEvent(res); } catch (e: any) { console.warn(e); }
    finally { setLoading(false); }
  };

  const book = async () => {
    if (!auth.token) return router.push('/login');
    setBookingLoading(true);
    try {
      await api.bookEvent(id);
      Alert.alert('Booked', 'Your ticket is confirmed');
      fetch();
    } catch (e: any) {
      Alert.alert('Error', e?.error || JSON.stringify(e));
    } finally { setBookingLoading(false); }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;
  if (!event) return <View style={{ flex: 1, padding: 16 }}><Text>Event not found</Text></View>;

  return (
    <View style={{ flex: 1 }}>
      <Image source={require('../../assets/images/event-placeholder.png')} style={{ width: '100%', height: 200, marginBottom: 16 }} />
      <View style={styles.card}>
        <Text style={styles.title}>{event.title}</Text>
        <Text>{formattedDateTime(new Date(event.date))} </Text>
        <Text>{event.venue} in {event.location}</Text>
        <Text numberOfLines={2} ellipsizeMode='tail' style={{ marginVertical: 4, color: 'gray' }}>{event.description || 'No description available.'}</Text>
        <Text style={{ color: 'green', textAlign: 'right', paddingBottom: 12 }}>Price: ${event.price} • Seats: {event.seats}</Text>
        <TouchableOpacity
          onPress={book}
          disabled={event.seats <= 0 || bookingLoading}
          style={styles.button}
        >
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', textAlign: 'center' }}>{bookingLoading ? 'Booking...' : 'Book Ticket'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8
  },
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
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 20,
  },
});
