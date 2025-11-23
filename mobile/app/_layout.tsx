import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { initializeSocket } from '../services/socket';

export default function RootLayout() {
    useEffect(() => {
        // Initialize socket connection when app starts
        initializeSocket();
    }, []);

    return (
        <Stack>
            <Stack.Screen
                name="index"
                options={{
                    title: 'Objects List',
                    headerStyle: {
                        backgroundColor: '#007AFF',
                    },
                    headerTintColor: '#fff',
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                }}
            />
            <Stack.Screen
                name="create"
                options={{
                    title: 'Create Object',
                    headerStyle: {
                        backgroundColor: '#007AFF',
                    },
                    headerTintColor: '#fff',
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                }}
            />
            <Stack.Screen
                name="details/[id]"
                options={{
                    title: 'Object Details',
                    headerStyle: {
                        backgroundColor: '#007AFF',
                    },
                    headerTintColor: '#fff',
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                }}
            />
        </Stack>
    );
}