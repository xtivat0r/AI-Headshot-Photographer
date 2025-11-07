
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { HEADSHOT_STYLES, HeadshotStyle } from './constants';
import { editImageWithGemini, fileToBase64 } from './services/geminiService';

// --- Reusable Components (defined outside App to prevent re-renders) ---

const Spinner: React.FC = () => (
  <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

const LoadingOverlay: React.FC<{ message: string }> = ({ message }) => (
  <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center z-50">
    <Spinner />
    <p className="mt-4 text-white text-lg font-semibold">{message}</p>
  </div>
);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseClasses = "px-6 py-3 font-semibold rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed";
  const variantClasses = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-500 focus:ring-indigo-500',
    secondary: 'bg-gray-700 text-gray-200 hover:bg-gray-600 focus:ring-gray-500',
  };
  return (
    <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

const Header: React.FC = () => (
    <header className="text-center my-8 md:my-12">
        <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
            AI Headshot & Photo Restorer
        </h1>
        <p className="mt-4 text-lg text-gray-300 max-w-2xl mx-auto">
            Transform your selfie into a polished headshot, or bring old photos to life.
        </p>
    </header>
);

interface ImageUploaderProps {
    onImageUpload: (base64Image: string) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload }) => {
    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            try {
                const base64 = await fileToBase64(file);
                onImageUpload(base64);
            } catch (error) {
                console.error("Error converting file to base64:", error);
                alert("Failed to load image. Please try another one.");
            }
        }
    };

    return (
        <div className="w-full max-w-md mx-auto p-8 border-2 border-dashed border-gray-600 rounded-xl text-center cursor-pointer hover:border-indigo-500 hover:bg-gray-800/50 transition-all duration-300">
            <input
                type="file"
                id="file-upload"
                className="hidden"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFileChange}
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-indigo-400 font-semibold">Upload a photo</p>
                <p className="text-sm text-gray-400 mt-1">PNG, JPG, or WEBP. Use a clear selfie for headshots or a scanned photo for restoration.</p>
            </label>
        </div>
    );
};


interface StyleSelectorProps {
    selectedStyle: string | null;
    onSelectStyle: (styleId: string) => void;
    styles: HeadshotStyle[];
}

const StyleSelector: React.FC<StyleSelectorProps> = ({ selectedStyle, onSelectStyle, styles }) => (
    <div className="mt-8">
        <h2 className="text-2xl font-semibold text-center text-white mb-6">2. Choose a Style</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {styles.map((style) => (
                <div
                    key={style.id}
                    onClick={() => onSelectStyle(style.id)}
                    className={`p-4 rounded-lg cursor-pointer border-2 transition-all duration-300 ${
                        selectedStyle === style.id ? 'border-indigo-500 bg-indigo-900/30 scale-105' : 'border-gray-700 bg-gray-800 hover:border-gray-500'
                    }`}
                >
                    <img src={style.imageUrl} alt={style.name} className="w-full h-32 object-cover rounded-md mb-4" />
                    <h3 className="font-semibold text-white">{style.name}</h3>
                    <p className="text-sm text-gray-400">{style.description}</p>
                </div>
            ))}
        </div>
    </div>
);


// --- Main App Component ---

