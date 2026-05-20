import { useState, useEffect } from 'react';
import {
  getOrderStats,
  getMonthlyStats,
  getYearlyStats,
  getProductPurchaseRate,
  getRepurchaseRate,
  type OrderStats,
} from '../api/orderApi';

type TabKey = 'daily' | 'monthly' | 'yearly' | 'product' | 'repurchase';

interface MonthlyStat {
  year: number;
  month: number;
  amount: number;
  order_count: number;
}

interface YearlyStat {
  year: number;
  amount: number;
  order_count: number;
}

interface ProductRate {
  product_id: number;
  product_name: string;
  total_sold: number;
}

interface RepurchaseUser {
  user_id: number;
  username: string;
  order_count: number;
}

interface RepurchaseData {
  total_users: number;
  repurchase_users: number;
  repurchase_rate: number;
  user_orders: RepurchaseUser[];
}

export function AdminTransactions() {
  const [activeTab, setActiveTab] = useState<TabKey>('daily');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Daily stats
  const [dailyStats, setDailyStats] = useState<OrderStats | null>(null);

  // Monthly stats
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStat[]>([]);

  // Yearly stats
  const [yearlyStats, setYearlyStats] = useState<YearlyStat[]>([]);

  // Product purchase rate
  const [productRates, setProductRates] = useState<ProductRate[]>([]);

  // Repurchase rate
  const [repurchaseData, setRepurchaseData] = useState<RepurchaseData | null>(null);

  useEffect(() => {
    loadDailyStats();
  }, []);

  useEffect(() => {
    switch (activeTab) {
      case 'monthly':
        if (monthlyStats.length === 0) loadMonthlyStats();
        break;
      case 'yearly':
        if (yearlyStats.length === 0) loadYearlyStats();
        break;
      case 'product':
        if (productRates.length === 0) loadProductRates();
        break;
      case 'repurchase':
        if (!repurchaseData) loadRepurchaseData();
        break;
    }
  }, [activeTab]);

  const loadDailyStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getOrderStats();
      console.log('[AdminTransactions] daily stats response:', result);
      if (result.code === 200 || result.code === 0) {
        setDailyStats(result.data);
      } else {
        setError(result.message || '加载统计数据失败');
      }
    } catch (err) {
      console.error('加载统计数据失败:', err);
      setError('网络错误，请检查网络连接后重试');
    } finally {
      setLoading(false);
    }
  };

  const loadMonthlyStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getMonthlyStats();
      console.log('[AdminTransactions] monthly stats response:', result);
      if (result.code === 200 || result.code === 0) {
        setMonthlyStats(result.data || []);
      } else {
        setError(result.message || '加载月度数据失败');
      }
    } catch (err) {
      console.error('加载月度数据失败:', err);
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  };

  const loadYearlyStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getYearlyStats();
      console.log('[AdminTransactions] yearly stats response:', result);
      if (result.code === 200 || result.code === 0) {
        setYearlyStats(result.data || []);
      } else {
        setError(result.message || '加载年度数据失败');
      }
    } catch (err) {
      console.error('加载年度数据失败:', err);
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  };

  const loadProductRates = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getProductPurchaseRate();
      console.log('[AdminTransactions] product rates response:', result);
      if (result.code === 200 || result.code === 0) {
        setProductRates(result.data || []);
      } else {
        setError(result.message || '加载商品购买率失败');
      }
    } catch (err) {
      console.error('加载商品购买率失败:', err);
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  };

  const loadRepurchaseData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getRepurchaseRate();
      console.log('[AdminTransactions] repurchase response:', result);
      if (result.code === 200 || result.code === 0) {
        setRepurchaseData(result.data);
      } else {
        setError(result.message || '加载复购数据失败');
      }
    } catch (err) {
      console.error('加载复购数据失败:', err);
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'daily', label: '日交易额' },
    { key: 'monthly', label: '月交易额' },
    { key: 'yearly', label: '年交易额' },
    { key: 'product', label: '商品购买率' },
    { key: 'repurchase', label: '复购分析' },
  ];

  // Calculate summary values
  const totalRevenue = dailyStats?.total_revenue ?? 0;
  const totalOrders = dailyStats?.total_orders ?? 0;
  const repurchaseRate = repurchaseData?.repurchase_rate ?? 0; // Already a percentage from backend
  const purchaseUsers = repurchaseData?.total_users ?? 0;

  const renderDailyChart = () => {
    if (!dailyStats || dailyStats.daily_stats.length === 0) {
      return <div className="chart-empty">暂无交易数据</div>;
    }
    const maxRevenue = Math.max(...dailyStats.daily_stats.map(d => d.revenue), 1);
    return (
      <div className="bar-chart">
        {dailyStats.daily_stats.map((day) => (
          <div key={day.date} className="bar-item">
            <div
              className="bar"
              style={{ height: `${(day.revenue / maxRevenue) * 220}px` }}
              title={`¥${day.revenue.toFixed(2)} / ${day.orders}单`}
            />
            <span>{day.date.slice(5)}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderMonthlyChart = () => {
    if (monthlyStats.length === 0) {
      return <div className="chart-empty">暂无月度数据</div>;
    }
    const maxAmount = Math.max(...monthlyStats.map(d => d.amount), 1);
    return (
      <div className="bar-chart">
        {monthlyStats.map((item) => (
          <div key={`${item.year}-${item.month}`} className="bar-item">
            <div
              className="bar"
              style={{ height: `${(item.amount / maxAmount) * 220}px` }}
              title={`¥${item.amount.toFixed(2)} / ${item.order_count}单`}
            />
            <span>{item.year}/{item.month}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderYearlyChart = () => {
    if (yearlyStats.length === 0) {
      return <div className="chart-empty">暂无年度数据</div>;
    }
    const maxAmount = Math.max(...yearlyStats.map(d => d.amount), 1);
    return (
      <div className="bar-chart">
        {yearlyStats.map((item) => (
          <div key={item.year} className="bar-item">
            <div
              className="bar"
              style={{ height: `${(item.amount / maxAmount) * 220}px` }}
              title={`¥${item.amount.toFixed(2)} / ${item.order_count}单`}
            />
            <span>{item.year}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderProductTable = () => {
    if (productRates.length === 0) {
      return <div className="chart-empty">暂无商品数据</div>;
    }
    return (
      <div className="ranking-container">
        <h3>商品购买率排名</h3>
        <table className="ranking-table">
          <thead>
            <tr>
              <th>排名</th>
              <th>商品名称</th>
              <th>销售数量</th>
            </tr>
          </thead>
          <tbody>
            {productRates.map((item, index) => (
              <tr key={item.product_id}>
                <td>{index + 1}</td>
                <td>{item.product_name}</td>
                <td>{item.total_sold}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderRepurchaseAnalysis = () => {
    if (!repurchaseData) {
      return <div className="chart-empty">暂无复购数据</div>;
    }
    return (
      <div className="repurchase-container">
        <h4>复购分析</h4>
        <div className="repurchase-summary">
          <div>
            <strong>{repurchaseData.total_users}</strong>
            <br />
            购买用户数
          </div>
          <div>
            <strong>{repurchaseData.repurchase_users}</strong>
            <br />
            复购用户数
          </div>
          <div>
            <strong>{repurchaseData.repurchase_rate.toFixed(1)}%</strong>
            <br />
            复购率
          </div>
        </div>
        {repurchaseData.user_orders.length > 0 && (
          <table className="user-orders-table">
            <thead>
              <tr>
                <th>用户ID</th>
                <th>用户名</th>
                <th>订单数</th>
              </tr>
            </thead>
            <tbody>
              {repurchaseData.user_orders.map((user) => (
                <tr key={user.user_id}>
                  <td>{user.user_id}</td>
                  <td>{user.username}</td>
                  <td>{user.order_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  };

  const renderTabContent = () => {
    if (loading) {
      return (
        <div className="admin-loading">
          <div className="loading-spinner" />
          <span>加载中...</span>
        </div>
      );
    }
    if (error) {
      return (
        <div className="admin-error">
          <p>{error}</p>
          <button onClick={() => {
            switch (activeTab) {
              case 'daily': loadDailyStats(); break;
              case 'monthly': loadMonthlyStats(); break;
              case 'yearly': loadYearlyStats(); break;
              case 'product': loadProductRates(); break;
              case 'repurchase': loadRepurchaseData(); break;
            }
          }}>
            重新加载
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'daily':
        return (
          <div className="chart-container">
            <h3>日交易额趋势</h3>
            {renderDailyChart()}
          </div>
        );
      case 'monthly':
        return (
          <div className="chart-container">
            <h3>月交易额趋势（近12个月）</h3>
            {renderMonthlyChart()}
          </div>
        );
      case 'yearly':
        return (
          <div className="chart-container">
            <h3>年交易额趋势（近5年）</h3>
            {renderYearlyChart()}
          </div>
        );
      case 'product':
        return renderProductTable();
      case 'repurchase':
        return renderRepurchaseAnalysis();
    }
  };

  return (
    <div className="admin-transactions">
      {/* Summary stat cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <h3>总交易额</h3>
          <div className="value">¥{totalRevenue.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <h3>总订单数</h3>
          <div className="value">{totalOrders}</div>
        </div>
        <div className="stat-card">
          <h3>复购率</h3>
          <div className="value">{repurchaseRate.toFixed(1)}%</div>
        </div>
        <div className="stat-card">
          <h3>购买用户数</h3>
          <div className="value">{purchaseUsers}</div>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={activeTab === tab.key ? 'active' : ''}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {renderTabContent()}
    </div>
  );
}
