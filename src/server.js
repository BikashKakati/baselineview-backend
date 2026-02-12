import { buildApp } from './app.js';

const start = async () => {
    try {
        const app = await buildApp();
        const port = process.env.PORT || 4000;
        const address = await app.listen({ port, host: '0.0.0.0' });
        app.log.info(`Server listening on ${address}`);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

start();
