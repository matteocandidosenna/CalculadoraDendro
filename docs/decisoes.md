# Decisões do projeto

O registro da entrevista abaixo atualiza o estado das decisões. A tabela preserva as questões e os critérios originais. D01 e D07 estão resolvidas, D02 está resolvida para E2 e D03–D06 continuam abertas. As etapas remetem ao [roadmap](roadmap.md).

## Entrevista de E1 em 30/12/2026

- **D01 resolvida.** Android e Windows com igual prioridade, primeiro acesso online aceito, navegador com opção de ícone. Play Store depois da validação pelo navegador (8A). Esse cenário favorece PWA.
- **D02 resolvida para E2.** CAP/DAP em cm ou m, alturas e comprimentos em m, parcelas em m² ou ha. Exibição predefinida e ajustável. Vírgula ou ponto decimal sem separadores de milhares (10A). Convenções iniciais e tolerâncias do núcleo definidas pelo assistente nas [regras científicas](regras-cientificas.md). Completar tolerâncias das novas grandezas antes de implementá-las.
- **D07 resolvida documentalmente.** O usuário delegou a escolha técnica ao assistente. A base adotada, alternativas e condições de revisão estão em [arquitetura](arquitetura.md). A escolha ainda precisa de validação prática.
- **Interface e sequência.** Visual sóbrio com refinamento ao final. Começar com cálculo individual (9A), com ressalva do usuário sobre a facilidade da evolução. Reutilizar o motor por registro nas futuras tabelas. A entrada em lote exige identificação de árvores, validação e erros por linha e testes próprios. Não é considerada trivial.

## Entrevista de E3 em 31/12/2026

- **D03 resolvida.** Salvar somente por ação explícita, sem pergunta após cada cálculo. Mostrar data, tipo, entrada e principais resultados. Excluir com confirmação. Exportar e importar uma cópia JSON própria do histórico. Abrir registros exatamente como foram salvos.
- **Exportação resolvida para E3.** PDF contém resultado, fórmulas, etapas, hipóteses e referência técnica. Excel contém resultados e memória de cálculo. Os três formatos são gerados localmente.
- **Uso local.** O histórico fica no IndexedDB do navegador. Não há login, nuvem ou servidor de dados.

## Questões e critérios

| ID | Questão a resolver | Encaminhamento proposto | Resolver até |
| --- | --- | --- | --- |
| D01 | Quais dispositivos e sistemas são prioritários? O primeiro uso precisa funcionar sem internet? É aceitável distribuir arquivos por HTTPS? | Descrever instalação, uso em campo e atualização para cada plataforma. Se houver exigência de primeiro uso offline, incluir distribuição por pacote local. | E1, antes de escolher a arquitetura |
| D02 | Quais unidades serão aceitas, como interpretar separadores, quantas casas exibir e quais tolerâncias usar nos testes? | Começar com CAP/DAP em cm ou m, alturas e comprimentos em m e parcelas em m² ou ha. Montar uma tabela por grandeza com exemplos de entrada, precisão de exibição e tolerância justificada separadamente. | E1 para o núcleo e antes de cada nova grandeza |
| D03 | O que salvar automaticamente? Como excluir, copiar e restaurar o histórico? | Avaliar salvamento explícito, exclusão confirmada e cópia estruturada para restauração. Definir o conteúdo de PDF e XLSX e os volumes de dados esperados. | E3, antes de definir o armazenamento definitivo |
| D04 | Como tratar casca, altura comercial ou total, toco, ponta e diâmetro terminal zero? Oferecer estimativa com fator informado? | Documentar protocolos com exemplos de campo. Distinguir volume cubado, volume de referência e estimativa. Indicar quando o total é parcial. | E5 antes de volumes e E6 antes de cubagem |
| D05 | Quais séries e indicadores estatísticos atender? Como lidar com ausências, parcela vazia e várias parcelas? | Avaliar os indicadores das [regras científicas](regras-cientificas.md). Começar pela parcela individual de área fixa. Definir separadamente outros desenhos de amostragem. | E4 |
| D06 | Permitir apenas parâmetros de modelos documentados ou também expressões personalizadas? Como tratar extrapolação? | Priorizar modelos parametrizados com exemplo publicado. Definir validação de domínio e distinção entre fontes verificadas e configurações próprias. Se houver expressões livres, restringir operações e impedir execução de código arbitrário. | E7 |
| D07 | Qual combinação de tecnologias atende às condições de campo e aos requisitos de manutenção? | Comparar as [alternativas técnicas](arquitetura.md) com base em D01 e D02. Registrar justificativa, riscos restantes e critérios para rever a escolha. | E1, antes da implementação |

Ao resolver uma questão, registrar aqui a data, a escolha, as alternativas consideradas, a justificativa e a evidência. Atualizar o documento afetado e manter o identificador para rastrear a decisão.
