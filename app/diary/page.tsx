'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale/ru';
import AddDiaryEntryForm from '@/components/AddDiaryEntryForm';

interface DiaryEntry {
  id: string;
  content: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export default function DiaryPage() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchEntries();
  }, [selectedDate]);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/diary?date=${selectedDate}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch entries');
      }
      
      const data = await response.json();
      // Ensure data is always an array
      if (Array.isArray(data)) {
        setEntries(data);
      } else {
        console.error('Invalid response format:', data);
        setEntries([]);
      }
    } catch (error) {
      console.error('Error fetching entries:', error);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEntryAdded = () => {
    fetchEntries();
    setShowAddForm(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить эту запись?')) {
      return;
    }

    try {
      const response = await fetch(`/api/diary/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchEntries();
      }
    } catch (error) {
      console.error('Error deleting entry:', error);
    }
  };

  const handleEdit = async (id: string, newContent: string) => {
    try {
      const response = await fetch(`/api/diary/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: newContent }),
      });

      if (response.ok) {
        fetchEntries();
        setEditingId(null);
      }
    } catch (error) {
      console.error('Error updating entry:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">
                Дневник достижений
              </h1>
              <p className="text-slate-600">Записывайте, что вы сделали за день</p>
            </div>
            <Link
              href="/"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium text-sm"
            >
              ← На главную
            </Link>
          </div>

          {/* Date Selector */}
          <div className="flex gap-3 items-center">
            <label className="text-sm font-medium text-slate-700">Дата:</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
            />
            <button
              onClick={() => setShowAddForm(true)}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium text-sm"
            >
              + Добавить запись
            </button>
          </div>
        </div>

        {/* Entries List */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-6">
            Записи за {format(new Date(selectedDate), 'd MMMM yyyy', { locale: ru })}
          </h2>
          {loading ? (
            <div className="text-center py-12 text-slate-500">Загрузка...</div>
          ) : entries.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500 mb-4">Нет записей за этот день.</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
              >
                Добавить первую запись
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="p-4 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
                >
                  {editingId === entry.id ? (
                    <EditEntryForm
                      initialContent={entry.content}
                      onSave={(content) => handleEdit(entry.id, content)}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <>
                      <div className="flex justify-between items-start mb-2">
                        <p className="text-sm text-slate-500">
                          {(() => {
                            // entry.date comes from database as ISO string
                            // Parse it and convert to Kazakhstan time (UTC+6)
                            const date = new Date(entry.date);
                            
                            // Get UTC components
                            const utcHours = date.getUTCHours();
                            const utcMinutes = date.getUTCMinutes();
                            
                            // Convert to Kazakhstan time (UTC+6)
                            let kzHours = utcHours + 6;
                            if (kzHours >= 24) kzHours -= 24;
                            
                            // Format as HH:mm
                            const hours = String(kzHours).padStart(2, '0');
                            const minutes = String(utcMinutes).padStart(2, '0');
                            return `${hours}:${minutes}`;
                          })()}
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingId(entry.id)}
                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                          >
                            Редактировать
                          </button>
                          <button
                            onClick={() => handleDelete(entry.id)}
                            className="text-red-600 hover:text-red-700 text-sm font-medium"
                          >
                            Удалить
                          </button>
                        </div>
                      </div>
                      <p className="text-slate-900 whitespace-pre-wrap">{entry.content}</p>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showAddForm && (
        <AddDiaryEntryForm
          date={selectedDate}
          onClose={() => setShowAddForm(false)}
          onSuccess={handleEntryAdded}
        />
      )}
    </div>
  );
}

function EditEntryForm({
  initialContent,
  onSave,
  onCancel,
}: {
  initialContent: string;
  onSave: (content: string) => void;
  onCancel: () => void;
}) {
  const [content, setContent] = useState(initialContent);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim()) {
      onSave(content);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 bg-white min-h-[100px]"
        autoFocus
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            onCancel();
          }
        }}
      />
      <div className="flex gap-3">
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
        >
          Сохранить
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium text-sm"
        >
          Отмена
        </button>
      </div>
    </form>
  );
}

