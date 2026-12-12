# Atlas Flight 1.5 para Windows x64

Aplicativo independente para simulação e estudo. Não use para navegação real. Esta versão não valida obstáculos, combustível, mínimos, altitudes, autorizações, restrições ou vigência das cartas.

## Instalação

Execute Atlas-Flight-Setup-1.5.0-x64.exe. O instalador é local e não tem certificado de assinatura digital. A instalação padrão usa a pasta Programs do perfil do usuário, com atalhos no menu Iniciar e na área de trabalho. Não exige Node, Python ou conta Atlas. Para remover, use Aplicativos instalados no Windows. A desinstalação mantém os dados do perfil.

## Mapas e movimento

Em Voo, clique no estilo atual ao lado de Camadas. Carta clara, Carta noturna, Relevo e Só rota funcionam offline. Só rota oculta as referências IFR sem apagar a seleção. As outras bases permitem combinar as camadas de alta e baixa com o estilo escolhido. A roda aproxima o ponto sob o cursor. Marque Reduzir movimento no seletor para transições imediatas.

Relevo usa [Natural Earth](https://www.naturalearthdata.com/) em escala regional. Satélite usa o mosaico histórico Blue Marble da [NASA GIBS](https://worldview.earthdata.nasa.gov/). Ambos perdem detalhe em grandes ampliações. Ruas usa [© colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright). Ruas e Satélite consultam os servidores externos para a área visível.

## Mapa de solo

Clique no aeroporto e em Mapa de solo ou aproxime até o nível 13. A camada acompanha o aeroporto cadastrado mais próximo do centro em até 7,2 km. Amplie até 19. Selecione uma pista, taxiway, pátio, terminal ou hangar. Enquadrar mostra todos os trechos de pista ou taxiway com a mesma referência na área. Trechos sem identificação são individuais. Clique em × para limpar.

O índice contém 136 aeroportos com ADC pública no AISWEB. Use Abrir ADC no painel de solo para consultar o PDF pela internet. 135 aeroportos têm detalhes locais do OpenStreetMap. A cobertura varia e as geometrias não são extraídas dos PDFs. Para os demais aeroportos o app envia as coordenadas da área ao Overpass ao aproximar, guardando o resultado local por 30 dias. O serviço pode demorar ou falhar. Há eixos de pistas locais para 4.511 aeroportos. Larguras sem dados são ilustrativas. A cobertura e os nomes variam. Não use para táxi ou navegação real.

Dados de solo © [colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright), disponíveis sob [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). A base derivada surfaceData está em resources/app/airfields.js. A ordem dos campos é tipo, identificação, largura, coordenadas, ID, superfície e indicador de área.

## Primeiro voo

1. Em Voo, use Trocar e pesquise um aeroporto de origem ou destino. Escolha a cabeceira para ampliar o mapa. A pista ativa é azul na partida e lilás na chegada. Pistas vizinhas ficam em cinza. O botão de enquadrar ao lado da pista repete a aproximação. O botão no canto superior direito do mapa mostra a rota inteira.
2. Selecione SID na origem e STAR e IAC no destino. Os seletores usam as pistas indicadas nos títulos das cartas. Atualizar procedimentos consulta o AISWEB. Uma troca de pista preserva apenas as opções compatíveis. O livro abre a carta no leitor.
3. Experimente SBGR 10L, EKOPO 1A, SBRJ 02R, ASALU 1B e RNP A. As linhas coloridas são esquemáticas e usam fixos selecionados das cartas. O mapa não reproduz instruções de voo, curvas, vetores, altitudes, arremetidas ou todas as transições. Conexões entre fases podem ser diretas. Fixos da carta indica uma sequência parcial cadastrada para determinados procedimentos de SBGR, SBSP e SBRJ. Apenas fixo de referência usa o ponto identificado no nome. Somente carta não cria pernas de procedimento. Consulte o PDF.
4. A faixa rolável usa verde para aeroportos, azul para pistas, rosa para saídas, lilás para chegadas, laranja para aproximações, amarelo para radioauxílios e azul claro para fixos. Clique em um ponto para localizá-lo. Use o lápis para editar a sequência completa. Também é possível digitar uma aerovia entre fixos, por exemplo SBSP NIBRU UZ171 KEVUN SBRJ. Modificar os pontos de um procedimento converte o trecho em manual. Em Editar e salvar plano é possível editar somente o trecho central, salvar ou importar JSON. O formato PLN continua experimental, com trechos diretos e sem restrições.
5. A base IFR do GeoAISWEB é de 26/11/2026. Calcular por aerovias substitui pontos intermediários e busca uma ligação entre os fixos de referência da saída e chegada. Salve seu voo antes de substituir uma rota manual. Selecione Mapa base para ocultar aerovias.
6. Em Cartas, use Pistas e frequências ou atualize o índice público do aeroporto. A opção Vincular ao voo usa a pista selecionada na aba Voo quando compatível.
7. Em Cartas, clique no título público para abrir no leitor interno ou use Abrir PDF ou imagem para documentos locais. Zoom, arrastar, ajustar à largura, girar, PageUp e PageDown controlam a visualização. Esc volta ao mapa. Use Desenhar e depois Concluir. As marcas dos PDFs ficam no perfil local por documento e página. Desfazer remove o último traço. Os arquivos locais são reabertos manualmente em uma nova sessão. Links fixados não armazenam cópias das cartas. A sobreposição de imagens é apenas visual, sem georreferenciamento.

## Dados e conexões

- Mapa, pesquisa, notas e planejamento direto funcionam offline. A base global simplificada tem 8.553 aeroportos e 11.008 radioauxílios. Não representa cobertura aeronáutica completa. Geografia e aeroportos ficam no pacote, com dados tabulares em geografia.db. Notas, voos, traços e preferências ficam no perfil local, em atlas.db e no armazenamento do aplicativo.
- Para substituir os dados brasileiros durante a sessão, importe juntos earth_fix.dat e earth_awy.dat no formato X-Plane 1100, obtidos legitimamente. A importação é por sessão. O cálculo usa conexões resolvidas e direção dos segmentos, aproxima aeroportos dos fixos a até 150 km e ignora restrições verticais. Não substitui planejamento IFR. Não há AIRAC automático.
- Tempo consulta METAR, TAF e SIGMET no Aviation Weather Center, ventos no Open-Meteo e radar no RainViewer. Tráfego consulta VATSIM ou IVAO a cada minuto enquanto ativado. Os dados podem estar incompletos ou atrasados. A lista ATC mostra até 150 correspondências. Use o filtro.
- SimBrief é opcional. Gere um plano no serviço e informe o Pilot ID em Ferramentas. A consulta envia esse identificador ao SimBrief. Outros serviços recebem os parâmetros necessários à consulta, como aeroporto ou coordenadas. O Atlas funciona sem cadastro próprio.
- Para Microsoft Flight Simulator, abra um voo e selecione Simulador e Microsoft Flight Simulator. O cliente node-simconnect usa SimConnect e pode seguir a configuração SimConnect.cfg existente. Para X-Plane 12.1.1 ou superior, use a Web API local na porta 8086. O aplicativo apenas lê posição, rumo, altitude e velocidade. Refaça a conexão se o simulador for reiniciado.
- As conexões não foram testadas em voo real de simulador. O teste de X-Plane usou uma API local simulada. A janela instalada no Windows e a abertura de SID foram verificadas. O instalador não incorpora plugins de aviônicos, painel dentro do simulador, ATC por voz, cobertura de setores, sincronização em nuvem, procedimentos automáticos ou bases proprietárias.

## Fontes

Natural Earth — https://www.naturalearthdata.com/
OurAirports — https://ourairports.com/data/
AISWEB / DECEA — https://aisweb.decea.mil.br/
Aviation Weather Center — https://aviationweather.gov/data/api/
Open-Meteo — https://open-meteo.com/ (CC BY 4.0, valores de previsão apresentados em nós e graus)
RainViewer — https://www.rainviewer.com/api.html
VATSIM — https://vatsim.net/
IVAO — https://www.ivao.aero/
SimBrief — https://www.simbrief.com/
X-Plane — https://developer.x-plane.com/article/x-plane-web-api/
SimConnect — https://docs.flightsimulator.com/html/Programming_Tools/SimConnect/SimConnect_SDK.htm
Leaflet, Electron e node-simconnect mantêm suas licenças no pacote.

GeoAISWEB — https://geoaisweb.decea.mil.br/ (ICA:vw_aerovia_alta_v2, ICA:vw_aerovia_baixa_v2, ICA:waypoint_aisweb)
Mozilla PDF.js 6.5.438 — https://mozilla.github.io/pdf.js/ (Apache 2.0, licença incluída no aplicativo)

