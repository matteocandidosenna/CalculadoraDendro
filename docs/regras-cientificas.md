# Regras científicas

Este documento define o contrato do motor e a base técnica inicial. Os exemplos são casos sintéticos para testes futuros. As escolhas de produto ainda abertas estão em [decisões](decisoes.md).

## Contrato de cálculo

1. **Determinismo.** Com as mesmas entradas normalizadas, método, parâmetros e versão, o motor deve produzir os mesmos valores e diagnósticos. Não consultar interface, relógio, rede ou histórico para calcular.
2. **Unidades.** Guardar valor e unidade de origem. Validar a grandeza antes de converter. Nas relações geométricas abaixo, usar m, m² e m³. Converter cm para m dividindo por 100 antes de elevar ao quadrado. Para modelos empíricos, respeitar exatamente as unidades da publicação.
3. **Validação.** Distinguir ausência de zero. Rejeitar números não finitos, unidades incompatíveis, divisores nulos e resultados não finitos. Exigir CAP, DAP, altura, comprimento e área da parcela positivos. Não presumir limites biológicos universais. Tratar a ponta do fuste conforme D04.
4. **Precisão.** Usar a precisão disponível de π e conservar os valores numéricos sem arredondamento intermediário. Aplicar casas decimais apenas à apresentação. Nunca alimentar um cálculo ou uma célula numérica com o texto formatado da tela.
5. **Memória.** Registrar método e versão, fonte, hipóteses, entradas originais, conversões, variáveis, fórmula, substituição, etapas intermediárias, resultado, unidade e avisos. A apresentação deve indicar quando exibe uma aproximação.

## Convenções de entrada e apresentação de E1

Estas são decisões de implementação do projeto, sem atribuição de precisão metrológica às medições.

- Aceitar vírgula ou ponto como separador decimal, sem agrupamento de milhares. Assim, `12,5` e `12.5` representam o mesmo valor. `1.234` significa um inteiro e 234 milésimos. Informar essa convenção junto à entrada.
- Remover espaços externos e validar o texto inteiro. Rejeitar espaços internos, separadores misturados ou repetidos, unidades no campo numérico e texto residual. `1.234,56`, `1 234` e `20cm` são inválidos. Não converter apenas um prefixo do texto.
- Nos campos iniciais, usar notação decimal comum, com dígitos antes e depois do separador quando presente. Valores como `0,5` são válidos. Notação exponencial poderá ser avaliada para importação e modelos em blocos posteriores.
- Exibir resultados em pt-BR. A alteração da unidade converte o valor existente, sem reinterpretar o número digitado como outra medida.
- Oferecer ajuste de 0 a 8 casas decimais na apresentação. Se um resultado positivo parecer zero, indicar que é menor que a menor unidade exibida e permitir aumentar as casas. Não substituir o valor interno por zero.

| Grandeza | Unidades de entrada previstas | Unidade inicial | Casas iniciais de exibição |
| --- | --- | --- | --- |
| CAP e DAP | cm ou m | cm | 2 em cm, 4 em m |
| Área basal individual | Calculada em E2 | m² | 4 |
| Altura e comprimento | m | m | 2 |
| Área da parcela | m² ou ha | m² | 2 em m², 4 em ha |
| Área basal por hectare | Calculada em E4 | m²/ha | 2 |
| Volume | m³ | m³ | 4 |
| Fator de forma | Adimensional | Adimensional | 4 |

As casas são padrões de leitura escolhidos pelo assistente, ajustáveis pelo usuário. CAP/DAP em cm e m usam passos de exibição equivalentes. A entrada original mantém sua representação, sem arredondamento ao salvar. Para estatísticas, aplicar a convenção da grandeza correspondente após resolver D05.

### Tolerâncias iniciais dos testes de E2

Comparar o valor calculado `a` com a referência independente `b` por `|a − b| ≤ max(atol, rtol × |b|)`. Ambos devem ser finitos. A tolerância absoluta tem a unidade da comparação. A relativa é adimensional.

