import { useState } from 'react';

export const EmailSignup = () => {
  const [email, setEmail] = useState('');

  return (
    <div className="w-full max-w-md mx-auto">
      <input
        type="email"
        id="email-signup"
        name="email"
        placeholder="Your email address"
        className="w-full px-4 py-2 bg-gray-800 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
      />
    </div>
  );
}; 