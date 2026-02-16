import React, { useEffect, useRef } from 'react';
import { TerminalLine } from '../types';

interface TerminalProps {
  lines: TerminalLine[];
}

export const Terminal: React.FC<TerminalProps> = ({ lines }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  return (
    <div className="flex flex-col h-full bg-mirix-terminal text-green-500 font-mono text-xs md:text-sm p-4 overflow-hidden border-t border-mirix-700">
      <div className="flex items-center gap-2 mb-2 text-slate-400 border-b border-mirix-800 pb-1">
        <span className="w-3 h-3 rounded-full bg-red-500"></span>
        <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
        <span className="w-3 h-3 rounded-full bg-green-500"></span>
        <span className="ml-2 text-xs uppercase tracking-wider">Terminal</span>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-1">
        {lines.map((line) => (
          <div key={line.id} className="break-all">
            {line.type === 'command' && <span className="text-blue-400 mr-2">$</span>}
            {line.type === 'error' && <span className="text-red-500 mr-2">[ERROR]</span>}
            {line.type === 'success' && <span className="text-green-400 mr-2">✔</span>}
            <span className={line.type === 'error' ? 'text-red-400' : line.type === 'info' ? 'text-slate-300' : ''}>
              {line.content}
            </span>
          </div>
        ))}
        <div className="animate-pulse">_</div>
      </div>
    </div>
  );
};
