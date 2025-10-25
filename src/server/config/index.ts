export const config = {
  port: Number(process.env.PORT || 4000),
  jwt: {
    access: process.env.JWT_SECRET || 'dev_secret',
    refresh: process.env.JWT_REFRESH_SECRET || 'dev_refresh',
  },
  mongoUri: process.env.MONGO_URI,
};
