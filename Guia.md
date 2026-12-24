# Atlas Flight 2.2.6 · Guia do Windows x64

## Procedimentos regionais

Escolha a pista em **Voo** e abra a lista de saídas, chegadas ou aproximações. Consulte a carta quando houver apenas um documento. Para desenhar um trecho manual, use **＋ Procedimento por fixos**. Informe de 2 a 40 pontos separados por espaços. Para um ponto desconhecido, use NOME,latitude,longitude em graus decimais com ponto. Confira os segmentos retos no mapa antes de aplicar.

## Argentina e Uruguai

Na biblioteca de cartas, filtre por país. Na Argentina, a ANAC agrupa as cartas por tipo de documento. A DINACIA uruguaia publica um documento por aeródromo. Use o seletor de páginas do leitor. Os títulos identificados no PDF aparecem aos poucos. A primeira abertura exige internet. Consulte a edição e a data no documento.

No planejamento, a base local de fixos vem do ENR 4.4 da Argentina e do ENR 4.3 do Uruguai, consultados em 23/12/2026. A atualização AIRAC automática do GeoAISWEB e a auditoria de procedimentos brasileiros não certificam esses dados. A cobertura de aerovias e procedimentos internacionais é parcial. Nos voos entre países com identificadores ambíguos, procure o fixo com AR_ ou UY_ antes do nome.

Para reproduzir o teste de simulação SUMU–SABE, selecione a pista 25 na origem e a 13 no destino. Em SABE, selecione SURBO 8Q e ILS Z RWY 13 via VANAR. O trecho até SURBO fica pendente de autorização ATC. A referência é o AIP uruguaio, AD 2.9, páginas 24 e 28. A chegada está na tabela argentina AD 2.K8 e a aproximação em AD 2.M2. Há também KUKEN 2Q e PAPIX 2Q. As opções estão vinculadas às edições consultadas. Trata-se de um teste de interface para simulação, sem validação operacional da rota.

## Auditoria automática por AIRAC

Clique em **AIRAC** e abra **Consultar resultados**. Pesquise por aeroporto, fixo, aerovia, nome de procedimento ou alerta. O relatório JSON inclui a base usada, os pontos, os trechos, os nomes de cartas, os resultados por opção e as pendências. Durante a consulta, a exportação é parcial.

Ao iniciar ou mudar o ciclo, o Atlas analisa a base em segundo plano. Ele compara coordenadas, identificadores, trechos, SID, STAR, IAC e transições. Mudanças superiores a 30 metros em um ponto são sinalizadas. Para as cartas, compara os nomes e os identificadores dos links do AISWEB. Um link igual não garante um PDF idêntico. A conferência visual e as restrições publicadas continuam exigindo revisão.

O Atlas reaproveita índices consultados no mesmo ciclo e tenta novamente os pendentes a cada 15 minutos. **Verificar e atualizar agora** inicia uma consulta completa e retoma a base automática caso o ciclo estivesse fixado. Sem confirmação online, consulte a indicação de vigência. A auditoria não altera o plano nem preenche lacunas com retas.

### Leitura de cartas com lacunas

A análise busca automaticamente os PDFs de saídas com início ausente e aproximações com ligação final incerta. O Atlas compara o arquivo pelo SHA-256, lê o texto e projeta pistas e fixos na área georreferenciada. A busca de vetores segue a direção da pista e rejeita caminhos ambíguos. A base inicial contém os resultados do ciclo 2612. Cada ciclo tem sua própria análise, com nova leitura quando o documento muda. A verificação manual do AIRAC também refaz a consulta dos arquivos.

O mapa distingue ligações estimadas de inícios parciais. A extração não autoriza conectar o MAPt à pista, adivinhar uma vetoração ou completar um trecho visual. Páginas digitalizadas, sem escala ou sem referência geográfica podem continuar pendentes. Use o filtro da auditoria para buscar o nome do procedimento ou o motivo da lacuna. Alterações durante a reprodução entram no próximo cálculo.

## Como interpretar os procedimentos

O Atlas usa a base local para SID, STAR, IAC e transições. A prévia e o plano usam o mesmo motor, inclusive sem X-Plane instalado. A conexão com o simulador continua opcional.

