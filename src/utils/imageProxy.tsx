import React, { useState } from 'react';

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/**
 * Convert an external image URL to use our proxy service
 * @param url The original image URL
 * @returns The proxied image URL
 */
export const getProxiedImageUrl = (url: string): string => {
  // If the URL is already relative or from our domain, return as is
  if (url.startsWith('/') || url.startsWith(window.location.origin)) {
    return url;
  }

  // For development and production environments
  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  return `${apiBaseUrl}/files/proxy-image?url=${encodeURIComponent(url)}`;
};

interface ProxiedImageProps {
  url: string;
  alt: string;
  className?: string;
  fallbackUrl?: string;
}

/**
 * Create an image element with fallback and error handling
 */
export const ProxiedImage: React.FC<ProxiedImageProps> = ({ 
  url, 
  alt, 
  className = '', 
  fallbackUrl = '/images/placeholder.jpg' 
}) => {
  const [imgSrc, setImgSrc] = useState(getProxiedImageUrl(url));

  const handleError = () => {
    if (imgSrc !== fallbackUrl) {
      setImgSrc(fallbackUrl);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={handleError}
      loading="lazy"
    />
  );
}; 