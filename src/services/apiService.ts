
import { Patient, Appointment, ClinicalNote, CptCode, Provider, InsurancePayer, SystemUser, DiagnosisCode } from '../types';

const API_URL = '/api';

const handleResponse = async (response: Response) => {
  if (!response.ok) {
     const err = await response.json().catch(() => ({}));
     throw new Error(err.message || 'API Request Failed');
  }
  return await response.json();
};

export const apiService = {
  // Auth
  login: async (email: string, password: string, type: 'provider' | 'patient') => {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, type })
    });
    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Login failed');
    }
    return await response.json();
  },

  // Users
  getUsers: async (): Promise<SystemUser[]> => {
    const response = await fetch(`${API_URL}/users`);
    return response.ok ? await response.json() : [];
  },
  createUser: async (user: SystemUser) => handleResponse(await fetch(`${API_URL}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(user) })),

  // Patients
  getPatients: async (): Promise<Patient[]> => {
    const response = await fetch(`${API_URL}/patients`);
    return response.ok ? await response.json() : [];
  },
  createPatient: async (patient: Patient) => handleResponse(await fetch(`${API_URL}/patients`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patient) })),
  updatePatient: async (patient: Patient) => handleResponse(await fetch(`${API_URL}/patients/${patient.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patient) })),

  // Appointments
  getAppointments: async (): Promise<Appointment[]> => {
    const response = await fetch(`${API_URL}/appointments`);
    return response.ok ? await response.json() : [];
  },
  createAppointment: async (apt: Appointment) => handleResponse(await fetch(`${API_URL}/appointments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(apt) })),
  updateAppointment: async (apt: Appointment) => handleResponse(await fetch(`${API_URL}/appointments/${apt.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(apt) })),

  // Notes
  getNotes: async (): Promise<ClinicalNote[]> => {
    const response = await fetch(`${API_URL}/notes`);
    return response.ok ? await response.json() : [];
  },
  createNote: async (note: ClinicalNote) => handleResponse(await fetch(`${API_URL}/notes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(note) })),
  
  // --- SYSTEM CONFIG ---
  
  // Providers
  getProviders: async (): Promise<Provider[]> => {
    const response = await fetch(`${API_URL}/providers`);
    return response.ok ? await response.json() : [];
  },
  createProvider: async (p: Provider) => handleResponse(await fetch(`${API_URL}/providers`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) })),

  // Payers
  getPayers: async (): Promise<InsurancePayer[]> => {
    const response = await fetch(`${API_URL}/payers`);
    return response.ok ? await response.json() : [];
  },
  createPayer: async (p: InsurancePayer) => handleResponse(await fetch(`${API_URL}/payers`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) })),

  // CPT Codes
  getCpts: async (): Promise<CptCode[]> => {
    const response = await fetch(`${API_URL}/cpt`);
    return response.ok ? await response.json() : [];
  },
  saveCpt: async (c: CptCode) => handleResponse(await fetch(`${API_URL}/cpt`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c) })),
};
