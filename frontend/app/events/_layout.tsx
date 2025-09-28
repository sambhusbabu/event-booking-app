import FontAswesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import React from 'react';

const TabLayout = () => {
    return (
        <Tabs
            screenOptions={{
                headerTitleStyle: { fontWeight: 'bold', fontSize: 24, textTransform: 'capitalize', letterSpacing: 1 },
                tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
                headerTitleAlign: 'center',
                headerTitleContainerStyle: { justifyContent: 'center', padding: 10 },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Events',
                    tabBarIcon: ({ color }) =>
                        <FontAswesome name="calendar" size={24} color={color} />
                }} />
            <Tabs.Screen
                name="my-bookings"
                options={{
                    title: 'My Bookings',
                    tabBarIcon: ({ color }) =>
                        <FontAswesome name="bookmark" size={24} color={color} />
                }} />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color }) =>
                        <FontAswesome name="user" size={24} color={color} />
                }} />
            <Tabs.Screen
                name="[id]"
                options={{
                    href: null,
                    title: 'Event Details',
                }} />
        </Tabs>
    )
}

export default TabLayout
