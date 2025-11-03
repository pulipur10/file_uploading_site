import { useState } from 'react';
import { useRouter } from 'next/router';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8080';

export default function LoginPage() {
  const router = useRouter();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, password }),
      });

      if (!res.ok) {
        const msg = `로그인 실패: ${res.status}`;
        throw new Error(msg);
      }

      const data = await res.json();
      if (!data.token) throw new Error('서버에서 토큰이 반환되지 않았습니다.');

      // 로그인 성공 시 로컬스토리지에 저장
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user || {}));

      alert('로그인 성공!');
      router.push('/files');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        maxWidth: 400,
        margin: '100px auto',
        padding: 20,
        fontFamily: 'sans-serif',
        border: '1px solid #ddd',
        borderRadius: 8,
      }}
    >
      <h2 style={{ textAlign: 'center' }}>로그인</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 10 }}>
          <label>아이디</label>
          <input
            type="text"
            value={id}
            onChange={(e) => setId(e.target.value)}
            style={{ width: '100%', padding: 8 }}
            placeholder="admin"
            required
          />
        </div>
        <div style={{ marginBottom: 10 }}>
          <label>비밀번호</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: 8 }}
            placeholder="adminpass"
            required
          />
        </div>
        {error && (
          <div style={{ color: 'red', marginBottom: 10 }}>⚠ {error}</div>
        )}
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: 10,
            backgroundColor: '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: 5,
            cursor: 'pointer',
          }}
        >
          {loading ? '로그인 중...' : '로그인'}
        </button>
      </form>
      <p style={{ fontSize: 12, color: '#666', marginTop: 15 }}>
        API: <code>{API_BASE}/auth/login</code>
      </p>
    </div>
  );
}
