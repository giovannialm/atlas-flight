<p align="center" id="atlas-flight">
  <img src="docs/images/atlas-flight.svg" alt="Atlas Flight — Planejamento de voo para simuladores" width="100%">
</p>

<p align="center">
  <a href="https://github.com/giovannialm/atlas-flight/releases/latest"><strong>Baixar para Windows x64</strong></a>
  &nbsp; · &nbsp; <a href="#primeiro-voo">Primeiro voo</a>
  &nbsp; · &nbsp; <a href="Guia.md">Guia de uso</a>
  &nbsp; · &nbsp; <a href="https://github.com/giovannialm/atlas-flight/releases">Versões</a>
  &nbsp; · &nbsp; <a href="https://github.com/giovannialm/atlas-flight/issues">Suporte</a>
</p>

**Atlas Flight** é um aplicativo independente para planejar voos de simulação no Windows. Escolha as pistas, monte a rota por aerovias e consulte as cartas públicas do aeroporto sem sair do mapa. A interface é em português e o planejamento local dispensa uma conta Atlas.

[![Plano SBGR–SBRJ no Atlas Flight, com a saída EKOPO 1A, a chegada ASALU 1B e os fixos sobre a carta noturna](docs/images/voo.png)](docs/images/voo.png)

*Guarulhos → Santos Dumont na versão 1.5.0. A faixa superior acompanha os pontos do plano, da pista de partida até a aproximação.*

> [!WARNING]
> **Uso exclusivo em simulação e estudo.** As rotas são esquemáticas. Cartas, pistas e dados de solo podem estar incompletos ou desatualizados. Não use o Atlas para navegação ou operações reais.

## Atlas Flight 2.1.0

## Cartas por localidade

