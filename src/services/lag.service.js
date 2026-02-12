import dayjs from 'dayjs';

export const lagService = {
    shiftSeries(series, days) {
        return series.map(item => ({
            ...item,
            date: dayjs(item.date).add(days, 'day').format('YYYY-MM-DD')
        }));
    }
};
