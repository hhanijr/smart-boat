import { useState } from 'react';

export const SearchInput = () => {
  const [search, setSearch] = useState('');

  return (
    <div className="relative">
      <input
        type="text"
        id="clinic-search"
        name="clinic-search"
        placeholder="Search clinics..."
        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        autoComplete="off"
      />
    </div>
  );
}; 