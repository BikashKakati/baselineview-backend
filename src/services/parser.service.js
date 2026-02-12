import { parse } from 'csv-parse';
import * as xlsx from 'xlsx';
import fs from 'fs';

export const parserService = {
    async getHeaders(filePath) {
        if (filePath.endsWith('.csv')) {
            return this.getCSVHeaders(filePath);
        } else if (filePath.endsWith('.xlsx') || filePath.endsWith('.xls')) {
            return this.getExcelHeaders(filePath);
        }
        throw new Error('Unsupported file format');
    },

    async getCSVHeaders(filePath) {
        return new Promise((resolve, reject) => {
            const parser = parse({
                to_line: 1,
                skip_empty_lines: true
            });
            const stream = fs.createReadStream(filePath);

            parser.on('readable', () => {
                let record;
                if ((record = parser.read())) {
                    resolve(record);
                    stream.destroy();
                }
            });

            parser.on('error', (err) => reject(err));
            parser.on('end', () => resolve([]));

            stream.pipe(parser);
        });
    },

    async getExcelHeaders(filePath) {
        const workbook = xlsx.readFile(filePath, { sheetRows: 1 });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(worksheet, { header: 1 });
        return data[0] || [];
    },

    async streamRows(filePath, onRow, onComplete, onError) {
        if (filePath.endsWith('.csv')) {
            this.streamCSVRows(filePath, onRow, onComplete, onError);
        } else {
            // For Excel, we might need to load fully or use a streaming approach if available
            // For now, simplicity for v1
            try {
                const workbook = xlsx.readFile(filePath);
                const sheetName = workbook.SheetNames[0];
                const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
                data.forEach(onRow);
                onComplete();
            } catch (err) {
                onError(err);
            }
        }
    },

    streamCSVRows(filePath, onRow, onComplete, onError) {
        const parser = parse({
            columns: true,
            skip_empty_lines: true
        });

        fs.createReadStream(filePath)
            .pipe(parser)
            .on('data', onRow)
            .on('end', onComplete)
            .on('error', onError);
    }
};
