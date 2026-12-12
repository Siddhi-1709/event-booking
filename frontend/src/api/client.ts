import axios from "axios";
import { loadSession } from "../auth/storage";

// Empty in development (the Vite proxy forwards /api); set in production.
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? "" });

api.interceptors.request.use((config) => {
  const session = loadSession();
  if (session) config.headers.Authorization = `Bearer ${session.token}`;
  return config;
});

interface ApiErrorBody {
  error?: string;
  details?: { field: string; message: string }[];
}

/** Turns any failure into a message that is safe to show the user. */
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as ApiErrorBody | undefined;
    if (body?.details?.length) return body.details.map((d) => d.message).join(". ");
    if (body?.error) return body.error;
    if (!err.response) return "Cannot reach the server. Please try again.";
  }
  return "Something went wrong. Please try again.";
}