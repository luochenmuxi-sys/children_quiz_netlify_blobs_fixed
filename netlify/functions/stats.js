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

const optionLabels = {
  q1: { A: '春节', B: '儿童节', C: '中秋节', D: '国庆节' },
  q2: { A: '遇到问题先吵赢', B: '谁声音大谁有理', C: '懂规则、讲道理、会保护自己', D: '所有事都不用负责' },
  q3: { A: '保护盾', B: '隐身斗篷', C: '糖果机', D: '遥控器' }
};

exports.handler = async (event) => {
  connectLambda(event);
  try {
    const store = getStore({ name: 'children-quiz-submissions', consistency: 'strong' });
    const listed = await store.list({ directories: false });
    const blobs = listed.blobs || [];
    const records = [];

    for (const item of blobs) {
      try {
        const record = await store.get(item.key, { type: 'json', consistency: 'strong' });
        if (record && record.id) records.push(record);
      } catch (_) {}
    }

    records.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

    const optionStats = {
      q1: { A: 0, B: 0, C: 0, D: 0 },
      q2: { A: 0, B: 0, C: 0, D: 0 },
      q3: { A: 0, B: 0, C: 0, D: 0 }
    };
    let totalScore = 0;

    for (const r of records) {
      totalScore += Number(r.score || 0);
      for (const q of ['q1', 'q2', 'q3']) {
        const s = r.answers && r.answers[q] && r.answers[q].selected;
        if (optionStats[q][s] !== undefined) optionStats[q][s] += 1;
      }
    }

    return json(200, {
      ok: true,
      participantCount: records.length,
      averageScore: records.length ? Number((totalScore / records.length).toFixed(2)) : 0,
      optionStats,
      optionLabels,
      records: records.slice(0, 300)
    });
  } catch (error) {
    return json(500, { ok: false, message: '读取统计失败', error: error.message });
  }
};
