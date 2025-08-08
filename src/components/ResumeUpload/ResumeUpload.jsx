import { motion, AnimatePresence } from 'framer-motion';
import { useState, useCallback } from 'react';
import { FiUploadCloud, FiFileText, FiX, FiCheck, FiZap, FiAward } from 'react-icons/fi';
import { FaRegLightbulb } from 'react-icons/fa';

const ResumeUpload = ({ onFileUpload, isLoading, progress }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (file) => {
    setError(null);
    if (!file) return;
    
    const validTypes = ['application/pdf', 'application/msword', 
                       'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      setError('Only PDF, DOC, or DOCX files are supported');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB limit');
      return;
    }
    
    setFile(file);
    if (onFileUpload) onFileUpload(file);
  };

  const removeFile = () => {
    setFile(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative rounded-2xl p-8 text-center transition-all duration-300 ${
          isDragging 
            ? 'border-2 border-dashed border-blue-500 bg-blue-500/5 shadow-lg' 
            : error 
              ? 'border-2 border-dashed border-red-400 bg-red-400/5' 
              : file 
                ? 'bg-gradient-to-br from-green-50 to-blue-50 border border-green-200 shadow-sm' 
                : 'border-2 border-dashed border-gray-300 bg-white/50 hover:bg-gray-50'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {file ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center"
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-100 to-green-50 flex items-center justify-center mb-4 shadow-inner">
              <FiCheck className="text-3xl text-green-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-1">{file.name}</h3>
            <p className="text-sm text-gray-500 mb-6">
              {(file.size / (1024 * 1024)).toFixed(2)} MB • {file.type.split('/')[1].toUpperCase()}
            </p>
            <div className="flex gap-3">
              <button
                onClick={removeFile}
                className="px-5 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200"
              >
                Change File
              </button>
            </div>
          </motion.div>
        ) : (
          <>
            <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${
              error 
                ? 'bg-gradient-to-br from-red-100 to-red-50 text-red-500 shadow-inner' 
                : 'bg-gradient-to-br from-blue-100 to-blue-50 text-blue-500 shadow-inner'
            }`}>
              {error ? (
                <FiX className="text-3xl" />
              ) : (
                <FiUploadCloud className="text-3xl" />
              )}
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {error ? 'Upload Error' : 'Drag & drop your resume'}
            </h3>
            <p className={`text-sm mb-6 ${
              error ? 'text-red-500' : 'text-gray-500'
            }`}>
              {error ? error : 'Supports PDF, DOC, DOCX (Max 5MB)'}
            </p>
            <label className="inline-block">
              <span className="sr-only">Choose file</span>
              <input 
                type="file" 
                className="hidden" 
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx"
              />
              <motion.span 
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-md text-sm font-medium text-white hover:shadow-lg transition-all duration-200 cursor-pointer"
              >
                Browse Files
              </motion.span>
            </label>
          </>
        )}
      </motion.div>

      {/* Progress Indicator */}
      <AnimatePresence>
        {(isLoading || progress > 0) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3 bg-white/80 backdrop-blur-sm p-5 rounded-xl border border-gray-200 shadow-xs"
          >
            <div className="flex justify-between text-sm">
              <span className="font-medium text-gray-700 flex items-center">
                <FiZap className="text-yellow-500 mr-2 animate-pulse" />
                {progress < 100 ? 'Analyzing your resume...' : 'Analysis complete!'}
              </span>
              <span className="font-semibold text-blue-600">{progress}%</span>
            </div>
            <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-600"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ 
                  duration: 0.6,
                  ease: [0.16, 1, 0.3, 1]
                }}
              />
            </div>
            {progress < 100 && (
              <p className="text-xs text-gray-500 mt-1">
                Extracting skills, experience, and education details...
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Information Card */}
      <AnimatePresence>
        {file && !isLoading && progress === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100 shadow-xs"
          >
            <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
              <FaRegLightbulb className="text-indigo-500 mr-2" />
              AI-Powered Analysis
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start">
                <div className="flex-shrink-0 mt-1 mr-3">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                </div>
                <p className="text-sm text-gray-700">
                  <span className="font-medium">Deep Learning:</span> Our AI understands context, not just keywords
                </p>
              </li>
              <li className="flex items-start">
                <div className="flex-shrink-0 mt-1 mr-3">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                </div>
                <p className="text-sm text-gray-700">
                  <span className="font-medium">Smart Matching:</span> We'll match you with jobs that fit your unique profile
                </p>
              </li>
              <li className="flex items-start">
                <div className="flex-shrink-0 mt-1 mr-3">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                </div>
                <p className="text-sm text-gray-700">
                  <span className="font-medium">Personalized Tips:</span> Get actionable advice to improve your resume
                </p>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ResumeUpload;