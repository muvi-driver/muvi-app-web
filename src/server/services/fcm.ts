export async function sendPush(_token: string, _title: string, _body: string) {
  if (!process.env.FCM_SERVER_KEY) {
    console.warn('FCM_SERVER_KEY not set. Skipping push.');
    return;
  }
  // TODO: integrate firebase-admin or HTTP v1
}
