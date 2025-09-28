import FontAwesome from '@expo/vector-icons/FontAwesome';
import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

interface EmptyStateProps {
    message: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ message }) => {
    return (
        <View style={styles.container}>
            <FontAwesome name="info-circle" size={64} color="#ccc" style={{ marginBottom: 20 }} />
            <Text style={styles.message}>{message}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    image: {
        width: 150,
        height: 150,
        marginBottom: 20,
        resizeMode: 'contain',
    },
    message: {
        fontSize: 18,
        color: '#555',
        textAlign: 'center',
    },
});

export default EmptyState;