**Esquemático** indica a sequência desenhada entre referências. **Estimado** inclui geometria aproximada. Ambos podem divergir das curvas, restrições e orientações da carta. **Parcial** sinaliza uma interrupção. **Referência isolada** indica um ponto sem trajetória contínua. **Omnidirecional** não obriga a seguir uma única linha. **Somente carta** exige consultar o documento. Uma arremetida pode estar ausente mesmo quando há uma aproximação desenhada.

Confira a carta, a emenda e o ciclo antes de simular. Uso exclusivo em simulador.

## 2.2.6 · Atlas Flight Assistant

Em **Voo → Revisão**, confira a ligação entre chegada e aproximação, as lacunas, o vento médio e o combustível de bloco. A consulta METAR usa a conexão meteorológica existente e guarda resultados em memória por cinco minutos. Use **Atualizar METAR** para consultar novamente. Boletins com mais de 90 minutos, vento variável ou ausência de eixo não geram indicação de maior componente de proa. A indicação não seleciona a pista.

O valor manual em kg tem prioridade sobre o bloco importado do SimBrief. Apague-o para voltar ao valor importado. A comparação usa o consumo configurado, o tempo da rota, a alternativa, a reserva e o táxi. É uma estimativa para simulação, sem leitura do combustível real.

A partir do zoom 9, os rótulos no mapa incluem as restrições disponíveis quando há espaço. Na prévia da aproximação, passe o mouse sobre uma opção para destacar a arremetida disponível em laranja tracejado. Na lista de saídas e chegadas, a proximidade ao fixo em rota desempata opções com o mesmo nível de conexão e continuidade.

A pista 12 de Santo Ângelo recebeu curvas iniciais estimadas para ENLOR 1A, KEXIB 1A, KEXUP 1A, MADKI 1A e MOXAP 1A. A posição da curva é aproximada e não simula o desempenho de subida da aeronave.

### Comparação de procedimentos

Abra a seleção de saída, chegada ou aproximação. Use **Fixos em comum** para restringir a lista e o mapa às opções que compartilham os fixos de ligação disponíveis. A saída compara o último fixo com o início da rota em cruzeiro. A chegada compara a entrada com o fim da rota e a saída com o início da aproximação. A aproximação considera a chegada ou, na ausência dela, o último ponto em rota.

Quando não existe fixo para comparar, o filtro de coincidência fica indisponível. Também é possível separar os traçados sem lacuna detectada dos parciais e das cartas sem desenho. Confira a carta antes de aplicar. Um identificador em comum não verifica restrições, vetores, altitudes ou compatibilidade operacional.

Na simulação, a EVRAD 2A do Galeão (10 e 15) passa por VURUK e NUXIS. A OPGUN 2A de Viracopos (33) ganhou o trecho inicial, também nas transições GERTU e ISMOB. As curvas são estimadas.

## 2.2.6 · Planejamento de voo

- **Rota** reúne a escolha de aeroportos, pistas, procedimentos e escalas. As setas ao lado de Plano de voo desfazem e refazem até 30 alterações durante a sessão. Uma nova alteração descarta os passos desfeitos.
- **Trechos** mostra a distância até cada fixo e o tempo do trecho em horas e minutos. Clique no identificador para centralizar o mapa. Informe a velocidade em nós ou apague o valor para voltar à velocidade geral.
- **Decolagem UTC** troca a duração de cada trecho pelo horário previsto de passagem. Para uma decolagem às 23h55, uma passagem às 00h10 do dia seguinte aparece como **00:10 +1**. Salve o voo para guardar os ajustes.
- **Revisão** resume pistas, transições, alternativa e reserva. Clique em uma lacuna para localizar o próximo ponto no mapa.

A estimativa usa a extensão dos segmentos desenhados, incluindo curvas disponíveis. Em rotas descontínuas, os totais incluem estimativas das ligações ausentes. O horário usa as velocidades do plano, sem correção automática de vento. Uso exclusivo em simuladores.

## 2.2.6 · Revisão de saídas

A prévia do mapa reaproveita a projeção dos pontos comuns às transições. Quando há uma descontinuidade, a aba **Voo** sinaliza a primeira lacuna e avisa que os totais são estimados.

Foram ajustadas 34 combinações de saída em SBBR, SBCA, SBEG, SBFZ, SBIZ, SBNM, SBNT e SBVC. As curvas são aproximações gráficas para simulação. A continuidade do desenho não garante fidelidade a todas as restrições publicadas.

## Planejamento na versão 2.2.6

