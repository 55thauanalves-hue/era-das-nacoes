const fs = require('node:fs');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync('index.html', 'utf8');
const values = {
  'SP.POP.TOTL': 200000000,
  'NY.GDP.MKTP.CD': 2000000000000,
  'NY.GDP.PCAP.CD': 10000,
  'NY.GDP.MKTP.KD.ZG': 2,
  'FP.CPI.TOTL.ZG': 4,
  'SL.UEM.TOTL.ZS': 7,
  'SP.DYN.LE00.IN': 75,
  'IT.NET.USER.ZS': 80,
  'EG.ELC.ACCS.ZS': 99,
  'MS.MIL.XPND.GD.ZS': 1.5,
  'NE.EXP.GNFS.ZS': 20,
  'EG.FEC.RNEW.ZS': 30
};
const countries = [
  { id: 'BRA', iso2Code: 'BR', name: 'Brazil', capitalCity: 'Brasilia', region: { value: 'Latin America & Caribbean' }, incomeLevel: { value: 'Upper middle income' } },
  { id: 'USA', iso2Code: 'US', name: 'United States', capitalCity: 'Washington D.C.', region: { value: 'North America' }, incomeLevel: { value: 'High income' } }
];
const dom = new JSDOM(html, {
  url: 'https://era-das-nacoes.test/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  beforeParse(window) {
    window.scrollTo = () => {};
    window.fetch = async (url) => {
      const address = String(url);
      if (address.includes('/country?')) return { ok: true, json: async () => [null, countries] };
      const match = address.match(/indicator\/([^?]+)/);
      const indicators = match ? decodeURIComponent(match[1]).split(';') : ['SP.POP.TOTL'];
      const rows = indicators.map(indicator => ({ value: values[indicator] ?? 1, date: '2024', indicator: { id: indicator }, countryiso3code: 'BRA' }));
      return { ok: true, json: async () => [null, rows] };
    };
  }
});
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

(async () => {
  await wait(80);
  const w = dom.window, d = w.document;
  assert(d.getElementById('setupScreen').hidden === false, 'Tela inicial não abriu.');
  d.getElementById('setupCountry').value = 'BRA';
  d.getElementById('setupYear').value = '2026';
  d.getElementById('beginCampaign').click();
  await wait(30);
  assert(d.getElementById('setupScreen').hidden === true, 'Nova campanha não iniciou.');
  assert(d.getElementById('campaignStatus').textContent.includes('Brasil'), 'País da campanha não foi selecionado.');
  assert(d.getElementById('countryInfo').closest('#moduleWorkspace'), 'Painel de informações do país não está visível na visão geral.');
  d.getElementById('suggestAction').click();
  assert(d.getElementById('order').value.length > 20, 'Sugestão não foi inserida automaticamente na caixa de ordens.');
  assert(!d.getElementById('insertSuggestion'), 'Botão intermediário de inserir sugestão ainda existe.');
  d.getElementById('order').value = '';
  d.getElementById('order').value = 'Ampliar escolas técnicas e hospitais regionais';
  d.getElementById('sendOrder').click();
  assert(d.getElementById('projectList').textContent.includes('Educação'), 'Ordem não criou projeto de educação.');
  assert(d.getElementById('projectList').textContent.includes('Saúde pública'), 'Ordem não criou projeto de saúde.');
  d.getElementById('nextMonth').click();
  assert(d.getElementById('date').textContent.includes('fev 2026'), 'Calendário não avançou corretamente.');
  const firstSave = Object.keys(w.localStorage).find(key => key.startsWith('eraNation_campaign_'));
  assert(firstSave, 'Primeira campanha não foi salva.');
  const firstData = JSON.parse(w.localStorage.getItem(firstSave));
  assert(firstData.month === 2 && firstData.campaignId, 'Salvamento da campanha não preservou data e identificador.');

  d.getElementById('newCampaignButton').click();
  assert(d.getElementById('setupScreen').hidden === false, 'Tela de nova campanha não abriu.');
  d.getElementById('setupCountry').value = 'BRA';
  d.getElementById('setupYear').value = '2026';
  d.getElementById('beginCampaign').click();
  await wait(25);
  const saves = Object.keys(w.localStorage).filter(key => key.startsWith('eraNation_campaign_'));
  assert(saves.length >= 2, 'Uma nova campanha com o mesmo país e ano sobrescreveu a anterior.');
  assert(d.getElementById('projectList').textContent.includes('Nenhum projeto iniciado'), 'Nova campanha herdou projetos da campanha anterior.');

  d.getElementById('newCampaignButton').click();
  const oldKey = saves.find(key => key === firstSave);
  d.getElementById('savedCampaignSelect').value = oldKey;
  d.getElementById('resumeCampaignButton').click();
  await wait(25);
  assert(d.getElementById('date').textContent.includes('fev 2026'), 'Retomada não restaurou o mês salvo.');
  assert(d.getElementById('projectList').textContent.includes('Educação'), 'Retomada não restaurou projetos.');
  d.getElementById('researchButton').click();
  d.getElementById('advanceSixMonths').click();
  assert(d.getElementById('researchProgress').style.width === '60%', 'Pesquisa não avançou seis meses de uma só vez.');

  d.getElementById('newCampaignButton').click();
  d.getElementById('setupCountry').value = 'BRA';
  d.getElementById('setupYear').value = '1914';
  d.getElementById('beginCampaign').click();
  for (let i = 0; i < 6; i++) d.getElementById('nextMonth').click();
  assert(d.getElementById('crisisList').textContent.includes('Primeira Guerra Mundial'), 'Crise histórica não foi acionada no mês correto.');
  await wait(120); // Aguarda as consultas simuladas terminarem antes de fechar o DOM.

  dom.window.close();
  console.log('Smoke test aprovado: nova campanha, ordens multissetoriais, avanço mensal, salvamentos independentes, retomada e crise histórica.');
})().catch(error => { console.error(error); dom.window.close(); process.exitCode = 1; });
