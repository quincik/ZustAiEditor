
import React from 'react';
import { LinkIcon } from './Icons';

interface LinkModalProps {
  isOpen: boolean;
  linkUrl: string;
  setLinkUrl: (url: string) => void;
  onClose: () => void;
  onApply: () => void;
  t: any;
}

export const LinkModal: React.FC<LinkModalProps> = ({ isOpen, linkUrl, setLinkUrl, onClose, onApply, t }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-panel rounded-xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200 border border-border" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-primary mb-4 flex items-center gap-2">
          <LinkIcon className="w-5 h-5 text-brand" />
          {t.linkModal.title}
        </h3>
        <input
          type="url"
          className="w-full border border-border bg-panel text-primary rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-brand focus:border-transparent outline-none mb-4"
          placeholder={t.linkModal.placeholder}
          value={linkUrl}
          onChange={(e) => setLinkUrl(e.target.value)}
          autoFocus
          onKeyDown={(e) => {
            if (e.key === 'Enter') onApply();
            if (e.key === 'Escape') onClose();
          }}
        />
        <div className="flex justify-end gap-2">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-secondary hover:bg-hover-item rounded-lg"
          >
            {t.linkModal.cancel}
          </button>
          <button 
            onClick={onApply}
            className="px-4 py-2 text-sm font-medium bg-brand text-brand-fg hover:opacity-90 rounded-lg shadow-sm"
          >
            {t.linkModal.insert}
          </button>
        </div>
      </div>
    </div>
  );
};
