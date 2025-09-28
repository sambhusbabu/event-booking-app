import { ToastAndroid } from "react-native";

// Get current date and time in a human-readable format
export const formattedDateTime = (date: Date) => {
    return date.toLocaleString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        hour12: true, // For 12-hour format with AM/PM
    })
};

export const isValidDate = (dateString: string) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) {
        return false; // Basic format check failed
    }

    const parts = dateString.split('-');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);

    // Create a Date object in UTC to avoid timezone issues
    const date = new Date(Date.UTC(year, month - 1, day));

    // Check if the Date object's year, month, and day match the input
    // This helps validate against invalid dates like "2023-02-30"
    return date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day;
}

export const showToast = (message: string) => {
    ToastAndroid.show(message, ToastAndroid.SHORT);
    console.log('TOAST MESSAGE: ', message);
};