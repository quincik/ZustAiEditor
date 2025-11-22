
import React, { useState, useEffect, useRef } from 'react';
import { htmlToMarkdown, markdownToHtml, formatHTML } from '../utils/formatters';
import { ColumnsIcon, CopyIcon, CheckIcon, BracesIcon } from './Icons';

// Helper for highlight.js types since we're using CDN
declare const hljs: any;

interface SourceEditorProps {
  htmlContent: string;
  setHtmlContent: (html: string) => void;
  handleSourceChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  t: any;
}

export const SourceEditor: React.FC<SourceEditorProps> = ({
  htmlContent,
  setHtmlContent,
  handleSourceChange,
  t
}) => {
  const [sourceMode, setSourceMode] = useState<'html' | 'markdown'>('html');
  const [localMarkdown, setLocalMarkdown] = useState('');
  const [showSplitPreview, setShowSplitPreview] = useState(true);
  const [copied, setCopied] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);

  // Initialize Markdown content when switching to markdown tab
  useEffect(() => {
    if (sourceMode === 'markdown') {
      const temp = document.createElement('div');
      temp.innerHTML = htmlContent;
      setLocalMarkdown(htmlToMarkdown(temp));
    }
  }, [sourceMode]); 

  // Trigger highlight.js when preview content changes
  useEffect(() => {
    if (showSplitPreview && previewRef.current && typeof hljs !== 'undefined') {
      previewRef.current.querySelectorAll('pre code').forEach((block) => {
        hljs.highlightElement(block);
      });
    }
  }, [htmlContent, showSplitPreview]);

  const handleMarkdownChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const md = e.target.value;
    setLocalMarkdown(md);
    const html = markdownToHtml(md);
    setHtmlContent(html);
  };

  const handleFormat = () => {
    if (sourceMode === 'html') {
      const formatted = formatHTML(htmlContent);
      setHtmlContent(formatted);
    }
  };

  const handleCopy = async () => {
    const textToCopy = sourceMode === 'html' ? htmlContent : localMarkdown;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Source Control Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-panel border-b border-border shrink-0 z-10">
        <div className="flex items-center gap-4">
          <div className="flex bg-app p-1 rounded-lg border border-border">
            {['html', 'markdown'].map((mode) => (
              <button
                key={mode}
                onClick={() => setSourceMode(mode as 'html' | 'markdown')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all capitalize ${
                  sourceMode === mode
                    ? 'bg-brand text-brand-fg shadow-sm'
                    : 'text-secondary hover:text-primary hover:bg-hover-item'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
          <div className="h-4 w-px bg-border hidden sm:block"></div>
          <span className="text-xs text-secondary font-mono hidden sm:block">
            {sourceMode === 'html' ? t.editor.sourceHtml : t.editor.sourceMarkdown}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {sourceMode === 'html' && (
            <button
              onClick={handleFormat}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border border-border text-secondary hover:text-primary hover:bg-hover-item transition-colors"
              title={t.editor.format}
            >
              <BracesIcon className="w-4 h-4" />
              <span className="hidden sm:inline">{t.editor.format}</span>
            </button>
          )}

          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border border-border text-secondary hover:text-primary hover:bg-hover-item transition-colors"
            title={t.editor.copy}
          >
            {copied ? <CheckIcon className="w-4 h-4 text-green-500" /> : <CopyIcon className="w-4 h-4" />}
            <span className="hidden sm:inline">{copied ? t.editor.copied : t.editor.copy}</span>
          </button>

          <div className="h-4 w-px bg-border"></div>

          <button
            onClick={() => setShowSplitPreview(!showSplitPreview)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${showSplitPreview ? 'bg-brand/10 text-brand border-brand' : 'bg-app text-secondary border-border hover:border-secondary'}`}
            title={t.editor.splitPreview}
          >
            <ColumnsIcon className="w-4 h-4" />
            <span className="hidden sm:inline">{t.editor.splitPreview}</span>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Editor Input */}
        <div className={`h-full relative transition-all duration-200 ${showSplitPreview ? 'w-1/2 border-r border-border' : 'w-full'}`}>
          <textarea
            className="w-full h-full p-6 bg-code-bg text-code-fg font-mono text-sm leading-relaxed outline-none resize-none border-none selection:bg-brand/30 focus:ring-0 custom-scrollbar overflow-auto"
            value={sourceMode === 'html' ? htmlContent : localMarkdown}
            onChange={sourceMode === 'html' ? handleSourceChange : handleMarkdownChange}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            placeholder={sourceMode === 'html' ? t.editor.htmlPlaceholder : t.editor.markdownPlaceholder}
          />
          {/* Editor Status Footer */}
          <div className="absolute bottom-0 left-0 right-0 px-4 py-1.5 bg-panel/90 backdrop-blur border-t border-border text-[10px] text-secondary font-mono flex justify-between select-none z-10">
            <span>{sourceMode === 'html' ? htmlContent.length : localMarkdown.length} {t.editor.chars}</span>
            <span className="flex items-center gap-2">
              {sourceMode === 'html' && <span>HTML5</span>}
              {sourceMode === 'markdown' && <span>Markdown</span>}
              <span className="w-1 h-1 rounded-full bg-secondary"></span>
              <span>UTF-8</span>
            </span>
          </div>
        </div>

        {/* Live Preview - Theme Aware */}
        {showSplitPreview && (
          <div className="w-1/2 h-full bg-paper overflow-y-auto relative animate-in fade-in duration-200 custom-scrollbar">
            <div className="min-h-full" ref={previewRef}>
              <div className="px-6 py-3 border-b border-border flex justify-between items-center sticky top-0 bg-paper/95 backdrop-blur z-10 shadow-sm">
                <span className="text-xs font-bold text-secondary tracking-widest uppercase flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  {t.editor.livePreview}
                </span>
              </div>
              <div
                className="editor-content preview-content p-8"
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
