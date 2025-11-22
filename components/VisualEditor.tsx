
import React, { RefObject } from 'react';

interface VisualEditorProps {
  editorRef: RefObject<HTMLDivElement | null>;
  handleInput: () => void;
  updateSelection: () => void;
  t: any;
}

export const VisualEditor: React.FC<VisualEditorProps> = ({
  editorRef,
  handleInput,
  updateSelection,
  t
}) => {
  return (
    <div
      ref={editorRef}
      className="editor-content flex-1 w-full p-8 sm:p-12 font-serif text-lg outline-none"
      contentEditable
      suppressContentEditableWarning
      onInput={handleInput}
      onSelect={updateSelection}
      onMouseUp={updateSelection}
      onKeyUp={updateSelection}
      onClick={updateSelection}
      data-placeholder={t.editor.placeholder}
      spellCheck={false}
    />
  );
};
