'use client';

import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUpload, FiFileText, FiDownload } from 'react-icons/fi';

interface ExtractedText {
  filename: string;
  text: string;
  type: string;
}

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [extractedTexts, setExtractedTexts] = useState<ExtractedText[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/pdf': ['.pdf'],
      'application/vnd.ms-powerpoint': ['.ppt'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx']
    },
    onDrop: (acceptedFiles) => {
      setFiles((prev) => [...prev, ...acceptedFiles]);
      setError(null);
    }
  });

  const processFile = async (file: File): Promise<ExtractedText> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch('http://localhost:8000/api/v1/ocr/extract', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(errorData.detail || `Failed to process ${file.name}`);
    }

    return await response.json();
  };

  const handleExtractAll = async () => {
    setIsProcessing(true);
    setError(null);
    const newExtractedTexts: ExtractedText[] = [];

    for (const file of files) {
      try {
        const result = await processFile(file);
        newExtractedTexts.push(result);
      } catch (err: any) {
        console.error(`Error processing ${file.name}:`, err);
        setError(`Failed to process ${file.name}: ${err.message}`);
      }
    }

    setExtractedTexts((prev) => [...prev, ...newExtractedTexts]);
    setIsProcessing(false);
    // Clear processed files from queue if successful? 
    // keeping them for now as per original behavior.
  };

  const downloadAllText = () => {
    const text = extractedTexts
      .map((et) => `=== ${et.filename} ===\n${et.text}\n\n`)
      .join('');
    
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'extracted_texts.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <section className="text-center mb-12">
        <h2 className="text-4xl font-bold mb-4">TextExtractor 2.0</h2>
        <p className="text-lg text-[#f8f8f2] mb-4">
          Drag and drop your images, PDFs, or PPTs below to extract the text content.
        </p>
        {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-100 px-4 py-2 rounded mb-6 max-w-lg mx-auto">
              {error}
            </div>
        )}
      </section>
      
      <div className="max-w-3xl mx-auto">
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-[#bd93f9] bg-[#6272a4]' : 'border-[#6272a4] hover:border-[#bd93f9]'
          }`}
        >
          <input {...getInputProps()} />
          <FiUpload className="mx-auto h-12 w-12 text-[#f8f8f2]" />
          <p className="mt-2 text-[#f8f8f2]">
            {isDragActive
              ? 'Drop the files here...'
              : 'Drag and drop files here, or click to select files'}
          </p>
          <p className="text-sm text-[#6272a4] mt-1">
            Supports PNG, JPG, PDF, PPT, PPTX
          </p>
        </div>

        {files.length > 0 && (
          <div className="mt-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Selected Files</h3>
              <button
                onClick={handleExtractAll}
                disabled={isProcessing}
                className="btn btn-primary bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white px-4 py-2 rounded"
              >
                {isProcessing ? 'Processing...' : 'Extract Text from All'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {files.map((file, index) => (
                <div key={index} className="card bg-[#44475a] p-3 rounded flex items-center space-x-2">
                  <FiFileText className="h-6 w-6 text-[#f8f8f2]" />
                  <span className="text-sm font-medium truncate text-white">{file.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {extractedTexts.length > 0 && (
          <div className="mt-12">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Extracted Text</h3>
              <button
                onClick={downloadAllText}
                className="btn btn-secondary flex items-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
              >
                <FiDownload className="h-5 w-5" />
                <span>Download All</span>
              </button>
            </div>

            <div className="space-y-6">
              {extractedTexts.map((et, index) => (
                <div key={index} className="card bg-[#282a36] rounded p-4">
                  <h4 className="font-medium text-lg mb-2 text-[#bd93f9]">{et.filename} <span className="text-xs text-gray-400">({et.type})</span></h4>
                  <div className="bg-[#1e1f29] rounded p-4 overflow-auto max-h-96">
                    <pre className="whitespace-pre-wrap text-sm text-[#f8f8f2]">{et.text}</pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
