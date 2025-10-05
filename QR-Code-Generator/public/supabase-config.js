// Local Database Configuration
const API_BASE_URL = window.location.origin;

// Function to save QR item to local database
async function saveQRItem(qrData) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/qr-items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(qrData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('QR item saved successfully:', data);
        return data;
    } catch (error) {
        console.error('Error in saveQRItem:', error);
        throw error;
    }
}

// Function to get all QR items with optional filters
async function getQRItems(filters = {}) {
    try {
        const queryParams = new URLSearchParams();
        
        Object.keys(filters).forEach(key => {
            if (filters[key]) {
                queryParams.append(key, filters[key]);
            }
        });

        const url = `${API_BASE_URL}/api/qr-items${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching QR items:', error);
        throw error;
    }
}

// Function to get QR item by code
async function getQRItemByCode(qrCode) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/qr-items/${encodeURIComponent(qrCode)}`);
        
        if (!response.ok) {
            if (response.status === 404) {
                return null;
            }
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching QR item by code:', error);
        throw error;
    }
}

// Function to update QR item
async function updateQRItem(qrCode, updates) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/qr-items/${encodeURIComponent(qrCode)}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updates)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('QR item updated successfully:', data);
        return data;
    } catch (error) {
        console.error('Error updating QR item:', error);
        throw error;
    }
}

// Function to delete QR item
async function deleteQRItem(qrCode) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/qr-items/${encodeURIComponent(qrCode)}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('QR item deleted successfully:', data);
        return data;
    } catch (error) {
        console.error('Error deleting QR item:', error);
        throw error;
    }
}

// Function to get statistics
async function getStatistics() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/statistics`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching statistics:', error);
        throw error;
    }
}

// Function to search QR items
async function searchQRItems(searchTerm) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/qr-items?search=${encodeURIComponent(searchTerm)}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error searching QR items:', error);
        throw error;
    }
}

// Function to fetch QR items by category
async function fetchQRItemsByCategory(category) {
    return getQRItems({ categoria: category });
}

// Function to fetch all QR items
async function fetchAllQRItems() {
    return getQRItems();
}

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        saveQRItem,
        fetchQRItemsByCategory,
        fetchAllQRItems,
        deleteQRItem,
        searchQRItems
    };
}