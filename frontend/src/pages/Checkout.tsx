import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createOrder } from '../api/orderApi';

interface CartItem {
  id: number;
  product_id: number;
  product_name: string;
  product_price: number;
  product_image: string | null;
  quantity: number;
}

interface LocationState {
  cartItems: CartItem[];
  totalAmount: number;
}

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;

  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);

  const cartItems = state?.cartItems || [];
  const totalAmount = state?.totalAmount || 0;

  if (cartItems.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2>结算页面</h2>
        <p>没有选中的商品，请先选择商品</p>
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
          返回购物
        </button>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (!address.trim()) {
      alert('请输入收货地址');
      return;
    }
    if (!phone.trim()) {
      alert('请输入手机号');
      return;
    }

    setLoading(true);
    try {
      const result = await createOrder({
        address: address.trim(),
        phone: phone.trim(),
        remark: remark.trim(),
        cart_ids: cartItems.map((item) => item.id),
      });

      if (result.code === 0 && result.data) {
        alert(`订单创建成功！订单号：${result.data.order_no}`);
        navigate('/orders');
      } else {
        alert(result.message || '创建订单失败');
      }
    } catch (error) {
      alert('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <h2 style={{ marginBottom: '24px', fontSize: '24px' }}>确认订单</h2>

      {/* 收货信息 */}
      <div
        style={{
          background: 'white',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        }}
      >
        <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>收货信息</h3>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
            收货地址 <span style={{ color: '#ff4d4f' }}>*</span>
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="请输入详细收货地址"
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #d9d9d9',
              borderRadius: '8px',
              fontSize: '16px',
            }}
          />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
            手机号 <span style={{ color: '#ff4d4f' }}>*</span>
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="请输入手机号"
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #d9d9d9',
              borderRadius: '8px',
              fontSize: '16px',
            }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
            备注
          </label>
          <textarea
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="可选填备注信息"
            rows={3}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #d9d9d9',
              borderRadius: '8px',
              fontSize: '16px',
              resize: 'vertical',
            }}
          />
        </div>
      </div>

      {/* 商品列表 */}
      <div
        style={{
          background: 'white',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        }}
      >
        <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>商品清单</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #f0f0f0' }}>
              <th style={{ padding: '12px', textAlign: 'left' }}>商品</th>
              <th style={{ padding: '12px', textAlign: 'right' }}>单价</th>
              <th style={{ padding: '12px', textAlign: 'center' }}>数量</th>
              <th style={{ padding: '12px', textAlign: 'right' }}>小计</th>
            </tr>
          </thead>
          <tbody>
            {cartItems.map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                <td style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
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
                  <span>{item.product_name}</span>
                </td>
                <td style={{ padding: '12px', textAlign: 'right' }}>
                  ¥{item.product_price.toFixed(2)}
                </td>
                <td style={{ padding: '12px', textAlign: 'center' }}>{item.quantity}</td>
                <td style={{ padding: '12px', textAlign: 'right', fontWeight: 500 }}>
                  ¥{(item.product_price * item.quantity).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 底部结算栏 */}
      <div
        style={{
          background: 'white',
          borderRadius: '12px',
          padding: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{
            padding: '12px 24px',
            background: '#f5f5f5',
            border: '1px solid #d9d9d9',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
          }}
        >
          返回修改
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <span style={{ fontSize: '16px' }}>
            共 {cartItems.reduce((sum, item) => sum + item.quantity, 0)} 件商品
          </span>
          <span style={{ fontSize: '16px' }}>
            应付总额：
            <span style={{ color: '#ff4d4f', fontSize: '24px', fontWeight: 'bold' }}>
              ¥{totalAmount.toFixed(2)}
            </span>
          </span>
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              padding: '14px 48px',
              background: loading ? '#d9d9d9' : '#ff4d4f',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '18px',
              fontWeight: 500,
            }}
          >
            {loading ? '提交中...' : '提交订单'}
          </button>
        </div>
      </div>
    </div>
  );
}
