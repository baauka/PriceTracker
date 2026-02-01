'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface CategoryStat {
  name: string;
  color: string;
  total: number;
  count: number;
}

interface StatsData {
  total: number;
  byCategory: CategoryStat[];
  spendings: any[];
}

export default function VisualizePage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchStats();
  }, [selectedMonth, selectedYear]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/stats?month=${selectedMonth}&year=${selectedYear}`);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const months = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  const pieData = stats?.byCategory.map(cat => ({
    name: cat.name,
    value: cat.total,
    color: cat.color,
  })) || [];

  const barData = stats?.byCategory.map(cat => ({
    name: cat.name,
    amount: cat.total,
    color: cat.color,
  })) || [];

  const COLORS = pieData.map(item => item.color);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-lg">
          <p className="font-semibold text-slate-900">{payload[0].name}</p>
          <p className="text-slate-700">
            {payload[0].value.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₸
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">
                Аналитика расходов
              </h1>
              <p className="text-slate-600">Визуализация ваших финансовых данных</p>
            </div>
            <Link
              href="/"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium text-sm mt-4 sm:mt-0"
            >
              ← На главную
            </Link>
          </div>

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

          {loading ? (
            <div className="text-center py-12 text-slate-500">Загрузка аналитики...</div>
          ) : !stats || stats.byCategory.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              Нет данных о расходах за этот месяц.
            </div>
          ) : (
            <>
              <div className="bg-blue-600 rounded-xl p-6 mb-6 text-white">
                <div className="text-sm opacity-80 mb-1">Всего потрачено</div>
                <div className="text-5xl font-bold">
                  {stats.total.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₸
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                  <h2 className="text-xl font-semibold text-slate-900 mb-4">Расходы по категориям</h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                  <h2 className="text-xl font-semibold text-slate-900 mb-4">Детализация по категориям</h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis 
                        dataKey="name" 
                        angle={-45} 
                        textAnchor="end" 
                        height={100}
                        tick={{ fill: '#64748b', fontSize: 12 }}
                      />
                      <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="amount" fill="#3B82F6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">Детальная информация</h2>
                <div className="space-y-3">
                  {stats.byCategory
                    .sort((a, b) => b.total - a.total)
                    .map((category) => {
                      const percentage = (category.total / stats.total) * 100;
                      return (
                        <div key={category.name} className="bg-white rounded-lg p-4 border border-slate-200">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-5 h-5 rounded-full flex-shrink-0"
                                style={{ backgroundColor: category.color }}
                              />
                              <span className="font-semibold text-slate-900">{category.name}</span>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-slate-900 text-lg">
                                {category.total.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₸
                              </div>
                              <div className="text-sm text-slate-600">
                                {percentage.toFixed(1)}% • {category.count} {category.count === 1 ? 'транзакция' : category.count < 5 ? 'транзакции' : 'транзакций'}
                              </div>
                            </div>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2.5">
                            <div
                              className="h-2.5 rounded-full transition-all"
                              style={{
                                width: `${percentage}%`,
                                backgroundColor: category.color,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
