const fs = require('fs');
const file = 'c:/Users/rstef/workspace/rs/ARES/fe/client/src/index.js';
let c = fs.readFileSync(file, 'utf8');
const oldStr = `    getPastExecutions(metadata) {
        // cerca di costruire una lista di oggetti con tutti i dettagli delle esecuzioni registrate nel systemdb di ares filtrando per ares.uuid e featureUseId = metadata.featureUseId e profileId=metadata.profileId
        return {};
    }`;
const newStr = `    async getPastExecutions(metadata) {
        try {
            const systemdb = this.aReS.dataSources?.systemdb;
            if (!systemdb) return [];
            const query = systemdb.getQuery("getPastExecutions");
            const executions = await query.execute({
                aresUuid: this.aReS.uuid,
                featureUseId: metadata.featureUseId,
                profileId: metadata.profileId
            }, metadata);
            return Array.isArray(executions) ? executions : [];
        } catch (error) {
            return [];
        }
    }`;
c = c.replace(oldStr, newStr);
fs.writeFileSync(file, c);
