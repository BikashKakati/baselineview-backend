import { fileService } from '../services/file.service.js';
import { parserService } from '../services/parser.service.js';
import { normalizeService } from '../services/normalize.service.js';
import path from 'path';

export const uploadController = {
    async uploadFile(request, reply, fileType) {
        const data = await request.file();
        if (!data) return reply.code(400).send({ error: 'No file uploaded' });

        const clientId = request.headers['x-client-id'] || 'default-client';
        // Stream directly to disk
        const filePath = await fileService.saveRawFile(clientId, fileType, data.filename, data.file);

        // Read headers from the saved file
        const columns = await parserService.getHeaders(filePath);

        return {
            success: true,
            fileId: path.basename(filePath), // Using filename as ID for now or could generate a UUID
            fileName: data.filename,
            columns
        };
    }
};

export const mappingController = {
    async applyMapping(request, reply) {
        const { clientId, fileType, mapping, dateFormat, dateColumn, fileId } = request.body;
        // fileId is the filename stored in raw folder
        const filePath = path.join('uploads', clientId, fileType, 'raw', fileId);

        const aggregationMap = new Map();

        try {
            await new Promise((resolve, reject) => {
                parserService.streamRows(
                    filePath,
                    (row) => {
                        let normalized;
                        try {
                            if (fileType === 'spend') {
                                normalized = normalizeService.processSpendRow(row, mapping, dateFormat, dateColumn);
                            } else {
                                normalized = normalizeService.processOutcomeRow(row, mapping, dateFormat, dateColumn);
                            }
                        } catch (e) {
                            return reject(e);
                        }

                        if (normalized) {
                            const date = normalized.date;
                            if (!aggregationMap.has(date)) {
                                aggregationMap.set(date, { ...normalized });
                            } else {
                                const current = aggregationMap.get(date);
                                // Aggregate numeric values
                                Object.keys(normalized).forEach(key => {
                                    if (key !== 'date') {
                                        current[key] = (current[key] || 0) + (normalized[key] || 0);
                                    }
                                });
                            }
                        }
                    },
                    resolve,
                    reject
                );
            });

            const finalData = Array.from(aggregationMap.values()).sort((a, b) => a.date.localeCompare(b.date));

            if (finalData.length === 0) {
                return reply.code(400).send({ success: false, error: 'No valid data found after normalization.' });
            }

            await fileService.saveNormalizedData(clientId, fileType, finalData);
            return { success: true, message: 'Mapping applied and data normalized' };

        } catch (err) {
            request.log.error(err);
            return reply.code(400).send({ success: false, error: err.message });
        }
    }
};
