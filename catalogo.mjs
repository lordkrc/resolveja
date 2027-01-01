const data=`4|message-circle-more|Link para WhatsApp|Crie um link direto para conversar.|Telefone com DDD;Mensagem opcional?
4|qr-code|Gerador de QR Code|Crie códigos para Wi-Fi, links ou textos com logo opcional.|Link ou texto
1|shrink|Comprimir imagem|Reduza o tamanho de uma foto.|@;Limite em KB#100
2|file-image|Imagem para PDF|Junte suas fotos em um PDF.|@+
3|case-sensitive|Contador de caracteres|Conte letras e palavras.|*
4|key-round|Gerador de senhas|Crie senhas fortes e aleatórias.|Quantidade de caracteres (8 a 128)#16
1|scaling|Redimensionar imagem|Ajuste a largura mantendo a proporção.|@;Largura em pixels#800
1|refresh-cw|Converter imagem|Escolha entre JPG, PNG e WebP.|@;Formato:jpeg,png,webp
1|rotate-cw|Girar imagem|Gire a foto no sentido horário.|@;Graus:90,180,270
1|contrast|Preto e branco|Remova as cores de uma foto.|@
2|files|Juntar PDFs|Combine os arquivos na ordem selecionada.|%+
2|file-minus|Remover páginas|Indique as páginas a excluir do PDF.|%;Páginas separadas por vírgulas
2|file-output|Extrair páginas|Escolha as páginas do novo PDF.|%;Páginas em ordem, separadas por vírgulas
2|rotate-ccw|Girar PDF|Gire todas as páginas em 90°.|%
3|arrow-up|Maiúsculas|Converta o texto para letras maiúsculas.|*
3|arrow-down|Minúsculas|Converta o texto para letras minúsculas.|*
3|eraser|Limpar espaços|Remova espaços extras em cada linha.|*
4|list-checks|Organizador de textos e listas|Conte caracteres, padronize textos e elimine repetições.|lista
3|list-ordered|Ordem alfabética|Ordene uma lista de A a Z.|*
3|type|Remover acentos|Simplifique letras acentuadas.|*
4|shuffle|Sorteador de nomes|Sorteie uma pessoa da lista.|*
4|dice-5|Sorteador de números|Escolha um número inteiro ao acaso.|Mínimo#1;Máximo#100
4|calendar-range|Dias entre datas|Calcule a distância entre duas datas.|Data inicial!;Data final!
4|link|Codificar URL|Prepare um texto para um parâmetro de URL.|*
5|percent|Porcentagem|Descubra quanto uma porcentagem representa.|Porcentagem#10;Valor#100
5|badge-percent|Desconto|Calcule o preço com desconto.|Preço em R$#100;Desconto em %#15
5|ratio|Regra de três|Resolva a proporção A/B = C/X.|A#2;B#10;C#6
6|chart-no-axes-combined|Juros compostos|Compare aportes mensais e juros acumulados.|Capital em R$#1000;Taxa mensal em %#1;Meses#12;Aporte no fim de cada mês em R$#0
5|route|Custo da viagem|Estime o gasto com combustível.|Distância em km#100;Rendimento em km/l#10;Preço por litro em R$#6
5|split|Dividir conta|Calcule o valor por pessoa.|Total em R$#120;Pessoas#4
5|scale|Preço por quilo|Compare duas embalagens pelo preço por kg.|Preço de A em R$#12;Peso de A em gramas#500;Preço de B em R$#20;Peso de B em gramas#800
5|fuel|Etanol ou gasolina|Compare o custo por km usando o consumo do seu carro.|Etanol em R$ por litro#4;Consumo com etanol em km/l#8;Gasolina em R$ por litro#6;Consumo com gasolina em km/l#11
5|zap|Consumo de energia|Estime o gasto mensal de um aparelho em kWh e reais.|Potência em watts#1000;Horas por dia#1;Dias de uso no mês#30;Tarifa em R$ por kWh#0.9
3|clock|Horas trabalhadas|Desconte o intervalo e veja a duração da jornada.|Entrada~08:00;Saída~17:30;Intervalo em minutos#60
3|wallet|Calculadora de salário líquido|Estime o salário CLT com INSS e IRRF de 2026.|Salário bruto mensal em R$#;Dependentes#0;Outros descontos em R$#0
3|tree-palm|Calculadora de férias|Calcule as férias brutas com o adicional de um terço.|Salário mensal em R$#;Dias de férias#30
3|file-x|Calculadora de rescisão CLT|Estime verbas brutas da demissão sem justa causa.|Salário mensal em R$#;Dias de saldo salarial (0 a 30)#;Meses de direito ao 13º (0 a 12)#;Meses de férias proporcionais (0 a 12)#;Dias de aviso indenizado (0 a 90)#0
3|banknote-arrow-up|Calculadora de décimo terceiro|Estime o 13º líquido de 2026 após impostos e adiantamento.|Salário de referência em R$#;Meses com direito (0 a 12)#12;Adiantamento recebido em R$#0;Dependentes fiscais#0
4|scan-qr-code|Gerador de QR Code Pix|Crie um Pix estático com código Copia e Cola.|pix
4|file-user|Gerador de currículo em PDF|Monte um currículo com experiência e formação.|cv
2|images|Converter PDF para JPG|Salve uma página do PDF como imagem JPEG.|jpg
5|heart-pulse|Calculadora de IMC|Confira o índice de massa corporal para adultos.|imc
5|cake|Calculadora de idade|Veja anos completos e dias desde o nascimento.|idade
4|receipt|Gerador de recibos em PDF|Emita um recibo simples de pagamento.|recibo
1|scan-line|Removedor de fundo|Remova fundos de cor uniforme e salve em PNG.|bg
2|signature|Assinatura visual de PDF|Posicione a imagem da sua assinatura em uma página.|sig
3|timer-reset|Calculadora de horas extras|Separe as horas extras por dois adicionais diferentes.|hora
4|clipboard-list|Gerador de orçamento em PDF|Liste serviços, quantidades e preços para o cliente.|orc
6|house|Calculadora de financiamento|Simule parcelas, juros e custo total em Price ou SAC.|fin
4|barcode|Gerador de código de barras|Crie etiquetas em Code 128 ou EAN-13.|bar
3|landmark|Calculadora de FGTS|Estime os depósitos mensais do empregador.|fgts
3|shield-check|Calculadora de seguro-desemprego|Estime a parcela do trabalhador formal em 2026.|seguro
3|rocking-chair|Simulador de aposentadoria|Confira idade e contribuição pela regra geral do INSS.|inss
6|chart-candlestick|Simulador de CDB|Compare rendimento bruto e líquido em um CDB prefixado.|cdb
6|piggy-bank|Calculadora de poupança|Simule o rendimento com Selic e TR.|poupanca
6|arrow-left-right|Conversor de moedas|Converta real, dólar, euro e outras moedas com cotação datada.|cambio
3|calendar-heart|Calendário de feriados nacionais|Veja feriados do Brasil e dias da semana.|calendario
5|gauge|Calculadora de consumo de combustível|Descubra quantos quilômetros seu veículo faz por litro.|Quilometragem inicial#;Quilometragem final#;Litros reabastecidos#;Preço por litro em R$ (0 se desconhecido)#0
3|calendar-days|Calculadora de escala 5x2|Monte turnos, folgas e rodízio de funções por equipe. Baixe em PDF.|escala
3|hourglass|Calculadora de banco de horas|Compare a jornada prevista com as horas trabalhadas e confira o saldo de vários dias.|rh
3|sun-moon|Calculadora de escala 12x36|Veja seus plantões de 12 horas e os descansos no calendário do mês.|rh
3|calendar-fold|Calculadora de escala 6x1|Simule seis dias de trabalho e um de folga a partir de uma data conhecida.|rh
3|clipboard-clock|Folha de ponto|Registre entradas, saídas e pausas. Confira as horas do mês e imprima.|ponto
7|mail-minus|Carta de pedido de demissão|Escolha se vai cumprir o aviso ou pedir dispensa.|doc
7|map-pin-house|Declaração de residência|Declare o próprio endereço ou o de outra pessoa.|doc
7|contact|Declaração de trabalho|Informe atividade, período e horários para a escola ou outra instituição.|doc
7|wrench|Ordem de serviço|Registre o pedido, os materiais e a entrega do serviço.|doc
7|notebook-pen|Ata de reunião|Organize participantes, decisões, responsáveis e prazos.|doc
7|scroll-text|Ofício de solicitação|Formalize um pedido em nome da sua organização.|doc
7|send|Requerimento simples|Descreva o pedido, a justificativa e os anexos.|doc
7|key-square|Contrato de aluguel residencial|Prepare uma minuta com imóvel, prazo e condições de locação.|doc
7|handshake|Contrato de prestação de serviços|Defina entregas, pagamentos e responsabilidades em uma minuta.|doc
7|shopping-bag|Contrato de compra e venda|Prepare uma minuta para a venda de um bem móvel usado.|doc
7|stamp|Procuração simples|Delimite os poderes e a validade para uma tarefa específica.|doc
7|plane|Autorização de viagem para menor|Organize os dados da viagem e confira os requisitos oficiais.|doc
7|calendar-check|Declaração de comparecimento|Registre data, horário de chegada e saída e o responsável pela confirmação.|doc
7|mail-check|Carta de recomendação profissional|Destaque a experiência, uma entrega e as competências da pessoa indicada.|doc
7|package-check|Autorização para retirada de encomenda|Identifique quem pode retirar o pacote, o código do pedido e a validade.|doc
7|house-plus|Recibo de aluguel|Registre o imóvel, o mês de referência e o valor recebido por extenso.|doc`.split('\n').map(x=>x.split('|'))
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),slug=i=>norm(data[i][2]).replaceAll(' ','-')
export {data, norm, slug}

// Prioridade editorial. IDs estáveis preservam os favoritos.
export const antigos={4:'contador-de-caracteres',14:'maiusculas',15:'minusculas',16:'limpar-espacos',17:'remover-duplicatas',18:'ordem-alfabetica',19:'remover-acentos'}
export const ativo=i=>Object.hasOwn(antigos,i)?17:i
const first=[58,61,60,59,62,35,36,34,37,46,50,51,33,56,52,55,38,39,40,44,45,47,48,49,57,53,54,1,17,41,42,43,24,0,21,3,10,27,20,2,26]
export const order=[...first,...data.map((_,i)=>i).filter(i=>ativo(i)===i&&!first.includes(i))]
export const documentos=[43,39,63,64,47,62,65,66,67,68,69,70,71,72,73,74,75,76,77,78]
export const categoryOrder=[3,7,2,1,6,5,4]
export const categoryIcons=['','image','file-text','briefcase-business','blocks','calculator','trending-up','folder-open']
export const cats=['Todas','Imagens','PDF','Trabalho e RH','Utilidades','Calculadoras','Finanças','Documentos']
