# Plano incremental

A sequência é proposta e não estabelece prazos. Os códigos RF identificam os [requisitos](requisitos.md) e os códigos D apontam para as [decisões](decisoes.md). O andamento fica em [progresso](progresso.md).

| Etapa | Entrega | Evidência para concluir |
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
