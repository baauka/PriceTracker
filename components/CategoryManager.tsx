'use client';

import { useState } from 'react';

interface Category {
  id: string;
  name: string;
  color: string;
}

interface CategoryManagerProps {
  categories: Category[];
  onClose: () => void;
  onSuccess: () => void;
}

const DEFAULT_CATEGORIES = [
  { name: 'Еда', color: '#EF4444' },
  { name: 'Одежда', color: '#8B5CF6' },
  { name: 'Книги', color: '#10B981' },
  { name: 'Садака', color: '#F59E0B' },
  { name: 'Развлечения', color: '#3B82F6' },
  { name: 'Транспорт', color: '#06B6D4' },
  { name: 'Счета', color: '#EC4899' },
  { name: 'Здоровье', color: '#14B8A6' },
  { name: 'Прочее', color: '#6B7280' },
];

export default function CategoryManager({ categories, onClose, onSuccess }: CategoryManagerProps) {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState('#3B82F6');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!newCategoryName.trim()) {
      setError('Название категории обязательно');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newCategoryName.trim(),
          color: newCategoryColor,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Не удалось добавить категорию');
      }

      setNewCategoryName('');
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const initializeDefaultCategories = async () => {
    setLoading(true);
    setError('');

    try {
      for (const cat of DEFAULT_CATEGORIES) {
        const existing = categories.find(c => c.name === cat.name);
        if (!existing) {
          await fetch('/api/categories', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(cat),
          });
        }
      }
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-500/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto border border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Управление категориями</h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700 text-3xl leading-none"
          >
            ×
          </button>
        </div>

        {categories.length === 0 && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800 mb-3">
              Категорий пока нет. Инициализируйте стандартные категории или создайте свои.
            </p>
            <button
              onClick={initializeDefaultCategories}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 font-medium"
            >
              Инициализировать стандартные категории
            </button>
          </div>
        )}

        <form onSubmit={handleAddCategory} className="mb-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Добавить новую категорию</h3>
          <div className="flex gap-3">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="flex-1 px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
              placeholder="Название категории"
            />
            <input
              type="color"
              value={newCategoryColor}
              onChange={(e) => setNewCategoryColor(e.target.value)}
              className="w-16 h-10 border border-slate-300 rounded-lg cursor-pointer"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 font-medium"
            >
              Добавить
            </button>
          </div>
          {error && (
            <div className="mt-2 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}
        </form>

        <div>
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Существующие категории</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200"
              >
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{ backgroundColor: category.color }}
                />
                <span className="text-slate-900 font-medium text-sm">{category.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