Na aba **Cartas**, filtre as localidades por tipo e escolha o código ICAO. O índice público do [AISWEB](https://aisweb.decea.mil.br/?i=cartas) inclui 222 localidades. Os totais se sobrepõem porque uma localidade pode oferecer várias categorias.

| Tipo | Localidades | Cartas |
| --- | ---: | ---: |
| Aproximação (IAC) | 177 | 692 |
| Saída (SID) | 140 | 484 |
| Chegada (STAR) | 35 | 130 |
| Aproximação visual (VAC) | 116 | 125 |
| Aeródromo (ADC) | 136 | 136 |
| Estacionamento (PDC) | 73 | 114 |

O índice fica disponível localmente. A primeira abertura do PDF exige conexão com o AISWEB. A existência da carta não garante um traçado automático, uma pista georreferenciada ou um mapa de táxi. As aproximações sem pista associada podem ser consultadas como documentos. Os detalhes de solo permanecem independentes, com 135 localidades incluídas e consulta complementar ao OpenStreetMap.

O indicador AIRAC Geo acompanha a base pública de fixos e aerovias. Verifique a revisão de cada carta separadamente. O aplicativo pode consultar procedimentos de uma instalação local do X-Plane. Os arquivos do simulador não acompanham o instalador. **Uso exclusivo em simulação.**

Das 692 cartas IAC, 684 têm uma pista associada no seletor e oito abrem como documento. No teste sem o X-Plane, 275 apresentaram pelo menos um fixo na primeira pista compatível. Essa contagem não comprova o traçado integral.

Esta versão reúne o planejamento de voo, as cartas e o acompanhamento do simulador no novo mapa do Atlas para Windows x64.

- Mapa WebGL com alternativa 2D, estilos de mapa e barra da rota.
- Planejamento com SimBrief, aerovias, SID, STAR e aproximações. Perfil vertical com estimativas de TOC e TOD e indicação de restrições disponíveis.
- Leitura opcional dos arquivos locais do X-Plane. Representação de arcos, esperas, vetores e descontinuidades.
- Mapa de solo, seleção de posições, planejamento de táxi e acompanhamento da aeronave.
- Cartas do AISWEB e da FAA, abas, favoritos, cópias offline, anotações e sobreposição de cartas compatíveis.
- Meteorologia por aeroporto, animação de radar, SIGMET e G-AIRMET dos EUA.
- Telemetria, registro e reprodução local de trajetórias. Central de configurações, atalhos, tela cheia e seleção de monitor.

![Perfil vertical e planejamento](docs/images/perfil-20.png)

## Instalação

1. Abra a [versão mais recente](https://github.com/giovannialm/atlas-flight/releases/latest) e localize **Assets**.
2. Baixe o instalador com nome `Atlas-Flight-Setup-…-x64.exe`. Os arquivos *Source code* são destinados a desenvolvedores.
3. Feche o Atlas, execute o instalador e abra **Atlas Flight** pelo menu Iniciar.

O instalador inclui os componentes necessários. Você não precisa instalar Python ou Node.js para usar o aplicativo. A versão 2.1.0 não possui assinatura digital. Consulte as [notas da versão](https://github.com/giovannialm/atlas-flight/releases/tag/v2.1.0) para conferir o SHA-256 do instalador.

<details>
<summary>Como conferir o arquivo no PowerShell</summary>

Abra o PowerShell na pasta em que salvou o instalador e execute o comando abaixo para a versão 2.1.0.

~~~powershell
Get-FileHash -Algorithm SHA256 -LiteralPath ".\Atlas-Flight-Setup-2.1.0-x64.exe"
~~~

Compare o valor de `Hash` com o SHA-256 publicado na mesma versão. Se houver diferença, descarte o arquivo. Essa conferência verifica a integridade do download e não substitui a assinatura digital.

</details>

## Primeiro voo

Experimente a rota da imagem de abertura. Na aba **Voo**, use **Trocar** para pesquisar cada aeroporto. Escolha primeiro a pista para filtrar os procedimentos disponíveis.

| Etapa | Aeroporto | Pista | Procedimento |
| --- | --- | --- | --- |
| Partida | Guarulhos · `SBGR` | `10L` | Saída (SID) · EKOPO 1A |
| Chegada | Santos Dumont · `SBRJ` | `02R` | Chegada (STAR) · ASALU 1B |
| Aproximação | Santos Dumont · `SBRJ` | `02R` | Carta de aproximação (IAC) · RNP A |

- **Explorar a rota** — Clique em um fixo da faixa superior para localizá-lo. Use o lápis para editar a sequência.
- **Consultar o procedimento** — Abra o ícone de livro ao lado da seleção. Alguns procedimentos têm apenas um fixo de referência ou uma carta associada.
- **Guardar o voo** — Em **Editar e salvar plano**, salve uma cópia local. Use **Exportar plano** para levar o JSON a outro computador.

As opções refletem o catálogo incluído na versão 1.5.0. Uma atualização do índice do AISWEB pode alterar os nomes disponíveis.

## Conheça o mapa

### Pistas e taxiways

Aproxime o mapa ou clique em um aeroporto e escolha **Mapa de solo**. Selecione uma taxiway para destacar os trechos com a mesma identificação. O botão **Enquadrar** ajusta a câmera para mostrar toda a seleção.

[![Taxiway B destacada em turquesa entre os pátios e as pistas de Guarulhos](docs/images/solo.png)](docs/images/solo.png)

*Taxiway B em SBGR. Os trechos em turquesa pertencem à seleção. As linhas amarelas indicam os eixos das taxiways.*

| Cobertura no Brasil · versão 1.5.0 | Aeroportos |
| --- | ---: |
| Índice com carta de aeródromo (ADC) pública | 136 |
| Detalhes de solo incluídos no aplicativo | 135 |
| Taxiways mapeadas na base incluída | 134 |

A carta oficial e o desenho interativo têm origens diferentes. **Abrir ADC** consulta o PDF no AISWEB. As geometrias interativas vêm do OpenStreetMap e variam conforme a cobertura local.

### Mapas e cartas

| Seis estilos de mapa | Biblioteca de cartas |
| :--- | :--- |
| [![Seletor de estilos com carta clara, carta noturna, relevo, só rota, ruas e satélite](docs/images/mapas.png)](docs/images/mapas.png) | [![Biblioteca de cartas de Guarulhos com filtros por tipo e pista ao lado do mapa de relevo](docs/images/cartas.png)](docs/images/cartas.png) |
| Alterne a base sem perder o plano. Combine as cartas com as camadas IFR de alta ou baixa altitude. | Filtre por tipo e pista, abra PDFs no leitor integrado e fixe cartas para consultá-las durante o voo. |

Clique em qualquer captura para ver os detalhes em tamanho original.

## O que funciona sem internet

| Recurso | Disponibilidade |
| --- | --- |
| Pesquisa de aeroportos, edição de rotas, planos salvos e anotações | Local |
| Carta clara, carta noturna, relevo e modo Só rota | Local |
| Aerovias brasileiras e diagramas de solo já incluídos | Local |
| PDFs e imagens abertos do computador | Local |
| Ruas, satélite, atualização de cartas e novos dados de solo | Internet |
| SimBrief, meteorologia e tráfego VATSIM ou IVAO | Internet e disponibilidade dos serviços |

O mapa de satélite usa o mosaico histórico Blue Marble da NASA. A imagem não representa as condições atuais do aeroporto.

## Integrações

- **SimBrief** — Gere seu voo no serviço e informe o Pilot ID em **Ferramentas** para importar o último plano. O identificador é enviado ao SimBrief durante a consulta.
- **Microsoft Flight Simulator** — Abra um voo e escolha o simulador na aba **Simulador**. A conexão usa SimConnect.
- **X-Plane 12.1.1 ou posterior** — O Atlas consulta a Web API local na porta `8086`. Para carregar outra base de navegação na sessão, selecione juntos `earth_fix.dat` e `earth_awy.dat` compatíveis.
- **Tempo e tráfego** — Consulte METAR, TAF, ventos e redes de tráfego virtual. Verifique o horário dos dados e a disponibilidade de cada fonte.

As conexões com simuladores ainda precisam de validação em sessões completas de voo. O [guia de uso](Guia.md) detalha os formatos, as fontes e as limitações conhecidas.

## Desenvolvimento

<details>
<summary><strong>Executar o projeto no Windows x64</strong></summary>

Use Git, Python 3, Node.js 24 e o [Electron 45.7.0 para Windows x64](https://github.com/electron/electron/releases/tag/v45.7.0). Os comandos abaixo usam a estrutura da branch `main`.

~~~powershell
git clone https://github.com/giovannialm/atlas-flight.git
Set-Location atlas-flight
~~~

Extraia o conteúdo de `electron-v45.7.0-win32-x64.zip` na pasta `runtime`, de modo que `runtime\electron.exe` exista. Na raiz do projeto, execute uma vez a renomeação e depois prepare o aplicativo.

~~~powershell
Rename-Item -LiteralPath ".\runtime\electron.exe" -NewName "AtlasFlight.exe"
python preparar.py
npm ci --ignore-scripts --prefix runtime/resources/app
.\runtime\AtlasFlight.exe
~~~

Edite os arquivos na raiz e repita `python preparar.py` antes de testar alterações. O script copia os fontes e extrai as fontes tipográficas e o relevo de `assets.zip` para `runtime/resources/app`.

</details>

<details>
<summary><strong>Compilar o instalador</strong></summary>

Com o ambiente preparado e o NSIS Unicode disponível no PATH, execute na raiz do projeto.

~~~powershell
New-Item -ItemType Directory -Force -Path ..\outputs
python manifest.py
makensis /V2 r21.nsi
~~~

O instalador será criado em `..\outputs`. As tags históricas têm estruturas próprias. Ao trabalhar com uma delas, consulte as instruções incluídas naquela versão.

</details>

<details>
<summary><strong>Onde encontrar cada componente</strong></summary>

| Arquivo | Função |
| --- | --- |
| [index.html](index.html) e [atlas.js](atlas.js) | Interface, planejamento e interações com o mapa |
| [main.cjs](main.cjs) e [preload.cjs](preload.cjs) | Janela do Electron, acesso ao banco e comunicação com serviços |
| [charts.cjs](charts.cjs) e [surface.cjs](surface.cjs) | Consulta de cartas e dados de solo |
| [airfields.js](airfields.js) e [ifr.js](ifr.js) | Dados aeroportuários e aerovias incluídas |
| [preparar.py](preparar.py), [manifest.py](manifest.py) e [r21.nsi](r21.nsi) | Preparação dos arquivos e empacotamento para Windows |

</details>

## Suporte e contribuições

Encontrou um problema? Consulte as [issues abertas](https://github.com/giovannialm/atlas-flight/issues) e, se necessário, [abra um relato](https://github.com/giovannialm/atlas-flight/issues/new). Inclua a versão do Atlas e do Windows, o aeroporto ou rota de exemplo, os passos para reproduzir o problema e o resultado esperado.

Para falhas no mapa, informe também o estilo e a camada selecionados. Remova nomes, identificadores de conta e dados pessoais das capturas e dos planos antes de compartilhá-los.

## Fontes e créditos

Os dados aeronáuticos brasileiros incluem informações do [AISWEB](https://aisweb.decea.mil.br/) e do [GeoAISWEB](https://geoaisweb.decea.mil.br/). A base de solo em `airfields.js` contém dados de [© colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright) sob [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

O Atlas usa [Electron](https://www.electronjs.org/), [Leaflet](https://leafletjs.com/) e [PDF.js](https://mozilla.github.io/pdf.js/). Consulte a [licença do PDF.js](PDFjs-LICENSE.txt) e a [lista de fontes e serviços](Guia.md#fontes) para os respectivos créditos.

<p align="center"><a href="https://github.com/giovannialm/atlas-flight/releases">Todas as versões</a> &nbsp; · &nbsp; <a href="#atlas-flight">Voltar ao início ↑</a></p>
