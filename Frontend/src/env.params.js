const ENVIRONMENTS = {
  local: {
    apiBaseUrl: 'https://localhost:57465/api'
  },
  dev: {
    apiBaseUrl: 'https://dev.example.com/api'
  }
};

const mode = import.meta.env.VITE_APP_ENV || import.meta.env.MODE;
const envKey = mode === 'development' ? 'local' : mode === 'production' ? 'dev' : mode;

const config = ENVIRONMENTS[envKey] ?? ENVIRONMENTS.local;

export default config;
