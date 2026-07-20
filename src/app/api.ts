// API client for interacting with the FastAPI backend

const getApiBaseUrl = () => {
    const envUrl = process.env.NEXT_PUBLIC_API_URL;
    
    // If it's a remote production URL, use it directly
    if (envUrl && !envUrl.includes('localhost') && !envUrl.includes('0.0.0.0')) {
        return envUrl;
    }

    // In dev, dynamically build the URL based on the current hostname (e.g. Tailscale, WSL)
    // and extract the dynamic backend port from the env var.
    if (typeof window !== 'undefined') {
        let backendPort = '8000';
        if (envUrl) {
            try {
                const url = new URL(envUrl);
                if (url.port) backendPort = url.port;
            } catch (e) {}
        }
        return `${window.location.protocol}//${window.location.hostname}:${backendPort}`;
    }
    
    return envUrl || 'http://localhost:8000';
};

const API_BASE_URL = getApiBaseUrl();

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
        const detailMessage = typeof errorData?.detail === 'object' ? JSON.stringify(errorData.detail) : errorData?.detail;
        throw new Error(detailMessage || `API Error: ${response.statusText}`);
    }

    // DELETE responses may return empty body or a simple {message: ...} — handle both
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
        return null;
    }
    const text = await response.text();
    if (!text) return null;

    let data = JSON.parse(text);
    
    // Quick mapper to alias id to _id and flatten nested JSONB structures
    // Uses a copy to avoid mutating the response object
    const mapInbound = (obj: any) => {
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj;
        const result = { ...obj };
        if ('id' in result && !('_id' in result)) {
            result._id = result.id;
        }
        // Flatten nested JSONB fields into prefixed keys
        if (result.properties && typeof result.properties === 'object') {
            for (const [k, v] of Object.entries(result.properties)) { result[`property_${k}`] = v; }
            delete result.properties;
        }
        if (result.features && typeof result.features === 'object') {
            for (const [k, v] of Object.entries(result.features)) { result[`feature_${k}`] = v; }
            delete result.features;
        }
        if (result.dimensions && typeof result.dimensions === 'object') {
            for (const [k, v] of Object.entries(result.dimensions)) { result[`dimension_${k}`] = v; }
            delete result.dimensions;
        }
        return result;
    };

    if (Array.isArray(data)) {
        data = data.map(mapInbound);
    } else {
        data = mapInbound(data);
    }
    
    return data;
}

// Mapper for outgoing data to nest flattened properties
function mapOutbound(obj: any) {
    if (!obj || typeof obj !== 'object') return obj;
    const out = { ...obj, properties: {}, features: {}, dimensions: {} };
    for (const key of Object.keys(out)) {
        if (key.startsWith('property_')) {
            out.properties[key.replace('property_', '')] = out[key];
            delete out[key];
        } else if (key.startsWith('feature_')) {
            out.features[key.replace('feature_', '')] = out[key];
            delete out[key];
        } else if (key.startsWith('dimension_')) {
            const val = out[key];
            out.dimensions[key.replace('dimension_', '')] = (val === '' || val === null || val === undefined) ? null : Number(val);
            delete out[key];
        }
    }
    // Clean up empty objects
    if (Object.keys(out.properties).length === 0) delete out.properties;
    if (Object.keys(out.features).length === 0) delete out.features;
    if (Object.keys(out.dimensions).length === 0) delete out.dimensions;
    
    // Ensure numbers are properly typed or omitted for pydantic
    if (out.price === "") out.price = null;
    if (out.rating === "") out.rating = null;
    
    // Ensure foreign keys are null rather than empty string
    if (out.brand_id === "") out.brand_id = null;
    
    // Ensure date doesn't contain time component for strict pydantic validation
    if (out.purchase_date instanceof Date) {
        const d = out.purchase_date;
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        out.purchase_date = `${year}-${month}-${day}`;
    } else if (typeof out.purchase_date === 'string' && out.purchase_date.includes('T')) {
        out.purchase_date = out.purchase_date.split('T')[0];
    }
    
    return out;
}

// --- AUTH ---

export async function login(email: string, password: string) {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    let response;
    try {
        response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData.toString()
        });
    } catch (error) {
        throw new Error(`Network error: ${error instanceof Error ? error.message : String(error)} (API URL: ${API_BASE_URL})`);
    }

    if (!response.ok) {
        let errorMsg = `HTTP error! status: ${response.status}`;
        try {
            const errData = await response.json();
            errorMsg = errData.detail || errorMsg;
        } catch (e) {}
        throw new Error(errorMsg);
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
        body: JSON.stringify(mapOutbound(itemData))
    });
}

export async function updateItem(id: string, itemData: any) {
    return fetchWithAuth(`/api/items/${id}`, {
        method: 'PUT',
        body: JSON.stringify(mapOutbound(itemData))
    });
}

export async function deleteItem(id: string) {
    return fetchWithAuth(`/api/items/${id}`, {
        method: 'DELETE'
    });
}

export async function bulkDeleteItems(ids: string[]) {
    // Encode as repeated query params: ?ids=a&ids=b&ids=c
    const params = ids.map(id => `ids=${encodeURIComponent(id)}`).join('&');
    return fetchWithAuth(`/api/items?${params}`, {
        method: 'DELETE'
    });
}

export async function bulkLabelPatch(itemIds: string[], addLabelIds: string[], removeLabelIds: string[]) {
    return fetchWithAuth('/api/items/bulk_label_patch', {
        method: 'POST',
        body: JSON.stringify({ item_ids: itemIds, add_label_ids: addLabelIds, remove_label_ids: removeLabelIds })
    });
}

export async function bulkGroupMemberPatch(groupIds: string[], addItemIds: string[], removeItemIds: string[]) {
    return fetchWithAuth('/api/groups/bulk_member_patch', {
        method: 'POST',
        body: JSON.stringify({ group_ids: groupIds, add_item_ids: addItemIds, remove_item_ids: removeItemIds })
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

export async function deleteCatalog(id: string) {
    return fetchWithAuth(`/api/catalog/${id}`, {
        method: 'DELETE'
    });
}

// --- EXPORT / IMPORT ---

export async function exportData() {
    return fetchWithAuth('/api/export');
}

export async function importData(data: any) {
    return fetchWithAuth('/api/import', {
        method: 'POST',
        body: JSON.stringify(data)
    });
}

// --- FILTER SETS ---

export async function getFilterSets() {
    return fetchWithAuth('/api/filter_sets');
}

export async function createFilterSet(data: any) {
    return fetchWithAuth('/api/filter_sets', {
        method: 'POST',
        body: JSON.stringify(data)
    });
}

export async function updateFilterSet(id: string, data: any) {
    return fetchWithAuth(`/api/filter_sets/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
}

export async function deleteFilterSet(id: string) {
    return fetchWithAuth(`/api/filter_sets/${id}`, {
        method: 'DELETE'
    });
}

// --- ADMIN ROUTES ---

export async function adminGetUsers() {
    return fetchWithAuth('/api/admin/users');
}

export async function adminUpdateUser(id: string, data: any) {
    return fetchWithAuth(`/api/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
}

export async function adminDeleteUser(id: string) {
    return fetchWithAuth(`/api/admin/users/${id}`, {
        method: 'DELETE'
    });
}
