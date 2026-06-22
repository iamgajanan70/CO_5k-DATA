export interface UserProfile {
  id: string;
  email: string;
  username: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface HeaderPair {
  key: string;
  value: string;
}

export interface Endpoint {
  id: string;
  projectId: string;
  name: string;
  description: string;
  path: string; // e.g. "/users", "/products/:id"
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  responseStatus: number;
  responseDelay: number; // in milliseconds (e.g., 0, 500, 1000, 2000)
  responseBody: string; // JSON string
  responseHeaders: HeaderPair[];
  isAuthRequired: boolean;
  errorRate: number; // 0 to 100 (percentage rate of simulated failure)
  customErrorStatus: number; // status code to return on failure (e.g. 500, 403, 400)
  createdAt: string;
  updatedAt: string;
}

export interface RequestLog {
  id: string;
  projectId: string;
  endpointId?: string; // matched endpoint, if any
  path: string;
  method: string;
  requestHeaders: Record<string, string>;
  requestBody: string;
  queryParams: Record<string, string>;
  responseStatus: number;
  responseTimeMs: number;
  isErrorSimulated: boolean;
  timestamp: string;
  ipAddress?: string;
}

export interface ApiKey {
  id: string;
  projectId: string;
  name: string;
  key: string; // active secret key e.g. "sk_mock_xxxx"
  isEnabled: boolean;
  createdAt: string;
}

export interface WebhookSession {
  id: string;
  name: string;
  createdAt: string;
}

export interface WebhookRequest {
  id: string;
  webhookId: string;
  method: string;
  headers: Record<string, string>;
  body: string;
  queryParams: Record<string, string>;
  timestamp: string;
  ipAddress?: string;
}

export interface AiGeneratedEndpoint {
  name: string;
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  responseStatus: number;
  responseBody: string; // Pretty formatted JSON
  description: string;
}

export interface AiGenerationResult {
  summary: string;
  endpoints: AiGeneratedEndpoint[];
  openApiDoc: string; // OpenAPI spec in YAML or JSON format
}
