import React from 'react';
import { ProjectFile } from '../types';
import { DownloadIcon } from './Icon';

interface CodeEditorProps {
  file: ProjectFile | null;
  onChange?: (newContent: string) => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({ file, onChange }) => {
  if (!file) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 bg-mirix-900">
        <p>Select a file to view or edit</p>
      </div>
    );
  }

  const handleDownload = () => {
    const blob = new Blob([file.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.path.split('/').pop() || 'file.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-mirix-900">
      <div className="flex items-center justify-between px-4 py-2 bg-mirix-800 border-b border-mirix-700">
        <span className="text-sm font-mono text-slate-300">{file.path}</span>
        <button 
          onClick={handleDownload}
          className="p-1 hover:bg-mirix-700 rounded text-slate-400 hover:text-white transition-colors"
          title="Download File"
        >
          <DownloadIcon />
        </button>
      </div>
      <div className="relative flex-1 overflow-hidden">
        <textarea
          className="absolute inset-0 w-full h-full p-4 bg-mirix-900 text-slate-200 font-mono text-sm resize-none focus:outline-none leading-relaxed"
          value={file.content}
          onChange={(e) => onChange && onChange(e.target.value)}
          spellCheck={false}
        />
      </div>
    </div>
  );
};
