
import React, { useEffect, useRef } from 'react';
import { SparklesIcon, CloseIcon, CopyIcon, CheckIcon, EraserIcon,  } from './Icons';
import { AIActionType } from '../types';

interface AISidebarProps {
  isOpen: boolean;
  selectedText: string;
  generatedContent: string;
  isGenerating: boolean;
  runAI: (isEdit: boolean, action: AIActionType, prompt: string) => void;
  setGeneratedContent: (content: string) => void;
  applyAIResult: (shouldAppend?: boolean) => void;
  closeSidebar: () => void;
  onClearSelection: () => void;
  t: any;
}

const AIActionButton: React.FC<{ onClick: () => void; label: string }> = ({ onClick, label }) => (
  <button 
    onClick={onClick}
    className="p-3 text-xs sm:text-sm font-medium text-primary bg-app border border-border rounded-lg hover:border-brand hover:bg-hover-item hover:text-brand transition-all text-left w-full flex items-center justify-between group"
  >
    <span>{label}</span>
    <SparklesIcon className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-brand" />
  </button>
);

export const AISidebar: React.FC<AISidebarProps> = ({
  isOpen,
  selectedText,
  generatedContent,
  isGenerating,
  runAI,
  setGeneratedContent,
  applyAIResult,
  closeSidebar,
  onClearSelection,
  t
}) => {
  const [prompt, setPrompt] = React.useState('');
  const [copied, setCopied] = React.useState(false);
  const resultEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of result
  useEffect(() => {
    if (resultEndRef.current) {
      resultEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [generatedContent]);

  const isEditMode = !!selectedText && selectedText.trim().length > 0;

  const handleRun = (action: AIActionType = AIActionType.CUSTOM) => {
    runAI(isEditMode, action, prompt);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <div 
      className={`
        fixed inset-y-0 right-0 z-30 bg-panel border-l border-border shadow-2xl md:shadow-none
        md:static md:z-auto
        transition-all duration-300 ease-in-out flex flex-col flex-shrink-0 overflow-hidden
        ${isOpen ? 'translate-x-0 w-80 md:w-72 lg:w-80' : 'translate-x-full md:translate-x-0 md:w-0 md:border-l-0'}
      `}
      style={{ width: isOpen && typeof window !== 'undefined' && window.innerWidth < 768 ? '100%' : undefined }} 
    >
        {/* Header */}
        <div className="p-4 border-b border-border flex justify-between items-center bg-panel shrink-0 min-w-[18rem]">
          <h3 className="font-semibold text-primary flex items-center gap-2">
            <SparklesIcon className="w-4 h-4 text-brand" />
            {isEditMode ? t.ai.modalTitleEdit : t.ai.modalTitleDraft}
          </h3>
          <button onClick={closeSidebar} className="text-secondary hover:text-primary p-1 rounded-md hover:bg-hover-item">
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Content Scroll Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 flex flex-col gap-4 min-w-[18rem]">
          
          {/* Context Preview (Edit Mode) */}
          {isEditMode && !generatedContent && (
            <div className="p-3 bg-app/50 rounded-lg border border-border relative group">
              <div className="flex justify-between items-center mb-1">
                <div className="text-xs font-medium text-secondary uppercase tracking-wider">Selected Text</div>
                <button 
                  onClick={onClearSelection}
                  className="text-secondary hover:text-red-500 p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Clear selection to switch to draft mode"
                >
                  <EraserIcon className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-sm text-primary italic line-clamp-4 border-l-2 border-brand pl-2 break-words">
                "{selectedText}"
              </div>
            </div>
          )}

          {/* Quick Actions */}
          {!generatedContent && (
            <div className="space-y-3">
              {isEditMode ? (
                <div className="grid grid-cols-1 gap-2">
                  <AIActionButton onClick={() => handleRun(AIActionType.FIX_GRAMMAR)} label={t.ai.actions.fixGrammar} />
                  <AIActionButton onClick={() => handleRun(AIActionType.IMPROVE_WRITING)} label={t.ai.actions.improveWriting} />
                  <AIActionButton onClick={() => handleRun(AIActionType.MAKE_SHORTER)} label={t.ai.actions.makeShorter} />
                  <AIActionButton onClick={() => handleRun(AIActionType.CHANGE_TONE_PROFESSIONAL)} label={t.ai.actions.makeProfessional} />
                </div>
              ) : (
                <div className="text-sm text-secondary bg-brand/5 p-3 rounded-lg border border-brand/10">
                  <p>{t.ai.helper}</p>
                </div>
              )}
            </div>
          )}

          {/* Result Area */}
          {generatedContent && (
            <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
               <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-brand uppercase tracking-wider">AI Output</span>
                  <div className="flex gap-1">
                     <button onClick={handleCopy} className="p-1 text-secondary hover:text-primary" title={t.editor.copy}>
                        {copied ? <CheckIcon className="w-3.5 h-3.5 text-green-500" /> : <CopyIcon className="w-3.5 h-3.5" />}
                     </button>
                  </div>
               </div>
               <div className="prose prose-sm max-w-none p-4 bg-app border border-border rounded-lg text-primary shadow-inner break-words">
                 <div dangerouslySetInnerHTML={{__html: generatedContent}} />
                 <div ref={resultEndRef} />
               </div>
            </div>
          )}
        </div>

        {/* Footer: Input & Controls */}
        <div className="p-4 border-t border-border bg-panel shrink-0 space-y-3 min-w-[18rem]">
          
          {/* Prompt Input */}
          <div className="relative">
            <textarea 
              className="w-full bg-app border border-border text-primary rounded-lg p-3 pr-10 text-sm focus:ring-1 focus:ring-brand focus:border-brand outline-none resize-none custom-scrollbar"
              rows={generatedContent ? 2 : 3}
              placeholder={isEditMode ? t.ai.promptPlaceholderEdit : t.ai.promptPlaceholderDraft}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleRun(AIActionType.CUSTOM);
                }
              }}
            />
            <button 
              onClick={() => handleRun(AIActionType.CUSTOM)}
              disabled={!prompt.trim() || isGenerating}
              className="absolute bottom-2 right-2 bg-brand text-brand-fg p-1.5 rounded-md hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SparklesIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Action Buttons */}
          {generatedContent && (
             <div className="flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setGeneratedContent('')} 
                    className="px-3 py-2 text-sm font-medium text-secondary hover:bg-hover-item hover:text-primary rounded-lg border border-transparent hover:border-border transition-all"
                  >
                    {t.ai.tryAgain}
                  </button>
                  <button 
                    onClick={() => applyAIResult(false)} 
                    className="px-3 py-2 text-sm font-medium bg-brand text-brand-fg hover:opacity-90 rounded-lg shadow-sm flex items-center justify-center gap-2"
                    title={isEditMode ? "Replaces selected text" : "Inserts at cursor"}
                  >
                    <CheckIcon className="w-4 h-4" />
                    {isEditMode ? t.ai.replaceSelection : t.ai.insertText}
                  </button>
                </div>
                
                {isEditMode && (
                  <button 
                    onClick={() => applyAIResult(true)} 
                    className="w-full px-3 py-2 text-sm font-medium text-brand bg-brand/10 hover:bg-brand/20 rounded-lg border border-transparent transition-all flex items-center justify-center gap-2"
                  >
                    <span>⬇️ Insert Below</span>
                  </button>
                )}
             </div>
          )}

          {isGenerating && (
            <div className="flex items-center justify-center gap-2 text-sm text-brand font-medium py-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-brand border-t-transparent"></div> 
              {t.ai.generating}
            </div>
          )}
        </div>
    </div>
  );
};
