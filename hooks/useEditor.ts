
import { useState, useRef, useLayoutEffect, useCallback } from 'react';
import { formatHTML } from '../utils/formatters';
import { EditorState, EditorActions } from '../types';

export const useEditor = (initialContent: string) => {
  // State
  const [htmlContent, setHtmlContent] = useState<string>(initialContent);
  const [showSource, setShowSource] = useState(false);
  const [selectionRange, setSelectionRange] = useState<Range | null>(null);
  const [selectedText, setSelectedText] = useState('');
  const [activeFormats, setActiveFormats] = useState<Record<string, boolean>>({});
  const [currentFont, setCurrentFont] = useState('Inter');
  const [currentSize, setCurrentSize] = useState('3');
  const [isCodeBlock, setIsCodeBlock] = useState(false);
  const [codeLanguage, setCodeLanguage] = useState('');
  
  const editorRef = useRef<HTMLDivElement>(null);
  const isInternalChange = useRef(false);

  // Sync State -> DOM
  useLayoutEffect(() => {
    if (isInternalChange.current) {
      isInternalChange.current = false;
      return;
    }
    
    if (editorRef.current && editorRef.current.innerHTML !== htmlContent) {
      editorRef.current.innerHTML = htmlContent;
    }
  }, [htmlContent, showSource]);

  const checkFormats = useCallback(() => {
    if (showSource || !editorRef.current) return;

    const formats: Record<string, boolean> = {};
    const commands = [
      'bold', 'italic', 'underline', 'strikeThrough',
      'justifyLeft', 'justifyCenter', 'justifyRight',
      'insertUnorderedList', 'insertOrderedList'
    ];

    commands.forEach(cmd => {
      try {
        formats[cmd] = document.queryCommandState(cmd);
      } catch (e) {
        formats[cmd] = false;
      }
    });

    const blockTag = document.queryCommandValue('formatBlock');
    if (blockTag) {
      const tag = blockTag.toLowerCase();
      formats['h1'] = tag === 'h1';
      formats['h2'] = tag === 'h2';
      formats['h3'] = tag === 'h3';
      formats['blockquote'] = tag === 'blockquote';
      formats['p'] = tag === 'p' || tag === 'div';
    }

    // Check for Link & Code Block
    const selection = window.getSelection();
    let foundCodeBlock = false;
    let foundLang = 'text';

    if (selection && selection.rangeCount > 0) {
      let node = selection.getRangeAt(0).commonAncestorContainer;
      if (editorRef.current.contains(node)) {
         if (node.nodeType === Node.TEXT_NODE) node = node.parentNode!;
         
         while(node && node !== editorRef.current) {
             const nodeName = node.nodeName;
             if (nodeName === 'A') {
                 formats['link'] = true;
             }
             if (nodeName === 'PRE') {
                 foundCodeBlock = true;
                 const codeEl = (node as HTMLElement).querySelector('code');
                 if (codeEl) {
                    const langClass = Array.from(codeEl.classList).find(c => c.startsWith('language-'));
                    if (langClass) foundLang = langClass.replace('language-', '');
                 }
             }
             node = node.parentNode!;
         }
      }
    }
    
    setIsCodeBlock(foundCodeBlock);
    setCodeLanguage(foundLang);
    setActiveFormats(formats);

    const font = document.queryCommandValue('fontName');
    if (font) setCurrentFont(font.replace(/['"]/g, ''));
    
    const size = document.queryCommandValue('fontSize');
    if (size) setCurrentSize(size);
  }, [showSource]);

  // Sync DOM -> State
  const handleInput = useCallback(() => {
    if (editorRef.current) {
      isInternalChange.current = true;
      setHtmlContent(editorRef.current.innerHTML);
    }
  }, []);

  // Track Selection
  const updateSelection = useCallback(() => {
    if (showSource) return;
    const selection = window.getSelection();
    
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (editorRef.current && editorRef.current.contains(range.commonAncestorContainer)) {
        setSelectionRange(range.cloneRange());
        setSelectedText(selection.toString());
        checkFormats();
      }
    } else {
      setActiveFormats({});
      setIsCodeBlock(false);
    }
  }, [showSource, checkFormats]);

  // Execute Command
  const execCmd = useCallback((command: string, value: string = '') => {
    if (showSource) return;
    
    const selection = window.getSelection();
    const isInside = selection && selection.rangeCount > 0 && editorRef.current?.contains(selection.anchorNode);

    if (!isInside) {
        if (selectionRange) {
           selection?.removeAllRanges();
           selection?.addRange(selectionRange);
        } else {
           editorRef.current?.focus();
        }
    }

    document.execCommand(command, false, value);
    
    editorRef.current?.focus();
    handleInput();
    updateSelection();
  }, [showSource, selectionRange, handleInput, updateSelection]);

  const toggleSource = useCallback(() => {
    if (!showSource) {
      setHtmlContent(formatHTML(editorRef.current?.innerHTML || htmlContent));
    } else {
      isInternalChange.current = false;
    }
    setShowSource(prev => !prev);
  }, [showSource, htmlContent]);

  const handleSourceChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setHtmlContent(e.target.value);
  }, []);

  const updateCodeLanguage = useCallback((lang: string) => {
    if (!isCodeBlock || !editorRef.current) return;
    
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
       let node = selection.getRangeAt(0).commonAncestorContainer;
       if (node.nodeType === Node.TEXT_NODE) node = node.parentNode!;
       
       while(node && node !== editorRef.current && node.nodeName !== 'PRE') {
          node = node.parentNode!;
       }
       
       if (node && node.nodeName === 'PRE') {
          const codeEl = (node as HTMLElement).querySelector('code');
          if (codeEl) {
              codeEl.className = `language-${lang}`;
              setCodeLanguage(lang);
              handleInput();
          }
       }
    }
  }, [isCodeBlock, handleInput]);

  // Packaged Return
  const state: EditorState = {
    htmlContent,
    showSource,
    activeFormats,
    currentFont,
    currentSize,
    isCodeBlock,
    codeLanguage,
    selectionRange,
    selectedText
  };

  const actions: EditorActions = {
    setHtmlContent,
    toggleSource,
    execCmd,
    handleInput,
    handleSourceChange,
    updateSelection,
    updateCodeLanguage,
    setSelectedText,
    setSelectionRange
  };

  return { editorRef, state, actions };
};
