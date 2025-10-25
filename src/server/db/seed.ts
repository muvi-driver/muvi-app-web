import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Plan } from '../models/Plan';

export async function seedDatabase() {
  const mode = process.env.SEED_MODE || 'default';
  if (mode === 'custom') {
    // Purge and insert custom dataset as requested
    await Plan.deleteMany({});
    await User.deleteMany({});

    const hash = await bcrypt.hash('Mikias420', 10);

    // Admin solicitado
    const admin = await User.create({
      email: 'facucercuetti@gmail.com',
      name: 'Facu Hunter Dev',
      username: 'Facu22',
      phone: '+5493875326081',
      role: 'ADMIN',
      passwordHash: hash,
    });

    // Pasajeros
    const c1 = await User.create({ email: 'cliente1@test.com', name: 'Cliente 1', role: 'PASSENGER', passwordHash: hash });
    const c2 = await User.create({ email: 'cliente2@test.com', name: 'Cliente 2', role: 'PASSENGER', passwordHash: hash });
    const c3 = await User.create({ email: 'cliente3@test.com', name: 'Cliente 3', role: 'PASSENGER', passwordHash: hash });

    // Conductores (10) con zonas y estados
    const zones = ['Centro', 'Norte', 'Sur', 'Este', 'Oeste', 'San Lorenzo', 'Vaqueros', 'Cerrillos', 'Limache', 'Tres Cerritos'];
    const drivers = [] as any[];
    for (let i = 1; i <= 10; i++) {
      const approved = i <= 7; // 7 habilitados
      const drv = await User.create({
        email: `driver${i}@test.com`,
        name: `Conductor ${i}`,
        role: 'DRIVER',
        passwordHash: hash,
        isApproved: approved,
        isAvailable: approved,
        zone: zones[i - 1],
      });
      drivers.push(drv);
    }

    // Planes semanales
    const mkLeg = (time: string) => ({
      origin: { address: 'Origen', lat: -24.789, lng: -65.410 },
      destination: { address: 'Destino', lat: -24.740, lng: -65.480 },
      time,
    });

    // cliente-1: sin reservas (no se crea Plan)

    // cliente-2: 2 viajes diarios (ida y vuelta) lun-vie -> 06:00 y 22:00
    const scheduleC2 = [1,2,3,4,5].flatMap((d) => ([
      { dayOfWeek: d, time: '06:00', ...mkLeg('06:00') },
      { dayOfWeek: d, time: '22:00', ...mkLeg('22:00') },
    ]));
    await Plan.create({
      passengerId: c2._id.toString(),
      passengerName: c2.name,
      name: 'Semana Cliente 2',
      status: 'PROPOSAL',
      schedule: scheduleC2.map((s) => ({ dayOfWeek: s.dayOfWeek, time: s.time, origin: s.origin, destination: s.destination })),
      isActive: true,
      pausedWeeks: [],
    });

    // cliente-3: 1 viaje diario (ida y vuelta) lun-vie -> 17:50
    const scheduleC3 = [1,2,3,4,5].map((d) => ({ dayOfWeek: d, time: '17:50', ...mkLeg('17:50') }));
    await Plan.create({
      passengerId: c3._id.toString(),
      passengerName: c3.name,
      name: 'Semana Cliente 3',
      status: 'PROPOSAL',
      schedule: scheduleC3.map((s) => ({ dayOfWeek: s.dayOfWeek, time: s.time, origin: s.origin, destination: s.destination })),
      isActive: true,
      pausedWeeks: [],
    });

    console.log('Custom seed completed: admin, 3 clients, 10 drivers, weekly plans for clients 2 and 3');
    return;
  }

  // Default behavior: original minimal dataset if no users exist
  const count = await User.countDocuments();
  if (count > 0) return;
  const hash = await bcrypt.hash('secret123', 10);
  const admin = new User({ email: 'admin@test.com', name: 'Admin', role: 'ADMIN', passwordHash: hash });
  const passengers = [
    new User({ email: 'p1@test.com', name: 'Pasajero 1', role: 'PASSENGER', passwordHash: hash }),
    new User({ email: 'p2@test.com', name: 'Pasajero 2', role: 'PASSENGER', passwordHash: hash }),
    new User({ email: 'p3@test.com', name: 'Pasajero 3', role: 'PASSENGER', passwordHash: hash }),
  ];
  const drivers = [
    new User({ email: 'd1@test.com', name: 'Conductor 1', role: 'DRIVER', passwordHash: hash }),
    new User({ email: 'd2@test.com', name: 'Conductor 2', role: 'DRIVER', passwordHash: hash }),
    new User({ email: 'd3@test.com', name: 'Conductor 3', role: 'DRIVER', passwordHash: hash }),
  ];
  await User.insertMany([admin, ...passengers, ...drivers]);
  console.log('Default seed completed');
}
