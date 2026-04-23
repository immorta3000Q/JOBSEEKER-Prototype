'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import { Play, Terminal, Code2, Users, Loader2, Sparkles, Languages } from 'lucide-react';

interface CollaborativeEditorProps {
  applicationId: string;
  initialCode?: string;
  language?: string;
}

const LANGUAGE_IDS: Record<string, number> = {
  javascript: 93,
  python: 92,
  java: 91,
  cpp: 76,
};

export default function CollaborativeEditor({ 
  applicationId, 
  initialCode = '// Welcome to the collaborative coding session\n\nconsole.log("Hello, World!");',
  language = 'javascript' 
}: CollaborativeEditorProps) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [activeParticipants, setActiveParticipants] = useState(1);
  const [currentLanguage, setCurrentLanguage] = useState(language);
  
  const editorRef = useRef<any>(null);
  const supabase = getSupabaseBrowserClient();
  const lastUpdateRef = useRef<number>(0);

  // ── Collaboration Broadcast ───────────────────────────────────────────────
  useEffect(() => {
    if (!supabase || !applicationId) return;

    const channel = supabase.channel(`collaboration:${applicationId}`, {
      config: {
        broadcast: { self: false },
      },
    });

    channel
      .on('broadcast', { event: 'code_change' }, ({ payload }) => {
        if (payload.timestamp > lastUpdateRef.current) {
          lastUpdateRef.current = payload.timestamp;
          setCode(payload.code);
        }
      })
      .on('presence', { event: 'sync' }, () => {
        const newState = channel.presenceState();
        setActiveParticipants(Object.keys(newState).length);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ user: 'anonymous', joined_at: new Date().toISOString() });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, applicationId]);

  const handleEditorChange = (value: string | undefined) => {
    if (value === undefined) return;
    setCode(value);
    
    // Broadcast changes to others
    if (supabase && applicationId) {
      const timestamp = Date.now();
      lastUpdateRef.current = timestamp;
      supabase.channel(`collaboration:${applicationId}`).send({
        type: 'broadcast',
        event: 'code_change',
        payload: { code: value, timestamp },
      });
    }
  };

  const handleEditorDidMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor;
    
    // Customize Monaco Theme
    monaco.editor.defineTheme('customDark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#0f172a00', // Transparent to match our container
        'editor.lineHighlightBackground': '#1e293b50',
      },
    });
    monaco.editor.setTheme('customDark');
  };

  const runCode = async () => {
    setIsRunning(true);
    setOutput('Running code...');
    
    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_code: code,
          language_id: LANGUAGE_IDS[currentLanguage] || 93,
        }),
      });

      const result = await response.json();
      
      if (result.error) {
        setOutput(`Error: ${result.error}`);
      } else {
        const decodedOutput = result.stdout ? atob(result.stdout) : '';
        const decodedError = result.stderr ? atob(result.stderr) : '';
        const compileOutput = result.compile_output ? atob(result.compile_output) : '';
        
        setOutput(decodedOutput + decodedError + compileOutput || 'Program executed with no output.');
      }
    } catch (err) {
      setOutput('Failed to execute code. Please check your connection.');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
      {/* Editor Header */}
      <div className="flex items-center justify-between px-6 py-3 bg-slate-900/50 border-b border-slate-800 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-500/10 rounded-lg">
              <Code2 className="w-5 h-5 text-indigo-400" />
            </div>
            <h3 className="font-semibold text-slate-200 text-sm tracking-tight">Code Workspace</h3>
          </div>
          <div className="h-4 w-[1px] bg-slate-700 mx-1" />
          <div className="flex items-center gap-2 px-2 py-1 bg-slate-800/50 rounded-md border border-slate-700/50">
            <Languages className="w-3.5 h-3.5 text-slate-400" />
            <select 
              value={currentLanguage} 
              onChange={(e) => setCurrentLanguage(e.target.value)}
              className="bg-transparent text-xs text-slate-300 outline-none cursor-pointer hover:text-white transition-colors"
            >
              <option value="javascript">JavaScript (Node.js)</option>
              <option value="python">Python 3</option>
              <option value="java">Java 17</option>
              <option value="cpp">C++ 17</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/5 border border-emerald-500/10 rounded-full">
            <Users className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[11px] font-bold text-emerald-500 uppercase tracking-wider">
              {activeParticipants} Live
            </span>
          </div>
          <button
            onClick={runCode}
            disabled={isRunning}
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-sm font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-95 group"
          >
            {isRunning ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" />
            )}
            Run Code
          </button>
        </div>
      </div>

      {/* Editor Area (Top Half) */}
      <div className="flex-1 relative min-h-[300px]">
        <Editor
          height="100%"
          language={currentLanguage}
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            padding: { top: 20 },
            scrollBeyondLastLine: false,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            lineNumbersMinChars: 3,
            glyphMargin: false,
          }}
        />
      </div>

      {/* Console Area (Bottom Half) */}
      <div className="h-[200px] border-t border-slate-800 flex flex-col bg-[#020617] shrink-0">
        <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-800/50 bg-slate-900/30">
          <Terminal className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Output Console</span>
          {isRunning && (
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[10px] text-indigo-400 animate-pulse font-medium">Executing...</span>
            </div>
          )}
        </div>
        <div className="flex-1 p-4 overflow-y-auto font-mono text-sm">
          {output ? (
            <pre className="text-slate-300 leading-relaxed whitespace-pre-wrap break-all selection:bg-indigo-500/30">
              {output}
            </pre>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-2 opacity-50">
               <Sparkles className="w-8 h-8 opacity-20" />
               <p className="text-xs font-medium italic">Output will appear here after execution</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
