import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import axios from 'axios';

interface LiveStreamProps {
  url?: string;
  isEnabled?: boolean;
  onError?: (error: Error) => void;
}

const LiveStream = ({ url, isEnabled = true, onError }: LiveStreamProps) => {
  const [streamUrl, setStreamUrl] = useState<string>(url || '');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(!url);

  useEffect(() => {
    if (url) {
      setStreamUrl(url);
      setIsLoading(false);
      return;
    }

    const fetchStreamSettings = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await axios.get('/api/live-stream/active');
        setStreamUrl(response.data.streamUrl);
        setIsLoading(false);
      } catch (err) {
        setError('Failed to load stream settings');
        setIsLoading(false);
        onError?.(err as Error);
      }
    };

    fetchStreamSettings();
  }, [url, onError]);

  if (!isEnabled) {
    return (
      <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center text-white">
        <div className="text-center">
          <AlertTriangle size={48} className="mx-auto mb-4 text-warning-500" />
          <p className="text-xl font-semibold mb-2">Stream is currently offline</p>
          <p className="text-gray-400">Please check back later</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center text-white">
        <div className="text-center">
          <AlertTriangle size={48} className="mx-auto mb-4 text-error-500" />
          <p className="text-xl font-semibold mb-2">{error}</p>
          <p className="text-gray-400">Please try again later</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden">
      <img
        src={streamUrl}
        alt="Live Stream"
        className="w-full h-full object-contain"
        onError={() => {
          setError('Failed to load stream');
          onError?.(new Error('Failed to load stream'));
        }}
      />
    </div>
  );
};

export default LiveStream;