export default function App() {
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [selectedStyleId, setSelectedStyleId] = useState<string | null>(null);
    const [appMode, setAppMode] = useState<'headshot' | 'restoration' | null>(null);
    const [editPrompt, setEditPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleImageUpload = (base64Image: string) => {
        setOriginalImage(base64Image);
        setGeneratedImage(null);
        setSelectedStyleId(null);
        setAppMode(null);
        setError(null);
    };
    
    const selectedStyle = useMemo(() => 
        HEADSHOT_STYLES.find(s => s.id === selectedStyleId),
        [selectedStyleId]
    );
    
    const headshotStyles = useMemo(() => 
        HEADSHOT_STYLES.filter(s => s.type === 'headshot'), 
    []);

    const handleGenerate = useCallback(async () => {
        if (!originalImage || !selectedStyle) return;

        setIsLoading(true);
        setLoadingMessage(selectedStyle.type === 'restoration' ? 'Restoring your photo...' : 'Generating your headshot...');
        setError(null);
        try {
            const result = await editImageWithGemini(originalImage, selectedStyle.prompt);
            setGeneratedImage(result);
        } catch (e: any) {
            setError(e.message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    }, [originalImage, selectedStyle]);
    
    // Auto-trigger generation for restoration mode
    useEffect(() => {
        if (appMode === 'restoration' && selectedStyleId) {
            handleGenerate();
        }
    }, [appMode, selectedStyleId, handleGenerate]);
    
    const handleSelectMode = (mode: 'headshot' | 'restoration') => {
        setAppMode(mode);
        if (mode === 'restoration') {
            const restorationStyle = HEADSHOT_STYLES.find(s => s.type === 'restoration');
            if (restorationStyle) {
                setSelectedStyleId(restorationStyle.id);
            } else {
                setError("Photo restoration feature is currently unavailable.");
            }
        }
    };

    const handleRefine = useCallback(async () => {
        const imageToEdit = generatedImage || originalImage;
        if (!imageToEdit || !editPrompt.trim()) return;

        setIsLoading(true);
        setLoadingMessage('Refining your image...');
        setError(null);
        try {
            const result = await editImageWithGemini(imageToEdit, editPrompt);
            setGeneratedImage(result);
        } catch (e: any) {
            setError(e.message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    }, [generatedImage, originalImage, editPrompt]);
    
    const handleStartOver = () => {
        setOriginalImage(null);
        setGeneratedImage(null);
        setSelectedStyleId(null);
        setEditPrompt('');
        setError(null);
        setAppMode(null);
    }

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 md:p-8">
            <div className="max-w-6xl mx-auto">
                <Header />
                
                {isLoading && <LoadingOverlay message={loadingMessage}/>}

                {error && (
                    <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-6 text-center" role="alert">
                        <strong className="font-bold">Error: </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}
                
                {!originalImage ? (
                    <ImageUploader onImageUpload={handleImageUpload} />
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
                        {/* Left Column: Controls & Original Image */}
                        <div className="flex flex-col space-y-8">
                           <div>
                                <h2 className="text-2xl font-semibold text-white mb-4">1. Your Photo</h2>
                                <div className="relative">
                                    <img src={originalImage} alt="User selfie" className="rounded-xl w-full" />
                                     <Button onClick={handleStartOver} variant="secondary" className="absolute top-4 right-4 !px-4 !py-2 text-sm">
                                        Start Over
                                    </Button>
                                </div>
                           </div>
                           
                           {!appMode && !generatedImage && (
                               <div className="bg-gray-800 rounded-xl p-6">
                                    <h2 className="text-2xl font-semibold text-center text-white mb-4">2. What would you like to do?</h2>
                                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                                        <Button onClick={() => handleSelectMode('headshot')} className="w-full sm:w-auto">
                                            Generate Professional Headshot
                                        </Button>
                                        <Button onClick={() => handleSelectMode('restoration')} variant="secondary" className="w-full sm:w-auto">
                                            Restore This Photo
                                        </Button>
                                    </div>
                               </div>
                           )}

                           {appMode === 'headshot' && !generatedImage && (
                                <>
                                 <StyleSelector 
                                    selectedStyle={selectedStyleId} 
                                    onSelectStyle={setSelectedStyleId}
                                    styles={headshotStyles}
                                  />
                                 <Button onClick={handleGenerate} disabled={!selectedStyleId || isLoading} className="w-full mt-6 py-4 text-lg">
                                    Generate Headshot
                                </Button>
                                </>
                           )}
                           
                        </div>

                        {/* Right Column: Generated Image & Refinements */}
                        <div className="flex flex-col space-y-6 sticky top-8">
                            <h2 className="text-2xl font-semibold text-white">Result</h2>
                            <div className="bg-gray-800 rounded-xl p-4 min-h-[300px] flex items-center justify-center">
                                {generatedImage ? (
                                    <img src={generatedImage} alt="Generated headshot" className="rounded-lg w-full" />
                                ) : (
                                    <div className="text-center text-gray-400">
                                        <p>Your generated headshot will appear here.</p>
                                    </div>
                                )}
                            </div>

                            {generatedImage && (
                                <div className="space-y-4">
                                    <h3 className="text-xl font-semibold text-white">Refine with Text</h3>
                                    <textarea
                                      rows={3}
                                      value={editPrompt}
                                      onChange={(e) => setEditPrompt(e.target.value)}
                                      placeholder="e.g., 'Make the background darker', 'Add a retro filter', 'Change the shirt to blue'"
                                      className="w-full p-3 bg-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:outline-none border border-gray-600"
                                    />
                                    <div className="flex items-center space-x-4">
                                      <Button onClick={handleRefine} disabled={!editPrompt.trim() || isLoading} className="flex-grow">
                                          Refine Image
                                      </Button>
                                      <a 
                                        href={generatedImage} 
                                        download="ai-headshot.png"
                                        className="inline-block px-6 py-3 font-semibold rounded-lg shadow-md bg-green-600 text-white hover:bg-green-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500 transition-all duration-300 text-center"
                                      >
                                          Download
                                      </a>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
