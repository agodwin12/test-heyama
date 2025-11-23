import axios from 'axios';
import { API_URL } from '../config/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export interface ObjectType {
    _id: string;
    title: string;
    description: string;
    imageUrl: string;
    createdAt: string;
}

export const objectsApi = {
    // Get all objects
    getAll: async (): Promise<ObjectType[]> => {
        const response = await api.get('/objects');
        return response.data;
    },

    // Get single object
    getById: async (id: string): Promise<ObjectType> => {
        const response = await api.get(`/objects/${id}`);
        return response.data;
    },

    // Create object with image
    create: async (title: string, description: string, imageUri: string): Promise<ObjectType> => {
        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);

        // Extract filename from URI
        const filename = imageUri.split('/').pop() || 'image.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        // @ts-ignore - FormData append with file
        formData.append('image', {
            uri: imageUri,
            name: filename,
            type,
        });

        const response = await api.post('/objects', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Delete object
    delete: async (id: string): Promise<void> => {
        await api.delete(`/objects/${id}`);
    },
};

export default api;