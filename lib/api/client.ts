import { Platform } from 'react-native';

// 🔧 Cambiá a true para usar datos mock sin backend
const USE_MOCK = false;

const getDefaultApiUrl = () => {
  if (process.env.API_URL) return process.env.API_URL;
  if (Platform.OS === 'android') return 'http://10.0.2.2:3001/api';
  if (Platform.OS === 'ios') return 'http://192.168.0.176:3001/api';
  return 'http://localhost:3001/api';
};

const API_URL = getDefaultApiUrl();

console.log("🔧 API_URL configurada:", API_URL, "Platform:", Platform.OS, "Mock:", USE_MOCK);

// Obtener token del store (se pasa en cada llamada)
let _token: string | null = null;

export function setApiToken(token: string | null) {
  console.log("🔑 Token actualizado:", token ? "Presente" : "Nulo");
  _token = token;
}

async function apiRequest(
  endpoint: string,
  options: {
    method?: string;
    headers?: Record<string, string>;
    body?: any;
    token?: string;
  } = {},
) {
  const { method = "GET", headers = {}, body, token = _token } = options;

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers,
  };

  if (token) {
    requestHeaders["Authorization"] = `Bearer ${token}`;
  }

  const url = `${API_URL}${endpoint}`;
  console.log("📡 Haciendo petición:", { method, url, body, hasToken: !!token });

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });

    console.log("📥 Respuesta recibida:", { status: response.status, ok: response.ok, url });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Error en respuesta:", errorText);
      let error;
      try {
        error = JSON.parse(errorText);
      } catch {
        error = { message: errorText || `Error ${response.status}` };
      }
      throw new Error(error.message || `Error ${response.status}`);
    }

    const data = await response.json();
    console.log("✅ Datos recibidos:", data);
    // Tu backend envuelve las respuestas en { data: ... }
    if (data && typeof data === 'object' && 'data' in data) {
      return data.data;
    }
    return data;
  } catch (error: any) {
    console.error("❌ Error en fetch:", error.message, error);
    throw error;
  }
}

export const api = {
  get: (endpoint: string, token?: string) =>
    apiRequest(endpoint, { method: "GET", token }),

  post: (endpoint: string, data: any, token?: string) =>
    apiRequest(endpoint, { method: "POST", body: data, token }),

  put: (endpoint: string, data: any, token?: string) =>
    apiRequest(endpoint, { method: "PUT", body: data, token }),

  patch: (endpoint: string, data: any, token?: string) =>
    apiRequest(endpoint, { method: "PATCH", body: data, token }),

  delete: (endpoint: string, token?: string) =>
    apiRequest(endpoint, { method: "DELETE", token }),
};

import { DEFAULT_CATEGORIES } from "../../types";

// Mock data para desarrollo sin backend
const mockUser = {
  id: "1",
  name: "Usuario Demo",
  email: "demo@gastito.com",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const mockExpenses = [
  { id: "1", amount: 1500, category: "alimentos", description: "Almuerzo", date: new Date().toISOString() },
  { id: "2", amount: 5000, category: "transporte", description: "Uber", date: new Date().toISOString() },
  { id: "3", amount: 3000, category: "entretenimiento", description: "Cine", date: new Date().toISOString() },
];

const mockSavingsGoals = [
  { id: "1", name: "Vacaciones", targetAmount: 100000, currentAmount: 25000, targetDate: "2026-12-31", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

// Endpoints de autenticación
export const authAPI = {
  login: (email: string, password: string) => {
    if (USE_MOCK) {
      console.log("🔧 Usando mock login");
      return Promise.resolve({ user: mockUser, token: "mock-token-123" });
    }
    return api.post("/auth/login", { email, password });
  },
  register: (name: string, email: string, password: string) => {
    if (USE_MOCK) {
      console.log("🔧 Usando mock register");
      return Promise.resolve({ user: { ...mockUser, name, email }, token: "mock-token-123" });
    }
    return api.post("/auth/register", { name, email, password });
  },
  getProfile: (token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Usando mock getProfile");
      return Promise.resolve(mockUser);
    }
    return api.get("/auth/me", token);
  },
  updateProfile: (data: any, token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Usando mock updateProfile");
      return Promise.resolve({ ...mockUser, ...data });
    }
    return api.put("/auth/me", data, token);
  },
  changePassword: (data: any, token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Usando mock changePassword");
      return Promise.resolve();
    }
    return api.patch("/auth/password", data, token);
  },
};

