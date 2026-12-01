import { useState, useRef, type ChangeEvent } from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { parseCSV } from '../utils/csvParser';
import type { Transaction } from '../types';

interface FileUploadProps {
  onDataLoaded: (data: Transaction[]) => void;
}

export const FileUpload = ({ onDataLoaded }: FileUploadProps) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const data = await parseCSV(file);
      onDataLoaded(data);
    } catch (err) {
      setError("Failed to parse CSV file. Please check the format.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const onDragLeave = () => {
    setIsDragOver(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="upload-container">
      <div className="upload-card">
        <div className="text-center mb-8">
          <h1 className="upload-title">Cash Flow Dashboard</h1>
          <p className="upload-subtitle">Upload your transaction data to get started</p>
        </div>

        <div
          className={clsx(
            "drop-zone",
            isDragOver && "border-blue-500 bg-blue-500/10" // You might want to move these to CSS too if complex
          )}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
        >
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".csv"
                onChange={onFileInput}
            />
            
            <div className="upload-icon-circle">
                <Upload className="w-8 h-8 text-blue-400" />
            </div>
            
            <h3 className="text-lg font-semibold text-white mb-1">
                {loading ? 'Processing...' : 'Click or drag file'}
            </h3>
            <p className="text-sm text-gray-400">
                Supports CSV files
            </p>
        </div>

        {error && (
            <div className="error-alert">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
            </div>
        )}
      </div>
    </div>
  );
};
