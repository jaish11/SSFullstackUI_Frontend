import axios from "axios";
import type { AxiosResponse } from "axios";

const API_URL = "http://localhost:7070/api/languages";

export interface Language {
  _id: string;
  name: string;
}

export interface NewLanguage {
  name: string; 
}

export const getLanguages = (): Promise<AxiosResponse<Language[]>> =>
  axios.get(API_URL);

export const getLanguageById = (id: string): Promise<AxiosResponse<Language>> =>
  axios.get(`${API_URL}/${id}`);

export const addLanguage = (
  language: NewLanguage
): Promise<AxiosResponse<Language>> => axios.post(API_URL, language);

export const updateLanguage = (
  id: string,
  language: NewLanguage
): Promise<AxiosResponse<Language>> => axios.put(`${API_URL}/${id}`, language);

export const deleteLanguage = (id: string): Promise<AxiosResponse<void>> =>
  axios.delete(`${API_URL}/${id}`);
