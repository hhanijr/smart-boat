import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { Calendar, TrendingUp, Filter } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const StatisticsPage = () => {
  const { t } = useTranslation();
  const [timeRange, setTimeRange] = useState('weekly');

  // Mock data
  const dates = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const wasteData = [120, 150, 180, 90, 160, 140, 200];
  const wasteTypes = {
    plastic: 45,
    metal: 25,
    organic: 20,
    other: 10
  };

  const lineChartData = {
    labels: dates,
    datasets: [
      {
        label: 'Waste Collected (kg)',
        data: wasteData,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        tension: 0.4
      }
    ]
  };

  const pieChartData = {
    labels: ['Plastic', 'Metal', 'Organic', 'Other'],
    datasets: [
      {
        data: Object.values(wasteTypes),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(107, 114, 128, 0.8)'
        ]
      }
    ]
  };

  const barChartData = {
    labels: ['Zone A', 'Zone B', 'Zone C', 'Zone D'],
    datasets: [
      {
        label: 'Collection Efficiency',
        data: [85, 65, 75, 90],
        backgroundColor: 'rgba(59, 130, 246, 0.8)'
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: 'rgb(107, 114, 128)',
          font: {
            family: "'Inter', sans-serif"
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(107, 114, 128, 0.1)'
        },
        ticks: {
          color: 'rgb(107, 114, 128)',
          font: {
            family: "'Inter', sans-serif"
          }
        }
      },
      x: {
        grid: {
          color: 'rgba(107, 114, 128, 0.1)'
        },
        ticks: {
          color: 'rgb(107, 114, 128)',
          font: {
            family: "'Inter', sans-serif"
          }
        }
      }
    }
  };

  return (
    <div className="pt-16">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">{t('statistics.title')}</h1>
          <p className="text-gray-600 dark:text-gray-300">{t('statistics.subtitle')}</p>
        </div>

        {/* Time Range Filter */}
        <div className="mb-8 flex items-center space-x-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-2 flex">
            <button
              onClick={() => setTimeRange('daily')}
              className={`px-4 py-2 rounded-md transition-colors ${
                timeRange === 'daily'
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {t('statistics.dailyStats')}
            </button>
            <button
              onClick={() => setTimeRange('weekly')}
              className={`px-4 py-2 rounded-md transition-colors ${
                timeRange === 'weekly'
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {t('statistics.weeklyStats')}
            </button>
            <button
              onClick={() => setTimeRange('monthly')}
              className={`px-4 py-2 rounded-md transition-colors ${
                timeRange === 'monthly'
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {t('statistics.monthlyStats')}
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Total Waste</h3>
              <Calendar className="text-primary-600 dark:text-primary-400" />
            </div>
            <p className="text-3xl font-bold text-gray-800 dark:text-white">1,040 kg</p>
            <p className="text-sm text-success-600 dark:text-success-400 flex items-center mt-2">
              <TrendingUp size={16} className="mr-1" />
              +12.5% from last period
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Creatures Saved</h3>
              <Calendar className="text-primary-600 dark:text-primary-400" />
            </div>
            <p className="text-3xl font-bold text-gray-800 dark:text-white">342</p>
            <p className="text-sm text-success-600 dark:text-success-400 flex items-center mt-2">
              <TrendingUp size={16} className="mr-1" />
              +8.3% from last period
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Efficiency Rate</h3>
              <Filter className="text-primary-600 dark:text-primary-400" />
            </div>
            <p className="text-3xl font-bold text-gray-800 dark:text-white">89%</p>
            <p className="text-sm text-success-600 dark:text-success-400 flex items-center mt-2">
              <TrendingUp size={16} className="mr-1" />
              +5.2% from last period
            </p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Collection Trend */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-6 text-gray-800 dark:text-white">Collection Trend</h3>
            <Line
              data={lineChartData}
              options={chartOptions}
            />
          </div>

          {/* Waste Distribution */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-6 text-gray-800 dark:text-white">Waste Distribution</h3>
            <div className="aspect-square">
              <Pie
                data={pieChartData}
                options={{
                  ...chartOptions,
                  plugins: {
                    ...chartOptions.plugins,
                    legend: {
                      ...chartOptions.plugins.legend,
                      position: 'right' as const
                    }
                  }
                }}
              />
            </div>
          </div>

          {/* Location Efficiency */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 lg:col-span-2">
            <h3 className="text-lg font-semibold mb-6 text-gray-800 dark:text-white">Location Efficiency</h3>
            <Bar
              data={barChartData}
              options={{
                ...chartOptions,
                scales: {
                  ...chartOptions.scales,
                  y: {
                    ...chartOptions.scales.y,
                    max: 100
                  }
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatisticsPage;