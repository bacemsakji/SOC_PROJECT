import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_BASE || '';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function graphqlQuery<T = any>(query: string, variables?: Record<string, any>): Promise<T> {
  const res = await api.post('/graphql', { query, variables });
  if (res.data.errors) {
    throw new Error(res.data.errors[0]?.message || 'GraphQL Error');
  }
  return res.data.data;
}

export async function soapVerifyCNAM(identifiantPatient: string, codeVignette: string, codeActe: string) {
  const xml = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:med="http://smarthealthcare.com/soap/medical">
    <soapenv:Header/>
    <soapenv:Body>
      <med:verifierDroitsCNAMRequest>
        <med:identifiantPatient>${identifiantPatient}</med:identifiantPatient>
        <med:codeVignette>${codeVignette}</med:codeVignette>
        <med:codeActe>${codeActe}</med:codeActe>
        <med:datePrestation>${new Date().toISOString().slice(0, 10)}</med:datePrestation>
      </med:verifierDroitsCNAMRequest>
    </soapenv:Body>
  </soapenv:Envelope>`;
  const res = await api.post('/soap', xml, {
    headers: { 'Content-Type': 'text/xml; charset=utf-8' },
  });
  return res.data;
}
