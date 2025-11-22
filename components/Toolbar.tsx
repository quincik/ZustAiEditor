
import React, { RefObject } from 'react';
import { 
  PenIcon, UndoIcon, RedoIcon, ParagraphIcon, H1Icon, H2Icon, QuoteIcon, 
  BoldIcon, ItalicIcon, UnderlineIcon, StrikeIcon, PaletteIcon, HighlighterIcon, 
  EraserIcon, AlignLeftIcon, AlignCenterIcon, AlignRightIcon, ListIcon, 
  OrderedListIcon, LinkIcon, ImageIcon, PaperclipIcon, DownloadIcon, EyeIcon, CodeIcon, 
  SparklesIcon, CodeBlockIcon, SunIcon, MoonIcon, CoffeeIcon, EnIcon, ZhIcon, DeIcon, SettingsIcon
} from './Icons';
import { EditorState, EditorActions, Theme, Language } from '../types';

interface ToolbarProps {
  editorState: EditorState;
  editorActions: EditorActions;
  openLinkModal: () => void;
  toggleAI: () => void;
  isAiSidebarOpen: boolean;
  handleExportMarkdown: () => void;
  handleExportHtml: () => void;
  showExportMenu: boolean;
  setShowExportMenu: (show: boolean) => void;
  openSettings: () => void;
  fileInputRef: RefObject<HTMLInputElement | null>;
  attachmentInputRef: RefObject<HTMLInputElement | null>;
  colorInputRef: RefObject<HTMLInputElement | null>;
  bgColorInputRef: RefObject<HTMLInputElement | null>;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  language: Language;
  toggleLanguage: () => void;
  t: any;
}

// Standardized Compact Icon Button
const IconButton: React.FC<{ 
  onClick: () => void; 
  icon: React.ReactNode; 
  tooltip: string; 
  isActive?: boolean; 
  disabled?: boolean;
  className?: string;
}> = ({ onClick, icon, tooltip, isActive, disabled, className }) => (
  <button 
    onClick={onClick}
    onMouseDown={(e) => e.preventDefault()} // Prevents focus loss
    title={tooltip}
    disabled={disabled}
    className={`
      w-9 h-9 flex items-center justify-center rounded hover:bg-hover-item transition-colors duration-200
      ${disabled ? 'opacity-40 cursor-not-allowed' : 
        isActive 
          ? 'bg-brand/10 text-brand' 
          : 'text-secondary hover:text-primary'
      }
      ${className || ''}
    `}
  >
    {React.cloneElement(icon as React.ReactElement<any>, { className: "w-5 h-5" })}
  </button>
);

const Divider = () => <div className="w-px h-6 bg-border mx-1 shrink-0" />;

