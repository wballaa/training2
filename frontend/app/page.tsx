'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { listApi } from '@/lib/api';
import ListCard from '@/components/ListCard';

export default function HomePage() {
  const [lists, setLists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'recent' | 'popular' | 'trending'>('recent');

  useEffect(() => {
    fetchLists();
  }, [filter]);

  const fetchLists = async () => {
    try {
      setLoading(true);
      const data = await listApi.getLists({ sort: filter, limit: 12 });
      setLists(data.lists);
    } catch (error) {
      console.error('Error fetching lists:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-custom py-8">
      <section className="text-center py-16 bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl mb-12 text-white">
        <h1 className="text-5xl font-bold mb-4">
          Create & Share Amazing Lists
        </h1>
        <p className="text-xl mb-8 opacity-90">
          Discover curated listicles on any topic, or create your own
        </p>
        <Link
          href="/lists/create"
          className="btn btn-primary bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg"
        >
          Create Your List
        </Link>
      </section>

      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold">Discover Lists</h2>
        <div className="flex gap-2">
          {(['recent', 'popular', 'trending'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                filter === f
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card h-80 animate-pulse bg-gray-200" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lists.map((list) => (
            <ListCard key={list.id} list={list} />
          ))}
        </div>
      )}

      {!loading && lists.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg">
            No lists found. Be the first to create one!
          </p>
        </div>
      )}
    </div>
  );
}
