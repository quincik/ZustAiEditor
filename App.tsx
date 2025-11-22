
import React, { useState, useRef, useEffect } from 'react';
import { streamAIDraft, performAIEdit } from './services/gemini';
import { AIActionType, Theme, AIConfig } from './types';
import { htmlToMarkdown } from './utils/formatters';
import { useEditor } from './hooks/useEditor';
import { useTranslation } from './hooks/useTranslation';
import { Toolbar } from './components/Toolbar';
import { EditorArea } from './components/EditorArea';
import { AISidebar } from './components/AISidebar';
import { LinkModal } from './components/LinkModal';
import { SettingsModal } from './components/SettingsModal';
import { INITIAL_CONTENT } from './constants';

const DEFAULT_AI_CONFIG: AIConfig = {
  provider: 'gemini',
  apiKey: '', // Use process.env by default if empty for Gemini
  model: 'gemini-2.5-flash'
};

const App: React.FC = () => {
  // --- Core Editor Hook ---
  const { editorRef, state, actions } = useEditor(INITIAL_CONTENT);
  
  // Destructure state for easier access
  const { showSource, activeFormats, selectionRange, selectedText } = state;
  const { execCmd, setSelectedText, setSelectionRange } = actions;

  // --- UI State ---
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [theme, setTheme] = useState<Theme>('light');

  // --- AI Configuration ---
  const [aiConfig, setAiConfig] = useState<AIConfig>(() => {
    const saved = localStorage.getItem('zenwriter_ai_config');
    return saved ? JSON.parse(saved) : DEFAULT_AI_CONFIG;
  });
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    localStorage.setItem('zenwriter_ai_config', JSON.stringify(aiConfig));
  }, [aiConfig]);

  // --- i18n ---
  const { language, toggleLanguage, t } = useTranslation('en');
  
  // --- Modal State ---
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  
  // --- Refs ---
  const fileInputRef = useRef<HTMLInputElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);
  const bgColorInputRef = useRef<HTMLInputElement>(null);

  // --- Link Management ---
  const openLinkModal = () => {
    if (showSource) return;
    
    if (activeFormats.link) {
      execCmd('unlink');
      return;
    }
    
    let initialUrl = '';
    if (selectionRange) {
        let node: Node | null = selectionRange.commonAncestorContainer;
        if (node.nodeType === Node.TEXT_NODE) {
            node = node.parentNode;
        }
        // Traverse up to find existing anchor to edit
        while (node && node.nodeName !== 'DIV' && (node as HTMLElement).className?.indexOf('editor-content') === -1) {
            if (node.nodeName === 'A') {
                initialUrl = (node as HTMLAnchorElement).getAttribute('href') || '';
                break;
            }
            node = node.parentNode;
        }
    }

    setLinkUrl(initialUrl);
    setShowLinkModal(true);
  };

  const applyLink = () => {
    execCmd('createLink', linkUrl);
    setShowLinkModal(false);
    setLinkUrl('');
  };

  // --- Export Management ---
  const handleExportMarkdown = () => {
    let markdown = '';
    if (editorRef.current) {
      markdown = htmlToMarkdown(editorRef.current);
    } else {
      // Fallback for when in source view (editorRef not rendered)
      const temp = document.createElement('div');
      temp.innerHTML = state.htmlContent;
      markdown = htmlToMarkdown(temp);
    }

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document.md';
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const handleExportHtml = () => {
    const content = state.htmlContent;
    const html = `<!DOCTYPE html>
<html lang="${language}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Exported Document</title>
<style>
body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 2rem; color: #1a1a1a; }
img { max-width: 100%; height: auto; border-radius: 8px; }
blockquote { border-left: 4px solid #e5e7eb; padding-left: 1rem; color: #4b5563; font-style: italic; }
pre { background: #1f2937; color: #f3f4f6; padding: 1rem; border-radius: 8px; overflow-x: auto; }
code { font-family: monospace; background: #f3f4f6; padding: 0.2rem 0.4rem; border-radius: 4px; color: #2563eb; }
pre code { background: transparent; color: inherit; padding: 0; }
h1, h2, h3 { color: #111827; }
a { color: #2563eb; text-decoration: underline; }
</style>
</head>
<body>
${content}
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document.html';
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  // --- AI Management ---
  const toggleAI = () => {
    if (showSource) return;
    
    // If opening, capture selection if exists
    if (!isAiSidebarOpen) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
        setSelectedText(selection.toString());
        setSelectionRange(selection.getRangeAt(0).cloneRange());
      }
    }
    
    setIsAiSidebarOpen(!isAiSidebarOpen);
  };

  const clearAISelection = () => {
    setSelectedText('');
    setSelectionRange(null);
  };

  const runAI = async (isEditMode: boolean, action: AIActionType, prompt: string) => {
    if (aiConfig.provider !== 'gemini' && !aiConfig.apiKey) {
      setGeneratedContent(t.error.missingKey);
      setShowSettings(true);
      return;
    }

    setIsGenerating(true);
    setGeneratedContent('');

    try {
      if (isEditMode) {
        const result = await performAIEdit(action, selectedText, language, aiConfig, prompt);
        setGeneratedContent(result);
      } else {
        const context = editorRef.current?.innerText || "";
        await streamAIDraft(prompt, context, language, aiConfig, (chunk) => {
          setGeneratedContent(prev => prev + chunk);
        });
      }
    } catch (e: any) {
      console.error(e);
      setGeneratedContent(`${t.error.generic} (${e.message})`);
    } finally {
      setIsGenerating(false);
    }
  };

  const applyAIResult = (shouldAppend = false) => {
    // If append mode is requested and we have a range, insert after it
    if (shouldAppend && selectionRange) {
        // Manually set selection to end of current range to "append"
        const selection = window.getSelection();
        selection?.removeAllRanges();
        
        const appendRange = selectionRange.cloneRange();
        appendRange.collapse(false); // collapse to end
        selection?.addRange(appendRange);
        
        // Since we manually set selection inside the editor, execCmd will use it directly
        execCmd('insertHTML', generatedContent);
    } else {
        // Standard replace or insert at cursor
        execCmd('insertHTML', generatedContent);
    }
    
    setGeneratedContent('');
  };

  // --- Input Handlers ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => ev.target?.result && execCmd('insertImage', ev.target.result as string);
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAttachmentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          const html = `<a href="${ev.target.result}" download="${file.name}" class="text-brand hover:underline inline-flex items-center gap-1 bg-hover-item px-2 py-1 rounded border border-border">📎 ${file.name}</a>&nbsp;`;
          execCmd('insertHTML', html);
        }
      };
      reader.readAsDataURL(file);
    }
    if (attachmentInputRef.current) attachmentInputRef.current.value = '';
  };

  return (
    <div className="flex flex-col h-screen bg-app text-primary font-sans overflow-hidden transition-colors duration-300" data-theme={theme}>
      
      {/* Hidden System Inputs */}
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
      <input type="file" ref={attachmentInputRef} className="hidden" onChange={handleAttachmentUpload} />
      <input type="color" ref={colorInputRef} className="hidden" onChange={(e) => execCmd('foreColor', e.target.value)} />
      <input type="color" ref={bgColorInputRef} className="hidden" onChange={(e) => execCmd('hiliteColor', e.target.value)} />

      {/* Main Toolbar */}
      <Toolbar 
        editorState={state}
        editorActions={actions}
        openLinkModal={openLinkModal}
        toggleAI={toggleAI}
        isAiSidebarOpen={isAiSidebarOpen}
        handleExportMarkdown={handleExportMarkdown}
        handleExportHtml={handleExportHtml}
        showExportMenu={showExportMenu}
        setShowExportMenu={setShowExportMenu}
        openSettings={() => setShowSettings(true)}
        fileInputRef={fileInputRef}
        attachmentInputRef={attachmentInputRef}
        colorInputRef={colorInputRef}
        bgColorInputRef={bgColorInputRef}
        theme={theme}
        setTheme={setTheme}
        language={language}
        toggleLanguage={toggleLanguage}
        t={t}
      />

      {/* Content Area - Split View */}
      <div className="flex flex-1 overflow-hidden relative">
        <EditorArea 
          editorRef={editorRef}
          editorState={state}
          editorActions={actions}
          t={t}
        />
        
        <AISidebar 
          isOpen={isAiSidebarOpen}
          selectedText={selectedText}
          generatedContent={generatedContent}
          isGenerating={isGenerating}
          runAI={runAI}
          setGeneratedContent={setGeneratedContent}
          applyAIResult={applyAIResult}
          closeSidebar={() => setIsAiSidebarOpen(false)}
          onClearSelection={clearAISelection}
          t={t}
        />
      </div>

      {/* Modals */}
      <LinkModal 
        isOpen={showLinkModal}
        linkUrl={linkUrl}
        setLinkUrl={setLinkUrl}
        onClose={() => setShowLinkModal(false)}
        onApply={applyLink}
        t={t}
      />
      
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        config={aiConfig}
        onSave={setAiConfig}
        t={t}
      />

    </div>
  );
};

export default App;
