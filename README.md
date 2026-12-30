ResolveJá — guia de implementação

Publicação
No painel da Cloudflare, abra Workers & Pages e escolha criar uma aplicação. Selecione Pages e a opção de envio direto de arquivos (Direct Upload). Escolha um nome disponível e envie o ZIP de publicação ou a pasta dist deste projeto. Clique em Deploy e teste o endereço fornecido pela Cloudflare.
O index.html fica na raiz do ZIP de publicação. Não envie o pacote de código-fonte inteiro.

Edição
O site está pronto em dist. Edite dist/index.html para a página inicial, dist/sorteio.html e dist/sorteio.js para o sorteador. Os estilos estão nos respectivos arquivos HTML.
Para alterar as ferramentas da página inicial, edite app.js na raiz. Com Node.js 22 ou superior, execute na pasta deste guia
npm ci
npm run build
Isso recria dist/app.js. As demais bibliotecas já estão em dist.

Teste local
Com Node.js 22 ou superior, execute na pasta deste guia
node servidor.mjs
Abra http://127.0.0.1:4182/ e teste a busca, a importação de uma lista e o sorteio numérico. Abrir o HTML diretamente pode bloquear módulos.
Para atualizar o site, envie uma nova implantação com o conteúdo de dist. Não inclua node_modules.
A versão 2.1 inclui o código público do Google AdSense e ads.txt.

## Versão 2.0
Edite os títulos e campos em catalogo.mjs e os textos em guias.txt. Cada linha do guia contém identificador, instruções, exemplo, pergunta e resposta separados por |. Mantenha a ordem do catálogo para preservar as operações e favoritos. Para inserir uma ferramenta, acrescente ao final e implemente a operação em app.js.
Execute npm run build para atualizar as páginas individuais, os links, o sitemap e o JavaScript. A geração usa os endereços canônicos dos arquivos HTML em dist e deixa o arquivo de verificação do Google fora do sitemap. Ao aposentar uma página, retire seu HTML de dist antes de gerar o mapa novamente.
O espaço manual após os guias segue oculto. Confira o consentimento e a configuração dos anúncios automáticos no painel do AdSense.

Versão 2.3
Mantenha 404.html na raiz do ZIP para que o Cloudflare Pages responda com erro 404 em caminhos inexistentes. O build gera app.js com os ícones usados e pdf-lib.mjs para carregamento sob demanda. Ao acrescentar ferramentas, inclua os novos ícones no mapa de app.js.

Versão 3.2
Os seis artigos são editados em tutoriais.mjs. Para atualizar o site, execute npm run build e compacte o conteúdo de dist.
Para habilitar as métricas opcionais, configure measurementId em dist/recursos.js com o ID G- do fluxo Web do ResolveJá. Mantenha vazio para desativar. Desabilite a coleta automática de interações de formulário no fluxo do GA4. O evento uso_ferramenta inclui o parâmetro ferramenta com o caminho da ferramenta. Cadastre o parâmetro como dimensão personalizada de evento no GA4. O histórico local guarda até cinco caminhos e títulos de ferramentas usadas.

Versão 3.3
Use npm ci e npm run build para gerar os módulos. Atualize o nome de cache em dist/sw.js ao mudar os recursos pré-carregados. A instalação depende do suporte do navegador e de HTTPS. Para usar uma ferramenta sem conexão, abra-a online antes. O histórico e as contagens ficam no navegador e podem ser apagados na página inicial.

## Versão 6.2 · Documentos

A categoria Documentos reúne 16 modelos. Os IDs 39, 43, 47 e 62 preservam os caminhos anteriores e aparecem também nas categorias de origem. O catálogo, o editor e os dados de exemplo ficam em catalogo.mjs, documentos.mjs e modelos62.mjs. As rotinas de exportação são carregadas sob demanda. As minutas devem passar por revisão antes do uso. A autorização de viagem é um rascunho para conferência.

Execute npm ci, npm run build e node servidor.mjs. Em outro terminal, execute node testes60.mjs, node testes61.mjs e node testes62.mjs. O teste de exportação grava arquivos fictícios em ../testes62 ou na pasta indicada por TEST_OUTPUT. Para publicação direta, compacte apenas o conteúdo de dist com o index.html na raiz.

Quando as métricas são permitidas, inicio_documento indica o início do preenchimento e exportar_documento identifica o formato ou a abertura de impressão. Não registramos o conteúdo nem o nome do arquivo escolhido. Esses eventos não confirmam o salvamento no dispositivo.
