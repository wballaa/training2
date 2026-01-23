'use client';

import Link from 'next/link';
import { FiHeart, FiMessageCircle, FiEye } from 'react-icons/fi';

interface ListCardProps {
  list: any;
}

export default function ListCard({ list }: ListCardProps) {
  return (
    <Link href={`/lists/${list.id}`}>
      <div className="card hover:shadow-xl transition-shadow cursor-pointer h-full flex flex-col">
        {list.coverImageUrl && (
          <div className="h-48 bg-gray-200 overflow-hidden">
            <img
              src={list.coverImageUrl}
              alt={list.title}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        <div className="p-5 flex-1 flex flex-col">
          {list.category && (
            <span className="inline-block px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-3 self-start">
              {list.category}
            </span>
          )}
          <h3 className="text-xl font-bold mb-2 line-clamp-2 hover:text-primary-600 transition-colors">
            {list.title}
          </h3>
          {list.description && (
            <p className="text-gray-600 mb-4 line-clamp-2 flex-1">
              {list.description}
            </p>
          )}

          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold">
              {list.author?.username?.[0]?.toUpperCase()}
            </div>
            <span className="text-sm text-gray-600">
              {list.author?.displayName || list.author?.username}
            </span>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500 pt-4 border-t">
            <div className="flex items-center gap-1">
              <FiHeart />
              <span>{list.likeCount || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <FiMessageCircle />
              <span>{list.commentCount || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <FiEye />
              <span>{list.viewCount || 0}</span>
            </div>
            <div className="ml-auto text-xs">
              {list.itemCount || 0} items
            </div>
          </div>

          {list.tags && list.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {list.tags.slice(0, 3).map((tag: string) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
