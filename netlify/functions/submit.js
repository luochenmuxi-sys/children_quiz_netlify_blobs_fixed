const { getStore, connectLambda } = require('@netlify/blobs');
const crypto = require('crypto');

const QUESTIONS = {
  q1: { answer: 'B', title: '六月一日是什么节日？' },
  q2: { answer: 'C', title: '下面哪一个更像“简法派”的精神？' },
  q3: { answer: 'A', title: '如果把法律知识变成一个超能力，它最像什么？' }
};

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

  try {
    const payload = JSON.parse(event.body || '{}');
    const nickname = String(payload.nickname || '').trim().slice(0, 20) || '童心玩家';
    const group = String(payload.group || '').trim().slice(0, 20) || '未填写';
    const answers = payload.answers || {};

    const required = ['q1', 'q2', 'q3'];
    for (const key of required) {
      if (!answers[key]) return json(400, { ok: false, message: '还有题目没有作答' });
    }

    let score = 0;
    const detail = {};
    for (const key of required) {
      const selected = String(answers[key]).trim().toUpperCase();
      const correct = QUESTIONS[key].answer;
      if (selected === correct) score += 1;
      detail[key] = { selected, correct, isCorrect: selected === correct };
    }

    const now = new Date().toISOString();
    const id = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    const userAgent = event.headers['user-agent'] || '';
    const ip = event.headers['x-nf-client-connection-ip'] || event.headers['client-ip'] || '';

    const submission = {
      id,
      nickname,
      group,
      answers: detail,
      score,
      total: 3,
      submittedAt: now,
      userAgent,
      ipHash: ip ? crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16) : ''
    };

    const store = getStore({ name: 'children-quiz-submissions', consistency: 'strong' });
    await store.setJSON(id, submission);

    return json(200, { ok: true, message: '提交成功', score, total: 3, id });
  } catch (error) {
    return json(500, { ok: false, message: '提交失败', error: error.message });
  }
};
