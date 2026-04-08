import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, MapPin } from 'lucide-react';
import Card from '../components/Card';

export default function HomestayList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [homestays, setHomestays] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://localhost:8080/api/homestays')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch homestays');
        return res.json();
      })
      .then(data => {
        setHomestays(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const locations = ['All', ...new Set(homestays.map(h => h.location).filter(Boolean))];

  const filteredHomestays = homestays.filter(h => {
    const matchesSearch =
      (h.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (h.location || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLocation = selectedLocation === 'All' || h.location === selectedLocation;
    return matchesSearch && matchesLocation;
  });

  if (loading) {
    return <div className="text-center py-20 text-zinc-500">Loading homestays...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-zinc-900 mb-4 tracking-tight">Find your perfect home away from home</h1>
        <p className="text-zinc-500 text-lg max-w-2xl">Discover unique homestays hosted by locals who love their community.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-12">
        <div className="relative flex-grow">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name or location..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex gap-4">
          <div className="relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
            <select
              className="pl-10 pr-8 py-3 bg-white border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none appearance-none cursor-pointer shadow-sm text-zinc-600 font-medium"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
            >
              {locations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          <button className="flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-colors shadow-lg shadow-zinc-900/10">
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredHomestays.map((homestay) => (
          <Card
            key={homestay.id}
            item={{
              ...homestay,
              images: [homestay.image]
            }}
            type="homestay"
            onClick={() => navigate(`/homestays/${homestay.id}`)}
          />
        ))}
      </div>

      {filteredHomestays.length === 0 && (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="text-zinc-300 w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-zinc-900">No homestays found</h3>
          <p className="text-zinc-500 mt-2">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}