1. Na aba **Voo**, escolha a origem e o destino. Abra o seletor de pista para consultar as dimensões e os componentes de vento quando houver METAR.
2. Abra **Saídas**, **Chegadas** ou **Aproximações**. Expanda o procedimento para comparar as transições disponíveis. A busca aceita o nome do procedimento ou do fixo.
3. Use **Ver no mapa** para enquadrar o grupo e **Abrir carta** para conferir o documento. A opção **Aplicar** adiciona a escolha ao plano.
4. Experimente SBBR como destino na pista 29R. Busque VUDOT, escolha EDVIV 2B via VUDOT e depois RNP Y via EDVIV.

Em planejamento VFR, consulte os corredores REA e REH e salve o briefing em PDF. Confira a edição de cada carta antes de usar o plano no simulador.

**Limites da prévia** — Um traçado parcial pode terminar antes da pista. Uma referência isolada indica que o Atlas não conseguiu ligar os trechos. Curvas, posições e esperas estimadas são recursos de simulação. Não use para navegação real.

## Discord Rich Presence

Em **Atlas → Sistema**, ative ou desative **Discord Rich Presence**. A opção começa desligada e fica salva no computador. Abra o Discord para Windows, configure a visibilidade da atividade no Discord e conecte o Atlas ao simulador. Confira se a rota e a aeronave selecionadas estão corretas. O Atlas não pede senha ou token.

O perfil pode mostrar os aeroportos, a aeronave planejada e a altitude simulada. A estimativa de tempo considera a velocidade atual e a distância pela rota. Ela é omitida quando o sinal, a velocidade, a posição ou a continuidade do traçado não permitem estimar. Ao desativar, o Atlas solicita a remoção da atividade. A opção não controla outros jogos detectados pelo Discord.

## Novidades da versão 2.2

No primeiro acesso, leia os documentos da Central Jurídica. É possível consultá-los novamente em **Dados e fontes**.

Abra **Atlas 2.2.6 → Checklist** para escolher C172, A320 ou B737, personalizar as tarefas de simulação e acompanhar a conclusão. Em **Sistema**, confira o motor gráfico e a fase estimada, exporte o diagnóstico local, escolha tela cheia, gerencie cartas de outros ciclos e restaure preferências. A restauração recarrega o aplicativo. Salve o voo em andamento antes de continuar. Há até sete cópias locais em dias de uso distintos. Elas não substituem um backup do perfil completo.

Use **Alt + P** para conferir o perfil estimado, o fim da subida (TOC), o início da descida (TOD) e as restrições disponíveis. Consulte as categorias meteorológicas no briefing e os totais das últimas 200 sessões no diário. Nos aeroportos com muitos pontos, filtre os seletores da rota de táxi digitando o nome do portão.

O catálogo esquemático inclui 732 combinações de carta, pista e procedimento de 107 aeroportos. Há 585 sequências com vários fixos e 147 referências isoladas. SP091, SP111, SP033 e FSA têm posições estimadas quando ausentes na base. Os traçados têm referência 2612. O aviso de troca de ciclo diz respeito à base geográfica. Ele não valida as cartas nem atualiza automaticamente as sequências extraídas. Curvas, esperas, vetorações e arremetidas podem ser parciais. Uso exclusivo em simulação.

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

Esta versão reúne o planejamento de voo, as cartas e o acompanhamento do simulador no novo mapa do Atlas para Windows x64.

- Mapa WebGL com alternativa 2D, estilos de mapa e barra da rota.
- Planejamento com SimBrief, aerovias, SID, STAR e aproximações. Perfil vertical com estimativas de TOC e TOD e indicação de restrições disponíveis.
- Leitura opcional dos arquivos locais do X-Plane. Representação de arcos, esperas, vetores e descontinuidades.
- Mapa de solo, seleção de posições, planejamento de táxi e acompanhamento da aeronave.
- Cartas do AISWEB e da FAA, abas, favoritos, cópias offline, anotações e sobreposição de cartas compatíveis.
- Meteorologia por aeroporto, animação de radar, SIGMET e G-AIRMET dos EUA.
- Telemetria, registro e reprodução local de trajetórias. Central de configurações, atalhos, tela cheia e seleção de monitor.

### Instalação

Feche o Atlas, salve uma cópia dos planos importantes e execute **Atlas-Flight-Setup-2.2.6-x64.exe**. O instalador atualiza o canal estável. A edição Preview mantém seu próprio perfil e não recebe esta atualização automaticamente. O instalador não possui assinatura digital.

