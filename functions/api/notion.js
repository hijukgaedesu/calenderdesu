// Cloudflare Pages Function: 브라우저 대신 노션 API를 호출해 줍니다 (같은 주소라서 별도 프록시 설정이 필요 없어요).
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });

export async function onRequest({ request }) {
  const path = new URL(request.url).searchParams.get('path') || '';
  if (!/^\/v1\/(search|databases\/[0-9a-fA-F-]{32,36}(\/query)?|pages\/[0-9a-fA-F-]{32,36})$/.test(path)) {
    return json({ message: '허용되지 않은 요청이에요.' }, 400);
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
    return new Response(await r.text(), {
      status: r.status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return json({ message: '노션 서버에 연결하지 못했어요.' }, 502);
  }
}
