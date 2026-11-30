import mongoose from 'mongoose';

let dbMode: 'mongodb' | 'in-memory' = 'mongodb';

export const getDatabaseMode = (): string => dbMode;

export const connectDatabase = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/medisys_final';
  const isProd = process.env.NODE_ENV === 'production';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: isProd ? 10000 : 3500,
    });
    dbMode = 'mongodb';
    console.log(`✅ MongoDB conectado correctamente (${isProd ? 'Producción/Atlas' : 'Local/Atlas'})`);
  } catch (error) {
    if (isProd) {
      console.error('❌ Error crítico al conectar a MongoDB en producción:', error);
      throw error;
    }

    console.warn('⚠️  MongoDB local no disponible. Iniciando MongoDB Memory Server para desarrollo...');
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const memUri = mongod.getUri();
      await mongoose.connect(memUri);
      dbMode = 'in-memory';
      console.log('✅ MongoDB In-Memory Server iniciado correctamente para pruebas locales.');
    } catch (memError) {
      console.error('❌ No se pudo iniciar MongoDB ni el servidor en memoria:', memError);
      throw memError;
    }
  }
};
