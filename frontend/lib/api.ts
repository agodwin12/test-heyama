import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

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
    getAll: async (): Promise<ObjectType[]> => {
        const response = await api.get('/objects');
        return response.data;
    },

    getById: async (id: string): Promise<ObjectType> => {
        const response = await api.get(`/objects/${id}`);
        return response.data;
    },

    create: async (title: string, description: string, imageFile: File): Promise<ObjectType> => {
        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('image', imageFile);

        const response = await api.post('/objects', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/objects/${id}`);
    },
};

export default api;