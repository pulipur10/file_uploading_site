import { useState } from 'react';
import { useRouter } from 'next/router';

export default function Upload(){
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');
  const API = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8080';
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  async function submit(e){
    e.preventDefault();
    if (!file) return setMsg('파일을 선택해');
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`${API}/files/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd
    });
    const j = await res.json();
    if (res.ok) setMsg('업로드 완료: id ' + j.id);
    else setMsg('업로드 실패: ' + (j.error || JSON.stringify(j)));
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>파일 업로드</h2>
      <form onSubmit={submit}>
        <input type="file" onChange={e=>setFile(e.target.files[0])} /><br/><br/>
        <button type="submit">업로드</button>
      </form>
      <p>{msg}</p>
    </div>
  );
}
