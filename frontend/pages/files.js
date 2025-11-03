import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8080';

export default function FilesPage() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  async function fetchFiles(query = '') {
    setError('');
    const token = (typeof window !== 'undefined') ? localStorage.getItem('token') : null;
    if (!token) {
      setError('로그인이 필요합니다.');
      router.push('/login');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/files${query ? `?q=${encodeURIComponent(query)}` : ''}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.status === 401 || res.status === 403) {
        setError('인증 만료. 다시 로그인하세요.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
        return;
      }
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || `HTTP ${res.status}`);
      }
      const data = await res.json();     // 확실하지 않음: 서버 응답 구조
      // 가장 흔한 형태: { items: [...] } 또는 배열
      setItems(Array.isArray(data) ? data : (data.items || []));
    } catch (e) {
      setError(e.message || '목록 조회 실패');
    }
  }

  useEffect(() => { fetchFiles(); }, []);

  function onSearch(e) {
    e.preventDefault();
    fetchFiles(q);
  }

  return (
    <div style={{maxWidth: 800, margin: '40px auto', fontFamily: 'sans-serif'}}>
      <h2>파일 목록</h2>
      <form onSubmit={onSearch} style={{marginBottom: 12}}>
        <input
          value={q}
          onChange={(e)=>setQ(e.target.value)}
          placeholder="검색어"
          style={{padding:8, width:260, marginRight:6}}
        />
        <button type="submit">검색</button>
      </form>

      {error && <div style={{color:'crimson', marginBottom:12}}>검색오류: {error}</div>}

      <ul style={{listStyle:'none', padding:0}}>
        {items.map((f) => (
          <li key={f.id || f.key || f.name} style={{padding:'8px 0', borderBottom:'1px solid #eee'}}>
            <strong>{f.originalName || f.name || f.key}</strong>
            {f.size && <span style={{marginLeft:8, color:'#666'}}>({f.size} bytes)</span>}
            {' '}
            {/* 확실하지 않음: 다운로드 API 경로는 백엔드 구현에 따라 다름 */}
            <a
              href={`${API_BASE}/files/${encodeURIComponent(f.id || f.key || f.name)}`}
              target="_blank" rel="noreferrer"
              style={{marginLeft:10}}
            >
              다운로드
            </a>
          </li>
        ))}
        {items.length === 0 && !error && <li>표시할 파일이 없습니다.</li>}
      </ul>
    </div>
  );
}
