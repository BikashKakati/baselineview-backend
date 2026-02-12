import Fastify from 'fastify';
import multipart from '@fastify/multipart';
import cors from '@fastify/cors';
import { clientRoutes } from './routes/client.routes.js';
import { uploadRoutes } from './routes/upload.routes.js';
import { mappingRoutes } from './routes/mapping.routes.js';
import { metricsRoutes } from './routes/metrics.routes.js';

export const buildApp = async () => {
    const fastify = Fastify({
        logger: true
    });

    // Register plugins
    await fastify.register(cors);
    await fastify.register(multipart, {
        limits: {
            fieldNameSize: 100,
            fieldSize: 100,
            fields: 10,
            fileSize: 50 * 1024 * 1024, // 50MB
            files: 1
        }
    });

    // Register routes
    await fastify.register(clientRoutes, { prefix: '/clients' });
    await fastify.register(uploadRoutes, { prefix: '/upload' });
    await fastify.register(mappingRoutes, { prefix: '/mapping' });
    await fastify.register(metricsRoutes, { prefix: '/metrics' });

    fastify.get('/health', async () => ({ status: 'server is running!' }));

    return fastify;
};
