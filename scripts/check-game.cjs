const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)].map(m => m[1]).filter(s => s.trim());
if (!scripts.length) throw new Error('Nenhum script inline encontrado.');
scripts.forEach((source, index) => new vm.Script(source, { filename: 'index.html:inline-' + index }));
const ids = [...html.matchAll(/\\bid=["']([^"']+)["']/g)].map(m => m[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
if (duplicates.length) throw new Error('IDs HTML duplicados: ' + [...new Set(duplicates)].join(', '));
const idSet = new Set(ids);
const refs = [...html.matchAll(/\\$\\(\\s*["']([^"']+)["']\\s*\\)/g)].map(m => m[1]);
const missing = [...new Set(refs.filter(id => !idSet.has(id)))];
if (missing.length) throw new Error('IDs usados no JavaScript mas ausentes no HTML: ' + missing.join(', '));
for (const feature of ['sanitizeCampaignState','normalizeOrder','loadCountry','loadImfFallback','nextMonth','setArea']) {
  if (!html.includes('function ' + feature + '(')) throw new Error('Função essencial ausente: ' + feature);
}
if (!html.includes('data-area="overview"')) throw new Error('Navegação não possui retorno à visão geral.');
console.log('Verificação concluída: JavaScript válido, IDs únicos, referências DOM existentes e funções essenciais presentes.');
