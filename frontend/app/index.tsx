import Button from '@/components/Button';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Redirect, Route, router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';

const index = () => {

  const [redirectPage, setRedirectPage] = React.useState<Route | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    AsyncStorage.getItem('alreadyLaunched').then(value => {
      if (value === null) {
        AsyncStorage.setItem('alreadyLaunched', 'true');
        setLoading(false);
      } else {
        setRedirectPage('/events');
      }
    });

  }, []);


  return (
    <View style={styles.container}>
      {loading ?
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 20 }}>
          <Image source={require('../assets/images/logo.png')} style={{ width: 150, height: 150 }} />
          <ActivityIndicator size="large" color="#007AFF" />
        </View> : (
          <>
            <View style={styles.content}>
              <Image source={require('../assets/images/home_screen.png')} style={{ width: 400, height: 400 }} />
              <Text style={styles.title}>Find your favourite events here</Text>
              <Text style={{ textAlign: 'center', margin: 10, fontSize: 16, color: '#555' }}>Browse and book tickets for exciting events happening around you.</Text>
            </View>
            <View style={{ marginBottom: 40, flex: 1, width: '90%' }}>
              <Button title="Explore Events" onPress={() => { router.replace('/events') }} style={{ backgroundColor: '#007AFF' }} />
              <Button title="Login" onPress={() => { router.replace('/login') }} style={{ backgroundColor: '#34C759' }} />
            </View>
          </>
        )}
      {redirectPage !== null && <Redirect href={redirectPage} />}
    </View>
  )
}

export default index

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    marginTop: 40,
    textAlign: 'center',
  },
})