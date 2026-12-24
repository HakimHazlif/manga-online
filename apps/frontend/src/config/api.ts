// TODO: remove URL_API
export const URL_API = `${process.env.SERVER_URL}/api/v4`;
export const API_BASE = `${process.env.SERVER_URL}/api/v4`;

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
