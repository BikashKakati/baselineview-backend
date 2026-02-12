import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';

dayjs.extend(customParseFormat);

const averageSellingPrice = 700;

export const normalizeService = {
    normalizeDate(rawDate, format) {
        if (!rawDate) return null;

        const fmt = format || 'DD-MM-YYYY';
        const d = dayjs(rawDate, fmt, true);
        return d.isValid() ? d.format('YYYY-MM-DD') : null;
    },

    normalizeNumber(rawValue) {
        if (typeof rawValue === 'number') return rawValue;
        if (!rawValue) return 0;
        const clean = String(rawValue).replace(/[$,]/g, '');
        const num = parseFloat(clean);
        return isNaN(num) ? 0 : num;
    },

    processSpendRow(row, mapping, dateFormat, dateColumn) {

        const dateVal = row[dateColumn];
        const date = this.normalizeDate(dateVal, dateFormat);


        if (!date) return null;

        if (dateVal && !date) {
            throw new Error(`Invalid date format for value "${dateVal}". Expected ${mapping.dateColumn.format || 'DD-MM-YYYY'}`);
        }
        if (!date) return null; // Empty date case

        const result = { date, total_spend: 0 };

        // Dynamic columns
        Object.entries(mapping).forEach(([alias, original]) => {
            const val = this.normalizeNumber(row[original]);
            result[alias] = val;
            result.total_spend += val;
        });

        return result;
    },

    processOutcomeRow(row, mapping, dateFormat, dateColumn) {
        const dateVal = row[dateColumn];
        console.log("dateVal", dateVal);
        const date = this.normalizeDate(dateVal, dateFormat);

        if (dateVal && !date) {
            throw new Error(`Invalid date format for value "${dateVal}". Expected ${dateFormat || 'DD-MM-YYYY'}`);
        }
        if (!date) return null;

        const result = { date, revenue: 0, orders: 0 };

        Object.entries(mapping).forEach(([alias, original]) => {
            const val = this.normalizeNumber(row[original]);
            result[alias] = val;
            result.revenue += (val * averageSellingPrice);
            result.orders += val;
        });

        return result;
    }
};
