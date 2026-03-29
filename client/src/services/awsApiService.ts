// AWS API Service - Production-ready client for serverless backend
import axios, { AxiosInstance, AxiosResponse } from 'axios';

interface ApiResponse<T = any> {
  data: T;
  success: boolean;
  message?: string;
}

interface AuthResponse {
  user: {
    userId: string;
    email: string;
    displayName: string;
    profileComplete: boolean;
  };
  token: string;
}

interface Question {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  skill: string;
  level: string;
  type: string;
}

interface AIEvaluation {
  score: number;
  feedback: string;
  suggestions: string[];
}

interface LearningRecommendation {
  title: string;
  description: string;
  resource: string;
  timeEstimate: string;
  difficulty: string;
}

class AWSApiService {
  private api: AxiosInstance;
  private baseURL: string;
  private token: string | null = null;
  private _ready: boolean;

  constructor() {
    // Only use VITE_AWS_API_URL — leave empty if not configured yet
    this.baseURL = import.meta.env.VITE_AWS_API_URL || '';
    this._ready = !!this.baseURL; // false until AWS API Gateway is active

    this.api = axios.create({
      baseURL: this.baseURL || 'http://localhost', // dummy base — never called when _ready=false
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor: block all calls if AWS is not configured
    this.api.interceptors.request.use(
      (config) => {
        if (!this._ready) {
          return Promise.reject(new Error('AWS API not configured yet. Coming soon!'));
        }
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.clearToken();
          window.location.href = '/login';
        }

        if (error.response?.status === 429) {
          throw new Error('Too many requests. Please try again later.');
        }

        throw error;
      }
    );

    // Load token from localStorage
    this.loadToken();
  }

  /** Returns true only when VITE_AWS_API_URL is set and AWS Gateway is live */
  isReady(): boolean {
    return this._ready;
  }

  private loadToken(): void {
    const token = localStorage.getItem('aws_auth_token');
    if (token) {
      this.token = token;
    }
  }

  private saveToken(token: string): void {
    this.token = token;
    localStorage.setItem('aws_auth_token', token);
  }

  private clearToken(): void {
    this.token = null;
    localStorage.removeItem('aws_auth_token');
  }

  // Authentication Methods
  async register(email: string, password: string, displayName: string): Promise<AuthResponse> {
    try {
      const response = await this.api.post('/auth/register', {
        email,
        password,
        displayName,
      });

      const { user, token } = response.data;
      this.saveToken(token);

      return { user, token };
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Registration failed');
    }
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await this.api.post('/auth/login', {
        email,
        password,
      });

      const { user, token } = response.data;
      this.saveToken(token);

      return { user, token };
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Login failed');
    }
  }

  async logout(): Promise<void> {
    try {
      await this.api.post('/auth/logout');
    } catch (error) {
      // Logout should succeed even if API call fails
      console.warn('Logout API call failed:', error);
    } finally {
      this.clearToken();
    }
  }

  async verifyToken(): Promise<any> {
    try {
      const response = await this.api.get('/auth/verify');
      return response.data.user;
    } catch (error) {
      this.clearToken();
      throw error;
    }
  }

  // Question Methods
  async generateQuestions(skill: string, level: string, count: number = 10): Promise<Question[]> {
    try {
      const response = await this.api.post('/questions/generate', {
        skill,
        level,
        count,
      });

      return response.data.questions;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to generate questions');
    }
  }

  async getQuestionsBySkill(skill: string, level: string, count: number = 10): Promise<Question[]> {
    try {
      const response = await this.api.get('/questions/skill', {
        params: { skill, level, count },
      });

      return response.data.questions;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get questions');
    }
  }

  async getQuestionStats(): Promise<any> {
    try {
      const response = await this.api.get('/questions/stats');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get question stats');
    }
  }

  // AI Methods
  async chatWithAI(message: string, context?: string): Promise<string> {
    try {
      const response = await this.api.post('/ai/chat', {
        message,
        context,
      });

      return response.data.response;
    } catch (error: any) {
      if (error.message.includes('rate limit')) {
        throw new Error('AI chat rate limit exceeded. Please try again later.');
      }
      throw new Error(error.response?.data?.error || 'AI chat failed');
    }
  }

  async evaluateCode(code: string, language: string, problem: string): Promise<AIEvaluation> {
    try {
      const response = await this.api.post('/ai/evaluate-code', {
        code,
        language,
        problem,
      });

      return response.data;
    } catch (error: any) {
      if (error.message.includes('rate limit')) {
        throw new Error('Code evaluation rate limit exceeded. Please try again later.');
      }
      throw new Error(error.response?.data?.error || 'Code evaluation failed');
    }
  }

  async getLearningRecommendations(skillLevel: string, weakAreas: string[]): Promise<LearningRecommendation[]> {
    try {
      const response = await this.api.post('/ai/recommendations', {
        skillLevel,
        weakAreas,
      });

      return response.data.recommendations;
    } catch (error: any) {
      if (error.message.includes('rate limit')) {
        throw new Error('Recommendations rate limit exceeded. Please try again later.');
      }
      throw new Error(error.response?.data?.error || 'Failed to get recommendations');
    }
  }

  async getAIHealthStatus(): Promise<any> {
    try {
      const response = await this.api.get('/ai/health');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get AI health status');
    }
  }

  // Evaluation Methods
  async submitEvaluation(answers: any[], skill: string, level: string): Promise<any> {
    try {
      const response = await this.api.post('/evaluations/submit', {
        answers,
        skill,
        level,
        timestamp: new Date().toISOString(),
      });

      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to submit evaluation');
    }
  }

  async getUserEvaluations(userId: string): Promise<any[]> {
    try {
      const response = await this.api.get(`/evaluations/user/${userId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get user evaluations');
    }
  }

  // Progress Methods
  async getUserProgress(userId: string): Promise<any> {
    try {
      const response = await this.api.get(`/progress/user/${userId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get user progress');
    }
  }

  async updateUserProgress(userId: string, progressData: any): Promise<any> {
    try {
      const response = await this.api.put(`/progress/user/${userId}`, progressData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to update user progress');
    }
  }

  // Career Methods
  async getCareers(): Promise<any[]> {
    try {
      const response = await this.api.get('/careers');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get careers');
    }
  }

  async getCareerDetails(careerId: string): Promise<any> {
    try {
      const response = await this.api.get(`/careers/${careerId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get career details');
    }
  }

  async selectCareer(careerId: string): Promise<any> {
    try {
      const response = await this.api.post('/careers/select', { careerId });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to select career');
    }
  }

  // Admin Methods (if user has admin privileges)
  async getAdminStats(): Promise<any> {
    try {
      const response = await this.api.get('/admin/stats');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get admin stats');
    }
  }

  async getAdminUsers(): Promise<any[]> {
    try {
      const response = await this.api.get('/admin/users');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get admin users');
    }
  }

  async importQuestions(csvData: any): Promise<any> {
    try {
      const response = await this.api.post('/admin/import-csv', csvData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to import questions');
    }
  }

  // Utility Methods
  isAuthenticated(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }

  setBaseURL(url: string): void {
    this.baseURL = url;
    this.api.defaults.baseURL = url;
  }

  // Health check
  async healthCheck(): Promise<any> {
    try {
      const response = await this.api.get('/health');
      return response.data;
    } catch (error: any) {
      throw new Error('API health check failed');
    }
  }
}

// Create singleton instance
const awsApiService = new AWSApiService();

export default awsApiService;
export type { AuthResponse, Question, AIEvaluation, LearningRecommendation };