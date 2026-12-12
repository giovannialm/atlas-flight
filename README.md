# Atlas Flight

Planejador de voo para simuladores no Windows. Uso exclusivo em simulação e estudo.

## Versão 1.5.0

- Índice de 136 aeroportos com ADC pública no AISWEB e abertura pelo painel de solo.
- Geometria local de 135 aeroportos com detalhes disponíveis no OpenStreetMap.
- Pavimento contínuo nas junções das taxiways, seleção por referência e rótulos com largura calculada pelo texto.
- Abertura com logo e barra de carregamento.

## Executar no Windows x64

Use Python 3, Node.js 24 e o pacote oficial Electron 45.7.0 win32-x64. Extraia o Electron na pasta runtime e renomeie electron.exe para AtlasFlight.exe. Execute os comandos na raiz do projeto em PowerShell.

~~~powershell
python preparar.py
npm ci --ignore-scripts --prefix runtime/resources/app
./runtime/AtlasFlight.exe
~~~

Para o instalador, com NSIS Unicode no PATH, crie a pasta outputs no diretório pai, rode python manifest.py e depois makensis /V2 r15.nsi.

## Dados

Consulte o [guia](Guia.md) para fontes, licenças, limitações e conexões. Os dados de solo surfaceData em airfields.js são derivados de [© colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright) sob ODbL 1.0. A consulta adc.cjs gera a lista de códigos com cartas públicas no [AISWEB](https://aisweb.decea.mil.br/?i=cartas). Os PDFs são consultados sob demanda. Os dados podem estar incompletos ou desatualizados. Não use para operação real.