### Limites conhecidos

Exclusivo para simulação. Os traçados e estimativas não validam terreno, obstáculos, instruções de controle ou restrições operacionais. As opções XP dependem dos dados já instalados pelo usuário. A cobertura varia por aeroporto e ciclo. Cartas e meteorologia dependem dos provedores externos. As cópias offline precisam ser renovadas manualmente. As traduções para inglês e espanhol são parciais. A reprodução de telemetria é acelerada e as condições de voo são estimadas.

## Central e recursos da versão 2.0

Abra Central no rodapé ou use Ctrl + vírgula. Use Alt + 1 a Alt + 5 para alternar entre voo, solo, cartas, tempo e simulador. F11 alterna a tela cheia. A seleção de monitor depende dos monitores detectados pelo Windows.

Em Perfil vertical, clique nos pontos para editar as altitudes. Os cálculos de subida e descida usam as taxas da Central e velocidade constante. Restrições vindas da base externa aparecem como referência e não são aplicadas automaticamente. O alcance até os pontos é aproximado. Em Voo, o símbolo ✓ destaca uma aproximação XP cujo primeiro fixo coincide com o último da STAR.

Em Cartas, consulte o índice do aeroporto. [FAA d-TPP](https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/dtpp/) cobre aeroportos americanos disponíveis. Clique em ↓ Offline com a carta aberta para guardar uma cópia local. Para renovar, remova a cópia e reabra a carta. Confira o ciclo do documento.

A aba Tempo oferece dados de até oito estações da rota. Vento, nuvens e precipitação são apresentados por estação. A estimativa de vento de proa não determina a pista em uso. O radar animado depende do RainViewer. A cobertura G-AIRMET depende da disponibilidade nos EUA.

Na aba Simulador, use Detectar simulador para tentar primeiro X-Plane e depois MSFS, ou escolha a conexão manualmente. Gravar voo guarda as últimas seis gravações neste computador, com até 43.200 amostras por registro. A posição e a velocidade são locais. Os pedidos de meteorologia e cartas enviam o identificador do aeroporto ao serviço escolhido. A consulta ao SimBrief é opcional.

## Voo · Curvas, esperas e rumos

