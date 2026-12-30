# Avaliação preliminar da arquitetura

**Estado** — proposta em análise. Nenhuma tecnologia foi adotada ou instalada.

## Distribuição e uso offline

Uma PWA é candidata se houver acesso inicial a uma origem HTTPS para obter os arquivos e preparar o uso offline. Depois desse preparo, a aplicação deve abrir, calcular, consultar referências incorporadas, salvar e exportar com a rede desligada. A hospedagem estática serviria para distribuição e atualizações. Nenhum cálculo dependeria de uma API remota.

Se a primeira abertura também precisar ocorrer sem rede, comparar a PWA com um aplicativo empacotado, distribuído por arquivo ou mídia local. Esse caminho exige avaliar instalação e atualização por plataforma. A [decisão D01](decisoes.md) precede a escolha da tecnologia.

## Limites entre componentes

| Componente | Responsabilidade | Limite |
| --- | --- | --- |
| Interface em pt-BR | Capturar medidas e unidades, interpretar texto, mostrar erros e formatar resultados | Não contém fórmulas de domínio |
| Motor científico | Validar grandezas, normalizar unidades, calcular e devolver valores, etapas e diagnósticos | Funciona isolado de navegador, armazenamento e rede |
| Coordenação dos cálculos | Selecionar método e versão, chamar o motor e associar data e identificador ao registro | Não altera o valor retornado |
| Histórico | Gravar e ler registros versionados, migrar dados de forma verificável | Não recalcula registros antigos durante a leitura |
| Exportação | Produzir PDF e XLSX a partir do mesmo registro usado para consulta | Não lê valores formatados da tela nem replica fórmulas |
| Distribuição | Disponibilizar recursos locais e controlar atualizações | Manter dados do usuário separados dos arquivos substituíveis do aplicativo |

O registro proposto contém identificador, data, versão do formato e a [memória de cálculo](regras-cientificas.md). Uma equação editável deve ter sua configuração preservada no registro. Um recálculo com outra versão deve ser distinguível do resultado anterior.

## Tecnologias candidatas

| Proposta | Benefício esperado | O que comparar ou testar antes de decidir |
| --- | --- | --- |
| PWA e Service Worker | Reuso da interface em celular e computador, com recursos em cache | Comparar com pacote local. Verificar abertura a frio sem rede, atualização interrompida e disponibilidade de fontes, fórmulas e exportadores. |
| React e TypeScript | Componentes para formulários e contratos explícitos para grandezas | Comparar a complexidade com TypeScript sem framework em um fluxo simples e em uma tabela de trechos. Manter validação em tempo de execução. |
| Tailwind CSS | Padronização visual das telas de entrada e consulta | Comparar com CSS convencional quanto à manutenção, legibilidade e tamanho dos arquivos locais. |
| IndexedDB | Histórico estruturado no navegador | Verificar cotas, falhas de gravação, migração e retenção nos dispositivos alvo. Comparar com banco embarcado se houver empacotamento. |
| Vitest | Testes isolados do motor em TypeScript | Avaliar integração com o ambiente escolhido e complementar com testes reais de navegador para persistência e modo offline. |
| Bibliotecas de PDF e XLSX a selecionar | Geração local de arquivos portáteis | Conferir licenças, tamanho, consumo de memória, acentuação, símbolos científicos e preservação de células numéricas. |

## Riscos e evidências para a escolha

- **Primeira carga incompleta.** Só indicar disponibilidade offline depois de conferir os recursos necessários. Testar a interrupção do preparo e a recuperação posterior.
- **Perda de histórico.** O armazenamento do navegador está sujeito a cotas e remoção. Simular falta de espaço, conferir a mensagem de falha e testar a exportação do registro em memória. Definir a política de cópias em D03.
- **Atualização incompatível.** Testar leitura de registros antigos e recuperação de uma migração interrompida. Evitar substituir uma versão funcional por um conjunto incompleto de arquivos.
- **Diferenças entre plataformas.** Executar o fluxo completo nos dispositivos escolhidos em D01 e registrar sistema, navegador, versão e resultados. A avaliação documental ainda não comprova compatibilidade.

Fundamentação da análise web em MDN — [instalação de PWAs](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing), [Service Workers, HTTPS e cache](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers), [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) e [cotas e remoção de dados](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).
