'use client';

import { useState } from 'react';

interface AddDiaryEntryFormProps {
  date: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddDiaryEntryForm({ date, onClose, onSuccess }: AddDiaryEntryFormProps) {
  const [items, setItems] = useState<string[]>(['']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addItem = () => {
    setItems([...items, '']);
  };

  const updateItem = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = value;
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      const newItems = items.filter((_, i) => i !== index);
      setItems(newItems);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Filter out empty items and trim
    const filledItems = items.map(item => item.trim()).filter(item => item.length > 0);

    if (filledItems.length === 0) {
      setError('Добавьте хотя бы один пункт');
      setLoading(false);
      return;
    }

    // Format as numbered list
    const content = filledItems.map((item, index) => `${index + 1}. ${item}`).join('\n');

    try {
      const response = await fetch('/api/diary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content,
          date,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        const errorMessage = data.error || data.message || 'Не удалось добавить запись';
        throw new Error(errorMessage);
      }

      onSuccess();
    } catch (err: any) {
      console.error('Error adding diary entry:', err);
      setError(err.message || 'Произошла ошибка при добавлении записи. Попробуйте еще раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-500/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 border border-slate-200">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Добавить запись в дневник</h2>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-3">
              Что вы сделали сегодня?
            </label>
            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="flex gap-2 items-start">
                  <div className="flex-1 flex items-center gap-2">
                    <span className="text-slate-500 font-medium min-w-[24px]">{index + 1}.</span>
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateItem(index, e.target.value)}
                      className="flex-1 px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 bg-white"
                      placeholder={`Пункт ${index + 1}...`}
                    />
                  </div>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="px-3 py-2.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors font-medium text-sm"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addItem}
                className="w-full px-4 py-2.5 border-2 border-dashed border-slate-300 text-slate-600 hover:border-blue-500 hover:text-blue-600 rounded-lg transition-colors font-medium text-sm flex items-center justify-center gap-2"
              >
                <span className="text-lg">+</span>
                Добавить пункт
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 font-medium"
            >
              {loading ? 'Добавление...' : 'Добавить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

