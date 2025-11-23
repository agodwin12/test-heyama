import { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    ScrollView,
    ActivityIndicator,
    Alert,
    TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { objectsApi, ObjectType } from '../../services/api';

export default function DetailsScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const [object, setObject] = useState<ObjectType | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadObject();
    }, [id]);

    const loadObject = async () => {
        try {
            const data = await objectsApi.getById(id);
            setObject(data);
        } catch (error) {
            console.error('Error loading object:', error);
            Alert.alert('Error', 'Failed to load object details');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            'Delete Object',
            'Are you sure you want to delete this object?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await objectsApi.delete(id);
                            Alert.alert('Success', 'Object deleted successfully', [
                                {
                                    text: 'OK',
                                    onPress: () => router.back(),
                                },
                            ]);
                        } catch (error) {
                            console.error('Error deleting object:', error);
                            Alert.alert('Error', 'Failed to delete object');
                        }
                    },
                },
            ]
        );
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        );
    }

    if (!object) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorText}>Object not found</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <Image source={{ uri: object.imageUrl }} style={styles.image} />
            <View style={styles.content}>
                <Text style={styles.title}>{object.title}</Text>
                <Text style={styles.date}>
                    Created: {new Date(object.createdAt).toLocaleString()}
                </Text>
                <View style={styles.divider} />
                <Text style={styles.descriptionLabel}>Description</Text>
                <Text style={styles.description}>{object.description}</Text>

                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={handleDelete}
                >
                    <Text style={styles.deleteButtonText}>Delete Object</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    image: {
        width: '100%',
        height: 300,
        backgroundColor: '#e0e0e0',
    },
    content: {
        padding: 20,
        backgroundColor: 'white',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    date: {
        fontSize: 14,
        color: '#999',
        marginBottom: 16,
    },
    divider: {
        height: 1,
        backgroundColor: '#e0e0e0',
        marginBottom: 16,
    },
    descriptionLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    description: {
        fontSize: 16,
        color: '#666',
        lineHeight: 24,
        marginBottom: 30,
    },
    deleteButton: {
        backgroundColor: '#ff3b30',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    deleteButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    errorText: {
        fontSize: 16,
        color: '#999',
    },
});