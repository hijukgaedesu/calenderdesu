// Cloudflare Workers용: /api/notion 은 노션 호출을 대신 해 주고, 나머지는 위젯 파일을 그대로 보여줍니다.
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });

async function notion(request, url) {
  const path = url.searchParams.get('path') || '';
  if (!/^\/v1\/(search|databases\/[0-9a-fA-F-]{32,36}(\/query)?|pages\/[0-9a-fA-F-]{32,36})$/.test(path)) {
    return json({ message: '허용되지 않은 요청이에요. (서버 함수는 정상 동작 중)' }, 400);
  }
  try {
    const r = await fetch('https://api.notion.com' + path, {
      method: request.method,
      headers: {
        Authorization: request.headers.get('Authorization') || '',
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: request.method === 'GET' ? undefined : await request.text(),
    });
    return new Response(await r.text(), { status: r.status, headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return json({ message: '노션 서버에 연결하지 못했어요.' }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/notion') return notion(request, url);
    return env.ASSETS.fetch(request);
  },
};
