'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { listApi, socialApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { FiHeart, FiMessageCircle, FiThumbsUp, FiThumbsDown, FiEye } from 'react-icons/fi';

export default function ListDetailPage() {
  const params = useParams();
  const { isAuthenticated, user } = useAuthStore();
  const [list, setList] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchList();
      fetchComments();
    }
  }, [params.id]);

  const fetchList = async () => {
    try {
      const data = await listApi.getList(Number(params.id));
      setList(data);
    } catch (error) {
      console.error('Error fetching list:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const data = await socialApi.getComments(Number(params.id));
      setComments(data.comments);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) return;
    try {
      await socialApi.likeList(Number(params.id));
      setLiked(!liked);
      fetchList();
    } catch (error) {
      console.error('Error liking list:', error);
    }
  };

  const handleVote = async (itemId: number, value: 1 | -1) => {
    if (!isAuthenticated) return;
    try {
      await socialApi.voteOnItem(itemId, value);
      fetchList();
    } catch (error) {
      console.error('Error voting:', error);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !newComment.trim()) return;

    try {
      await socialApi.addComment(Number(params.id), newComment);
      setNewComment('');
      fetchComments();
      fetchList();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  if (loading) {
    return (
      <div className="container-custom py-12">
        <div className="animate-pulse">
          <div className="h-64 bg-gray-200 rounded-lg mb-8" />
          <div className="h-8 bg-gray-200 rounded w-3/4 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-8" />
        </div>
      </div>
    );
  }

  if (!list) {
    return (
      <div className="container-custom py-12 text-center">
        <h1 className="text-2xl font-bold text-gray-600">List not found</h1>
      </div>
    );
  }

  return (
    <div className="container-custom py-8">
      {list.coverImageUrl && (
        <div className="h-96 rounded-2xl overflow-hidden mb-8">
          <img
            src={list.coverImageUrl}
            alt={list.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          {list.category && (
            <span className="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-4">
              {list.category}
            </span>
          )}
          <h1 className="text-4xl font-bold mb-4">{list.title}</h1>
          {list.description && (
            <p className="text-xl text-gray-600 mb-6">{list.description}</p>
          )}

          <div className="flex items-center justify-between py-4 border-y">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                {list.author?.username?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-medium">{list.author?.displayName}</p>
                <p className="text-sm text-gray-500">
                  {new Date(list.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 text-gray-600">
              <div className="flex items-center gap-2">
                <FiEye />
                <span>{list.viewCount}</span>
              </div>
              <button
                onClick={handleLike}
                disabled={!isAuthenticated}
                className={`flex items-center gap-2 transition-colors ${
                  liked ? 'text-red-500' : 'hover:text-red-500'
                }`}
              >
                <FiHeart className={liked ? 'fill-current' : ''} />
                <span>{list.likeCount}</span>
              </button>
              <div className="flex items-center gap-2">
                <FiMessageCircle />
                <span>{list.commentCount}</span>
              </div>
            </div>
          </div>

          {list.tags && list.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {list.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6 mb-12">
          {list.items?.map((item: any, index: number) => (
            <div key={item.id} className="card p-6">
              <div className="flex gap-6">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                    {index + 1}
                  </div>
                </div>

                <div className="flex-1">
                  <h3 className="text-2xl font-bold mb-3">{item.title}</h3>
                  {item.description && (
                    <p className="text-gray-700 mb-4">{item.description}</p>
                  )}
                  {item.imageUrl && (
                    <div className="rounded-lg overflow-hidden mb-4">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full max-h-96 object-cover"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleVote(item.id, 1)}
                      disabled={!isAuthenticated}
                      className="flex items-center gap-2 px-3 py-1 rounded-lg hover:bg-green-50 text-green-600 transition-colors disabled:opacity-50"
                    >
                      <FiThumbsUp />
                      <span className="font-medium">Upvote</span>
                    </button>
                    <button
                      onClick={() => handleVote(item.id, -1)}
                      disabled={!isAuthenticated}
                      className="flex items-center gap-2 px-3 py-1 rounded-lg hover:bg-red-50 text-red-600 transition-colors disabled:opacity-50"
                    >
                      <FiThumbsDown />
                      <span className="font-medium">Downvote</span>
                    </button>
                    <div className="text-gray-600 ml-4">
                      Score: <span className="font-bold">{item.voteScore}</span> ({item.voteCount} votes)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card p-6">
          <h2 className="text-2xl font-bold mb-6">
            Comments ({comments.length})
          </h2>

          {isAuthenticated && (
            <form onSubmit={handleAddComment} className="mb-8">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="input min-h-[100px] resize-none"
                required
              />
              <button type="submit" className="btn btn-primary mt-2">
                Post Comment
              </button>
            </form>
          )}

          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="border-b pb-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold">
                    {comment.author?.username?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">
                        {comment.author?.displayName}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-700">{comment.content}</p>
                  </div>
                </div>
              </div>
            ))}

            {comments.length === 0 && !isAuthenticated && (
              <p className="text-center text-gray-500 py-8">
                No comments yet. Be the first to comment!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