export const Toolbar: React.FC<ToolbarProps> = ({
  editorState,
  editorActions,
  openLinkModal,
  toggleAI,
  isAiSidebarOpen,
  handleExportMarkdown,
  handleExportHtml,
  showExportMenu,
  setShowExportMenu,
  openSettings,
  fileInputRef,
  attachmentInputRef,
  colorInputRef,
  bgColorInputRef,
  theme,
  setTheme,
  language,
  toggleLanguage,
  t
}) => {
  const { showSource, activeFormats, currentFont, currentSize, isCodeBlock, codeLanguage } = editorState;
  const { execCmd, toggleSource, updateCodeLanguage } = editorActions;

  const insertCodeBlock = () => {
    const html = `<pre><code class="language-javascript">// Type your code here...</code></pre><p><br></p>`;
    execCmd('insertHTML', html);
  };

  const LanguageIcon = () => {
    if (language === 'en') return <EnIcon />;
    if (language === 'zh') return <ZhIcon />;
    return <DeIcon />;
  };

  return (
    <div className="flex flex-col border-b border-border bg-panel transition-colors duration-300 relative z-20 shadow-sm shrink-0">
        
        {/* --- Row 1: Header & Main Controls --- */}
        <div className="flex items-center justify-between px-3 h-14 border-b border-border/50">
          
          {/* Brand */}
          <div className="flex items-center gap-3 pl-1">
             <div className="bg-brand text-brand-fg w-9 h-9 rounded flex items-center justify-center shadow-sm">
                <PenIcon className="w-5 h-5" />
             </div>
             <h1 className="font-serif font-bold text-lg text-primary tracking-tight select-none hidden sm:block">ZustAiEditor</h1>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1">
             
             {/* Theme Group */}
             <div className="flex items-center bg-app/50 p-1 rounded-md border border-border/50 mr-2">
                {['light', 'dark', 'warm'].map((tMode) => (
                   <button 
                     key={tMode}
                     onClick={() => setTheme(tMode as Theme)}
                     className={`
                       w-8 h-8 rounded flex items-center justify-center transition-all duration-200
                       ${theme === tMode ? 'bg-panel shadow-sm text-brand' : 'text-secondary hover:text-primary'}
                     `}
                     title={tMode === 'light' ? t.toolbar.lightTheme : tMode === 'dark' ? t.toolbar.darkTheme : t.toolbar.warmTheme}
                   >
                      {tMode === 'light' && <SunIcon className="w-5 h-5" />}
                      {tMode === 'dark' && <MoonIcon className="w-5 h-5" />}
                      {tMode === 'warm' && <CoffeeIcon className="w-5 h-5" />}
                   </button>
                ))}
             </div>

             <IconButton 
               onClick={toggleLanguage} 
               icon={<LanguageIcon />} 
               tooltip={t.toolbar.switchLanguage} 
             />
             <IconButton onClick={openSettings} icon={<SettingsIcon />} tooltip={t.toolbar.settings} />

             <Divider />

             <button 
               onClick={toggleSource}
               className={`
                 h-9 px-3 rounded text-sm font-medium transition-colors flex items-center gap-2
                 ${showSource ? 'bg-brand/10 text-brand' : 'text-secondary hover:text-primary hover:bg-hover-item'}
               `}
               title={showSource ? t.toolbar.viewVisual : t.toolbar.viewSource}
             >
                {showSource ? <EyeIcon className="w-4 h-4" /> : <CodeIcon className="w-4 h-4" />}
                <span className="hidden sm:inline">{showSource ? t.toolbar.visual : t.toolbar.source}</span>
             </button>

             {/* Export Menu */}
             <div className="relative">
               <IconButton 
                 onClick={() => setShowExportMenu(!showExportMenu)} 
                 icon={<DownloadIcon />} 
                 tooltip={t.toolbar.export} 
                 isActive={showExportMenu}
               />
               {showExportMenu && (
                 <div className="absolute right-0 top-full mt-1 w-48 bg-panel rounded shadow-xl border border-border z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                   <button onClick={handleExportMarkdown} className="w-full text-left px-4 py-3 text-sm text-secondary hover:bg-hover-item hover:text-primary flex items-center gap-3 border-b border-border/50">
                      <span className="text-lg">📝</span> {t.toolbar.exportMarkdown}
                   </button>
                   <button onClick={handleExportHtml} className="w-full text-left px-4 py-3 text-sm text-secondary hover:bg-hover-item hover:text-primary flex items-center gap-3">
                      <span className="text-lg">🌐</span> {t.toolbar.exportHtml}
                   </button>
                 </div>
               )}
               {showExportMenu && <div className="fixed inset-0 z-40" onClick={() => setShowExportMenu(false)}></div>}
             </div>

             <Divider />

             {/* AI Button */}
             <button 
               onClick={toggleAI}
               disabled={showSource}
               className={`
                 ml-2 h-9 px-4 rounded shadow-sm transition-all font-medium text-sm flex items-center gap-2
                 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95
                 ${isAiSidebarOpen 
                   ? 'bg-brand text-brand-fg ring-2 ring-brand/20' 
                   : 'bg-primary text-paper hover:opacity-90'}
               `}
               title={t.toolbar.aiAssistant}
             >
               <SparklesIcon className="w-4 h-4" />
               <span className="hidden lg:inline">{t.toolbar.aiAssistant}</span>
             </button>
          </div>
        </div>

        {/* --- Row 2: Formatting Toolbar (Visual Mode) --- */}
        {!showSource && (
          <div className="flex items-center gap-1 px-3 h-12 bg-app/30 overflow-x-auto custom-scrollbar no-scrollbar-vertical">
             
             <IconButton onClick={() => execCmd('undo')} icon={<UndoIcon />} tooltip={t.toolbar.undo} />
             <IconButton onClick={() => execCmd('redo')} icon={<RedoIcon />} tooltip={t.toolbar.redo} />
             
             <Divider />

             {/* Typography Selects */}
             {!isCodeBlock ? (
               <div className="flex items-center gap-2 mx-1">
                  <select 
                    onChange={(e) => execCmd('fontName', e.target.value)} 
                    value={currentFont}
                    className="h-9 text-sm bg-transparent outline-none text-secondary font-medium w-24 px-2 cursor-pointer hover:bg-hover-item rounded border border-transparent hover:border-border focus:border-brand transition-colors"
                  >
                    <option value="Inter">{t.toolbar.sans}</option>
                    <option value="Merriweather">{t.toolbar.serif}</option>
                    <option value="JetBrains Mono">{t.toolbar.mono}</option>
                    <option value="Arial">{t.toolbar.arial}</option>
                  </select>
                  <select 
                    onChange={(e) => execCmd('fontSize', e.target.value)} 
                    value={currentSize}
                    className="h-9 text-sm bg-transparent outline-none text-secondary font-medium w-16 px-2 cursor-pointer hover:bg-hover-item rounded border border-transparent hover:border-border focus:border-brand transition-colors"
                  >
                    <option value="3">Norm</option>
                    <option value="1">Small</option>
                    <option value="5">Large</option>
                    <option value="7">Huge</option>
                  </select>
               </div>
             ) : (
               <div className="flex items-center gap-2 px-2 h-9 rounded bg-brand/5 border border-brand/20 mx-1">
                  <span className="text-[11px] font-bold text-brand uppercase tracking-wider">{t.toolbar.language}</span>
                  <select 
                    onChange={(e) => updateCodeLanguage(e.target.value)} 
                    value={codeLanguage}
                    className="h-8 text-sm bg-transparent outline-none text-brand font-bold w-24 cursor-pointer"
                  >
                    <option value="text">Text</option>
                    <option value="javascript">JS</option>
                    <option value="typescript">TS</option>
                    <option value="python">Py</option>
                    <option value="html">HTML</option>
                    <option value="css">CSS</option>
                    <option value="java">Java</option>
                    <option value="sql">SQL</option>
                    <option value="json">JSON</option>
                  </select>
               </div>
             )}

             <Divider />

             {/* Block Formats */}
             <IconButton isActive={activeFormats.p} onClick={() => execCmd('formatBlock', 'P')} icon={<ParagraphIcon />} tooltip={t.toolbar.paragraph} />
             <IconButton isActive={activeFormats.h1} onClick={() => execCmd('formatBlock', 'H1')} icon={<H1Icon />} tooltip={t.toolbar.heading1} />
             <IconButton isActive={activeFormats.h2} onClick={() => execCmd('formatBlock', 'H2')} icon={<H2Icon />} tooltip={t.toolbar.heading2} />
             <IconButton isActive={activeFormats.blockquote} onClick={() => execCmd('formatBlock', 'blockquote')} icon={<QuoteIcon />} tooltip={t.toolbar.quote} />
             <IconButton isActive={isCodeBlock} onClick={insertCodeBlock} icon={<CodeBlockIcon />} tooltip={t.toolbar.codeBlock} />

             <Divider />

             {/* Inline Formats */}
             <IconButton isActive={activeFormats.bold} onClick={() => execCmd('bold')} icon={<BoldIcon />} tooltip={t.toolbar.bold} />
             <IconButton isActive={activeFormats.italic} onClick={() => execCmd('italic')} icon={<ItalicIcon />} tooltip={t.toolbar.italic} />
             <IconButton isActive={activeFormats.underline} onClick={() => execCmd('underline')} icon={<UnderlineIcon />} tooltip={t.toolbar.underline} />
             <IconButton isActive={activeFormats.strikeThrough} onClick={() => execCmd('strikeThrough')} icon={<StrikeIcon />} tooltip={t.toolbar.strikethrough} />

             <Divider />

             {/* Colors & Clear */}
             <IconButton onClick={() => colorInputRef.current?.click()} icon={<PaletteIcon />} tooltip={t.toolbar.textColor} />
             <IconButton onClick={() => bgColorInputRef.current?.click()} icon={<HighlighterIcon />} tooltip={t.toolbar.highlightColor} />
             <IconButton onClick={() => execCmd('removeFormat')} icon={<EraserIcon />} tooltip={t.toolbar.clearFormatting} />

             <Divider />

             {/* Alignment */}
             <IconButton isActive={activeFormats.justifyLeft} onClick={() => execCmd('justifyLeft')} icon={<AlignLeftIcon />} tooltip={t.toolbar.alignLeft} />
             <IconButton isActive={activeFormats.justifyCenter} onClick={() => execCmd('justifyCenter')} icon={<AlignCenterIcon />} tooltip={t.toolbar.alignCenter} />
             <IconButton isActive={activeFormats.justifyRight} onClick={() => execCmd('justifyRight')} icon={<AlignRightIcon />} tooltip={t.toolbar.alignRight} />

             <Divider />

             {/* Lists */}
             <IconButton isActive={activeFormats.insertUnorderedList} onClick={() => execCmd('insertUnorderedList')} icon={<ListIcon />} tooltip={t.toolbar.bulletList} />
             <IconButton isActive={activeFormats.insertOrderedList} onClick={() => execCmd('insertOrderedList')} icon={<OrderedListIcon />} tooltip={t.toolbar.numberedList} />

             <Divider />

             {/* Inserts */}
             <IconButton isActive={activeFormats.link} onClick={openLinkModal} icon={<LinkIcon />} tooltip={t.toolbar.insertLink} />
             <IconButton onClick={() => fileInputRef.current?.click()} icon={<ImageIcon />} tooltip={t.toolbar.insertImage} />
             <IconButton onClick={() => attachmentInputRef.current?.click()} icon={<PaperclipIcon />} tooltip={t.toolbar.insertAttachment} />
          </div>
        )}
    </div>
  );
};
