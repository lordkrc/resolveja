// Cada campo define a chave, o rótulo, um exemplo fictício e o tipo de controle.
// O mesmo conteúdo alimenta a prévia, a impressão e as exportações.
const pessoa=['nome','Nome completo','Marina Exemplo']
const cidade=['cidade','Cidade e UF','Curitiba, PR']
const data=['data','Data','2027-03-01','date']
const contato=['contato','Telefone ou e-mail','contato@example.org']
const local=[cidade,data]
const periodo=[['inicio','Início','2027-03-05','date'],['fim','Término','2027-03-30','date']]
const valor=['valor','Valor em R$','150,00','moeda']
const termos=['termos','Condições de pagamento','Pix após a entrega e conferência.','area']
const cliente=['cliente','Cliente','Oficina Exemplo']
const descricao=(label,ex)=>['descricao',label,ex,'area']
const partes=(a,b)=>[['a',a+' · nome, identificação e endereço','Marina Exemplo, CPF fictício, Rua A, 25, Curitiba, PR','area'],['b',b+' · nome, identificação e endereço','Alex Exemplo, CPF fictício, Rua B, 10, Curitiba, PR','area']]
const sinal=(...nomes)=>({assinaturas:nomes})
const bloco=(titulo,texto)=>texto?{titulo,texto}:null
const dia=v=>v.cidade+', '+v.data+'.'
const tabela=linhas=>({linhas})
export const reais=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}).replaceAll('\u00a0',' ')
const numeros='zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(' ')
function grupo(n){
 if(n<20)return numeros[n]
 if(n===100)return 'cem'
 const div=n>=100?100:10
 const lista=div===100?'_ cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos':'_ _ vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'
 return lista.split(' ')[Math.floor(n/div)]+(n%div?' e '+grupo(n%div):'')
}
export function extenso(centavos){
 const inteiro=Math.floor(centavos/100),fracao=centavos%100
 let s=''
 for(const fator of [1000000,1000,1]){
  const n=Math.floor(inteiro/fator)%1000
  if(!n)continue
  if(s)s+=inteiro% (fator*1000)===n*fator&&(n<100||n%100===0)?' e ':' '
  s+=fator===1000&&n===1?'mil':grupo(n)+(fator===1000000?n===1?' milhão':' milhões':fator===1000?' mil':'')
 }
 if(inteiro)s+=inteiro===1?' real':inteiro%1000000===0?' de reais':' reais'
 if(fracao)s+=(s?' e ':'')+grupo(fracao)+(fracao===1?' centavo':' centavos')
 return s||'zero reais'
}
export const modelos={
 75:{
  titulo:'Declaração de comparecimento',
  campos:[['instituicao','Instituição','Centro de Formação Exemplo'],pessoa,['evento','Atividade','entrevista de seleção'],['data','Data do comparecimento','2027-03-01','date'],['chegada','Chegada','09:15','time'],['partida','Saída no mesmo dia','10:30','time'],cidade,['assinante','Responsável e cargo','Alex Exemplo, coordenador'],contato],
  corpo:v=>['Declaramos que '+v.nome+' compareceu à instituição '+v.instituicao+' em '+v.data+', das '+v.chegada+' às '+v.partida+', para a seguinte atividade.',bloco('Atividade',v.evento),bloco('Local',v.cidade),bloco('Contato para conferência',v.contato),sinal(v.assinante)]
 },
 76:{
  titulo:'Carta de recomendação profissional',
  campos:[['nome','Pessoa recomendada','Marina Exemplo'],['funcao','Função exercida','assistente de operações'],['empresa','Empresa ou projeto','Oficina Exemplo'],...periodo,['vinculo','Como acompanharam o trabalho?','Supervisionei as entregas semanais da equipe.','area'],descricao('Exemplo de contribuição e resultado','Marina organizou as ordens por prioridade e reduziu o tempo de triagem da equipe.'),['perfil','Competências e indicação','Recomendo Marina para atividades de planejamento pela atenção aos prazos e comunicação clara.','area'],['assinante','Nome e função de quem recomenda','Alex Exemplo, gerente'],contato,...local],
  corpo:v=>[dia(v),'A quem possa interessar,','Recomendo '+v.nome+', que atuou na função de '+v.funcao+' em '+v.empresa+', de '+v.inicio+' a '+v.fim+'.',v.vinculo,v.descricao,v.perfil,'Contato para referências · '+v.contato,sinal(v.assinante)]
 },
 77:{
  titulo:'Autorização para retirada de encomenda',
  campos:[['destinatario','Destinatário e identificação','Alex Exemplo, documento fictício A'],['portador','Pessoa autorizada e identificação','Marina Exemplo, documento fictício B'],['pedido','Código do pedido ou de rastreio','EXEMPLO-001'],['unidade','Ponto de retirada e endereço','Loja Exemplo, Rua das Flores, 123'],['fim','Válida até','2027-03-10','date'],...local],
  corpo:v=>['Eu, '+v.destinatario+', autorizo '+v.portador+' a retirar exclusivamente a encomenda identificada a seguir.',bloco('Pedido ou rastreio',v.pedido),bloco('Local autorizado',v.unidade),'Autorização válida para uma única retirada até '+v.fim+', sem transferência a terceiros.',dia(v),sinal('Destinatário')]
 },
 78:{
  titulo:'Recibo de aluguel',
  campos:[['recebe','Quem recebeu','Marina Exemplo'],['paga','Quem pagou','Alex Exemplo'],['imovel','Endereço do imóvel','Rua das Flores, 123, apto. 4, Curitiba, PR'],['competencia','Mês e ano de referência','Fevereiro de 2027'],['valor','Valor recebido em R$','1150,00','moeda'],['tipo','Pagamento','Integral',['Integral','Parcial']],['saldo','Saldo em aberto em R$','250,00','saldo',v=>v.tipo==='Parcial'],['detalhe','Composição do valor?','Aluguel de R$ 1.000,00 e condomínio de R$ 150,00.','area'],['meio','Forma de pagamento','Pix'],cidade,['data','Data do pagamento','2027-03-05','date']],
  corpo:v=>['Recebi de '+v.paga+' a quantia de '+v.valor+(v.centavos?' ('+extenso(v.centavos)+')':'')+' por '+v.meio+'.',bloco('Imóvel',v.imovel),bloco('Referência',v.competencia),bloco('Composição',v.detalhe),v.tipo==='Parcial'?'Pagamento parcial. Saldo em aberto para o período indicado · '+v.saldo+'.':'Pagamento integral do valor referente ao período indicado.',dia(v),sinal(v.recebe)]
 },
 43:{
  titulo:'Recibo de pagamento',
  campos:[['tipo','Tipo de recibo','Pagamento',['Pagamento','Prestação de serviço','Aluguel']],['recebe','Quem recebeu','Oficina Exemplo'],['paga','Quem pagou','Marina Exemplo'],valor,descricao('Referente a','Reparo de uma bicicleta, conforme ordem 014.'),cidade,['data','Data do pagamento','2027-03-10','date']],
  corpo:v=>['Recebi de '+v.paga+' a quantia de '+v.valor+(v.centavos?' ('+extenso(v.centavos)+')':'')+'.',bloco(v.tipo==='Aluguel'?'Imóvel e período':v.tipo==='Prestação de serviço'?'Serviço realizado':'Referente a',v.descricao),dia(v),sinal(v.recebe)]
 },
 39:{
  titulo:'Currículo',
  campos:[pessoa,contato,['cargo','Cargo desejado','Jovem aprendiz em administração'],['resumo','Resumo profissional?','Estudante com interesse em organização de documentos e atendimento.','area'],['experiencia','Experiência ou projetos?','Feira escolar · organizei inscrições e conferi a lista de participantes.','area'],['formacao','Formação','Ensino médio em andamento · conclusão prevista em 2027.','area'],['cursos','Cursos e habilidades?','Planilhas básicas, organização de arquivos e atendimento.','area']],
  corpo:v=>[v.contato,bloco('Objetivo',v.cargo),bloco('Perfil',v.resumo),bloco('Experiência e projetos',v.experiencia),bloco('Formação',v.formacao),bloco('Cursos e habilidades',v.cursos)]
 },
 47:{
  titulo:'Orçamento de serviços',
  campos:[['fornecedor','Fornecedor e contato','Estúdio Exemplo · contato@example.org'],cliente,data,['itens','Produtos ou serviços',null,'itens'],['termos','Pagamento, prazo e validade','Válido por 10 dias. Entrega em cinco dias úteis. Pagamento via Pix.','area']],
  corpo:v=>[v.fornecedor,'Cliente · '+v.cliente+'   |   Emissão · '+v.data,tabela(v.itens),bloco('Total',v.total),bloco('Condições',v.termos)]
 },
 62:{titulo:'Folha de ponto',corpo:v=>['Colaborador · '+v.nome+'     Mês · '+v.mes,tabela(v.itens),'Total do mês · '+v.total+'     (+1 indica saída no dia seguinte)',sinal('Colaborador','Responsável')]},
 63:{
  titulo:'Carta de pedido de demissão',
  campos:[['aviso','Aviso prévio','Pedir dispensa',['Cumprir aviso','Pedir dispensa']],pessoa,['empresa','Empresa','Comércio Exemplo'],['cargo','Cargo','Assistente administrativo'],['saida','Último dia de trabalho proposto','2027-03-31','date'],...local],
  corpo:v=>['À empresa '+v.empresa+',','Eu, '+v.nome+', comunico meu pedido de demissão do cargo de '+v.cargo+'.',v.aviso==='Pedir dispensa'?'Solicito a dispensa do cumprimento do aviso prévio e proponho encerrar minhas atividades em '+v.saida+'. Peço a confirmação por escrito da decisão e das condições aplicáveis.':'Informo minha intenção de cumprir o aviso prévio, com término previsto para '+v.saida+', a confirmar com a empresa.','Solicito a confirmação do recebimento desta carta.',dia(v),sinal(v.nome)]
 },
 64:{
  titulo:'Declaração de residência',
  campos:[['tipo','Para quem é a declaração?','Outra pessoa',['Para mim','Outra pessoa']],['nome','Nome de quem declara','Marina Exemplo'],['morador','Nome de quem reside no endereço','Alex Exemplo','text',v=>v.tipo==='Outra pessoa'],descricao('Endereço completo com CEP','Rua das Flores, 15, Centro, Curitiba, PR, CEP 80000-000'),...local],
  corpo:v=>['Eu, '+v.nome+', declaro para os devidos fins que '+(v.morador?v.morador+' reside':'resido')+' no seguinte endereço.',v.descricao,'Declaro que as informações prestadas são verdadeiras e assumo responsabilidade por elas.',dia(v),sinal(v.nome)]
 },
 65:{
  titulo:'Declaração de trabalho',
  campos:[['tipo','Quem emite?','Organização',['Organização','Profissional autônomo']],['empresa','Nome da organização','Comércio Exemplo','text',v=>v.tipo==='Organização'],['responsavel','Nome e cargo de quem assina','Alex Exemplo, gerente','text',v=>v.tipo==='Organização'],['nome','Nome do profissional','Marina Exemplo'],['cargo','Atividade','assistente administrativa'],['periodo','Período','desde fevereiro de 2026'],['horario','Horários e dias?','Segunda a sexta, das 9h às 17h'],contato,...local],
  corpo:v=>[v.empresa?'A organização '+v.empresa+', representada por '+v.responsavel+', declara que '+v.nome+' exerce a atividade de '+v.cargo+' '+v.periodo+'.':'Eu, '+v.nome+', declaro exercer por conta própria a atividade de '+v.cargo+' '+v.periodo+'.',bloco('Jornada informada',v.horario),'Contato para confirmação · '+v.contato,dia(v),sinal(v.responsavel||v.nome)]
 },
 66:{
  titulo:'Ordem de serviço',
  campos:[['numero','Número da ordem','014'],['prestador','Prestador e contato','Oficina Exemplo · contato@example.org'],cliente,descricao('Solicitação e estado do bem','Bicicleta com corrente desgastada. Substituir a corrente e testar as marchas.'),['pecas','Materiais e condições','Corrente nova e lubrificante. Consultar antes de qualquer gasto adicional.','area'],valor,['entrega','Previsão de entrega','2027-03-10','date'],...local],
  corpo:v=>['Nº '+v.numero+'   |   '+v.prestador,'Cliente · '+v.cliente,bloco('Solicitação',v.descricao),bloco('Materiais e condições',v.pecas),'Valor autorizado · '+v.valor,'Entrega prevista · '+v.entrega,dia(v),sinal('Autorização do cliente','Aceite na entrega')]
 },
 67:{
  titulo:'Ata de reunião',
  campos:[['assunto','Tema da reunião','Planejamento da feira'],['local','Local e horário','Sala 2, das 9h às 10h'],data,['presentes','Participantes','Marina Exemplo e Alex Exemplo','area'],descricao('Pauta e assuntos discutidos','Reserva do espaço e compra de materiais.'),['decisoes','Decisões, responsáveis e prazos','Alex solicitará três cotações até 10/03. Marina reservará a sala até 05/03.','area'],['nome','Responsável pela ata','Marina Exemplo']],
  corpo:v=>[v.assunto,v.data+' · '+v.local,bloco('Participantes',v.presentes),bloco('Pauta e discussão',v.descricao),bloco('Decisões e próximos passos',v.decisoes),sinal(v.nome)]
 },
 68:{
  titulo:'Ofício de solicitação',
  campos:[['numero','Número e ano','015/2027'],['origem','Organização remetente','Associação Exemplo'],['destino','Destinatário','Secretaria de Cultura'],['assunto','Assunto','Reserva do auditório'],descricao('Solicitação e justificativa','Solicitamos o auditório em 20 de março, das 14h às 16h, para uma oficina aberta a 30 pessoas. Agradecemos a confirmação de disponibilidade.'),['nome','Nome e função','Marina Exemplo, coordenadora'],contato,...local],
  corpo:v=>['Ofício nº '+v.numero+' · '+v.origem,dia(v),'Destinatário · '+v.destino,bloco('Assunto',v.assunto),v.descricao,'Contato para resposta · '+v.contato,'Atenciosamente,',sinal(v.nome)]
 },
 69:{
  titulo:'Requerimento',
  campos:[['destino','Órgão ou setor','Secretaria acadêmica'],pessoa,descricao('O que deseja solicitar?','a emissão de uma segunda via do certificado de informática de 2025'),['motivo','Justificativa','Extravio do certificado original.','area'],['anexos','Anexos?','Comprovante de matrícula'],contato,...local],
  corpo:v=>['Ao setor responsável · '+v.destino,'Eu, '+v.nome+', solicito '+v.descricao,bloco('Justificativa',v.motivo),bloco('Documentos anexos',v.anexos),'Contato · '+v.contato,dia(v),sinal(v.nome)]
 },
 70:{
  titulo:'Contrato de aluguel residencial',
  campos:[...partes('Locador','Locatário'),descricao('Endereço e descrição do imóvel','Apartamento 11, Rua do Parque, 20, Curitiba, PR, com uma vaga.'),...periodo,['valor','Aluguel mensal em R$','1800,00','moeda'],['pagamento','Vencimento e forma de pagamento','Dia 5 do mês seguinte ao uso, por transferência.'],['despesas','Encargos, garantia e reajuste','Água e energia por conta do locatário. Sem garantia. Sem reajuste no prazo inicial.','area'],['devolucao','Vistoria e devolução','Registrar as condições em laudo anexo e combinar a vistoria de saída por escrito.','area'],...local],
  corpo:v=>[bloco('Locador',v.a),bloco('Locatário',v.b),bloco('1. Objeto','O locador cede ao locatário, exclusivamente para moradia, o imóvel a seguir. '+v.descricao),bloco('2. Prazo e aluguel','De '+v.inicio+' a '+v.fim+'. Aluguel mensal de '+v.valor+'. '+v.pagamento),bloco('3. Encargos e garantia',v.despesas),bloco('4. Conservação e devolução','O locatário cuidará do imóvel, ressalvado o desgaste normal. '+v.devolucao),dia(v),sinal('Locador','Locatário')]
 },
 71:{
  titulo:'Contrato de prestação de serviços',
  campos:[...partes('Contratante','Contratado'),descricao('Serviços e entregas','Produção de catálogo de 12 páginas em PDF com uma rodada de revisão.'),...periodo,valor,termos,['aceite','Responsabilidades e aceite','O cliente entrega os textos e confere a prova. O prestador faz a revisão e envia o PDF final.','area'],['mudanca','Alterações e encerramento','Alterações por acordo escrito. Em caso de encerramento, registrar as entregas e apurar os valores devidos.','area'],...local],
  corpo:v=>[bloco('Contratante',v.a),bloco('Contratado',v.b),bloco('1. Objeto','O contratado se compromete a realizar os seguintes serviços. '+v.descricao),bloco('2. Prazo e remuneração','Execução de '+v.inicio+' a '+v.fim+'. O contratante pagará '+v.valor+'. '+v.termos),bloco('3. Responsabilidades e aceite',v.aceite),bloco('4. Alterações e encerramento',v.mudanca),dia(v),sinal('Contratante','Contratado')]
 },
 72:{
  titulo:'Contrato de compra e venda de bem móvel',
  campos:[...partes('Vendedor','Comprador'),descricao('Bem, identificação e acessórios','Câmera digital modelo EX, série 001, com carregador.'),['estado','Conservação e defeitos conhecidos','Usada, com risco na lateral e bateria de autonomia reduzida.','area'],valor,termos,['entrega','Prazo e local da entrega','Entrega em 10/03/2027 na Rua A, 25, Curitiba, PR.'],...local],
  corpo:v=>[bloco('Vendedor',v.a),bloco('Comprador',v.b),bloco('1. Bem negociado','O vendedor concorda em vender e o comprador em adquirir o seguinte bem. '+v.descricao),bloco('2. Estado informado',v.estado),bloco('3. Preço e pagamento','O comprador pagará '+v.valor+'. '+v.termos),bloco('4. Entrega',v.entrega),'As partes registrarão separadamente a entrega e o recebimento do valor.',dia(v),sinal('Vendedor','Comprador')]
 },
 73:{
  titulo:'Procuração particular',
  campos:[...partes('Outorgante','Procurador'),descricao('Ato específico autorizado','retirar o certificado do curso de informática de 2026'),['destino','Instituição e local','Escola Exemplo, Curitiba, PR'],['fim','Validade até','2027-03-31','date'],...local],
  corpo:v=>[bloco('Outorgante',v.a),bloco('Procurador',v.b),'Por este instrumento, nomeio a pessoa acima identificada como procurador exclusivamente para '+v.descricao+'.','Instituição e local · '+v.destino,'A presente autorização é válida até '+v.fim+', sem poderes para substabelecer ou praticar outros atos.',dia(v),sinal('Outorgante')]
 },
 74:{
  titulo:'Autorização de viagem para menor',
  campos:[['tipo','Destino da viagem','Nacional',['Nacional','Internacional']],['menor','Nome, nascimento e documento do menor','Criança Exemplo, 15/06/2015, documento fictício','area'],['responsaveis','Responsáveis, vínculo e documentos','Responsável Exemplo, mãe, documento fictício','area'],['acompanhante','Acompanhante e documento ou viagem desacompanhada','Acompanhante Exemplo, tia, documento fictício','area'],descricao('Origem, destino e trajeto','De Curitiba a Florianópolis e retorno de ônibus.'),...periodo,contato,...local],
  corpo:v=>[bloco('Viagem',v.tipo),bloco('Criança ou adolescente',v.menor),bloco('Responsáveis legais',v.responsaveis),'Na condição de responsável legal, autorizo a viagem descrita abaixo, observados os requisitos das autoridades competentes.',bloco('Acompanhamento',v.acompanhante),bloco('Itinerário',v.descricao),'Período autorizado de '+v.inicio+' a '+v.fim+'.','Contato · '+v.contato,dia(v),sinal('Responsável legal','Outro responsável, se exigido')]
 }
}
