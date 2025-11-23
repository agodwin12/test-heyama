import { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Image,
    Alert,
    RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { objectsApi, ObjectType } from '../services/api';
import { getSocket } from '../services/socket';

export default function HomeScreen() {
    const router = useRouter();
    const [objects, setObjects] = useState<ObjectType[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadObjects = async () => {
        try {
            const data = await objectsApi.getAll();
            setObjects(data);
        } catch (error) {
            console.error('Error loading objects:', error);
            Alert.alert('Error', 'Failed to load objects');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadObjects();

        // Listen for real-time updates
        const socket = getSocket();

        socket.on('objectCreated', (newObject: ObjectType) => {
            console.log('New object created:', newObject);
            setObjects((prev) => [newObject, ...prev]);
        });

        socket.on('objectDeleted', (deletedId: string) => {
            console.log('Object deleted:', deletedId);
            setObjects((prev) => prev.filter((obj) => obj._id !== deletedId));
        });

        return () => {
            socket.off('objectCreated');
            socket.off('objectDeleted');
        };
    }, []);

    const handleRefresh = () => {
        setRefreshing(true);
        loadObjects();
    };

    const handleDelete = async (id: string) => {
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
                            setObjects((prev) => prev.filter((obj) => obj._id !== id));
                            Alert.alert('Success', 'Object deleted successfully');
                        } catch (error) {
                            console.error('Error deleting object:', error);
                            Alert.alert('Error', 'Failed to delete object');
                        }
                    },
                },
            ]
        );
    };

    const renderItem = ({ item }: { item: ObjectType }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/details/${item._id}`)}
        >
            <Image source={{ uri: item.imageUrl }} style={styles.image} />
            <View style={styles.cardContent}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.description} numberOfLines={2}>
                    {item.description}
                </Text>
                <Text style={styles.date}>
                    {new Date(item.createdAt).toLocaleDateString()}
                </Text>
            </View>
            <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(item._id)}
            >
                <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.centered}>
                <Text>Loading...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={objects}
                renderItem={renderItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.centered}>
                        <Text style={styles.emptyText}>No objects yet</Text>
                        <Text style={styles.emptySubtext}>
                            Tap the + button to create one
                        </Text>
                    </View>
                }
            />
            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push('/create')}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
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
        padding: 20,
    },
    list: {
        padding: 16,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: 200,
        backgroundColor: '#e0e0e0',
    },
    cardContent: {
        padding: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#333',
    },
    description: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    date: {
        fontSize: 12,
        color: '#999',
    },
    deleteButton: {
        backgroundColor: '#ff3b30',
        padding: 12,
        alignItems: 'center',
    },
    deleteButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    fabText: {
        fontSize: 32,
        color: 'white',
        fontWeight: 'bold',
    },
    emptyText: {
        fontSize: 18,
        color: '#999',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#ccc',
    },
});