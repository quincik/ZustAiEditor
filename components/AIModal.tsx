
import React from 'react';
import { SparklesIcon, CloseIcon } from './Icons';
import { AIActionType } from '../types';

interface AIModalProps {
  isOpen: boolean;
  aiMode: 'draft' | 'edit';
  selectedText: string;
  generatedContent: string;
  aiPrompt: string;
  setAiPrompt: (prompt: string) => void;
  isGenerating: boolean;
  runAI: (action?: AIActionType) => void;
  setGeneratedContent: (content: string) => void;
  applyAIResult: () => void;
  closeModal: () => void;
  t: any;
}

const AIActionButton: React.FC<{ onClick: () => void; label: string }> = ({ onClick, label }) => (
  <button 
    onClick={onClick}
    className="p-2 text-xs sm:text-sm font-medium text-primary bg-panel border border-border rounded-lg hover:border-brand hover:bg-hover-item hover:text-brand transition-all text-left"
  >
    {label}
  </button>
);

export const AIModal: React.FC<AIModalProps> = ({
  isOpen,
  aiMode,
  selectedText,
  generatedContent,
  aiPrompt,
  setAiPrompt,
  isGenerating,
  runAI,
  setGeneratedContent,
  applyAIResult,
  closeModal,
  t
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 ai-modal">
      <div className="bg-panel rounded-xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200 border border-border">
        
        <div className="p-4 border-b border-border flex justify-between items-center">
          <h3 className="font-semibold text-primary flex items-center gap-2">
            <SparklesIcon className="w-4 h-4 text-brand" />
            {aiMode === 'edit' ? t.ai.modalTitleEdit : t.ai.modalTitleDraft}
          </h3>
          <button onClick={closeModal} className="text-secondary hover:text-primary p-1">
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto custom-scrollbar">
          {aiMode === 'edit' && (
            <div className="mb-4 p-3 bg-app rounded-lg border border-border text-sm text-secondary italic line-clamp-3">
              "{selectedText}"
            </div>
          )}

          {!generatedContent ? (
            <div className="space-y-3">
              {aiMode === 'edit' ? (
                <div className="grid grid-cols-2 gap-2">
                  <AIActionButton onClick={() => runAI(AIActionType.FIX_GRAMMAR)} label={t.ai.actions.fixGrammar} />
                  <AIActionButton onClick={() => runAI(AIActionType.IMPROVE_WRITING)} label={t.ai.actions.improveWriting} />
                  <AIActionButton onClick={() => runAI(AIActionType.MAKE_SHORTER)} label={t.ai.actions.makeShorter} />
                  <AIActionButton onClick={() => runAI(AIActionType.CHANGE_TONE_PROFESSIONAL)} label={t.ai.actions.makeProfessional} />
                </div>
              ) : (
                <div className="text-sm text-secondary mb-2">{t.ai.helper}</div>
              )}
              
              <div className="relative">
                <textarea 
                  className="w-full bg-panel border border-border text-primary rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand focus:border-transparent outline-none"
                  rows={3}
                  placeholder={aiMode === 'edit' ? t.ai.promptPlaceholderEdit : t.ai.promptPlaceholderDraft}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      runAI(aiMode === 'edit' ? AIActionType.CUSTOM : undefined);
                    }
                  }}
                />
                <button 
                  onClick={() => runAI(aiMode === 'edit' ? AIActionType.CUSTOM : undefined)}
                  disabled={!aiPrompt.trim() || isGenerating}
                  className="absolute bottom-2 right-2 bg-brand text-brand-fg p-1.5 rounded-md hover:opacity-90 transition-colors disabled:opacity-50"
                >
                  <SparklesIcon className="w-3 h-3" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
               <div className="prose prose-sm max-w-none p-4 bg-app border border-border rounded-lg max-h-60 overflow-y-auto text-primary custom-scrollbar" dangerouslySetInnerHTML={{__html: generatedContent}} />
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border bg-app/50 rounded-b-xl flex justify-end gap-2">
          {generatedContent ? (
            <>
              <button onClick={() => setGeneratedContent('')} className="px-4 py-2 text-sm font-medium text-secondary hover:bg-hover-item rounded-lg">{t.ai.tryAgain}</button>
              <button onClick={applyAIResult} className="px-4 py-2 text-sm font-medium bg-brand text-brand-fg hover:opacity-90 rounded-lg shadow-sm">
                {aiMode === 'edit' ? t.ai.replaceSelection : t.ai.insertText}
              </button>
            </>
          ) : (
             isGenerating && <div className="flex items-center gap-2 text-sm text-brand font-medium"><div className="animate-spin rounded-full h-4 w-4 border-2 border-brand border-t-transparent"></div> {t.ai.generating}</div>
          )}
        </div>
      </div>
    </div>
  );
};
