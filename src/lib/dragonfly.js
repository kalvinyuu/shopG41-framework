import Redis from 'ioredis';

const dragonfly = new Redis(process.env.DRAGONFLY_URL);

dragonfly.on('error', (err) => {
  console.error('Dragonfly connection error:', err);
});

export default dragonfly;
