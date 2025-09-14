import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

const ImageUploader = ({ onImageChange, label, previewHeight = "h-32", initialImage = null }) => {
  const [imagePreview, setImagePreview] = useState(initialImage);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setImagePreview(initialImage);
  }, [initialImage]);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      onImageChange(file);
    } else {
      onImageChange(null);
    }
  };

  const handleRemoveImage = (e) => {
    e.stopPropagation();
    setImagePreview(null);
    onImageChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />
      {imagePreview ? (
        <div className={`relative w-full ${previewHeight} rounded-lg overflow-hidden group border-2 border-gray-200`}>
          <img src={imagePreview} alt="Preview" className="w-full h-full object-contain" />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
             <button
              type="button"
              onClick={triggerFileInput}
              className="p-2 bg-white/80 text-black rounded-full opacity-0 group-hover:opacity-100 transition-opacity mr-2"
              title="Change image"
            >
              <Upload size={20} />
            </button>
            <button
              type="button"
              onClick={handleRemoveImage}
              className="p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              title="Remove image"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={triggerFileInput}
          className={`w-full flex flex-col items-center justify-center gap-2 p-3 border-2 border-dashed rounded-lg text-gray-500 hover:bg-gray-50 hover:text-orange-600 transition-colors ${previewHeight}`}
        >
          <ImageIcon size={32} />
          <span>{label}</span>
        </button>
      )}
    </div>
  );
};

export default ImageUploader;