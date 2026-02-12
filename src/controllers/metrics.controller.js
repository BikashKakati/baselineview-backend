import { fileService } from '../services/file.service.js';
import { metricsService } from '../services/metrics.service.js';
import { lagService } from '../services/lag.service.js';

export const metricsController = {
    async getSummary(request, reply) {
        console.log("clientId", request.query.clientId);
        const clientId = request.query.clientId || 'default-client';
        const spend = await fileService.getNormalizedFile(clientId, 'spend') || [];
        const outcome = await fileService.getNormalizedFile(clientId, 'outcome') || [];

        console.log(spend.slice(0, 5));
        console.log(outcome.slice(0, 5));



        const summary = metricsService.calculateMER(spend, outcome);
        return summary;
    },

    async getTrends(request, reply) {
        const clientId = request.query.clientId || 'default-client';
        const spend = await fileService.getNormalizedFile(clientId, 'spend') || [];
        const outcome = await fileService.getNormalizedFile(clientId, 'outcome') || [];

        return metricsService.getTrends(spend, outcome);
    },

    async getLag(request, reply) {
        const clientId = request.query.clientId || 'default-client';
        const outcome = await fileService.getNormalizedFile(clientId, 'outcome') || [];
        const days = parseInt(request.query.days) || 7;

        return {
            shiftedOutcome: lagService.shiftSeries(outcome, days),
            originalOutcome: outcome,
            label: 'exploratory'
        };
    },

    async getMix(request, reply) {
        const clientId = request.query.clientId || 'default-client';
        const spend = await fileService.getNormalizedFile(clientId, 'spend') || [];
        const outcome = await fileService.getNormalizedFile(clientId, 'outcome') || [];

        return metricsService.getMix(spend, outcome);
    },

    async getSaturation(request, reply) {
        const clientId = request.query.clientId || 'default-client';
        const spend = await fileService.getNormalizedFile(clientId, 'spend') || [];
        const outcome = await fileService.getNormalizedFile(clientId, 'outcome') || [];

        return metricsService.getSaturation(spend, outcome);
    }
};
