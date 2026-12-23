# PortoSim

Mapa isométrico interativo do Porto de Paranaguá e da cidade: caminhões, trens, Pátio de Triagem, acessos da Faixa e Moegão.

Abra `index.html` no navegador. Não precisa instalar nada nem rodar servidor.

## Estrutura

- `index.html`, `css/estilo.css`: página e estilo
- `js/mundo.js`: desenho da cidade e do porto (three.js)
- `js/simulacao.js`: caminhões, trens e passagens em nível; as premissas ficam no início do arquivo
- `js/app.js`: câmera, painel, cenários e roteiro
- `dados/cidade.js`: dados geográficos já preparados
- `ferramentas/preparar.mjs`: gera `dados/cidade.js` a partir do OpenStreetMap e das edificações da Microsoft

## Dados e licenças

- Mapa: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright), licença [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)
- Edificações: [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), licença ODbL 1.0
- `dados/cidade.js` é uma base derivada dessas duas e segue a mesma ODbL 1.0
- [three.js](https://threejs.org), licença MIT

As fontes dos números estão no painel da página. Alguns traçados e premissas são interpretação dos autores e estão avisados na própria página.
