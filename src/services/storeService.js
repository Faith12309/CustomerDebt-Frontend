import api from "../api/api";

export const getStores = async () => {
    const response = await api.get("/Store");
    return response.data;
};

export const createStore = async (data) => {
    const response = await api.post("/Store", data);
    return response.data;
};

export const updateStore = async (id, data) => {
    const response = await api.put(`/Store/${id}`, data);
    return response.data;
};
