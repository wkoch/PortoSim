# PortoSim

Mapa isométrico interativo do Porto de Paranaguá e da cidade: caminhões, trens, Pátio de Triagem, acessos da Faixa e Moegão.

Abra `index.html` no navegador. Não precisa instalar nada nem rodar servidor.

## Estrutura

- `index.html`, `css/estilo.css`: página e estilo
- `js/mundo.js`: desenho da cidade (three.js)
- `js/porto.js`: muros, portões, pátios, Silão, Moegão, Pátio de Triagem e a camada de áreas
- `js/marcos.js`: pontos de referência da cidade (santuário, igrejas, estação, rodoviária, mercados, estádio e outros) e o detalhe de rua do Rocio e do Centro
- `js/lugares.js`: hospitais, Instituto de Educação, praças, comércio grande, Aeroparque e aeroporto
- `js/ceu.js`: posição do sol e da lua, relógio, clima sorteado e iluminação noturna
- `js/simulacao.js`: caminhões, trens e passagens em nível; as premissas ficam no início do arquivo
- `js/operacao.js`: cais em movimento, com atracação, carregadores de grãos, guindastes de fertilizante e contêineres do TCP; as premissas ficam no início do arquivo
- `js/app.js`: câmera, painel, cenários e roteiro
- `dados/cidade.js`: ruas, trilhos e edificações já preparados
- `dados/porto.js`: poligonal, contornos das áreas, muros, portões, torres do Moegão e passagens em nível
- `dados/areas.js`: arrendatário, contrato, prazo e perfil de cada área, editado à mão
- `ferramentas/preparar.mjs`: gera `dados/cidade.js` a partir do OpenStreetMap e das edificações da Microsoft
- `ferramentas/ruas.mjs`: apara, move ou retira de `dados/cidade.js` as edificações que invadem o leito das ruas; rode depois de `preparar.mjs`
- `ferramentas/porto.py`: gera `dados/porto.js` a partir do KML da poligonal e das coordenadas lidas nas figuras do PDZ

## Norte, sol e clima

- O mapa usa leste e norte em metros a partir de latitude e longitude, então o eixo vertical é o norte verdadeiro. O desvio medido contra o elipsoide WGS84 fica abaixo de 0,03° em toda a maquete
- A posição do sol vem da data e da hora em Paranaguá (25,51° S, 48,52° O, UTC-3), pelas fórmulas de Meeus. As sombras usam essa direção
- O clima é sorteado e serve só de ilustração. Posição, cor e alcance dos postes e janelas acesas também são ilustrativos

## Dados e licenças

- Mapa: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright), licença [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)
- Edificações: [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), licença ODbL 1.0
- `dados/cidade.js` é uma base derivada dessas duas e segue a mesma ODbL 1.0
- `dados/porto.js` e `dados/areas.js`: lidos de documentos públicos da Portos do Paraná, o [PDZ de Paranaguá](https://www.portosdoparana.pr.gov.br/sites/portos/files/documento/2025-01/pdz_paranagua_alteracao_outubro_24.pdf) (figuras 7, 33, 35, 40, 41 e 49), a [poligonal da Portaria 65/2023](https://www.portosdoparana.pr.gov.br/sites/portos/files/documento/2023-07/2023_paranagua.zip) e os [contratos de arrendamento](https://www.portosdoparana.pr.gov.br/Pagina/Contratos-de-Arrendamentos). Os contornos têm erro de alguns metros e não servem para medir ou decidir sobre limites
- Palácios Taguaré, Dom Pedro II e Osiris, Edifício Alfredo Jorge Budant, Portões 3, 4 e 5, Silão, Pátio de Triagem e ramos do Moegão: medidas externas e posições lidas em plantas e levantamentos da Portos do Paraná (2013 a 2026). Os arquivos originais e as plantas internas não fazem parte deste repositório
- Marcos da cidade (`js/marcos.js` e `js/lugares.js`): formas e medidas aproximadas, lidas em vista de satélite e em fotos públicas, como as do guia [Viagens e Caminhos](https://www.viagensecaminhos.com/paranagua-pr/). Alguns só têm a vista de cima como referência, e isso está avisado na ficha de cada um. Muros, quintais, carros parados e fiação do Rocio e do Centro são ilustrativos
- Operação do cais: navios, cargas e horários são ilustrativos e não seguem a escala real. A estadia dos graneleiros foi encurtada
- Google Maps e Street View: só referência visual para a arquitetura. Nenhuma imagem ou dado do Google está neste repositório; a página apenas abre links para lá
- [three.js](https://threejs.org), licença MIT

As fontes dos números estão no painel da página. Alguns traçados e premissas são interpretação dos autores e estão avisados na própria página.
