import { mappingController } from '../controllers/upload.controller.js';

export const mappingRoutes = async (fastify) => {
    fastify.post('/apply', mappingController.applyMapping);
};
