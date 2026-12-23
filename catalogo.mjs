const data=`4|message-circle-more|Link para WhatsApp|Crie um link direto para conversar.|Telefone com DDD;Mensagem opcional?
4|qr-code|Gerador de QR Code|Crie códigos para Wi-Fi, links ou textos com logo opcional.|Link ou texto
1|image|Comprimir imagem|Reduza o tamanho de uma foto.|@;Limite em KB#100
2|file-image|Imagem para PDF|Junte suas fotos em um PDF.|@+
3|case-sensitive|Contador de caracteres|Conte letras e palavras.|*
4|shield-check|Gerador de senhas|Crie senhas fortes e aleatórias.|Quantidade de caracteres (8 a 128)#16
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
3|list-filter|Remover duplicatas|Mantenha uma cópia de cada linha.|*
3|list-ordered|Ordem alfabética|Ordene uma lista de A a Z.|*
3|type|Remover acentos|Simplifique letras acentuadas.|*
4|shuffle|Sorteador de nomes|Sorteie uma pessoa da lista.|*
4|dice-5|Sorteador de números|Escolha um número inteiro ao acaso.|Mínimo#1;Máximo#100
4|calendar-days|Dias entre datas|Calcule a distância entre duas datas.|Data inicial!;Data final!
4|link|Codificar URL|Prepare um texto para um parâmetro de URL.|*
5|percent|Porcentagem|Descubra quanto uma porcentagem representa.|Porcentagem#10;Valor#100
5|tag|Desconto|Calcule o preço com desconto.|Preço em R$#100;Desconto em %#15
5|calculator|Regra de três|Resolva a proporção A/B = C/X.|A#2;B#10;C#6
5|trending-up|Juros compostos|Compare aportes mensais e juros acumulados.|Capital em R$#1000;Taxa mensal em %#1;Meses#12;Aporte no fim de cada mês em R$#0
5|fuel|Custo da viagem|Estime o gasto com combustível.|Distância em km#100;Rendimento em km/l#10;Preço por litro em R$#6
5|split|Dividir conta|Calcule o valor por pessoa.|Total em R$#120;Pessoas#4
5|shopping-basket|Preço por quilo|Compare duas embalagens pelo preço por kg.|Preço de A em R$#12;Peso de A em gramas#500;Preço de B em R$#20;Peso de B em gramas#800
5|car|Etanol ou gasolina|Compare o custo por km usando o consumo do seu carro.|Etanol em R$ por litro#4;Consumo com etanol em km/l#8;Gasolina em R$ por litro#6;Consumo com gasolina em km/l#11
5|plug|Consumo de energia|Estime o gasto mensal de um aparelho em kWh e reais.|Potência em watts#1000;Horas por dia#1;Dias de uso no mês#30;Tarifa em R$ por kWh#0.9
5|clock|Horas trabalhadas|Desconte o intervalo e veja a duração da jornada.|Entrada~08:00;Saída~17:30;Intervalo em minutos#60
5|calculator|Calculadora de salário líquido|Estime o salário CLT com INSS e IRRF de 2026.|Salário bruto mensal em R$#;Dependentes#0;Outros descontos em R$#0
5|calendar-days|Calculadora de férias|Calcule as férias brutas com o adicional de um terço.|Salário mensal em R$#;Dias de férias#30
5|files|Calculadora de rescisão CLT|Estime verbas brutas da demissão sem justa causa.|Salário mensal em R$#;Dias de saldo salarial (0 a 30)#;Meses de direito ao 13º (0 a 12)#;Meses de férias proporcionais (0 a 12)#;Dias de aviso indenizado (0 a 90)#0
5|percent|Calculadora de décimo terceiro|Estime o 13º líquido de 2026 após impostos e adiantamento.|Salário de referência em R$#;Meses com direito (0 a 12)#12;Adiantamento recebido em R$#0;Dependentes fiscais#0
4|qr-code|Gerador de QR Code Pix|Crie um Pix estático com código Copia e Cola.|pix
4|file-output|Gerador de currículo em PDF|Monte um currículo com experiência e formação.|cv
2|file-image|Converter PDF para JPG|Salve uma página do PDF como imagem JPEG.|jpg
5|calculator|Calculadora de IMC|Confira o índice de massa corporal para adultos.|imc
5|calendar-days|Calculadora de idade|Veja anos completos e dias desde o nascimento.|idade
4|files|Gerador de recibos em PDF|Emita um recibo simples de pagamento.|recibo
1|eraser|Removedor de fundo|Remova fundos de cor uniforme e salve em PNG.|bg
2|file-image|Assinatura visual de PDF|Posicione a imagem da sua assinatura em uma página.|sig
5|clock|Calculadora de horas extras|Separe as horas extras por dois adicionais diferentes.|hora
4|file-output|Gerador de orçamento em PDF|Liste serviços, quantidades e preços para o cliente.|orc
5|trending-up|Calculadora de financiamento|Simule parcelas, juros e custo total em Price ou SAC.|fin
4|qr-code|Gerador de código de barras|Crie etiquetas em Code 128 ou EAN-13.|bar
6|calculator|Calculadora de FGTS|Estime os depósitos mensais do empregador.|fgts
6|files|Calculadora de seguro-desemprego|Estime a parcela do trabalhador formal em 2026.|seguro
6|calendar-days|Simulador de aposentadoria|Confira idade e contribuição pela regra geral do INSS.|inss
6|trending-up|Simulador de CDB|Compare rendimento bruto e líquido em um CDB prefixado.|cdb
6|percent|Calculadora de poupança|Simule o rendimento com Selic e TR.|poupanca
6|refresh-cw|Conversor de moedas|Converta real, dólar, euro e outras moedas com cotação datada.|cambio
4|calendar-days|Calendário de feriados nacionais|Veja feriados do Brasil e dias da semana.|calendario
5|fuel|Calculadora de consumo de combustível|Descubra quantos quilômetros seu veículo faz por litro.|Quilometragem inicial#;Quilometragem final#;Litros reabastecidos#;Preço por litro em R$ (0 se desconhecido)#0
5|calendar-days|Calculadora de escala 5x2|Monte turnos e folgas da equipe e baixe a escala em PDF.|escala
5|clock|Calculadora de banco de horas|Compare a jornada prevista com as horas trabalhadas e confira o saldo de vários dias.|rh
5|calendar-days|Calculadora de escala 12x36|Veja seus plantões de 12 horas e os descansos no calendário do mês.|rh
5|calendar-days|Calculadora de escala 6x1|Simule seis dias de trabalho e um de folga a partir de uma data conhecida.|rh`.split('\n').map(x=>x.split('|'))
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),slug=i=>norm(data[i][2]).replaceAll(' ','-')
export {data, norm, slug}

// Prioridade editorial. IDs estáveis preservam os favoritos.
const first=[58,59,60,61,34,35,36,50,51,55,38,39,40,44,45,46,47,48,49,57,52,53,54,56,1,37,41,42,43,24,0,21,3,10,27,4,20,2,26,33]
export const order=[...first,...data.map((_,i)=>i).filter(i=>!first.includes(i))]

export const financas=new Set([58,59,60,61,27,33,34,35,36,37,46,48,50,51,52,53,54,55])
