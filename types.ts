export interface ProjectFile {
  path: string;
  content: string;
  language?: string;
}

export interface TerminalLine {
  id: string;
  type: 'info' | 'success' | 'error' | 'warning' | 'command';
  content: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
}

export interface AIResponse {
  files: Array<{ path: string; content: string }>;
  explanation: string;
  commands: string[]; // Commands to simulate running in terminal
}
