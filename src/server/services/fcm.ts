export async function sendPush(token: string, title: string, body: string, data: Record<string, string> = {}) {
  const serverKey = process.env.FCM_SERVER_KEY;
  if (!serverKey) {
    console.warn('FCM_SERVER_KEY not set. Skipping push.');
    return;
  }
  const payload = {
    to: token,
    notification: { title, body },
    data,
    priority: 'high',
  } as any;
  const res = await fetch('https://fcm.googleapis.com/fcm/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `key=${serverKey}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.error('FCM send error', res.status, text);
  }
}

export async function sendTopic(topic: string, title: string, body: string, data: Record<string, string> = {}) {
  const serverKey = process.env.FCM_SERVER_KEY;
  if (!serverKey) {
    console.warn('FCM_SERVER_KEY not set. Skipping push.');
    return;
  }
  const payload = {
    to: `/topics/${topic}`,
    notification: { title, body },
    data,
    priority: 'high',
  } as any;
  const res = await fetch('https://fcm.googleapis.com/fcm/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `key=${serverKey}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.error('FCM topic send error', res.status, text);
  }
}

export async function sendToUser(userId: string, title: string, body: string, data: Record<string, string> = {}) {
  try {
    await sendTopic(`user-${userId}`, title, body, data);
  } catch {}
  try {
    const tokensDoc = await (await import('../models/User')).User.findById(userId).select('fcmTokens').lean();
    const arr: string[] = (tokensDoc as any)?.fcmTokens || [];
    for (const tk of arr) {
      try { await sendPush(tk, title, body, data); } catch {}
    }
  } catch {}
}