Na aba Voo, escolha um procedimento XP e clique nos botões de trecho abaixo do seletor para aproximar a geometria. Os exemplos de Guarulhos foram conferidos na base local 2607 e por amostragem nas cartas do [AISWEB para SBGR](https://aisweb.decea.mil.br/?i=aerodromos&codigo=SBGR). Outros ciclos podem apresentar diferenças.

- Curvas RF e AF são desenhadas com o centro, os extremos e o sentido codificados. O traçado inclui a curva no mapa e na reprodução de rotas contínuas. A identificação CI + AF indica interseção geométrica estimada. Para testar, consulte a opção XP ILS R 10R via GR283 em SBGR.
- Esperas aparecem em verde. A espera de arremetida aparece separadamente ao clicar no botão correspondente. Experimente XP ILS O 10L em SBGR. A figura é ilustrativa e considera velocidade constante, ausência de vento e curva de 3 graus por segundo. A velocidade inicial é 180 kt e pode ser alterada no painel. A espera não acrescenta voltas, distância ou combustível ao plano.
- Setas laranja tracejadas mostram direção estimada com referência magnética aproximada da estação VOR mais próxima. O comprimento é ilustrativo quando o término depende de altitude, interceptação ou instrução externa. Sem ponto inicial não se inventa uma posição. A linha permanece aberta nesses trechos. A reprodução é suspensa quando há uma lacuna, mas as estimativas do plano podem incluir ligações diretas. Não use para navegação real.
- O CSV contabiliza combinações de procedimento, transição e pista da instalação testada. Uma combinação pode ter arco e vetor, portanto as colunas não são aditivas. As esperas da arremetida são opcionais e não entram na coluna de esperas do percurso.
- Referência de formato — [X-Plane CIFP](https://developer.x-plane.com/wp-content/uploads/2019/01/XP-CIFP1101-Spec.pdf).

## Voo · Procedimentos locais e cabeceiras

O Atlas procura a instalação local do X-Plane 12 ou 11 no Windows. Lê os arquivos CIFP, earth_fix.dat e earth_nav.dat da pasta Custom Data ou da base padrão do simulador. O Atlas não modifica esses arquivos e não precisa que o simulador esteja em execução. Os dados externos não acompanham o instalador. Reinicie o Atlas depois de atualizar o ciclo. Um plano com referências XP depende desses arquivos para reconstruir os traçados.

Na aba Voo, selecione uma pista e procure as opções com o prefixo XP. O nome após “via” distingue transições. O painel informa o ciclo e sinaliza traçados parciais. O ícone de enquadramento mostra a geometria. Para uma carta AISWEB, escolha a opção sem prefixo XP e use o livro. Quando há correspondência de identificador e pista, o Atlas pode exibir pontos do simulador junto da opção de carta, indicando a fonte. As edições podem divergir.

Os pontos são conectados por segmentos diretos. Curvas, esperas, vetoração, altitudes, restrições e procedimentos de aproximação perdida não são reproduzidos integralmente. Trechos parciais podem ligar diretamente pontos separados por uma lacuna. A linha laranja termina na cabeceira selecionada, ajustada ao eixo mapeado quando próximo. O pequeno destaque sobre a pista é visual e não altera a distância do voo. Use somente para simulação.

A base inclui perfis adicionais de SBFS e SBTA. Em SBJR, o botão RNP 026 mostra o segmento de estudo até JR012. A continuação visual não integra o plano. Fontes públicas do [AISWEB · SBFS](https://aisweb.decea.mil.br/?i=aerodromos&codigo=SBFS), [SBTA](https://aisweb.decea.mil.br/?i=aerodromos&codigo=SBTA) e [SBJR](https://aisweb.decea.mil.br/?i=aerodromos&codigo=SBJR).

## Voo · Aproximações e seleção direta

Escolha um destino. A lista Aproximação mostra as opções por cabeceira antes mesmo de selecionar a pista. Selecione uma opção para definir a pista correspondente. Com uma pista já selecionada, a lista exibe somente as cartas compatíveis. Para voltar à lista completa, limpe a pista. Essa ação também remove a STAR vinculada.

SID, STAR e IAC passam a valer assim que selecionadas. Volte à primeira opção do seletor para remover uma escolha. O botão de livro abre a carta quando disponível.

Em SBBR, as 26 IAC do catálogo incluído têm representação esquemática do perfil final em laranja. Use Enquadrar aproximação para voltar a esse trecho. Os segmentos conectam pontos da base local por linhas diretas. O trecho de ligação até o primeiro ponto não é uma transição publicada. O desenho não reproduz curvas, altitudes, restrições ou aproximação perdida. Cartas sem sequência cadastrada continuam disponíveis como Somente carta. A atualização de catálogo não recalcula os perfis.

Referência dos perfis de Brasília para simulação — [AISWEB / DECEA · SBBR](https://aisweb.decea.mil.br/?i=aerodromos&codigo=SBBR). Dados consultados em 13/12/2026. Não use para navegação real.

## Solo · Airport Moving Map

Use a lista Base local para selecionar qualquer um dos 135 aeroportos. Há 133 com trajetos sobre eixos mapeados. Em 44 há pelo menos uma posição ou acesso identificado conectado. Nos outros 89 o Atlas oferece pontos T na malha existente, priorizando locais junto ao pátio. Esses códigos são referências internas. Extremo próximo é uma estimativa de proximidade da pista. As sugestões não comprovam continuidade até uma posição de estacionamento.

SNPA e SWUQ têm apenas um segmento ilustrativo tracejado em laranja, calculado dentro do contorno disponível. Não há ligação confirmada à pista nesses dois casos.

Abra Solo e escolha SBGR para testar. A busca também aceita outros aeroportos. Os botões incluem a origem e o destino do plano. A primeira sugestão considera a pista selecionada quando identificável. Verifique os pontos A e B. É possível inverter o sentido ou escolher duas posições no mesmo aeroporto. A edição em Solo não altera o plano de voo.

- Selecione portões ou posições nas listas. Aproxime o mapa para clicar nas etiquetas. Portão indica associação por referência igual e proximidade de até 240 m entre o portão e um acesso mapeado. Confirme a posição no cenário do simulador. Portões sem vínculo servem apenas para localização.
- Marcar no mapa busca o nó mais próximo em até 35 m. O Atlas calcula o menor caminho pela extensão da malha conectada. Desconsidera segmentos identificados como cruzamentos de pista. Acesso aproximado indica uma estimativa geométrica. Os números com # distinguem pontos no Atlas e não são identificadores oficiais.
- Clique em uma etapa para aproximar. Enquadrar mostra o percurso. Simular táxi reproduz o trajeto em 35 segundos, sem comandar o avião. Reiniciar encerra a reprodução.
- Conecte o simulador na aba Simulador e volte a Solo. Seguir centraliza na aeronave. Usar como início seleciona um nó a até 40 m. O modo de solo é estimado pela proximidade do aeroporto, altitude e velocidade. A indicação desaparece após cerca de 7 segundos sem posição. A distância restante usa a projeção mais próxima da rota e pode variar em trechos paralelos.
- A cobertura depende dos dados disponíveis. A base local inclui geometrias de 135 aeroportos com níveis de detalhe diferentes. Fora dela o aplicativo pode consultar dados públicos pela internet. Conexões ausentes, sentido das vias, dimensões, obstáculos, restrições e autorizações não são validados. Uso exclusivo em simulação.

Dados de superfície e pontos derivados de © OpenStreetMap contributors, sob ODbL 1.0. Consulte https://www.openstreetmap.org/copyright . Os dados derivados estão em resources/app/airfields.js e resources/app/taxi-data.js. Consulte também resources/app/AVISOS.md na instalação.

## Cartas inteligentes


1. Entre em Cartas e escolha um aeroporto. Para aeroportos brasileiros o Atlas tenta atualizar o índice do AISWEB ao entrar na biblioteca se a última consulta tiver mais de 24 horas. Você pode desativar a opção. A consulta envia o código do aeroporto. Sem conexão o índice anterior é mantido. Os PDFs públicos são baixados sob demanda e podem ser reutilizados na sessão.
2. Abra uma carta pelo título e outra pelo painel lateral. Use as abas para alternar. O X de cada aba a fecha. Mapa oculta o leitor sem descartar as abas. A seção Abas, Favoritas e Recentes permite reabrir documentos. A estrela fixa cartas do catálogo. O histórico guarda até 15 cartas do AISWEB e pode ser limpo. Os arquivos locais permanecem disponíveis durante a sessão.
3. Use Noturno, Caneta, Marca-texto e Desfazer. O Atlas guarda as anotações no perfil local por página e documento. O arquivo original permanece intacto.
4. O leitor verifica a referência de cada página. Para GeoPDF com uma janela geográfica compatível em WGS 84, a posição é aproximada por uma transformação afim. Algumas cartas têm coordenadas insuficientes, inconsistentes ou incompatíveis. Na ADC ou AGMC oficial a referência precisa incluir o aeroporto. Verifique o alinhamento antes de usar a sobreposição em simulação.
5. Se necessário, escolha Calibrar. Marque três pontos conhecidos na carta, distantes e não alinhados, informando latitude e longitude decimais de cada um. Use valores negativos a sul e a oeste. A calibração fica salva para aquela página. Calibrar e Remover calibração restaura a leitura automática.
6. Sobrepor posiciona a carta no mapa 2D. Ajuste a opacidade e escolha Remover para voltar ao mapa sem a carta. Ao retornar à aba Voo a sobreposição sai do mapa.
7. Conecte o simulador na aba Simulador e depois abra uma página georreferenciada em Cartas. Posição habilita o símbolo da aeronave. O símbolo fica oculto se estiver fora dos limites, sem referência ou sem dados há mais de sete segundos. O teste utilizou telemetria simulada.

O leitor combina PDF.js com pdf-lib 1.17.1 para leitura de metadados. Licenças incluídas em PDFjs-LICENSE.txt e PDFLib-LICENSE.md. Os PDFs do AISWEB não são distribuídos neste pacote.

## Planejamento avançado

Na aba Voo, abra SimBrief. Informe seu Pilot ID ou usuário e consulte o último plano. Também é possível abrir um OFP em JSON. A consulta é iniciada manualmente e usa a [API documentada do SimBrief](https://developers.navigraph.com/docs/simbrief/fetching-ofp-data). O Atlas não precisa da senha. Confira os pontos, pistas, ciclo e alternativo na prévia. Substituir plano aplica o navlog. Salve primeiro qualquer rota que queira manter. Os dados do plano ficam no perfil local e no JSON exportado.

Em Planejamento, ajuste o modelo, a velocidade no solo, o cruzeiro, o consumo, o alternativo, a reserva e o táxi. Os valores dos perfis são exemplos para simuladores. O Atlas calcula o tempo de cada trecho pela distância dividida pela velocidade e usa consumo constante, inclusive em solo. O bloco soma viagem, táxi, voo direto ao alternativo e reserva. O quadro do SimBrief conserva os valores originais, mesmo após edições.

Em Perfil vertical, altere altitude e velocidade por ponto. A curva é ilustrativa e não valida terreno, limites ou restrições. A escolha de SID, STAR ou IAC é imediata. A sequência pode ser parcial. Não acrescente novamente procedimentos já presentes no navlog.

Em Exportar, o JSON do Atlas preserva os dados de planejamento. Os formatos experimentais PLN e FMS usam trechos diretos. Para o [FMS do X-Plane](https://developer.x-plane.com/article/flightplan-files-v11-fms-file-format/), informe o ciclo AIRAC com quatro dígitos. Confira os arquivos no simulador antes do uso.

## Primeiro teste

1. Entre em Voo e observe o indicador WebGL no rodapé. Use a roda para ampliar e o botão direito para girar. N volta ao norte. Clique em WebGL para usar o mapa 2D. Sem WebGL, o modo compatível é ativado automaticamente.
2. Selecione a pista 10L de SBGR ou clique em um aeroporto e escolha Mapa de solo. Clique em uma taxiway para ver seus trechos.
3. O botão 3D carrega elevação pela internet em escala regional. Amplie até a área de solo para retornar ao plano. O estilo Relevo continua disponível offline sem inclinação.
4. Em Preferências, escolha o tema, a cor da rota, a opacidade das aerovias e a orientação durante a reprodução da rota. A proa seguida é a da simulação interna.
5. A alça na borda do painel altera a largura. O botão ao lado da marca esconde o painel. Use o menu para recolher a navegação. Início abre os planos recentes e os aeroportos favoritos.

## Limites da versão

A aba Voo combina MapLibre GL JS 5.15.0 para a base, aerovias e rota com uma camada de desenho para textos, seleção e diagramas de solo. Em movimento os textos podem ficar temporariamente desfocados. As outras abas usam o motor compatível com Leaflet. O acompanhamento do simulador externo permanece na aba Simulador. Aceleração depende do dispositivo e dos drivers. O assistente de instalação não tem assinatura digital.

Elevação online por [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) com [créditos das bases de elevação](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). A visualização 3D usa exagero vertical de 1,35 e consulta os blocos da região visível na AWS. MapLibre e seus avisos de licença estão no pacote. As fontes do mapa e os dados legados estão descritos abaixo.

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

## Cartas visuais e edição do voo

Em **Cartas → Visuais · Brasil**, escolha REA ou REH. Pesquise pela região ou circular e selecione a carta para abrir o PDF no Atlas. A consulta ao AISWEB e o primeiro download requerem internet.

O botão **×** remove uma ponta do plano. As escalas ficam reservadas até escolher o novo aeroporto. Remover as duas pontas limpa as escalas. As listas de procedimentos mostram as cartas disponíveis e omitem as opções avulsas XP.

Os traçados são esquemáticos para simulação. Quando a cabeceira é estimada pelo eixo da pista, o painel avisa. Um fixo isolado não define a trajetória. Confira o PDF para restrições, trechos visuais e vetoração.

## Camadas visuais

No mapa 2D, clique em **REA** para ver as rotas especiais de aeronaves ou **REH** para as de helicópteros. Clique novamente no botão ativo para desligar a sobreposição. A engrenagem abre as opções de região e opacidade. Para destacar uma folha, selecione-a e marque **Mostrar só esta carta**.

**Ver Brasil** centraliza o país. Aproxime o mapa para baixar automaticamente as folhas visíveis ou use o botão de carga nacional do tipo escolhido. A conexão com o AISWEB é necessária. As prévias ficam em memória durante a sessão. Em **Cartas**, o PDF completo inclui cabeçalho, legenda e notas que ficam fora do recorte do mapa.

O painel distingue o AIRAC do calendário da edição e data de efetivação da folha. Uma edição anterior pode continuar vigente. O Atlas consulta o índice e compara o arquivo com a referência usada para o recorte. Se o PDF mudou, a sobreposição é bloqueada até a revisão. As cinco folhas suplementares de São Paulo e região são da AIC N29/26, efetivas em 26/11/2026. A consulta não valida NOTAM ou cancelamentos. Posição aproximada, especialmente em Manaus. Exclusivo para simulação.
