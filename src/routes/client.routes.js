import { clientController } from '../controllers/client.controller.js';

export const clientRoutes = async (fastify) => {
    fastify.post('/', clientController.createClient);
    fastify.post('/:id/actions', clientController.postAction);
    fastify.get('/:id/actions', clientController.getActions);
};
