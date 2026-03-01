export type MemoryType = 'stack' | 'heap' | 'register' | 'cache';

export interface MemoryNode {
  id: string;
  type: MemoryType;
  label: string;
  content: string;
  timestamp: number;
  importance: number; // 0-1
}

export interface MentalContext {
  nodes: MemoryNode[];
  activeTaskId: string | null;
  cognitiveLoad: number; // 0-100
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
