import { uploadController } from '../controllers/upload.controller.js';

export const uploadRoutes = async (fastify) => {
    fastify.post('/spend', (request, reply) => uploadController.uploadFile(request, reply, 'spend'));
    fastify.post('/outcome', (request, reply) => uploadController.uploadFile(request, reply, 'outcome'));
};
