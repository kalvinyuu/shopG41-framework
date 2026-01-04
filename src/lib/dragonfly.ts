import Redis from 'ioredis';

const dragonfly = new Redis(process.env.DRAGONFLY_PUBLIC_URL as string);

dragonfly.on('error', (err) => {
  console.error('Dragonfly connection error:', err);
});

export default dragonfly;
