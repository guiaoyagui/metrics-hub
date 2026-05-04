import React, { useRef } from 'react';
import { Upload } from 'lucide-react';

export default function FileUploader({ onLoad }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const data = parseCSV(text);
      onLoad(data);
    };
    reader.readAsText(file);
  };

  const parseCSV = (text) => {
    const lines = text.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    
    return lines.slice(1).filter(line => line.trim()).map(line => {
      const values = line.split(',').map(v => v.trim());
      return headers.reduce((obj, header, index) => {
        obj[header] = values[index];
        return obj;
      }, {});
    });
  };

  return (
    <div className="relative">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".csv"
        className="hidden"
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-2 px-4 py-2 bg-surface border border-border text-foreground rounded-xl hover:bg-surface-elevated hover:border-primary/50 transition-all shadow-sm active:scale-95 group"
      >
        <Upload size={16} className="text-primary group-hover:scale-110 transition-transform" />
        <span className="text-xs font-bold uppercase tracking-wider">Importar CSV</span>
      </button>
    </div>
  );
}