'use client';

import { useCallback, useState } from 'react';
import { useDropzone }           from 'react-dropzone';
import { useRouter }             from 'next/navigation';
import { toast }                 from 'sonner';
import { Upload, Link2, Loader2, FileJson, Figma } from 'lucide-react';
import { clsx }                  from 'clsx';
import type { UploadState }      from '@/types';

const ACCEPTED = {
  'application/json':           ['.json', '.fig'],
  'application/octet-stream':   ['.sketch', '.xd'],
};

export default function UploadZone() {
  const router = useRouter();
  const [state, setState]       = useState<UploadState>({ status: 'idle', progress: 0 });
  const [figmaUrl, setFigmaUrl] = useState('');
  const [figmaToken, setFigmaToken] = useState('');
  const [mode, setMode]         = useState<'file' | 'figma'>('file');

  const upload = useCallback(async (formData: FormData) => {
    setState({ status: 'uploading', progress: 0 });

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const json = await res.json();

      if (!res.ok) {
        setState({ status: 'error', progress: 0, error: json.error });
        toast.error(json.error ?? 'Upload failed');
        return;
      }

      setState({ status: 'processing', progress: 20, designFileId: json.designFileId });
      toast.success('Upload successful – processing…');
      router.push(`/preview/${json.designFileId}`);
    } catch (err) {
      setState({ status: 'error', progress: 0, error: 'Network error' });
      toast.error('Network error. Check your connection.');
    }
  }, [router]);

  const onDrop = useCallback((files: File[]) => {
    if (!files.length) return;
    const fd = new FormData();
    fd.append('file', files[0]);
    upload(fd);
  }, [upload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept:   ACCEPTED,
    maxFiles: 1,
    maxSize:  10 * 1024 * 1024,
    disabled: state.status === 'uploading' || state.status === 'processing',
  });

  const handleFigmaImport = async () => {
    if (!figmaUrl.trim()) { toast.error('Enter a Figma URL'); return; }
    if (!figmaToken.trim()) { toast.error('Enter your Figma access token'); return; }
    const fd = new FormData();
    fd.append('figmaUrl', figmaUrl.trim());
    fd.append('figmaToken', figmaToken.trim());
    upload(fd);
  };

  const isLoading = state.status === 'uploading' || state.status === 'processing';

  return (
    <div className="animate-slide-up">
      {/* Tab switcher */}
      <div className="flex gap-1 p-1 rounded-lg bg-zinc-900 border border-zinc-800 mb-4">
        <button
          onClick={() => setMode('file')}
          className={clsx(
            'flex-1 flex items-center justify-center gap-2 text-sm py-2 rounded-md transition-colors',
            mode === 'file' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200',
          )}
        >
          <FileJson size={16} />
          Upload File
        </button>
        <button
          onClick={() => setMode('figma')}
          className={clsx(
            'flex-1 flex items-center justify-center gap-2 text-sm py-2 rounded-md transition-colors',
            mode === 'figma' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200',
          )}
        >
          <Figma size={16} />
          Figma URL
        </button>
      </div>

      {mode === 'file' ? (
        <div
          {...getRootProps()}
          className={clsx(
            'relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all',
            isDragActive
              ? 'border-violet-500 bg-violet-500/10'
              : 'border-zinc-700 hover:border-zinc-500 bg-zinc-900/50',
            isLoading && 'opacity-60 pointer-events-none',
          )}
        >
          <input {...getInputProps()} aria-label="Upload design file" />

          {isLoading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={40} className="text-violet-400 animate-spin" />
              <p className="text-zinc-300 font-medium">
                {state.status === 'uploading' ? 'Uploading…' : 'Processing design…'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-violet-500/20 flex items-center justify-center">
                <Upload size={28} className="text-violet-400" />
              </div>
              <div>
                <p className="text-zinc-100 font-medium text-lg">
                  {isDragActive ? 'Drop it here' : 'Drop your design file'}
                </p>
                <p className="text-zinc-500 text-sm mt-1">
                  Figma JSON, Sketch, or Adobe XD · max 10 MB
                </p>
              </div>
              <span className="text-xs text-zinc-600">.fig · .json · .sketch · .xd</span>
            </div>
          )}
        </div>
      ) : (
        <div className="glass rounded-xl p-6 space-y-4">
          <div>
            <label className="block text-sm text-zinc-300 mb-1.5">Figma File URL</label>
            <input
              type="url"
              value={figmaUrl}
              onChange={e => setFigmaUrl(e.target.value)}
              placeholder="https://www.figma.com/file/..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm text-zinc-300 mb-1.5">
              Figma Personal Access Token
              <a
                href="https://www.figma.com/developers/api#access-tokens"
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 text-violet-400 hover:underline text-xs"
              >
                How to get one?
              </a>
            </label>
            <input
              type="password"
              value={figmaToken}
              onChange={e => setFigmaToken(e.target.value)}
              placeholder="figd_..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={handleFigmaImport}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Link2 size={16} />}
            {isLoading ? 'Importing…' : 'Import from Figma'}
          </button>
        </div>
      )}

      {state.status === 'error' && (
        <p className="mt-3 text-sm text-red-400 text-center" role="alert">
          {state.error}
        </p>
      )}
    </div>
  );
}
