import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const UPLOADS_ROOT = path.resolve('uploads');

export const fileService = {
    async ensureClientDirs(clientId, fileType) {
        const dir = path.join(UPLOADS_ROOT, clientId, fileType, 'raw');
        await fs.mkdir(dir, { recursive: true });
        return dir;
    },

    async saveRawFile(clientId, fileType, fileName, fileStream) {
        const dir = await this.ensureClientDirs(clientId, fileType);
        const filePath = path.join(dir, fileName);
        const writeStream = fsSync.createWriteStream(filePath);

        await new Promise((resolve, reject) => {
            fileStream.pipe(writeStream);
            fileStream.on('error', reject);
            writeStream.on('finish', resolve);
            writeStream.on('error', reject);
        });

        return filePath;
    },

    async saveNormalizedData(clientId, fileType, data) {
        const dir = path.join(UPLOADS_ROOT, clientId, fileType);
        await fs.mkdir(dir, { recursive: true });
        const filePath = path.join(dir, 'normalized.json');
        await fs.writeFile(filePath, JSON.stringify(data, null, 2));
        return filePath;
    },

    async getNormalizedFile(clientId, fileType) {
        const filePath = path.join(UPLOADS_ROOT, clientId, fileType, 'normalized.json');
        try {
            const content = await fs.readFile(filePath, 'utf-8');
            return JSON.parse(content);
        } catch (err) {
            return null;
        }
    },

    async listRawFiles(clientId, fileType) {
        const dir = path.join(UPLOADS_ROOT, clientId, fileType, 'raw');
        try {
            return await fs.readdir(dir);
        } catch (err) {
            return [];
        }
    }
};
