// Vercel 서버 함수: 브라우저 대신 노션 API를 호출해 줍니다 (같은 주소라서 별도 프록시 설정이 필요 없어요).
module.exports = async (req, res) => {
  const path = String(req.query.path || '');
  if (!/^\/v1\/(search|databases\/[0-9a-fA-F-]{32,36}(\/query)?)$/.test(path)) {
    return res.status(400).json({ message: '허용되지 않은 요청이에요.' });
  }
  try {
    const r = await fetch('https://api.notion.com' + path, {
      method: req.method,
      headers: {
        Authorization: req.headers.authorization || '',
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: req.method === 'GET' ? undefined : JSON.stringify(req.body || {}),
    });
    const text = await r.text();
    res.status(r.status).setHeader('Content-Type', 'application/json').send(text);
  } catch (e) {
    res.status(502).json({ message: '노션 서버에 연결하지 못했어요.' });
  }
};
