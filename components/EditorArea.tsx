
import React, { RefObject } from 'react';
import { EditorState, EditorActions } from '../types';
import { VisualEditor } from './VisualEditor';
import { SourceEditor } from './SourceEditor';

interface EditorAreaProps {
  editorRef: RefObject<HTMLDivElement | null>;
  editorState: EditorState;
  editorActions: EditorActions;
  t: any;
}

export const EditorArea: React.FC<EditorAreaProps> = ({
  editorRef,
  editorState,
  editorActions,
  t
}) => {
  const { htmlContent, showSource } = editorState;
  const { setHtmlContent, handleSourceChange, handleInput, updateSelection } = editorActions;

  return (
    <main
      className={`flex-1 relative ${showSource ? 'flex flex-col bg-code-bg overflow-hidden h-full' : 'bg-app overflow-y-auto p-4 sm:p-8 transition-colors duration-300'}`}
    >
      <div
        className={`transition-all duration-300 ease-in-out ${
          showSource
            ? 'flex flex-col h-full w-full'
            : 'max-w-4xl mx-auto bg-paper shadow-lg rounded-sm min-h-[85vh] flex flex-col cursor-text pb-12'
        }`}
        onClick={(e) => {
          // Focus editor when clicking on the white paper (wrapper) area if in visual mode
          if (!showSource && editorRef.current && e.target !== editorRef.current) {
             editorRef.current.focus();
          }
        }}
      >
         {showSource ? (
           <SourceEditor 
             htmlContent={htmlContent}
             setHtmlContent={setHtmlContent}
             handleSourceChange={handleSourceChange}
             t={t}
           />
         ) : (
           <VisualEditor 
             editorRef={editorRef}
             handleInput={handleInput}
             updateSelection={updateSelection}
             t={t}
           />
         )}
      </div>
    </main>
  );
};
