# Atlas Flight 1.0 para Windows x64

Aplicativo independente para simulação e estudo. Não use para navegação real. Esta versão não valida obstáculos, combustível, mínimos, altitudes, autorizações, restrições ou vigência das cartas.

## Instalação

Execute Atlas-Flight-Setup-1.1.0-x64.exe. O instalador é local e não tem certificado de assinatura digital. A instalação padrão usa a pasta Programs do perfil do usuário, com atalhos no menu Iniciar e na área de trabalho. Não exige Node, Python ou conta Atlas. Para remover, use Aplicativos instalados no Windows. A desinstalação mantém os dados do perfil.

## Primeiro voo

1. Abra Voo. A rota de exemplo liga Guarulhos a Santos Dumont. Selecione um aeroporto pela busca ou pelo mapa e escolha origem, escala ou destino.
2. Em Rota por texto, experimente SBGR SBBR SBRJ e pressione Aplicar. Você também pode inserir coordenadas decimais como -23.1,-46.2. Ajuste a velocidade em nós. O tempo é estimado sem vento. A animação inferior é uma prévia, separada da telemetria.
3. Salvar voo guarda os últimos 40 planos em Ferramentas. Exportar plano gera JSON. A importação usa o formato do Atlas Flight. O formato PLN experimental contém trechos diretos e altitude zero. Revise o plano no simulador.
4. Em Cartas, use Pistas e frequências para ver as informações disponíveis. A seleção de cabeceira é uma preferência visual. As estrelas fixam links. Os 619 registros de 20 aeroportos brasileiros são títulos de uma consulta ao AISWEB, não cópias dos documentos. O título busca o PDF público no portal. O botão Consultar no AISWEB abre a ficha externa. Confirme sempre a publicação no portal.
5. Use IFR · Alta ou IFR · Baixa no mapa. A base brasileira contém 3.043 trechos superiores e 936 inferiores, emenda de 26/11/2026 do GeoAISWEB. Aproxime para ver fixos e níveis. Clique no triângulo de um fixo ou pesquise seu código. Em Voo, Calcular por aerovias substitui os pontos intermediários da rota. Salve o plano antes de recalcular se quiser conservar as escalas.
6. Em Voo, SID abre as saídas da origem. STAR e IAC abrem chegadas e aproximações do destino. Filtre por cabeceira ou pesquise por nome. Se o índice local estiver desatualizado, use Atualizar AISWEB. A disponibilidade depende do portal e de conexão. Use Vincular ao voo para associar a carta ao aeroporto e tipo no plano. Salve o voo para recuperar a seleção. A associação não insere pernas do procedimento na rota, nem calcula restrições.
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
