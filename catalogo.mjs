const data=`4|message-circle-more|Link para WhatsApp|Crie um link direto para conversar.|Telefone com DDD;Mensagem opcional?
4|qr-code|Gerador de QR Code|Transforme um link em QR Code.|Link ou texto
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
5|trending-up|Juros compostos|Simule o saldo sem novos depósitos.|Capital em R$#1000;Taxa mensal em %#1;Meses#12
5|fuel|Custo da viagem|Estime o gasto com combustível.|Distância em km#100;Rendimento em km/l#10;Preço por litro em R$#6
5|split|Dividir conta|Calcule o valor por pessoa.|Total em R$#120;Pessoas#4`.split('\n').map(x=>x.split('|'))
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),slug=i=>norm(data[i][2]).replaceAll(' ','-')
export {data, norm, slug}
