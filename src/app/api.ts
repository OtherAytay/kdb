// API client for interacting with the FastAPI backend

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export function getAuthToken() {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('access_token');
    }
    return null;
}

export function setAuthToken(token: string) {
    if (typeof window !== 'undefined') {
        localStorage.setItem('access_token', token);
    }
}

export function clearAuthToken() {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
    }
}

async function fetchWithAuth(url: string, options: RequestInit = {}) {
    const token = getAuthToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    } as any;

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${url}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        if (response.status === 401) {
            clearAuthToken();
        }
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || `API Error: ${response.statusText}`);
    }

    let data = await response.json();
    
    const mapId = (obj: any) => {
        if (obj && typeof obj === 'object') {
            if ('id' in obj && !('_id' in obj)) {
                obj._id = obj.id;
            }
        }
        return obj;
    };

    if (Array.isArray(data)) {
        data = data.map(mapId);
    } else {
        data = mapId(data);
    }
    
    return data;
}

// --- AUTH ---

export async function login(email: string, password: string) {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString()
    });

    if (!response.ok) {
        throw new Error('Login failed');
    }

    const data = await response.json();
    setAuthToken(data.access_token);
    return data;
}

export async function register(email: string, password: string, displayName: string = "") {
    return fetchWithAuth('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, display_name: displayName })
    });
}

export async function getCurrentUser() {
    return fetchWithAuth('/api/users/me');
}

// --- ITEMS ---

export async function getItems() {
    return fetchWithAuth('/api/items');
}

export async function createItem(itemData: any) {
    return fetchWithAuth('/api/items', {
        method: 'POST',
        body: JSON.stringify(itemData)
    });
}

export async function updateItem(id: string, itemData: any) {
    return fetchWithAuth(`/api/items/${id}`, {
        method: 'PUT',
        body: JSON.stringify(itemData)
    });
}

export async function deleteItem(id: string) {
    return fetchWithAuth(`/api/items/${id}`, {
        method: 'DELETE'
    });
}

// --- FIELDS ---

export async function getFields() {
    return fetchWithAuth('/api/fields');
}

export async function createField(fieldData: any) {
    return fetchWithAuth('/api/fields', {
        method: 'POST',
        body: JSON.stringify(fieldData)
    });
}

export async function updateField(fieldId: string, fieldData: any) {
    return fetchWithAuth(`/api/fields/${fieldId}`, {
        method: 'PUT',
        body: JSON.stringify(fieldData)
    });
}

export async function deleteField(fieldId: string) {
    return fetchWithAuth(`/api/fields/${fieldId}`, {
        method: 'DELETE'
    });
}

// --- BRANDS ---

export async function getBrands() {
    return fetchWithAuth('/api/brands');
}

export async function createBrand(data: any) {
    return fetchWithAuth('/api/brands', {
        method: 'POST',
        body: JSON.stringify(data)
    });
}

export async function updateBrand(id: string, data: any) {
    return fetchWithAuth(`/api/brands/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
}

export async function deleteBrand(id: string) {
    return fetchWithAuth(`/api/brands/${id}`, {
        method: 'DELETE'
    });
}

// --- GROUPS ---

export async function getGroups() {
    return fetchWithAuth('/api/groups');
}

export async function createGroup(data: any) {
    return fetchWithAuth('/api/groups', {
        method: 'POST',
        body: JSON.stringify(data)
    });
}

export async function updateGroup(id: string, data: any) {
    return fetchWithAuth(`/api/groups/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
}

export async function deleteGroup(id: string) {
    return fetchWithAuth(`/api/groups/${id}`, {
        method: 'DELETE'
    });
}

// --- LABELS ---

export async function getLabels() {
    return fetchWithAuth('/api/labels');
}

export async function createLabel(data: any) {
    return fetchWithAuth('/api/labels', {
        method: 'POST',
        body: JSON.stringify(data)
    });
}

export async function updateLabel(id: string, data: any) {
    return fetchWithAuth(`/api/labels/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
}

export async function deleteLabel(id: string) {
    return fetchWithAuth(`/api/labels/${id}`, {
        method: 'DELETE'
    });
}

// --- LABEL CATEGORIES ---

export async function getLabelCategories() {
    return fetchWithAuth('/api/label_categories');
}

export async function createLabelCategory(data: any) {
    return fetchWithAuth('/api/label_categories', {
        method: 'POST',
        body: JSON.stringify(data)
    });
}

export async function updateLabelCategory(id: string, data: any) {
    return fetchWithAuth(`/api/label_categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
}

export async function deleteLabelCategory(id: string, cascadeOption: string = 'none') {
    return fetchWithAuth(`/api/label_categories/${id}?cascade=${cascadeOption}`, {
        method: 'DELETE'
    });
}

// --- CATALOG ---

export async function getCatalog() {
    return fetchWithAuth('/api/catalog');
}

export async function createCatalog(data: any) {
    return fetchWithAuth('/api/catalog', {
        method: 'POST',
        body: JSON.stringify(data)
    });
}

export async function updateCatalog(id: string, data: any) {
    return fetchWithAuth(`/api/catalog/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
}
