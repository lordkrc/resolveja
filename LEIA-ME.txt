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
Com Python 3, execute na pasta deste guia
python -m http.server 8080 --directory dist --bind 127.0.0.1
Abra http://127.0.0.1:8080/ e teste a busca, a importação de uma lista e o sorteio numérico. Abrir o HTML diretamente pode bloquear módulos.
Para atualizar o site, envie uma nova implantação com o conteúdo de dist. Não inclua node_modules.
A versão entregue não inclui anúncios ou credenciais.
