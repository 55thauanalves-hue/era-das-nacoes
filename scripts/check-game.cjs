const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).filter(s => s.trim());
if (!scripts.length) throw new Error('Nenhum script inline encontrado.');
scripts.forEach((source, index) => new vm.Script(source, { filename: 'index.html:inline-' + index }));

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
if (duplicates.length) throw new Error('IDs HTML duplicados: ' + [...new Set(duplicates)].join(', '));
const idSet = new Set(ids);
const js = scripts.join('\n');
const refs = [...js.matchAll(/\$\(\s*["']([^"']+)["']\s*\)/g)].map(m => m[1]);
const missing = [...new Set(refs.filter(id => !idSet.has(id)))];
if (missing.length) throw new Error('IDs usados no JavaScript mas ausentes no HTML: ' + missing.join(', '));

for (const feature of ['sanitizeCampaignState','normalizeOrder','loadCountry','loadImfFallback','nextMonth','setArea','generateActionSuggestions','processWorldCrises','renderWorldCrises','campaignStorageKey','getSavedCampaigns','refreshSavedCampaignList','loadSavedCampaign']) {
  if (!js.includes('function ' + feature + '(')) throw new Error('Função essencial ausente: ' + feature);
}
for (const id of ['resumeCampaignButton','beginCampaign','newCampaignButton','nextMonth','auto','suggestAction','sendOrder','advanceSixMonths','researchButton','taxButton','relationButton','tradeButton','warButton','peaceButton','recruitButton','mobilizeButton']) {
  if (!idSet.has(id)) throw new Error('Controle essencial ausente: ' + id);
  if (!js.includes("$('" + id + "').onclick") && !js.includes('$("' + id + '").onclick') &&
      !js.includes("$('" + id + "').addEventListener") && !js.includes('$("' + id + '").addEventListener')) {
    throw new Error('Botão sem ação conectada: ' + id);
  }
}
if (!html.includes('data-area="overview"')) throw new Error('Navegação não possui retorno à visão geral.');
if (!html.includes('id="savedCampaignSelect"') || !js.includes('localStorage.length')) throw new Error('Gerenciador de campanhas salvas incompleto.');
if (!js.includes('campaignId') || !js.includes('activeSaveKey=activeSaveKey||campaignStorageKey()')) throw new Error('Salvamento não usa identificador independente.');
if (!js.includes("addEventListener('pagehide'") || !js.includes("addEventListener('visibilitychange'")) throw new Error('Salvamento automático ao sair/ocultar a página ausente.');
if (!html.includes('id="crisisPanel"') || !js.includes('WORLD_CRISIS_EVENTS.filter')) throw new Error('Painel de crises históricas ausente.');

const eventMatch = js.match(/const WORLD_CRISIS_EVENTS=(\[[\s\S]*?\]);/);
if (!eventMatch) throw new Error('Catálogo de crises não encontrado ou inválido.');
const events = JSON.parse(eventMatch[1]);
const eventIds = events.map(event => event.id);
if (new Set(eventIds).size !== eventIds.length) throw new Error('Há IDs duplicados no catálogo de crises.');
for (let i = 1; i < events.length; i++) { const previous = events[i - 1], current = events[i]; if (current.year < previous.year || (current.year === previous.year && current.month < previous.month)) throw new Error('A linha do tempo de crises não está em ordem cronológica.'); }
if (events.length < 20) throw new Error('A linha do tempo histórica está incompleta.');
for (const event of events) {
  if (!event.id || !Number.isInteger(event.year) || !Number.isInteger(event.month) || event.month < 1 || event.month > 12 || !event.title || !event.detail) {
    throw new Error('Evento histórico com campos inválidos: ' + JSON.stringify(event));
  }
}
if (!html.includes('@media(max-width:700px)') || !html.includes('preferCanvas:true')) throw new Error('Ajustes de responsividade/desempenho ausentes.');
if (!html.includes('api.worldbank.org') || !html.includes('imf.org/external/datamapper')) throw new Error('Fontes de indicadores não encontradas.');
console.log('Verificação concluída: sintaxe JavaScript, IDs, botões, campanhas independentes, retomada de salvamentos, autosave, crises históricas, fontes e responsividade.');
