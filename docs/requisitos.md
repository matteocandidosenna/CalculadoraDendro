# Requisitos e critérios de aceite

O escopo abaixo descreve o produto pretendido. A [ordem de entrega](roadmap.md) é uma proposta. As convenções matemáticas ficam nas [regras científicas](regras-cientificas.md).

## Situações de uso

- **Em aula**, o estudante informa uma circunferência, acompanha a conversão para diâmetro e confere como a unidade influencia a área calculada.
- **Em campo**, o profissional mede árvores de uma parcela sem sinal de internet, identifica erros de digitação e salva resultados para revisão.
- **No escritório**, o profissional recupera o cálculo original, confere o método e exporta os dados sem redigitação.

## Funções essenciais

| ID | Função | Critério de aceite observável |
| --- | --- | --- |
| RF01 | Converter CAP e DAP | Aceitar qualquer uma das medidas, identificar a outra e preservar a unidade solicitada. A conversão inversa deve recuperar a entrada dentro da tolerância definida. |
| RF02 | Calcular área basal individual | Aceitar diâmetro ou circunferência. Medidas equivalentes devem produzir a mesma área em m². |
| RF03 | Estimar área basal por hectare | Para uma parcela de área fixa, mostrar árvores incluídas, soma em m², área amostrada, fator de expansão e estimativa em m²/ha. Rejeitar área inválida. |
| RF04 | Calcular volume cilíndrico | Exibir a área da base, a altura e o volume em m³, identificado como cilindro de referência. |
| RF05 | Calcular fator de forma | Identificar o volume de referência e o volume cubado. Exibir a razão adimensional e impedir divisão por zero. A operação inversa depende de D04. |
| RF06 | Configurar equações volumétricas | Identificar modelo, versão, coeficientes, unidades, fonte e domínio. Reproduzir um caso de referência e sinalizar incompatibilidades antes de estimar. |
| RF07 | Realizar cubagem rigorosa | Oferecer Smalian, Huber e Newton. Exigir as medições do método, mostrar cada trecho e totalizar apenas os trechos incluídos, com indicação de cobertura. |
| RF08 | Resumir séries de medições | Informar variável, unidade, tamanho da série e indicadores definidos em D05. Identificar valores ausentes e estatísticas indefinidas. |
| RF09 | Consultar histórico local | Salvar e reabrir um cálculo após fechar o aplicativo, preservando os dados e a memória originais mesmo que um modelo seja editado. |
| RF10 | Exportar PDF e Excel | Gerar localmente um relatório legível em PDF e uma planilha Excel (.xlsx) com valores numéricos reutilizáveis, cabeçalhos e unidades. Ambos devem identificar o método e corresponder ao registro selecionado. |

## Critérios comuns

- **Acesso** — concluir os fluxos essenciais sem pagamento, cadastro, envio de medições ou serviço remoto. Testar com a rede desligada desde a abertura, conforme o cenário de distribuição de [D01](decisoes.md).
- **Uso em português brasileiro** — aceitar vírgula decimal, rejeitar separadores ambíguos e identificar campo, unidade esperada e correção em cada erro. Verificar a leitura em tela pequena e a navegação por teclado.
- **Apresentação** — interface sóbria, com refinamento visual ao final. As primeiras telas já devem ter campos legíveis, unidades, mensagens claras e funcionamento adequado em celular e computador. Animações elaboradas não fazem parte do escopo solicitado.
- **Transparência** — permitir consultar a memória de cálculo offline. Um erro de validação deve impedir que um resultado anterior apareça como resposta à entrada atual.
- **Controle dos dados** — avisar quando uma gravação falhar, preservar os dados em uso para exportação e distinguir o histórico local de uma cópia externa. Nenhum formato de exportação deve exigir conexão.

Sincronização em nuvem, contas de usuário e colaboração em tempo real ficam fora do plano inicial. As [decisões pendentes](decisoes.md) delimitam os casos ainda sem critério fechado.
