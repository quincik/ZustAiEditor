
import React, { useState, useEffect } from 'react';
import { AIConfig, AIProvider } from '../types';
import { SettingsIcon, CloseIcon } from './Icons';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AIConfig;
  onSave: (config: AIConfig) => void;
  t: any;
}

const DEFAULTS = {
  gemini: {
    model: 'gemini-2.5-flash',
    baseUrl: ''
  },
  deepseek: {
    model: 'deepseek-chat',
    baseUrl: 'https://api.deepseek.com/v1'
  },
  tencent: {
    model: 'hunyuan-standard',
    baseUrl: 'https://api.hunyuan.cloud.tencent.com/v1'
  }
};

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, config, onSave, t }) => {
  const [formData, setFormData] = useState<AIConfig>(config);

  useEffect(() => {
    if (isOpen) {
      setFormData(config);
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const handleChange = (key: keyof AIConfig, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [key]: value };
      // If provider changes, reset model/url defaults if not set by user previously or just use defaults
      if (key === 'provider') {
        const defaults = DEFAULTS[value as AIProvider];
        newData.model = defaults.model;
        newData.baseUrl = defaults.baseUrl;
        newData.apiKey = ''; // Clear API key for safety when switching
      }
      return newData;
    });
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-panel rounded-xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200 border border-border" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-primary mb-6 flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-brand" />
          {t.settings.title}
        </h3>

        <div className="space-y-4">
          {/* Provider Select */}
          <div>
            <label className="block text-sm font-medium text-secondary mb-1">{t.settings.provider}</label>
            <select
              value={formData.provider}
              onChange={(e) => handleChange('provider', e.target.value as AIProvider)}
              className="w-full border border-border bg-app text-primary rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-brand focus:border-transparent outline-none"
            >
              <option value="gemini">{t.settings.providers.gemini}</option>
              <option value="deepseek">{t.settings.providers.deepseek}</option>
              <option value="tencent">{t.settings.providers.tencent}</option>
            </select>
          </div>

          {/* API Key */}
          <div>
            <label className="block text-sm font-medium text-secondary mb-1">{t.settings.apiKey}</label>
            <input
              type="password"
              value={formData.apiKey}
              onChange={(e) => handleChange('apiKey', e.target.value)}
              placeholder={t.settings.placeholder.apiKey}
              className="w-full border border-border bg-app text-primary rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-brand focus:border-transparent outline-none font-mono"
            />
            <p className="text-xs text-secondary mt-1">{t.settings.help}</p>
          </div>

          {/* Model Name */}
          <div>
            <label className="block text-sm font-medium text-secondary mb-1">{t.settings.model}</label>
            <input
              type="text"
              value={formData.model}
              onChange={(e) => handleChange('model', e.target.value)}
              placeholder={t.settings.placeholder.model}
              className="w-full border border-border bg-app text-primary rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-brand focus:border-transparent outline-none font-mono"
            />
          </div>
          
          {/* Base URL (Optional) */}
          {formData.provider !== 'gemini' && (
             <div>
                <label className="block text-sm font-medium text-secondary mb-1">{t.settings.baseUrl}</label>
                <input
                  type="text"
                  value={formData.baseUrl}
                  onChange={(e) => handleChange('baseUrl', e.target.value)}
                  placeholder="https://api.example.com/v1"
                  className="w-full border border-border bg-app text-primary rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-brand focus:border-transparent outline-none font-mono"
                />
             </div>
          )}

        </div>

        <div className="flex justify-end gap-2 mt-8">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-secondary hover:bg-hover-item rounded-lg"
          >
            {t.settings.cancel}
          </button>
          <button 
            onClick={() => {
                onSave(formData);
                onClose();
            }}
            className="px-4 py-2 text-sm font-medium bg-brand text-brand-fg hover:opacity-90 rounded-lg shadow-sm"
          >
            {t.settings.save}
          </button>
        </div>
      </div>
    </div>
  );
};