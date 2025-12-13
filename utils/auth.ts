
export const setTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem('aera_access_token', accessToken);
  localStorage.setItem('aera_refresh_token', refreshToken);
};

export const getAccessToken = () => localStorage.getItem('aera_access_token');
export const getRefreshToken = () => localStorage.getItem('aera_refresh_token');

export const clearTokens = () => {
  localStorage.removeItem('aera_access_token');
  localStorage.removeItem('aera_refresh_token');
};

export const isAuthenticated = () => !!getAccessToken();
