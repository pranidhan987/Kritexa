import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, CheckCircle, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FileUpload = ({ label, description, file, onFileSelect, index }) => {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles?.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="flex flex-col gap-3 w-full"
    >
      <div className="flex flex-col">
        <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">{label}</h3>
        <p className="text-sm text-textMuted/80 font-medium">{description}</p>
      </div>
      
      <div 
        {...getRootProps()} 
        className={`group relative flex flex-col items-center justify-center w-full h-56 rounded-3xl cursor-pointer transition-all duration-500 overflow-hidden glass-panel
          ${isDragActive ? 'border-primary shadow-[0_0_40px_-10px_rgba(139,92,246,0.5)] bg-primary/10' : 'hover:border-primary/50 hover:bg-surfaceHover hover:shadow-2xl hover:-translate-y-1'}
          ${file ? 'border-secondary/40 shadow-[0_0_30px_-10px_rgba(6,182,212,0.3)] bg-secondary/5' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        {/* Animated Dashed Border Overlay */}
        <div className={`absolute inset-2 border-2 border-dashed rounded-2xl pointer-events-none transition-colors duration-500 ${isDragActive ? 'border-primary/50' : file ? 'border-secondary/30' : 'border-white/10 group-hover:border-primary/30'}`} />

        <div className="flex flex-col items-center justify-center p-6 text-center z-10 w-full h-full relative">
          <AnimatePresence mode="wait">
            {file ? (
              <motion.div 
                key="file"
                initial={{ scale: 0.8, opacity: 0, filter: 'blur(10px)' }}
                animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="flex flex-col items-center w-full"
              >
                <div className="relative mb-4">
                  <div className="absolute inset-0 bg-secondary blur-xl opacity-20 rounded-full" />
                  <CheckCircle className="w-14 h-14 text-secondary drop-shadow-[0_0_15px_rgba(6,182,212,0.5)] relative z-10" />
                </div>
                <p className="text-base font-bold text-white max-w-[90%] truncate px-4 py-2 bg-black/40 rounded-xl border border-white/5 shadow-inner">
                  {file.name}
                </p>
                <p className="text-xs font-medium text-secondary/80 mt-3 tracking-widest uppercase">Ready for grading</p>
              </motion.div>
            ) : (
              <motion.div
                key="upload"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center"
              >
                <motion.div
                  whileHover={{ y: -5, rotate: [0, -5, 5, 0] }}
                  transition={{ duration: 0.3 }}
                  className="relative p-5 rounded-2xl bg-black/40 mb-4 group-hover:bg-primary/20 transition-colors border border-white/5 shadow-xl"
                >
                  <UploadCloud className={`w-10 h-10 ${isDragActive ? 'text-primary' : 'text-textMuted group-hover:text-primary transition-colors'}`} />
                  {isDragActive && (
                    <motion.div 
                      layoutId="glow"
                      className="absolute inset-0 bg-primary opacity-30 blur-2xl rounded-full" 
                    />
                  )}
                </motion.div>
                <p className="mb-2 text-base text-textMuted">
                  <span className="font-bold text-white">Click to browse</span> or drag here
                </p>
                <div className="flex items-center gap-2 text-xs font-semibold text-textMuted/50 bg-white/5 px-3 py-1 rounded-full border border-white/5 mt-2">
                  <FileText className="w-3 h-3" />
                  PDF only
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default FileUpload;
