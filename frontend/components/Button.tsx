import React from 'react';
import { StyleProp, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';


type ButtonProps = {
    title: string;
    onPress?: () => void;
    [key: string]: any;
    style?: StyleProp<ViewStyle>;
};

const Button: React.FC<ButtonProps> = ({ title, style, ...props }) => {
    return (
        <TouchableOpacity
            style={[styles.button, style]}
            {...props}
        >
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', textAlign: 'center' }}>
                {title}
            </Text>
        </TouchableOpacity>
    );
}

export default Button

const styles = StyleSheet.create({
    button: {
        backgroundColor: '#007AFF',
        paddingVertical: 12,
        paddingHorizontal: 32,
        borderRadius: 12,
        marginBottom: 20,
    },
})