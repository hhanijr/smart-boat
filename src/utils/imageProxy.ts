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
  const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';
  return `${apiBaseUrl}/files/proxy-image?url=${encodeURIComponent(url)}`;
}; 