| Grandeza comparada | Tolerância absoluta (atol) | Tolerância relativa (rtol) |
| --- | --- | --- |
| CAP/DAP normalizados em m | 0,000000000001 m (10⁻¹² m) | 10⁻¹² |
| CAP/DAP expressos em cm | 0,0000000001 cm (10⁻¹⁰ cm) | 10⁻¹² |
| Área basal individual em m² | 0,00000000000001 m² (10⁻¹⁴ m²) | 10⁻¹² |

Esses limites iniciais acomodam diferenças numéricas nas poucas operações geométricas de E2 e permanecem muito abaixo dos passos de apresentação. Não são limites de erro de medição. Conversões de tolerância preservam a grandeza entre cm e m.

Verificar em E2 se os testes detectam erros deliberados de unidade e arredondamento intermediário. Casos muito pequenos também precisam de comparação relativa e positividade, sem permitir que o piso absoluto aceite resultado zero indevido. Reavaliar os limites com evidência se os casos extremos exigirem. Não ampliar tolerâncias apenas para fazer um teste passar. Definir tolerâncias de somas, volumes e modelos antes dos respectivos blocos.

## Relações verificadas

### Circunferência, diâmetro e área

CAP é a circunferência à altura do peito e DAP é o diâmetro à altura do peito. A referência convencional é 1,30 m do solo. A conversão pressupõe seção circular e medidas na mesma posição. Casos especiais de medição em campo dependem do protocolo adotado. [Silva e Paula Neto, PDF pp. 22–24](https://files.cercomp.ufg.br/weby/up/284/o/Livro_Dendrometria__Aleixo.pdf#page=22).

| Grandeza | Relação | Condição |
| --- | --- | --- |
| Circunferência e diâmetro | `CAP = π × DAP` e `DAP = CAP / π` | Mesma unidade de comprimento |
| Área seccional individual à altura do peito | `g = π × DAP² / 4 = CAP² / (4π)` | Comprimentos em m, resultado em m² |
| Área basal da parcela | `G_parcela = Σ gᵢ` | Somar as árvores incluídas uma única vez |
| Área basal por hectare | `F = 10 000 / A` e `G_ha = G_parcela × F` | Uma parcela de área fixa `A` em m², resultado em m²/ha |

A expansão usa a equivalência de 1 ha a 10 000 m². Não estender automaticamente o estimador para amostragem de área variável ou para combinar parcelas de tamanhos diferentes. [Floriano, seção 3.1.1, método de área fixa](https://www.repositorio.ufal.br/bitstream/123456789/8194/1/Invent%C3%A1rio%20Florestal.pdf).

### Cilindro de referência e fator de forma

Para altura total `h` em m e área `g` no DAP em m², o volume cilíndrico é `V_cil = g × h` em m³. Para o volume cubado `V_cub` em m³ da mesma árvore, o fator de forma relativo ao DAP é `f₁,₃ = V_cub / V_cil`, adimensional. Identificar a extensão cubada e a condição de casca. Não combinar volume parcial e altura total como se cobrissem o mesmo trecho. [Silva e Paula Neto, PDF pp. 104–105](https://files.cercomp.ufg.br/weby/up/284/o/Livro_Dendrometria__Aleixo.pdf#page=104).

A relação inversa `V_est = f₁,₃ × V_cil` fornece uma estimativa quando se aplica um fator informado. Sua inclusão depende de D04. Não adotar fator padrão sem origem e aplicabilidade documentadas.

### Cubagem por trecho

Sejam `L` o comprimento do trecho em m e `g₀`, `gₘ` e `g₁` as áreas em m² no início, no ponto médio e no fim. Para diâmetro local `d` em m, usar `π × d² / 4` na posição correspondente. O ponto médio requer medição própria quando exigido pelo método.

| Método | Volume do trecho em m³ | Fonte em Silva e Paula Neto |
| --- | --- | --- |
| Smalian | `L × (g₀ + g₁) / 2` | [PDF p. 125](https://files.cercomp.ufg.br/weby/up/284/o/Livro_Dendrometria__Aleixo.pdf#page=125) |
| Huber | `L × gₘ` | [PDF pp. 123–124](https://files.cercomp.ufg.br/weby/up/284/o/Livro_Dendrometria__Aleixo.pdf#page=124) |
| Newton | `L × (g₀ + 4 × gₘ + g₁) / 6` | [PDF p. 122](https://files.cercomp.ufg.br/weby/up/284/o/Livro_Dendrometria__Aleixo.pdf#page=122) |

Somar os volumes dos trechos sem sobreposição, usando cada comprimento real. Se houver posições, verificar a ordem e sinalizar lacunas. Não completar toco ou ponta por suposição. Distinguir o subtotal medido do volume total da árvore.

### Estatística básica

Proposta para D05, aplicada a uma variável em unidade comum, com `n` observações válidas `xᵢ`.

- Para `n ≥ 1`, apresentar contagem, mínimo, máximo, média `x̄ = Σ xᵢ / n` e mediana. Ordenar os valores para a mediana e usar o central ou a média dos dois centrais quando a contagem for par. [NIST/SEMATECH, seção 1.3.5.1](https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm).
- Para `n ≥ 2`, o desvio padrão **amostral** é `s = √(Σ (xᵢ − x̄)² / (n − 1))`. Abaixo desse tamanho, indicar que está indefinido. [NIST/SEMATECH, seção 1.3.5.6](https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm).

### Equações volumétricas configuráveis

Ainda não há modelo ou coeficiente selecionado. Para cada modelo, registrar publicação e localização exata, expressão, significado e unidades das variáveis, coeficientes, espécie ou população, região, intervalos de ajuste, tipo de volume, tratamento de casca e eventuais transformações e correções indicadas na fonte. Delimitar o uso fora do domínio em D06. Distinguir configuração informada pelo usuário de modelo conferido pelo projeto.

## Verificação automatizada prevista

Para cada método, comparar com um resultado obtido de forma independente, testar conversões equivalentes, limites e entradas inválidas. As tolerâncias de E2 estão acima e resolvem D02 para esse núcleo. Definir as das demais grandezas antes de executar seus testes. Testar formatação separadamente.

| Caso sintético | Resultado esperado, sem arredondamento |
| --- | --- |
| DAP de 20 cm e altura de 15 m | CAP de `20π` cm, `g = 0,01π` m² e `V_cil = 0,15π` m³ |
| Mesmo cilindro e `V_cub = 0,075π` m³ | `f₁,₃ = 0,5` |
| DAP de 20 e 30 cm em 500 m² | `G_parcela = 0,0325π` m², `F = 20` e `G_ha = 0,65π` m²/ha |
| Trecho de 3 m com áreas inicial, média e final de 0,09, 0,04 e 0,01 m² | Smalian 0,15 m³, Huber 0,12 m³ e Newton 0,13 m³ |
| Trecho cilíndrico com área constante `g` | Os três métodos retornam `g × L` |
| Série de 10, 20 e 30 cm | Média e mediana de 20 cm, desvio padrão amostral de 10 cm |
| Parcela de área zero ou Newton sem medição central | Erro identificado na entrada correspondente, sem resultado numérico |

## Identificação das fontes

Os links acima indicam as páginas do arquivo digital ou as seções consultadas. Antes de incluir um novo método, conferir a expressão no original, anotar as hipóteses e acrescentar um caso verificável.

- Silva, José Antônio Aleixo da e Paula Neto, Francisco de. *Princípios básicos de dendrometria*. Recife, UFRPE, 1979. Versão digital atualizada por José Imaña-Encinas e Otacílio Antunes Santana.
- Floriano, Eduardo Pagel. *Inventário florestal*. 1ª ed. Rio Largo, AL, Edição do Autor, 2021.
- NIST/SEMATECH. *e-Handbook of Statistical Methods*. Seções “Measures of Location” e “Measures of Scale”.
