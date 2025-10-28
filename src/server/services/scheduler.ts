import cron from 'node-cron';
import { Trip } from '../models/Trip';
import { sendToUser } from './fcm';

export function initScheduler() {
  // Every Monday 06:00
  cron.schedule('0 6 * * 1', () => {
    console.log('Weekly payouts job');
    // TODO: implement payouts
  }, { timezone: process.env.TZ || 'America/Argentina/Salta' });

  // Every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    const now = new Date();
    const tz = process.env.TZ || 'America/Argentina/Salta';
    // T-60 for drivers
    try {
      const t60From = new Date(now.getTime() + 55 * 60 * 1000).toISOString();
      const t60To = new Date(now.getTime() + 65 * 60 * 1000).toISOString();
      const upcomingForDrivers = await Trip.find({
        driverId: { $exists: true, $ne: '' },
        status: { $in: ['SCHEDULED', 'DRIVER_ASSIGNED'] },
        driverNotified60: { $ne: true },
        scheduledTime: { $gte: t60From, $lte: t60To }
      }).lean();
      for (const t of upcomingForDrivers) {
        try { await sendToUser(String(t.driverId), 'Recordatorio de viaje', 'Tienes un viaje en 60 minutos.'); } catch {}
        await Trip.updateOne({ _id: (t as any)._id }, { $set: { driverNotified60: true } });
      }
    } catch {}

    // T-30 for passengers
    try {
      const t30From = new Date(now.getTime() + 25 * 60 * 1000).toISOString();
      const t30To = new Date(now.getTime() + 35 * 60 * 1000).toISOString();
      const upcomingForPassengers = await Trip.find({
        status: { $in: ['SCHEDULED', 'DRIVER_ASSIGNED'] },
        passengerNotified30: { $ne: true },
        scheduledTime: { $gte: t30From, $lte: t30To }
      }).lean();
      for (const t of upcomingForPassengers) {
        try { await sendToUser(String(t.passengerId), 'Tu conductor está en camino', 'Tu viaje comenzará en ~30 minutos.'); } catch {}
        await Trip.updateOne({ _id: (t as any)._id }, { $set: { passengerNotified30: true } });
      }
    } catch {}
  }, { timezone: process.env.TZ || 'America/Argentina/Salta' });
}
