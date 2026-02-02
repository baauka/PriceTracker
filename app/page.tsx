'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale/ru';
import AddSpendingForm from '@/components/AddSpendingForm';
import CategoryManager from '@/components/CategoryManager';

interface Spending {
  id: string;
  amount: number;
  description: string;
  date: string;
  category: {
    id: string;
    name: string;
    color: string;
  };
}

export default function Home() {
  const [spendings, setSpendings] = useState<Spending[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);

  useEffect(() => {
    fetchData();
  }, [selectedMonth, selectedYear]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [spendingsRes, categoriesRes] = await Promise.all([
        fetch(`/api/spendings?month=${selectedMonth}&year=${selectedYear}`),
        fetch('/api/categories'),
      ]);
      const spendingsData = await spendingsRes.json();
      const categoriesData = await categoriesRes.json();
      setSpendings(spendingsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSpendingAdded = () => {
    fetchData();
    setShowAddForm(false);
  };

  const handleCategoryAdded = () => {
    fetchData();
  };

  const handleDeleteSpending = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот расход?')) {
      return;
    }

    try {
      const response = await fetch(`/api/spendings/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchData();
      } else {
        alert('Не удалось удалить расход');
      }
    } catch (error) {
      console.error('Error deleting spending:', error);
      alert('Произошла ошибка при удалении расхода');
    }
  };

  const totalSpent = spendings.reduce((sum, s) => sum + s.amount, 0);

  const months = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">
                Трекер Расходов
              </h1>
              <p className="text-slate-600">Управляйте своими финансами эффективно</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCategoryManager(true)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium text-sm border border-slate-300"
              >
                Категории
              </button>
              <Link
                href="/diary"
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium text-sm border border-slate-300"
              >
                Дневник
              </Link>
              <Link
                href="/visualize"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium text-sm"
              >
                Аналитика
              </Link>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-6">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
            >
              {months.map((month, index) => (
                <option key={index} value={index + 1}>
                  {month}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
            >
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-slate-600 mb-1">Всего потрачено в этом месяце</p>
              <p className="text-5xl font-bold text-slate-900">
                {totalSpent.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₸
              </p>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium text-sm"
            >
              + Добавить расход
            </button>
          </div>
        </div>

        {/* Spendings List */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-6">История расходов</h2>
          {loading ? (
            <div className="text-center py-12 text-slate-500">Загрузка...</div>
          ) : spendings.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500 mb-4">Нет записей о расходах за этот месяц.</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
              >
                Добавить первый расход
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {spendings.map((spending) => (
                <div
                  key={spending.id}
                  className="relative flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 group overflow-visible"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: spending.category.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 mb-1">
                        {spending.description}
                      </p>
                      <p className="text-sm text-slate-600">
                        {format(new Date(spending.date), 'd MMMM yyyy', { locale: ru })} • {spending.category.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 relative overflow-hidden">
                    {/* Price - smoothly shifts left on hover to make room for delete panel */}
                    <div className="text-right transition-transform duration-300 ease-in-out group-hover:-translate-x-24">
                      <p className="text-xl font-bold text-slate-900 whitespace-nowrap">
                        {spending.amount.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₸
                      </p>
                    </div>
                    {/* Delete panel - slides in from right on hover */}
                    <div className="absolute right-0 top-0 bottom-0 flex items-center bg-gradient-to-l from-red-50 to-transparent px-4 -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-in-out">
                      <button
                        onClick={() => handleDeleteSpending(spending.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium whitespace-nowrap hover:bg-red-700 transition-colors shadow-sm"
                        title="Удалить расход"
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showAddForm && (
        <AddSpendingForm
          categories={categories}
          onClose={() => setShowAddForm(false)}
          onSuccess={handleSpendingAdded}
        />
      )}

      {showCategoryManager && (
        <CategoryManager
          categories={categories}
          onClose={() => setShowCategoryManager(false)}
          onSuccess={handleCategoryAdded}
        />
      )}
    </div>
  );
}
