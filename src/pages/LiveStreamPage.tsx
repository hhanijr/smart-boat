import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Battery, Trash2, Send, AlertTriangle } from 'lucide-react';
import { useBoatData } from '../contexts/BoatDataContext';
import LiveStream from '../components/LiveStream';

const LiveStreamPage = () => {
  const { t } = useTranslation();
  const { boatData } = useBoatData();
  const [messages, setMessages] = useState<Array<{ user: string; text: string; time: Date }>>([]);
  const [newMessage, setNewMessage] = useState('');
  const [username, setUsername] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [streamError, setStreamError] = useState(false);
  const [streamUrl, setStreamUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStreamUrl = async () => {
      try {
        setIsLoading(true);
        setStreamError(false);
        
        const response = await fetch('http://localhost:3000/api/live-stream/config', {
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          credentials: 'include'
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setStreamUrl(data.url);
      } catch (error) {
        console.error('Failed to fetch stream URL:', error);
        setStreamError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStreamUrl();

    const mockMessages = [
      { user: 'System', text: 'Welcome to the live stream chat!', time: new Date() },
      { user: 'Sarah', text: 'The water looks so clear today!', time: new Date() },
      { user: 'Mike', text: 'Look at how efficiently it collects debris', time: new Date() }
    ];
    setMessages(mockMessages);
  }, []);

  const handleJoinChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      setIsJoined(true);
      setMessages(prev => [
        ...prev,
        { user: 'System', text: `${username} has joined the chat`, time: new Date() }
      ]);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      setMessages(prev => [
        ...prev,
        { user: username, text: newMessage, time: new Date() }
      ]);
      setNewMessage('');
    }
  };

  const handleStreamError = (error: Error) => {
    console.error('Stream error:', error);
    setStreamError(true);
  };

  return (
    <div className="pt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Live Stream */}
          <div className="lg:col-span-2">
            <div className="bg-black rounded-lg overflow-hidden relative">
              {isLoading ? (
                <div className="aspect-video flex items-center justify-center bg-gray-900">
                  <div className="text-white">Loading stream...</div>
                </div>
              ) : streamError ? (
                <div className="aspect-video flex items-center justify-center bg-gray-900 text-white">
                  <div className="text-center p-4">
                    <AlertTriangle className="mx-auto h-12 w-12 text-yellow-500 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Stream Unavailable</h3>
                    <p className="text-gray-400">Unable to connect to the live stream. Please try again later.</p>
                  </div>
                </div>
              ) : (
                <LiveStream
                  url={streamUrl}
                  isEnabled={!streamError}
                  onError={handleStreamError}
                />
              )}
            </div>

            {/* Boat Status */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold flex items-center text-gray-800 dark:text-white">
                    <Battery className="mr-2 text-gray-600 dark:text-gray-400" /> Battery Level
                  </h3>
                  <span className={`text-lg font-bold ${
                    (boatData?.batteryLevel || 85) > 20 ? 'text-success-600 dark:text-success-400' : 'text-error-600 dark:text-error-400'
                  }`}>
                    {boatData?.batteryLevel || 85}%
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                  <div
                    className={`h-full rounded-full ${
                      (boatData?.batteryLevel || 85) > 20 ? 'bg-success-500' : 'bg-error-500'
                    }`}
                    style={{ width: `${boatData?.batteryLevel || 85}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold flex items-center text-gray-800 dark:text-white">
                    <Trash2 className="mr-2 text-gray-600 dark:text-gray-400" /> Waste Capacity
                  </h3>
                  <span className={`text-lg font-bold ${
                    (boatData?.wasteCapacity || 42) < 80 ? 'text-success-600 dark:text-success-400' : 'text-error-600 dark:text-error-400'
                  }`}>
                    {boatData?.wasteCapacity || 42}%
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                  <div
                    className={`h-full rounded-full ${
                      (boatData?.wasteCapacity || 42) < 80 ? 'bg-success-500' : 'bg-error-500'
                    }`}
                    style={{ width: `${boatData?.wasteCapacity || 42}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Chat Section */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold mb-6 text-gray-800 dark:text-white">{t('liveStream.chatTitle')}</h2>
            
            {!isJoined ? (
              <form onSubmit={handleJoinChat} className="space-y-4">
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Choose a username
                  </label>
                  <input
                    type="text"
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                    placeholder="Enter your username"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 transition-colors"
                >
                  {t('liveStream.joinChat')}
                </button>
              </form>
            ) : (
              <>
                <div className="h-[400px] overflow-y-auto mb-4 space-y-4">
                  {messages.map((msg, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg ${
                        msg.user === 'System'
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                          : msg.user === username
                          ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                          : 'bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-medium">{msg.user}</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {msg.time.toLocaleTimeString()}
                        </span>
                      </div>
                      <p>{msg.text}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendMessage} className="flex space-x-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                    placeholder={t('liveStream.sendMessage')}
                  />
                  <button
                    type="submit"
                    className="bg-primary-600 text-white p-2 rounded-md hover:bg-primary-700 transition-colors"
                  >
                    <Send size={20} />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveStreamPage;