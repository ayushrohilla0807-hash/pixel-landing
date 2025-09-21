/**
 * Shared types between client and server for Track My Bed – Emergency Response
 */

export interface Ambulance {
  id: string;
  name: string;
  lat: number;
  lon: number;
  phone: string;
  available: number; // available units
  total: number; // total units
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  lat: number;
  lon: number;
  phone: string;
  onDuty: boolean;
}

export interface AppState {
  ambulances: Ambulance[];
  doctors: Doctor[];
  updatedAt: number;
}

export interface UpdateRequest<T = any> {
  type: "ambulance" | "doctor";
  id: string;
  changes: Partial<T>;
}

export interface UpdateResponse {
  ok: true;
}

export interface DemoResponse {
  message: string;
}
