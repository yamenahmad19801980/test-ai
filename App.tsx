
import React, { useState, useCallback, useRef } from 'react';
import { generateProfessionalImage } from './services/geminiService';
import { Loader } from './components/Loader';
import { UploadIcon } from './components/icons';

const App: React.FC = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalImagePreview, setOriginalImagePreview] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (file: File | null) => {
    if (file && file.type.startsWith('image/')) {
      setOriginalFile(file);
      setGeneratedImage(null);
      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setError("Please upload a valid image file (PNG, JPG, etc.).");
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileChange(e.target.files ? e.target.files[0] : null);
  };
  
  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files ? e.dataTransfer.files[0] : null);
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleGenerateClick = useCallback(async () => {
    if (!originalFile) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const professionalImageBase64 = await generateProfessionalImage(
        originalFile,
        setLoadingMessage,
        customPrompt
      );
      setGeneratedImage(professionalImageBase64);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [originalFile, customPrompt]);

  const handleReset = () => {
    setOriginalFile(null);
    setOriginalImagePreview(null);
    setGeneratedImage(null);
    setError(null);
    setCustomPrompt('');
    if(fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const ImageDisplay = ({ title, imageUrl, isPlaceholder = false }: { title: string; imageUrl: string | null; isPlaceholder?: boolean }) => (
    <div className="w-full md:w-1/2 p-2">
        <div className="bg-gray-800 rounded-xl shadow-lg flex flex-col items-center p-4 h-full">
            <h3 className="text-xl font-bold text-white mb-4">{title}</h3>
            <div className={`aspect-square w-full max-w-sm rounded-lg overflow-hidden flex items-center justify-center ${imageUrl ? 'bg-gray-700' : 'bg-gray-700/50 border-2 border-dashed border-gray-500'}`}>
                {imageUrl ? (
                    <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
                ) : (
                    <div className="text-gray-400">
                        {isPlaceholder ? 'AI Generated Image' : 'Your Uploaded Image'}
                    </div>
                )}
            </div>
        </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col font-sans">
      {isLoading && <Loader message={loadingMessage} />}
      <header className="py-6 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-teal-300">
            Professional Headshot Generator
          </span>
        </h1>
        <p className="mt-2 text-gray-400 max-w-2xl mx-auto">Upload your photo, describe your changes, and let AI create a stunning, professional version for you.</p>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center p-4">
        {!originalImagePreview ? (
            <div
                onClick={triggerFileSelect}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                className={`w-full max-w-2xl h-80 flex flex-col items-center justify-center border-4 border-dashed rounded-2xl cursor-pointer transition-all duration-300 ${isDragging ? 'border-blue-400 bg-gray-700' : 'border-gray-600 hover:border-blue-500 hover:bg-gray-800'}`}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={onFileInputChange}
                    className="hidden"
                    aria-label="File upload"
                />
                <UploadIcon className="w-16 h-16 text-gray-500 mb-4 transition-transform duration-300 group-hover:scale-110" />
                <p className="text-xl font-semibold text-gray-300">Drag & drop your image here</p>
                <p className="text-gray-500">or click to select a file</p>
            </div>
        ) : (
            <div className="w-full max-w-5xl flex flex-col items-center">
              <div className="w-full flex flex-col md:flex-row mb-6">
                <ImageDisplay title="Original Image" imageUrl={originalImagePreview} />
                <ImageDisplay title="Professional Headshot" imageUrl={generatedImage} isPlaceholder={true}/>
              </div>

              <div className="w-full max-w-2xl mb-6">
                  <label htmlFor="custom-prompt" className="block text-sm font-medium text-gray-300 mb-2">
                      Describe your desired changes (optional)
                  </label>
                  <input
                      id="custom-prompt"
                      type="text"
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      placeholder="e.g., 'wearing a dark gray suit', 'smiling slightly', 'change background to a blurred office'"
                      className="w-full bg-gray-800 border-2 border-gray-600 rounded-lg p-3 text-white placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                      aria-label="Custom prompt for image generation"
                  />
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={handleGenerateClick}
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300"
                >
                  {isLoading ? 'Generating...' : 'Make it Professional'}
                </button>
                 <button
                  onClick={handleReset}
                  className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300"
                >
                  Start Over
                </button>
              </div>
            </div>
        )}
        {error && <div className="mt-6 bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg text-center">{error}</div>}
      </main>

      <footer className="py-4 text-center text-gray-500 text-sm">
        <p>Powered by Gemini API</p>
      </footer>
    </div>
  );
};

export default App;
