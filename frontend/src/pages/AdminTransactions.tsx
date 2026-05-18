import { useState, useEffect } from 'react';
import { getOrderStats, type OrderStats } from '../api/orderApi';

export function AdminTransactions() {
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const result = await getOrderStats();
      if (result.code === 0) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('加载统计数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="admin-loading">加载中...</div>;
  }

  if (!stats) {
    return <div className="admin-error">加载统计数据失败</div>;
  }

  // 计算图表数据
  const maxRevenue = Math.max(...stats.daily_stats.map(d => d.revenue), 1);

  return (
    <div className="admin-page">
      <h1>交易额分析</h1>

      {/* 统计卡片 */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#1890ff20', color: '#1890ff' }}>¥</div>
          <div className="stat-info">
            <div className="stat-value">¥{stats.total_revenue.toLocaleString()}</div>
            <div className="stat-label">总交易额</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#52c41a20', color: '#52c41a' }}>📦</div>
          <div className="stat-info">
            <div className="stat-value">{stats.total_orders}</div>
            <div className="stat-label">已支付订单数</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#722ed120', color: '#722ed1' }}>📊</div>
          <div className="stat-info">
            <div className="stat-value">
              ¥{stats.total_orders > 0 ? (stats.total_revenue / stats.total_orders).toFixed(2) : '0.00'}
            </div>
            <div className="stat-label">平均订单金额</div>
          </div>
        </div>
      </div>

      {/* 交易额趋势图 */}
      <div className="chart-container">
        <h3>交易额趋势</h3>
        {stats.daily_stats.length === 0 ? (
          <div className="chart-empty">暂无交易数据</div>
        ) : (
          <div className="bar-chart">
            {stats.daily_stats.map((day) => (
              <div key={day.date} className="bar-group">
                <div className="bar-wrapper">
                  <div
                    className="bar"
                    style={{
                      height: `${(day.revenue / maxRevenue) * 100}%`,
                      background: 'linear-gradient(180deg, #1890ff 0%, #096dd9 100%)',
                    }}
                  >
                    <span className="bar-tooltip">¥{day.revenue.toFixed(2)}</span>
                  </div>
                </div>
                <div className="bar-label">{day.date.slice(5)}</div>
                <div className="bar-count">{day.orders}单</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 详细数据表格 */}
      <div className="data-table-container">
        <h3>每日交易明细</h3>
        {stats.daily_stats.length === 0 ? (
          <div className="table-empty">暂无数据</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>日期</th>
                <th>订单数</th>
                <th>交易额</th>
                <th>平均订单金额</th>
              </tr>
            </thead>
            <tbody>
              {stats.daily_stats.map((day) => (
                <tr key={day.date}>
                  <td>{day.date}</td>
                  <td>{day.orders}</td>
                  <td>¥{day.revenue.toFixed(2)}</td>
                  <td>¥{(day.revenue / day.orders).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
