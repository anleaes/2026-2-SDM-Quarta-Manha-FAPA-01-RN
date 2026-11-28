// Endereço da API Django (backend do VetApp).
// No navegador use localhost. No celular (Expo Go) troque pelo IP do computador,
// por exemplo 'http://192.168.0.10:8000', e rode o Django com: python manage.py runserver 0.0.0.0:8000
export const API_URL = 'http://localhost:8000';

// Token recebido no login em /token-autenticacao/ (Roteiro-13).
let token = '';

export const setToken = (newToken: string) => {
  token = newToken;
};

export const authHeaders = () => ({
  Authorization: `Token ${token}`,
});
