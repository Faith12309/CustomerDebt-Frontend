import api from "../api/api";

export const getCategories = async () => {
    const response = await api.get("/Category");
    return response.data;
};

export const createCategory = async (name) => {
    const response = await api.post("/Category", { name });
    return response.data;
};

export const renameCategory = async (id, name) => {
    const response = await api.put(`/Category/${id}`, { name });
    return response.data;
};

export const deleteCategory = async (id) => {
    const response = await api.delete(`/Category/${id}`);
    return response.data;
};
