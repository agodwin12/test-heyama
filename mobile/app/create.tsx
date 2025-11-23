import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Image,
    Alert,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { objectsApi } from '../services/api';

export default function CreateScreen() {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const pickImage = async () => {
        // Request permission
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'We need camera roll permissions to select images');
            return;
        }

        // Launch image picker
        const result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setImageUri(result.assets[0].uri);
        }
    };

    const takePhoto = async () => {
        // Request permission
        const { status } = await ImagePicker.requestCameraPermissionsAsync();

        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'We need camera permissions to take photos');
            return;
        }

        // Launch camera
        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setImageUri(result.assets[0].uri);
        }
    };

    const handleSubmit = async () => {
        if (!title.trim()) {
            Alert.alert('Validation Error', 'Please enter a title');
            return;
        }

        if (!description.trim()) {
            Alert.alert('Validation Error', 'Please enter a description');
            return;
        }

        if (!imageUri) {
            Alert.alert('Validation Error', 'Please select an image');
            return;
        }

        setLoading(true);

        try {
            await objectsApi.create(title, description, imageUri);
            Alert.alert('Success', 'Object created successfully', [
                {
                    text: 'OK',
                    onPress: () => router.back(),
                },
            ]);
        } catch (error) {
            console.error('Error creating object:', error);
            Alert.alert('Error', 'Failed to create object. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
        <View style={styles.content}>
        <Text style={styles.label}>Title</Text>
            <TextInput
    style={styles.input}
    placeholder="Enter title"
    value={title}
    onChangeText={setTitle}
    editable={!loading}
    />

    <Text style={styles.label}>Description</Text>
        <TextInput
    style={[styles.input, styles.textArea]}
    placeholder="Enter description"
    value={description}
    onChangeText={setDescription}
    multiline
    numberOfLines={4}
    textAlignVertical="top"
    editable={!loading}
    />

    <Text style={styles.label}>Image</Text>
    {imageUri ? (
        <View style={styles.imageContainer}>
        <Image source={{ uri: imageUri }} style={styles.image} />
    <TouchableOpacity
        style={styles.changeImageButton}
        onPress={pickImage}
        disabled={loading}
        >
        <Text style={styles.changeImageText}>Change Image</Text>
    </TouchableOpacity>
    </View>
    ) : (
        <View style={styles.imagePickers}>
        <TouchableOpacity
            style={styles.imagePickerButton}
        onPress={pickImage}
        disabled={loading}
        >
        <Text style={styles.imagePickerText}>📁 Pick from Gallery</Text>
    </TouchableOpacity>
    <TouchableOpacity
        style={styles.imagePickerButton}
        onPress={takePhoto}
        disabled={loading}
        >
        <Text style={styles.imagePickerText}>📷 Take Photo</Text>
    </TouchableOpacity>
    </View>
    )}

    <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
    onPress={handleSubmit}
    disabled={loading}
        >
        {loading ? (
                <ActivityIndicator color="white" />
            ) : (
                <Text style={styles.submitButtonText}>Create Object</Text>
)}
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
    content: {
        padding: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
        color: '#333',
    },
    input: {
        backgroundColor: 'white',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    textArea: {
        height: 100,
        paddingTop: 12,
    },
    imagePickers: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    imagePickerButton: {
        flex: 1,
        backgroundColor: 'white',
        borderRadius: 8,
        padding: 20,
        alignItems: 'center',
        marginHorizontal: 5,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    imagePickerText: {
        fontSize: 14,
        color: '#007AFF',
        fontWeight: '600',
    },
    imageContainer: {
        marginBottom: 20,
    },
    image: {
        width: '100%',
        height: 200,
        borderRadius: 8,
        backgroundColor: '#e0e0e0',
    },
    changeImageButton: {
        marginTop: 10,
        backgroundColor: '#007AFF',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    changeImageText: {
        color: 'white',
        fontWeight: '600',
    },
    submitButton: {
        backgroundColor: '#34C759',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
    },
    submitButtonDisabled: {
        backgroundColor: '#A8E6B0',
    },
    submitButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});