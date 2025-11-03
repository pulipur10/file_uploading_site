import Link from 'next/link';
export default function Home(){
  return (
    <div style={{ padding: 24 }}>
      <h1> E-COPS 포렌식 파일 업로드 사이트</h1>
      <ul>
        <li><Link href="/login">로그인</Link></li>
        <li><Link href="/upload">파일 업로드</Link></li>
        <li><Link href="/files">파일 목록</Link></li>
      </ul>
    </div>
  );
}
