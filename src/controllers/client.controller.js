import fs from 'fs/promises';
import path from 'path';

export const clientController = {
    async createClient(request, reply) {
        const { name } = request.body;
        const clientId = name.toLowerCase().replace(/\s+/g, '-');
        await fs.mkdir(path.join('uploads', clientId), { recursive: true });
        return { id: clientId };
    },

    async postAction(request, reply) {
        const { id } = request.params;
        const action = request.body; // { date, type, note }
        const filePath = path.join('uploads', id, 'actions.json');

        let actions = [];
        try {
            const content = await fs.readFile(filePath, 'utf-8');
            actions = JSON.parse(content);
        } catch (err) { }

        actions.push(action);
        await fs.writeFile(filePath, JSON.stringify(actions, null, 2));
        return { success: true };
    },

    async getActions(request, reply) {
        const { id } = request.params;
        const filePath = path.join('uploads', id, 'actions.json');
        try {
            const content = await fs.readFile(filePath, 'utf-8');
            return JSON.parse(content);
        } catch (err) {
            return [];
        }
    }
};
