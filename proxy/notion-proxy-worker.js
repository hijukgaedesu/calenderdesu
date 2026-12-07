// Cloudflare Worker: 브라우저에서 노션 API를 호출할 수 있게 CORS 헤더를 붙여 전달합니다.
// 배포 후 나온 주소(https://xxx.workers.dev)를 위젯 설정의 "프록시 주소"에 넣으세요.
const CORS = {
  'Access-Control-Allow-Origin': '*', // 위젯을 올린 주소로 바꾸면 더 안전해요
  'Access-Control-Allow-Headers': 'authorization,content-type,notion-version',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
};

export default {
  async fetch(req) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const u = new URL(req.url);
    const res = await fetch('https://api.notion.com' + u.pathname + u.search, {
      method: req.method,
      headers: {
        Authorization: req.headers.get('authorization') || '',
        'Notion-Version': req.headers.get('notion-version') || '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: req.method === 'GET' ? undefined : await req.text(),
    });
    return new Response(res.body, {
      status: res.status,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  },
};
