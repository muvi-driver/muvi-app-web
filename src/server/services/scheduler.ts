import cron from 'node-cron';

export function initScheduler() {
  // Every Monday 06:00
  cron.schedule('0 6 * * 1', () => {
    console.log('Weekly payouts job');
    // TODO: implement payouts
  }, { timezone: process.env.TZ || 'America/Argentina/Salta' });

  // Every 5 minutes
  cron.schedule('*/5 * * * *', () => {
    console.log('Reminder job (-30min)');
    // TODO: implement reminders
  }, { timezone: process.env.TZ || 'America/Argentina/Salta' });
}
