import React from 'react';
import { X } from 'lucide-react';

const ImageModal = ({ image, onClose }) => {
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-10 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div className="relative max-w-4xl w-full flex justify-center">
        <img 
          src={image} 
          alt="image en grand" 
          className="max-w-full max-h-screen rounded-lg shadow-2xl"
        />
        <button 
          className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-md hover:bg-gray-200"
          onClick={onClose}
        >
          <X size={24} />
        </button>
      </div>
    </div>
  );
};

export default ImageModal;
