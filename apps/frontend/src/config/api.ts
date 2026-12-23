// TODO: remove URL_API
export const URL_API = process.env.SERVER_API_BASE;
export const API_BASE = process.env.SERVER_API_BASE;

type ServerApis = {
  AUTH: {
    REFRESH: string;
    LOGIN: string;
  };
  MANGA: string;
  CHAPTERS: string;
};

export const SERVER_API: ServerApis = {
  AUTH: {
    REFRESH: `${API_BASE}/auth/refresh`,
    LOGIN: `${API_BASE}/auth/login`,
  },
  MANGA: `${API_BASE}/manga`,
  CHAPTERS: `${API_BASE}/chapters`,
};
