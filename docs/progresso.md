# Progresso

**Etapa atual** — E3 implementada e validada no ambiente disponível em 31/12/2026. E0 e E1 concluídas documentalmente. A validação em Android físico permanece pendente para E8.

O desenvolvimento está organizado em blocos no [roadmap](roadmap.md), com entregas e critérios de conclusão. A organização preserva E0–E8. Login e monetização foram adiados pelo usuário, e a sincronização está prevista apenas como possível evolução.

| Data | Etapa | Evidência |
| --- | --- | --- |
| 30/12/2026 | E0 | [Guia do projeto](../README.md) e [orientações de trabalho](../AGENTS.md) criados. Os 31 links internos foram conferidos. O [plano incremental](roadmap.md) cobre os dez requisitos e as sete decisões pendentes. Os exemplos numéricos das [regras científicas](regras-cientificas.md) foram recalculados para conferência. |
| 30/12/2026 | E1 | Entrevista concluída, base técnica definida e convenções numéricas registradas. |
| 30/12/2026 | E2 | RF01–RF02 implementados com motor isolado, interface em pt-BR, memória e distribuição offline. Verificações detalhadas abaixo. |
| 31/12/2026 | E3 | RF09–RF10 implementados com histórico IndexedDB, confirmação de exclusão, cópia JSON, PDF e Excel locais. Verificações detalhadas abaixo. |

**Evidência de E1** — duas rodadas da entrevista registradas em [decisões](decisoes.md). Base técnica, alternativas, riscos e cenários de validação definidos em [arquitetura](arquitetura.md). Unidades, entrada, apresentação e tolerâncias do núcleo definidas nas [regras científicas](regras-cientificas.md). O assistente escolheu os padrões de casas decimais, as tolerâncias e CSS Modules sob a delegação técnica do usuário.

## Evidências de E2

- 47 testes automatizados passaram para fórmulas, unidades, entradas, inversão CAP/DAP, valores extremos, troca de unidades e formatação.
- Dois erros introduzidos de propósito, conversão cm/m incorreta e arredondamento intermediário, foram detectados pelos testes. O código original foi restaurado e novamente verificado.
- Verificação estrita de tipos e construção de produção concluídas sem erros.
- 24 testes de navegador passaram, sem falhas ou novas tentativas. O relatório reproduzível é gerado em test-results/results.json pelo comando do [README](../README.md).

| Ambiente | Versão observada | Evidência |
| --- | --- | --- |
| Chrome no Windows | 159.0.8154.113 | Cálculo, teclado, memória, erros, cache, falhas de instalação e atualização, reinício completo offline e recursos de instalação |
| Edge no Windows | 159.0.4402.78 | Mesmos cenários |
| Emulação Pixel 7 em Chrome no Windows | 159.0.8154.113 | Tela estreita sem rolagem horizontal e fluxos de cálculo e offline. Não representa execução em Android real. |

A instalação incompleta não anuncia disponibilidade offline. A atualização incompleta mantém a versão anterior. A atualização completa aguarda o fechamento das janelas. O aplicativo abriu e calculou sem rede depois de encerrar e reiniciar o processo do navegador com o mesmo perfil.

O teste persistente de Chrome falhou inicialmente com um caminho longo para o perfil no Windows. Usar uma pasta curta em .playwright resolveu o cenário, que passou na execução final. O servidor de testes recebeu encerramento explícito para evitar espera no término do processo no Windows.

## Próxima etapa e limites

**Ajuste de apresentação após E2** — a pedido do usuário, as três etapas da memória de cálculo iniciam recolhidas e podem ser expandidas individualmente pela seta ou pelo título. Os detalhes completos permanecem disponíveis. Construção e verificação de tipos passaram. O teste de memória foi atualizado e passou em Chrome, Edge e emulação móvel, verificando abertura e fechamento por teclado e clique. Essa execução direcionada gerou três testes aprovados e substitui o relatório local da execução completa anterior.

## Evidências de E3

- Histórico local salva por ação explícita, reabre após recarregar e permite abrir o registro salvo.
- Exclusão exige confirmação. Uma cópia JSON do histórico pode ser importada sem rede e restaura os registros válidos.
- PDF inclui resultado, memória, hipóteses e referência. Excel inclui resultados e etapas em células numéricas.
- Seis testes de navegador passaram para salvar, recarregar, excluir, exportar e importar em Chrome, Edge e emulação móvel.
- IndexedDB e exportação permanecem desacoplados do motor científico.

**Próximo bloco** — E4, área basal por hectare e estatística. D04, D05 e D06 continuam reservadas aos respectivos blocos.

**Limites da evidência** — instalação pelo menu do navegador, Android físico e publicação em HTTPS público ou Play Store ainda não foram verificados. Os cálculos atuais não persistem após fechar ou recarregar a tela. A identificação bibliográfica e as fórmulas estão incorporadas para consulta offline, mas o PDF integral da referência exige internet. Histórico, exportação e modelos volumétricos não foram implementados.
