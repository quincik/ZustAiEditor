
import React from 'react';

export type Theme = 'light' | 'dark' | 'warm';
export type Language = 'en' | 'zh' | 'de';

export enum AIActionType {
  FIX_GRAMMAR = 'Fix Grammar & Spelling',
  IMPROVE_WRITING = 'Improve Writing',
  MAKE_SHORTER = 'Make Shorter',
  MAKE_LONGER = 'Make Longer',
  CHANGE_TONE_PROFESSIONAL = 'Make Professional',
  CHANGE_TONE_CASUAL = 'Make Casual',
  CONTINUE_WRITING = 'Continue Writing',
  CUSTOM = 'Custom Prompt'
}

export type AIProvider = 'gemini' | 'deepseek' | 'tencent';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  model: string;
  baseUrl?: string;
}

export interface AIState {
  isGenerating: boolean;
  error: string | null;
  result: string | null;
}

export interface EditorState {
  htmlContent: string;
  showSource: boolean;
  activeFormats: Record<string, boolean>;
  currentFont: string;
  currentSize: string;
  isCodeBlock: boolean;
  codeLanguage: string;
  selectionRange: Range | null;
  selectedText: string;
}

export interface EditorActions {
  setHtmlContent: (html: string) => void;
  toggleSource: () => void;
  execCmd: (command: string, value?: string) => void;
  handleInput: () => void;
  handleSourceChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  updateSelection: () => void;
  updateCodeLanguage: (lang: string) => void;
  setSelectedText: (text: string) => void;
  setSelectionRange: (range: Range | null) => void;
}