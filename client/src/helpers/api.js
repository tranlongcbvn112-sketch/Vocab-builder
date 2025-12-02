import axios from 'axios';
const API = axios.create({
    baseURL: 'http://localhost:3000/api',
    withCredentials: false,
    headers: {
        'Content-Type': 'application/json',
    }
});

API.interceptors.request.use(
    (config) => {
        
        const token = localStorage.getItem('authToken');
        if (!config.url.includes('/auth/login')) {

        }
        
       
        if (token && token !== 'null') {
            config.headers.Authorization = `Bearer ${token}`;
        } else {
            delete config.headers.Authorization;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

API.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        

        if (error.response && error.response.status === 401 && originalRequest.url !== '/auth/login') {
            
            console.warn("Phiên làm việc hết hạn hoặc Token không hợp lệ. Đang tự động đăng xuất.");
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
        }

        return Promise.reject(error);
    }
);

const getAuthData = () => {
    const token = localStorage.getItem('authToken');
    const userJson = localStorage.getItem('user');

    let user = null;
    let userId = null;

    if (userJson) {
        try {
            user = JSON.parse(userJson);
            userId = user._id || user.id || null;
        } catch (e) {
            console.error("Parse user localStorage failed:", e);
        }
    }

    if (!userId && token) {
        try {
            const payloadBase64 = token.split('.')[1];
            const decodedPayload = JSON.parse(atob(payloadBase64)); 
            userId = decodedPayload.id || decodedPayload.userId || null;
        } catch {}
    }

    return { userId, user, isAuthenticated: !!token && !!userId };
};


export const registerUser = async (userData) => {
    const res = await API.post('/auth/register', userData);
    return res.data;
};

export const loginUser = async (credentials) => {
    try {
        const res = await API.post('/auth/login', credentials);

        const token = res.data.token;
        const user = res.data.user;

        if (!token) throw new Error("Login failed: Token missing");

        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        return res.data;
    } catch (error) {
        throw error;
    }
};

export const logoutUser = async () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');

    return { success: true };
};

export const checkAuthStatus = async () => {
    return getAuthData();
};

export const fetchVocab = async () => {
    try {
        const res = await API.get('/vocabs');
        return res.data.vocabs || (Array.isArray(res.data) ? res.data : []);
    } catch (e) {
        console.error("fetchVocab Error:", e.response?.data || e.message);
        throw e; 
    }
};

export const addVocab = async (vocabData) => {
    try {
        const res = await API.post('/vocabs', vocabData);
        const newVocab = res.data.vocab || res.data;
        
        if (!newVocab || (!newVocab._id && !newVocab.id)) {
            console.error("Server Response Error: Successful POST but no document ID returned.", res.data);
            throw new Error("API did not return a valid document ID.");
        }
        
        return newVocab._id || newVocab.id;

    } catch (error) {
        if (error.message.includes("API did not return")) {
            throw error;
        }

        console.error("addVocab Error:", error.response?.data || error.message);
        throw new Error(error.response?.data?.message || "Add vocab failed due to unknown server error.");
    }
};

export const viewVocabById = async (id) => {
    try {
        const res = await API.get(`/vocabs/${id}`);
        return res.data.vocab || res.data;
    } catch (error) {
        if (error.response?.status === 404) return null;
        throw error;
    }
};

export const updateVocabById = async (id, vocabData) => {
    try {
        const res = await API.put(`/vocabs/${id}`, vocabData);
        return res.data;
    } catch (error) {
        console.error("updateVocab Error:", error);
        throw error;
    }
};

export const deleteVocabById = async (id) => {
    try {
        const res = await API.delete(`/vocabs/${id}`);
        return res.data;
    } catch (error) {
        console.error("deleteVocab Error:", error);
        throw error;
    }
};

export const deleteAllVocabs = async () => {
    try {
        const res = await API.delete('/vocabs');
        return res.data;
    } catch (error) {
        console.error("deleteAllVocabs Error:", error);
        throw error;
    }
};

export const viewVocabByName = async (name) => {
    const allVocabs = await viewAllVocabs; 
    if (!name) return allVocabs;

    const searchName = name.toLowerCase();
    return allVocabs.filter(v =>
        (v.sourceText || '').toLowerCase().includes(searchName) ||
        (v.targetText || '').toLowerCase().includes(searchName)
    );
};

export const sortVocabsAsc = async () => {
    const allVocabs = await viewAllVocabs(); 
    return allVocabs.sort((a, b) =>
        (a.sourceText || '').localeCompare(b.sourceText || '')
    );
};

export const sortVocabsDesc = async () => {
    const allVocabs = await viewAllVocabs(); 
    return allVocabs.sort((a, b) =>
        (b.sourceText || '').localeCompare(a.sourceText || '')
    );
};

// Aliases
export const viewAllVocabs = fetchVocab;
export const viewAllVocabsSync = fetchVocab; 
export const createVocab = addVocab;

export const getCurrentUserId = async () => {
    const { userId } = getAuthData();
    return userId;
};

export default API;