import { useRef } from 'react';

const MAX_SIZE_MB = 25;
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

interface ImageUploadProps {
  file: File | null;
  onChange: (file: File | null) => void;
}

export function ImageUpload({ file, onChange }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    if (!ACCEPTED_TYPES.includes(f.type)) {
      alert('Please upload a PNG, JPEG, or WebP image.');
      return;
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      alert(`Image must be under ${MAX_SIZE_MB}MB.`);
      return;
    }
    onChange(f);
  };

  return (
    <div className="mt-1">
      <label className="block text-[10px] text-text-muted mb-0.5 uppercase tracking-wider">
        Reference Image
      </label>
      {file ? (
        <div className="flex items-center gap-2 bg-surface border border-border rounded px-2 py-1">
          <svg className="w-3 h-3 text-success shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
          <span className="text-[10px] text-text-secondary truncate flex-1">{file.name}</span>
          <button
            onClick={() => onChange(null)}
            className="text-[10px] text-text-muted hover:text-danger"
          >
            Remove
          </button>
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          className="w-full border border-dashed border-border rounded px-2 py-1.5 text-[10px] text-text-muted hover:text-text-secondary hover:border-border-focus transition-colors"
        >
          Upload image (image-to-video)
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
