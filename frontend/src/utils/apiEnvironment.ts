// API Environment Configuration Utility
export interface ApiEnvironment {
  name: 'development' | 'production' | 'local';
  apiUrl: string;
  clientUrl: string;
  debug: boolean;
}

class ApiEnvironmentManager {
  private environment: ApiEnvironment;

  constructor() {
    this.environment = this.detectEnvironment();
    this.logEnvironment();
  }

  private detectEnvironment(): ApiEnvironment {
    const isDev = import.meta.env.DEV;
    const viteApiUrl = import.meta.env.VITE_API_URL;
    const viteClientUrl = import.meta.env.VITE_CLIENT_URL;
    const viteDebug = import.meta.env.VITE_DEBUG === 'true';

    // If running in container with host.docker.internal
    if (viteApiUrl?.includes('host.docker.internal')) {
      return {
        name: 'local',
        apiUrl: viteApiUrl,
        clientUrl: viteClientUrl || 'http://localhost:5173',
        debug: true,
      };
    }

    // Development environment (localhost backend)
    if (isDev || viteApiUrl?.includes('localhost')) {
      return {
        name: 'development',
        apiUrl: viteApiUrl || 'http://localhost:3000',
        clientUrl: viteClientUrl || 'http://localhost:5173',
        debug: viteDebug !== false,
      };
    }

    // Production environment
    return {
      name: 'production',
      apiUrl: viteApiUrl || 'https://api.algomate.kroww.com',
      clientUrl: viteClientUrl || 'https://algomate.kroww.com',
      debug: false,
    };
  }

  private logEnvironment() {
    if (this.environment.debug) {
      console.group('🔧 API Environment Configuration');
      console.log('Environment:', this.environment.name);
      console.log('API URL:', this.environment.apiUrl);
      console.log('Client URL:', this.environment.clientUrl);
      console.log('Debug Mode:', this.environment.debug);
      console.log('Vite Mode:', import.meta.env.MODE);
      console.groupEnd();
    }
  }

  public getApiUrl(): string {
    return this.environment.apiUrl;
  }

  public getFullApiUrl(): string {
    return `${this.environment.apiUrl}/api/v1`;
  }

  public getClientUrl(): string {
    return this.environment.clientUrl;
  }

  public isDebug(): boolean {
    return this.environment.debug;
  }

  public getEnvironmentName(): string {
    return this.environment.name;
  }

  public isProduction(): boolean {
    return this.environment.name === 'production';
  }

  public isDevelopment(): boolean {
    return this.environment.name === 'development' || this.environment.name === 'local';
  }
}

// Create singleton instance
export const apiEnv = new ApiEnvironmentManager();

// Export commonly used values
export const API_BASE_URL = apiEnv.getFullApiUrl();
export const CLIENT_URL = apiEnv.getClientUrl();
export const IS_PRODUCTION = apiEnv.isProduction();
export const IS_DEBUG = apiEnv.isDebug();

export default apiEnv;
