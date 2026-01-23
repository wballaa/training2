'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { listApi } from '@/lib/api';
import { FiPlus, FiX, FiArrowUp, FiArrowDown } from 'react-icons/fi';

interface ListItem {
  title: string;
  description: string;
  imageUrl: string;
}

export default function CreateListPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    coverImageUrl: '',
    isPublic: true,
    tags: '',
  });

  const [items, setItems] = useState<ListItem[]>([
    { title: '', description: '', imageUrl: '' },
  ]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated]);

  const addItem = () => {
    setItems([...items, { title: '', description: '', imageUrl: '' }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newItems = [...items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex >= 0 && targetIndex < items.length) {
      [newItems[index], newItems[targetIndex]] = [
        newItems[targetIndex],
        newItems[index],
      ];
      setItems(newItems);
    }
  };

  const updateItem = (index: number, field: keyof ListItem, value: string) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validItems = items.filter((item) => item.title.trim() !== '');

    if (validItems.length === 0) {
      setError('Please add at least one item with a title');
      return;
    }

    setLoading(true);

    try {
      const tags = formData.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag !== '');

      const listData = {
        title: formData.title,
        description: formData.description,
        category: formData.category || null,
        coverImageUrl: formData.coverImageUrl || null,
        isPublic: formData.isPublic,
        tags,
        items: validItems,
      };

      const createdList = await listApi.createList(listData);
      router.push(`/lists/${createdList.id}`);
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.errors?.[0]?.msg ||
        'Failed to create list. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="container-custom py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Create a New List</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="card p-6">
            <h2 className="text-2xl font-bold mb-6">List Details</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  className="input"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="e.g., Top 10 Programming Languages in 2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                </label>
                <textarea
                  className="input min-h-[100px] resize-none"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Describe your list..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Category
                  </label>
                  <input
                    type="text"
                    className="input"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    placeholder="e.g., Technology, Food, Travel"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Cover Image URL
                  </label>
                  <input
                    type="url"
                    className="input"
                    value={formData.coverImageUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, coverImageUrl: e.target.value })
                    }
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  className="input"
                  value={formData.tags}
                  onChange={(e) =>
                    setFormData({ ...formData, tags: e.target.value })
                  }
                  placeholder="e.g., programming, tech, 2024"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={formData.isPublic}
                  onChange={(e) =>
                    setFormData({ ...formData, isPublic: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                <label htmlFor="isPublic" className="text-sm font-medium">
                  Make this list public
                </label>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">List Items</h2>
              <button
                type="button"
                onClick={addItem}
                className="btn btn-primary flex items-center gap-2"
              >
                <FiPlus />
                Add Item
              </button>
            </div>

            <div className="space-y-6">
              {items.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-bold text-lg">Item #{index + 1}</h3>
                    <div className="flex gap-2">
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => moveItem(index, 'up')}
                          className="p-2 hover:bg-gray-100 rounded"
                          title="Move up"
                        >
                          <FiArrowUp />
                        </button>
                      )}
                      {index < items.length - 1 && (
                        <button
                          type="button"
                          onClick={() => moveItem(index, 'down')}
                          className="p-2 hover:bg-gray-100 rounded"
                          title="Move down"
                        >
                          <FiArrowDown />
                        </button>
                      )}
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="p-2 hover:bg-red-100 text-red-600 rounded"
                          title="Remove item"
                        >
                          <FiX />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        className="input"
                        value={item.title}
                        onChange={(e) =>
                          updateItem(index, 'title', e.target.value)
                        }
                        placeholder="Item title"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Description
                      </label>
                      <textarea
                        className="input min-h-[80px] resize-none"
                        value={item.description}
                        onChange={(e) =>
                          updateItem(index, 'description', e.target.value)
                        }
                        placeholder="Describe this item..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Image URL
                      </label>
                      <input
                        type="url"
                        className="input"
                        value={item.imageUrl}
                        onChange={(e) =>
                          updateItem(index, 'imageUrl', e.target.value)
                        }
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary flex-1 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create List'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
