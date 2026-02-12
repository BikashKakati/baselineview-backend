import dayjs from 'dayjs';

export const metricsService = {
    aggregateByDate(data) {
        const agg = {};
        data.forEach(item => {
            const date = item.date;
            if (!agg[date]) {
                agg[date] = { ...item };
            } else {
                Object.keys(item).forEach(key => {
                    if (key !== 'date') {
                        agg[date][key] = (agg[date][key] || 0) + item[key];
                    }
                });
            }
        });
        return Object.values(agg).sort((a, b) => dayjs(a.date).diff(dayjs(b.date)));
    },

    calculateMER(spendData, outcomeData) {
        const totalSpend = spendData.reduce((sum, item) => sum + (item.total_spend || 0), 0);
        const totalRevenue = outcomeData.reduce((sum, item) => sum + (item.revenue || 0), 0);

        const value = totalSpend > 0 ? totalRevenue / totalSpend : 0;

        let status = 'low';
        if (value >= 4) status = 'strong';
        else if (value >= 2) status = 'ok';

        return {
            value: parseFloat(value.toFixed(2)),
            status,
            totalSpend,
            totalRevenue
        };
    },

    getTrends(spendData, outcomeData) {
        const spendAgg = this.aggregateByDate(spendData);
        const outcomeAgg = this.aggregateByDate(outcomeData);

        // Merge by date
        const dates = Array.from(new Set([...spendAgg.map(r => r.date), ...outcomeAgg.map(r => r.date)])).sort();

        return dates.map(date => {
            const s = spendAgg.find(r => r.date === date) || {};
            const o = outcomeAgg.find(r => r.date === date) || {};
            return {
                date,
                total_spend: s.total_spend || 0,
                revenue: o.revenue || 0,
                orders: o.orders || 0
            };
        });
    },

    getMix(spendData, outcomeData) {
        const trends = this.getTrends(spendData, outcomeData);
        const spendAgg = this.aggregateByDate(spendData);

        return trends.map(t => {
            const s = spendAgg.find(r => r.date === t.date) || {};
            // Return all keys from spend object except 'date' and 'total_spend' implicitly
            // or just return the whole object merged
            return {
                ...s,
                revenue: t.revenue,
                orders: t.orders,
                total_spend: t.total_spend
            };
        });
    },

    getSaturation(spendData, outcomeData) {
        const trends = this.getTrends(spendData, outcomeData);
        return trends.map(t => ({
            spend: t.total_spend,
            outcome: t.revenue // Scatter data
        }));
    }
};
