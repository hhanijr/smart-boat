import { useState } from 'react';
import { getProxiedImageUrl } from '../utils/imageProxy';

interface ProxiedImageProps {
  url: string;
  alt: string;
  className?: string;
  fallbackUrl?: string;
}

export const ProxiedImage = ({ 
  url, 
  alt, 
  className = '', 
  fallbackUrl = '/images/placeholder.jpg' 
}: ProxiedImageProps) => {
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

export default ProxiedImage; 