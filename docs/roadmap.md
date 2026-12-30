# Desenvolvimento em blocos

A sequência organiza entregas verificáveis e não estabelece prazos. Os identificadores E0–E8 foram preservados para manter as referências existentes. Os códigos RF identificam os [requisitos](requisitos.md) e os códigos D apontam para as [decisões](decisoes.md). O andamento fica em [progresso](progresso.md).

| Bloco | Entrega | Evidência para concluir |
| --- | --- | --- |
| E0 | Contexto e documentação inicial | Requisitos, fontes, alternativas, decisões em aberto e sequência de trabalho acessíveis a partir do README. |
| E1 | Avaliação antes de implementar | Registrar D01, D02 para o núcleo e D07. Definir cenários de validação por plataforma, riscos e condições que exigiriam rever a escolha. |
| E2 | Primeiro fluxo de cálculo, RF01–RF02 | Converter CAP/DAP e calcular área individual com memória consultável offline. Demonstrar testes do motor isolado, validação na interface e abertura sem rede no cenário escolhido. |
| E3 | Histórico e exportação, RF09–RF10 | Resolver D03. Salvar um cálculo, fechar, reabrir offline, exportar PDF e XLSX e conferir os dois arquivos contra o registro. Testar falha ao salvar. |
| E4 | Parcela e estatística, RF03 e RF08 | Resolver D05. Verificar expansão por hectare, unidades equivalentes, séries pequenas, ausências e casos indefinidos. |
| E5 | Volumes e fator de forma, RF04–RF05 | Definir em D04 as convenções de volume. Conferir o cilindro e a razão com um volume cubado conhecido e impedir combinações incompatíveis. |
| E6 | Cubagem rigorosa, RF07 | Concluir D04. Conferir os três métodos com trechos cilíndricos e afilados, comprimentos diferentes e dados incompletos. |
| E7 | Modelos volumétricos configuráveis, RF06 | Resolver D06. Reproduzir um exemplo de fonte verificada e testar domínio, unidades e preservação de versões no histórico. |
| E8 | Validação em campo e preparação para distribuição | Executar os fluxos essenciais nas plataformas alvo, verificar atualização, persistência, legibilidade e exportação sem rede. Registrar limitações conhecidas. |

Em cada incremento de cálculo, incluir referência técnica, memória, validação e testes automatizados de regressão. A partir de E3, conferir também a recuperação do registro e os dois formatos de exportação para cada função nova.

## Execução dos blocos

Trabalhar na ordem apresentada. E1 fecha as escolhas necessárias para iniciar o código. E2 entrega um fluxo completo e pequeno, do formulário ao resultado offline, que servirá de base para os demais cálculos.

Em cada bloco, definir as entradas e os resultados esperados, implementar o escopo delimitado e verificar os critérios da tabela. Registrar em progresso a entrega, as evidências e as limitações antes de iniciar o próximo bloco. Um bloco parcialmente concluído continua identificado como em andamento.

E3 antecipa histórico e exportação para que as funções seguintes já nasçam integradas ao uso real. A divisão entre motor científico, coordenação, interface e armazenamento segue a [arquitetura](arquitetura.md), consolidada em E1.

## Evolução futura

Login, monetização e sincronização ficam para depois dos blocos iniciais, conforme a orientação do usuário. Não há fornecedor, preço ou modelo comercial escolhido.

Ao avaliar E1 e E3, considerar identificadores estáveis, formatos versionados e separação do armazenamento, permitindo uma futura migração do histórico local para contas. Essa preparação não inclui implementar autenticação ou cobrança.

Se essa evolução for iniciada, dividir o trabalho em entregas próprias.

| Entrega futura | Questão principal | Critério a definir antes da implementação |
| --- | --- | --- |
| Contas e login | Como associar o histórico existente a uma conta? | Preservação dos registros, troca de conta no dispositivo e política de acesso offline |
| Sincronização | Como conciliar alterações feitas em aparelhos diferentes? | Regras para conflitos, exclusões, interrupções e recuperação |
| Monetização | Qual benefício será vendido e para quem? | Oferta validada com o público, direitos de acesso e preservação dos compromissos gratuitos |
