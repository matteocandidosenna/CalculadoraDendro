# Arquitetura e avaliação técnica

**Estado** — base de E1 implementada para o escopo de E2. Dependências fixadas em package.json e package-lock.json. Evidências e limites da validação estão em [progresso](progresso.md).

## Distribuição e uso offline

Recomenda-se PWA para Android e Windows, com igual prioridade. O usuário aceitou primeiro acesso online para preparar o dispositivo, uso pelo navegador e opção de instalação por ícone. Depois desse preparo, a aplicação deve abrir, calcular, consultar referências incorporadas, salvar e exportar com a rede desligada. A hospedagem HTTPS serve para distribuição e atualizações. Nenhum cálculo dependerá de uma API remota.

A Play Store será avaliada depois da validação da versão pelo navegador, conforme escolha do usuário. Avaliar Trusted Web Activity com Bubblewrap para reaproveitar a aplicação web em um pacote Android. Essa opção exige associação verificada entre site e aplicativo. Capacitor é uma alternativa se surgirem integrações nativas. Confirmar instalação, offline, exportação e requisitos vigentes da loja antes de distribuir. Não há garantia de aprovação. Referências em [TWA](https://developer.chrome.com/docs/android/trusted-web-activity), [Bubblewrap](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start) e [Capacitor](https://capacitorjs.com/docs).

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

## Base técnica adotada

| Escolha | Justificativa | Alternativa ou verificação necessária |
| --- | --- | --- |
| PWA e Service Worker | Uma interface nas duas plataformas, com recursos em cache após o primeiro uso online aceito | Pacote local se a primeira abertura offline se tornar necessária. Testar abertura sem rede e atualização interrompida em E2. |
| React e TypeScript estrito | Componentes para formulários, tabelas e histórico previstos, com contratos de grandezas | TypeScript sem framework reduz dependências, mas exige coordenação manual das telas. Validar entradas em tempo de execução em ambos os casos. |
| Vite | Construção de arquivos estáticos e ambiente local para React | Verificar tipos separadamente. Um framework com servidor seria reavaliado se surgisse necessidade concreta de processamento remoto. |
| CSS Modules e variáveis CSS | Estilos por componente, base sóbria e poucas dependências | Tailwind foi considerado e fica fora da recomendação inicial. Reavaliar se surgir necessidade de classes utilitárias compartilhadas. |
| IndexedDB | Histórico estruturado no navegador | Verificar cotas, falhas de gravação, migração e retenção nos dispositivos alvo. Comparar com banco embarcado se houver empacotamento. |
| Vitest | Testes isolados do motor em TypeScript integrados ao ambiente Vite | Complementar com testes reais de navegador para persistência e modo offline. |
| Bibliotecas de PDF e XLSX a selecionar | Geração local de arquivos portáteis | Conferir licenças, tamanho, consumo de memória, acentuação, símbolos científicos e preservação de células numéricas. |

Adotar funções puras no motor, composição de componentes e módulos por responsabilidade. Manter identificadores estáveis, formatos versionados e acesso ao armazenamento por contratos, preparando migrações futuras. Fixar versões compatíveis no início de E2 após conferir o ambiente. Referências em [React](https://react.dev/learn/build-a-react-app-from-scratch), [Vite](https://vite.dev/guide/), [verificação de tipos no Vite](https://vite.dev/guide/features.html), [TypeScript estrito](https://www.typescriptlang.org/tsconfig/strict.html) e [Vitest](https://vitest.dev/guide/).

A matriz alvo é Chrome no Android e Chrome e Edge no Windows. Registrar versões efetivamente testadas. Emulação móvel ajuda na verificação da interface, mas a validação em Android físico permanece necessária em E8.

## Implementação de E2

O motor retorna dados e passos estruturados, sem relógio, armazenamento ou acesso ao navegador. A coordenação preserva a entrada textual e a versão do formato. Identificadores persistentes e datas serão acrescentados com o histórico em E3.

A troca de unidade desloca o separador decimal no texto para preservar a medida digitada. Os resultados usam números de ponto flutuante sem arredondamento intermediário. Uma edição invalida o resultado anterior. A memória inclui fórmula, variáveis, substituição, resultado de cada etapa, hipóteses e identificação bibliográfica local.

O processo de construção gera um Service Worker com a lista completa de recursos locais e uma versão derivada do conteúdo. Instalações incompletas descartam o cache novo. Atualizações aguardam o fechamento das janelas antigas. A ativação remove apenas caches antigos com o prefixo do aplicativo. IndexedDB, cópia JSON e exportação local foram implementados em E3. Registros antigos são abertos com os valores salvos e não são recalculados automaticamente.

O pacote contém ícones PNG e manifesto para instalação. A ferramenta Playwright verifica o manifesto e os recursos, mas a instalação pelo menu do navegador e pela Play Store não foi validada em aparelho físico.

## Riscos e evidências para a escolha

- **Primeira carga incompleta.** Só indicar disponibilidade offline depois de conferir os recursos necessários. Testar a interrupção do preparo e a recuperação posterior.
- **Perda de histórico.** O armazenamento do navegador está sujeito a cotas e remoção. Simular falta de espaço, conferir a mensagem de falha e testar a exportação do registro em memória. Definir a política de cópias em D03.
- **Atualização incompatível.** Testar leitura de registros antigos e recuperação de uma migração interrompida. Evitar substituir uma versão funcional por um conjunto incompleto de arquivos.
- **Diferenças entre plataformas.** Executar o fluxo completo nos dispositivos escolhidos em D01 e registrar sistema, navegador, versão e resultados. A avaliação documental ainda não comprova compatibilidade.

Fundamentação da análise web em MDN — [instalação de PWAs](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing), [Service Workers, HTTPS e cache](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers), [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) e [cotas e remoção de dados](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).
