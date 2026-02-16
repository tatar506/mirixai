import React from 'react';
import { ProjectFile } from '../types';
import { FileIcon, FolderIcon } from './Icon';

interface FileExplorerProps {
  files: ProjectFile[];
  activeFile: ProjectFile | null;
  onFileSelect: (file: ProjectFile) => void;
}

export const FileExplorer: React.FC<FileExplorerProps> = ({ files, activeFile, onFileSelect }) => {
  // Simple grouping logic for visualization: just flat list with indentation based on slashes
  // In a real app, this would be a recursive tree component.
  
  const sortedFiles = [...files].sort((a, b) => a.path.localeCompare(b.path));

  return (
    <div className="flex flex-col h-full bg-mirix-800 border-r border-mirix-700">
      <div className="p-4 border-b border-mirix-700 font-semibold text-slate-200 flex items-center gap-2">
        <FolderIcon className="text-mirix-accent" />
        <span>Project Files</span>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {sortedFiles.map((file) => {
          const depth = file.path.split('/').length - 1;
          const fileName = file.path.split('/').pop();
          const isActive = activeFile?.path === file.path;

          return (
            <button
              key={file.path}
              onClick={() => onFileSelect(file)}
              className={`w-full text-left flex items-center gap-2 px-4 py-1.5 hover:bg-mirix-700 transition-colors ${
                isActive ? 'bg-mirix-700 text-mirix-accent border-r-2 border-mirix-accent' : 'text-slate-400'
              }`}
              style={{ paddingLeft: `${(depth * 12) + 16}px` }}
            >
              <FileIcon className={`w-4 h-4 ${isActive ? 'text-mirix-accent' : 'text-slate-500'}`} />
              <span className="text-sm truncate">{fileName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
