import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/Card';

export default function Attractions() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedAttraction, setSelectedAttraction] = useState(null);

  const [attractions, setAttractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:8080/api/places')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch');
        return res.json();
      })
      .then(data => {
        setAttractions(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Backend not running or error occurred');
        setLoading(false);
      });
  }, []);

  const handleAddPlace = (place) => {
    if (!place) return;

    fetch('http://localhost:8080/api/places', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(place),
    })
      .then(res => res.json())
      .then(data => {
        console.log('Saved:', data);
        alert('Saved to database!');
      })
      .catch(err => console.error('Error saving:', err));
  };

  const categories = ['All', ...new Set(attractions.map(a => a.category || 'General'))];

  const filteredAttractions = attractions.filter(a => {
    const matchesSearch =
      (a.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.location || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' || (a.category || 'General') === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return <h2 className="text-center mt-10">Loading data...</h2>;
  }

  if (error) {
    return <h2 className="text-center mt-10 text-red-500">{error}</h2>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Explore Local Wonders</h1>

      <input
        type="text"
        placeholder="Search..."
        className="border p-2 mb-4 w-full"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      <div className="flex gap-2 mb-6">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={selectedCategory === cat ? 'bg-green-500 text-white px-3 py-1' : 'border px-3 py-1'}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 grid grid-cols-2 gap-4">
          {filteredAttractions.map((attraction) => (
            <Card
              key={attraction.id}
              item={{
                ...attraction,
                image: attraction.image || 'https://via.placeholder.com/400'
              }}
              onClick={() => setSelectedAttraction(attraction)}
            />
          ))}
        </div>

        <div>
          {selectedAttraction ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <img
                src={selectedAttraction.image || 'https://via.placeholder.com/400'}
                alt={selectedAttraction.name}
              />

              <h2 className="text-xl font-bold mt-2">{selectedAttraction.name}</h2>
              <p>{selectedAttraction.location}</p>
              <p className="mt-2">{selectedAttraction.description}</p>

              <div className="bg-green-100 p-2 mt-2">
                💡 {selectedAttraction.guideTip || 'No tips'}
              </div>

              <button
                onClick={() => handleAddPlace(selectedAttraction)}
                className="bg-blue-500 text-white px-4 py-2 mt-4"
              >
                Save Info
              </button>
            </motion.div>
          ) : (
            <p>Select an attraction</p>
          )}
        </div>
      </div>
    </div>
  );
}