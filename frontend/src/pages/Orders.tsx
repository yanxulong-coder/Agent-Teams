import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrders, payOrder, cancelOrder, type OrderDetail } from '../api/orderApi';

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderDetail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const result = await getOrders();
      if (result.code === 0) {
        setOrders(result.data);
      }
    } catch (error) {
      console.error('加载订单失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (orderId: number) => {
    if (!confirm('确认支付此订单？')) return;
    try {
      const result = await payOrder(orderId);
      if (result.code === 0) {
        alert('支付成功！');
        loadOrders();
      } else {
        alert(result.message || '支付失败');
      }
    } catch (error) {
      alert('网络错误，请重试');
    }
  };

  const handleCancel = async (orderId: number) => {
    if (!confirm('确认取消此订单？')) return;
    try {
      const result = await cancelOrder(orderId);
      if (result.code === 0) {
        alert('订单已取消');
        loadOrders();
      } else {
        alert(result.message || '取消失败');
      }
    } catch (error) {
      alert('网络错误，请重试');
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return { text: '待支付', color: '#faad14' };
      case 'paid':
        return { text: '已支付', color: '#52c41a' };
      case 'cancelled':
        return { text: '已取消', color: '#999' };
      default:
        return { text: status, color: '#666' };
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <p>加载中...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', margin: 0 }}>我的订单</h2>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '8px 16px',
            background: '#1890ff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
        >
          继续购物
        </button>
      </div>

      {orders.length === 0 ? (
        <div
          style={{
            background: 'white',
            borderRadius: '12px',
            padding: '60px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          }}
        >
          <p style={{ fontSize: '18px', color: '#999', marginBottom: '16px' }}>暂无订单</p>
          <button
            onClick={() => navigate('/')}
            style={{
              padding: '12px 24px',
              background: '#1890ff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px',
            }}
          >
            去购物
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {orders.map((order) => {
            const statusInfo = getStatusText(order.status);
            return (
              <div
                key={order.id}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                }}
              >
                {/* 订单头部 */}
                <div
                  style={{
                    padding: '16px 24px',
                    background: '#fafafa',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid #f0f0f0',
                  }}
                >
                  <div>
                    <span style={{ color: '#666', fontSize: '14px' }}>订单号：{order.order_no}</span>
                    <span style={{ marginLeft: '24px', color: '#666', fontSize: '14px' }}>
                      下单时间：{new Date(order.created_at).toLocaleString()}
                    </span>
                  </div>
                  <span
                    style={{
                      padding: '4px 12px',
                      background: statusInfo.color + '20',
                      color: statusInfo.color,
                      borderRadius: '4px',
                      fontWeight: 500,
                    }}
                  >
                    {statusInfo.text}
                  </span>
                </div>

                {/* 商品列表 */}
                <div style={{ padding: '16px 24px' }}>
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '12px 0',
                        borderBottom: '1px solid #f5f5f5',
                      }}
                    >
                      <div
                        style={{
                          width: '60px',
                          height: '60px',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          flexShrink: 0,
                          background: item.product_image
                            ? undefined
                            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          marginRight: '16px',
                        }}
                      >
                        {item.product_image ? (
                          <img
                            src={item.product_image}
                            alt={item.product_name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '100%',
                              height: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: '24px',
                              fontWeight: 'bold',
                            }}
                          >
                            {item.product_name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontWeight: 500 }}>{item.product_name}</p>
                        <p style={{ margin: '4px 0 0', color: '#666', fontSize: '14px' }}>
                          ¥{item.price.toFixed(2)} × {item.quantity}
                        </p>
                      </div>
                      <span style={{ fontWeight: 500 }}>
                        ¥{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* 订单底部 */}
                <div
                  style={{
                    padding: '16px 24px',
                    background: '#fafafa',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid #f0f0f0',
                  }}
                >
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    收货人：{order.phone} | 地址：{order.address}
                    {order.remark && ` | 备注：${order.remark}`}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontSize: '14px' }}>
                      应付：
                      <span style={{ color: '#ff4d4f', fontSize: '18px', fontWeight: 'bold' }}>
                        ¥{order.total_amount.toFixed(2)}
                      </span>
                    </span>
                    {order.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleCancel(order.id)}
                          style={{
                            padding: '8px 16px',
                            background: '#f5f5f5',
                            border: '1px solid #d9d9d9',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          取消订单
                        </button>
                        <button
                          onClick={() => handlePay(order.id)}
                          style={{
                            padding: '8px 24px',
                            background: '#ff4d4f',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 500,
                          }}
                        >
                          立即支付
                        </button>
                      </>
                    )}
                    {order.status === 'paid' && order.paid_at && (
                      <span style={{ fontSize: '14px', color: '#52c41a' }}>
                        支付时间：{new Date(order.paid_at).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
