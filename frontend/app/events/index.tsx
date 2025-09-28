import { formattedDateTime, isValidDate } from '@/lib/constants';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api } from '../../lib/api';
import { showToast } from '../../lib/constants';
import EmptyState from '@/components/EmptyState';

export default function EventsList() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const router = useRouter();

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    if (dateFilter.length < 10 && dateFilter.length > 1) {
      showToast('Please complete the date filter or clear it.');
      setError('Please complete the date filter or clear it.');
      return;
    }
    if (!isValidDate(dateFilter) && dateFilter) {
      showToast('Invalid date format. Use YYYY-MM-DD.');
      setError('Invalid date format. Use YYYY-MM-DD.');
      return;
    }

    console.log('Fetching events with filters:', { date: dateFilter, location: locationFilter });

    setLoading(true); setError(null);
    try {
      const res = await api.getEvents({
        ...(dateFilter ? { date: dateFilter } : {}),
        ...(locationFilter ? { location: locationFilter } : {})
      });
      setEvents(res);
      console.log('Fetched events:', res);

    } catch (e: any) { setError(e?.error || JSON.stringify(e)); }
    finally { setLoading(false); }
  };

  const openDatePicker = () => {
    const today = new Date();
    const nextYear = new Date();
    const previousDay = new Date();
    previousDay.setFullYear(today.getFullYear() - 1);
    nextYear.setFullYear(today.getFullYear() + 1);

    DateTimePickerAndroid.open({
      value: today,
      mode: 'date',
      display: 'default',
      minimumDate: previousDay,
      maximumDate: nextYear,
      onChange: (event, selectedDate) => {
        if (event.type === 'set' && selectedDate) {
          const year = selectedDate.getFullYear();
          const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
          const day = String(selectedDate.getDate()).padStart(2, '0');
          const formattedDate = `${year}-${month}-${day}`;
          setDateFilter(formattedDate);
        }
      },
    })
  }

  return (
    <View style={{ flex: 1, paddingTop: 12, paddingHorizontal: 12 }}>
      <View style={{ flexDirection: 'row', gap: 2, marginBottom: 12, height: 50, justifyContent: 'space-between' }}>
        <TouchableOpacity
          onPress={() => { openDatePicker() }}
          style={[styles.input, { justifyContent: 'center' }]}
        >
          <Text>{dateFilter ? dateFilter : "Select Date"}</Text>
        </TouchableOpacity>
        <TextInput placeholder="Location" value={locationFilter} onChangeText={setLocationFilter} style={styles.input} />
      </View>
      <View style={{ flexDirection: 'row',  marginBottom: 12, gap: 8, justifyContent: 'space-between' }}>
        <TouchableOpacity onPress={fetchEvents} style={styles.filterBtn}>
          <Text style={{ textAlign: 'center' }}>Filter</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {
          setDateFilter('');
          setLocationFilter('');
          fetchEvents();
        }} style={styles.filterBtn}><Text style={{ color: 'red', textAlign: 'center' }}>Clear</Text></TouchableOpacity>
      </View>
      {loading ? <ActivityIndicator style={{ marginTop: 20 }} /> : null}
      {error ? <Text style={{ color: 'red' }}>{error}</Text> : null}
      <FlatList
        data={events}
        keyExtractor={i => i._id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => router.push(`/events/${item._id}`)} style={styles.card} key={item.id}>
            <Text style={styles.title}>{item.title}</Text>
            <Text>{formattedDateTime(new Date(item.date))} </Text>
            <Text>{item.venue} - {item.location}</Text>
            <Text numberOfLines={2} ellipsizeMode='tail' style={{ marginVertical: 4, color: 'gray' }}>{item.description || 'No description available.'}</Text>
            <Text style={{ color: 'green', textAlign: 'right' }}>Price: ₹{item.price} • Seats: {item.seats}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={!loading ? <EmptyState message="No bookings found." /> : null}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchEvents} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    borderRadius: 4,
    flex: 1,
    marginRight: 8
  },
  filterBtn: {
    padding: 8,
    backgroundColor: '#d9d9d9',
    justifyContent: 'center',
    borderRadius: 4,
    width: 150,
  },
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