// Endpoints de gastos
export const expensesAPI = {
  list: (token: string, params?: any) => {
    if (USE_MOCK) {
      console.log("🔧 Mock: list expenses");
      return Promise.resolve([...mockExpenses]);
    }
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get(`/expenses${query}`, token);
  },
  create: (data: any, token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Mock: create expense", data);
      const newExpense = { id: Date.now().toString(), ...data, date: new Date().toISOString() };
      mockExpenses.push(newExpense);
      return Promise.resolve(newExpense);
    }
    return api.post("/expenses", data, token);
  },
  getSummary: (token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Mock: expenses summary");
      return Promise.resolve([
        { category: "Comida", total: 1500, count: 1, color: "#60A5FA" },
        { category: "Transporte", total: 5000, count: 1, color: "#FBBF24" },
      ]);
    }
    return api.get("/expenses/summary", token);
  },
  getById: (id: string, token: string) => {
    if (USE_MOCK) {
      const expense = mockExpenses.find(e => e.id === id);
      return Promise.resolve(expense || mockExpenses[0]);
    }
    return api.get(`/expenses/${id}`, token);
  },
  update: (id: string, data: any, token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Mock: update expense", id, data);
      const index = mockExpenses.findIndex(e => e.id === id);
      if (index !== -1) mockExpenses[index] = { ...mockExpenses[index], ...data };
      return Promise.resolve(mockExpenses[index]);
    }
    return api.put(`/expenses/${id}`, data, token);
  },
  delete: (id: string, token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Mock: delete expense", id);
      const index = mockExpenses.findIndex(e => e.id === id);
      if (index !== -1) mockExpenses.splice(index, 1);
      return Promise.resolve();
    }
    return api.delete(`/expenses/${id}`, token);
  },
};

// Endpoints de ahorros (savings)
export const savingsAPI = {
  list: (token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Mock: list savings");
      return Promise.resolve([...mockSavingsGoals]);
    }
    return api.get("/savings", token);
  },
  create: (data: any, token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Mock: create savings", data);
      const newGoal = { id: Date.now().toString(), ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      mockSavingsGoals.push(newGoal);
      return Promise.resolve(newGoal);
    }
    return api.post("/savings", data, token);
  },
  getProjection: (token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Mock: savings projection");
      return Promise.resolve({ projectedAmount: 50000, monthsToGoal: 6 });
    }
    return api.get("/savings/projection", token);
  },
  getById: (id: string, token: string) => {
    if (USE_MOCK) {
      const goal = mockSavingsGoals.find(g => g.id === id);
      return Promise.resolve(goal || mockSavingsGoals[0]);
    }
    return api.get(`/savings/${id}`, token);
  },
  update: (id: string, data: any, token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Mock: update savings", id, data);
      const index = mockSavingsGoals.findIndex(g => g.id === id);
      if (index !== -1) mockSavingsGoals[index] = { ...mockSavingsGoals[index], ...data };
      return Promise.resolve(mockSavingsGoals[index]);
    }
    return api.put(`/savings/${id}`, data, token);
  },
  delete: (id: string, token: string) => {
    if (USE_MOCK) {
      console.log("🔧 Mock: delete savings", id);
      const index = mockSavingsGoals.findIndex(g => g.id === id);
      if (index !== -1) mockSavingsGoals.splice(index, 1);
      return Promise.resolve();
    }
    return api.delete(`/savings/${id}`, token);
  },
};


