const { getStore, connectLambda } = require('@netlify/blobs');

function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify(body)
  };
}

exports.handler = async (event) => {
  connectLambda(event);
  if (event.httpMethod !== 'POST') return json(405, { ok: false, message: 'Method Not Allowed' });
  const adminKey = process.env.ADMIN_KEY || '0610';
  const body = JSON.parse(event.body || '{}');
  if (body.key !== adminKey) return json(401, { ok: false, message: '后台口令不正确' });

  try {
    const store = getStore({ name: 'children-quiz-submissions', consistency: 'strong' });
    const listed = await store.list({ directories: false });
    for (const item of listed.blobs || []) await store.delete(item.key);
    return json(200, { ok: true, message: '数据已清空' });
  } catch (error) {
    return json(500, { ok: false, message: '清空失败', error: error.message });
  }
};
