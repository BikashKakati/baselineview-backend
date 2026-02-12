import { metricsController } from '../controllers/metrics.controller.js';

export const metricsRoutes = async (fastify) => {
    fastify.get('/summary', metricsController.getSummary);
    fastify.get('/trends', metricsController.getTrends);
    fastify.get('/lag', metricsController.getLag);
    fastify.get('/mix', metricsController.getMix);
    fastify.get('/saturation', metricsController.getSaturation);
};
