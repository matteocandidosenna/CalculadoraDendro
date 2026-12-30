# DendroCalc

Projeto de uma calculadora dendrométrica em português brasileiro para estudantes e profissionais de engenharia florestal. A proposta é permitir que uma pessoa faça cálculos em campo, confira cada etapa e leve os resultados para uma planilha ou relatório.

**Fase atual** — primeira versão funcional do bloco 2. Converte CAP/DAP e calcula área basal individual, com unidades cm/m, memória de cálculo e uso offline após preparo inicial. Histórico e exportação pertencem ao bloco 3 e ainda não estão disponíveis. Veja o [registro de progresso](docs/progresso.md).

## Executar localmente

Use Node.js 22.12 ou superior e npm. As versões das dependências estão fixadas no arquivo de lock. No PowerShell deste ambiente, use `npm.cmd` para evitar a restrição de execução de scripts do shell.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra o endereço local mostrado no terminal. O modo de desenvolvimento não registra Service Worker.

Para testar a versão com preparo offline, execute os comandos abaixo e abra o endereço do preview. Aguarde “Disponível offline neste dispositivo” antes de desconectar.

```powershell
npm.cmd run build
npm.cmd run preview
```

A distribuição pública exige HTTPS. O endereço local é aceito para desenvolvimento. O aplicativo precisa de uma primeira carga online completa. Limpar os dados do navegador remove também o preparo offline. Feche todas as janelas do aplicativo para ativar uma atualização pronta.

## Verificar

```powershell
npm.cmd run test
npm.cmd run test:mutations
npm.cmd run test:e2e
```

Os testes de navegador geram a versão de produção e usam Chrome e Edge instalados no Windows, além de emulação de tela móvel. O servidor de teste ocupa apenas o endereço local, na porta 4173, e é encerrado ao terminar. O relatório fica em `test-results/results.json`. Testes com perfil persistente usam pastas temporárias locais em `.playwright/`.

A verificação de mutações introduz dois erros controlados no motor e restaura o arquivo ao terminar, confirmando que as asserções os detectam. Execute-a sem edição simultânea do motor.

## Organização do código

- `src/domain/` contém as fórmulas, validação numérica e etapas do cálculo.
- `src/application/` interpreta entradas e coordena o cálculo.
- `src/ui/` contém formulários, apresentação e estado do preparo offline.
- `scripts/` gera o pacote offline e os ícones locais.
- `tests/` verifica os fluxos reais e simula falhas de download.

## Compromissos

- Manter gratuitas as funções essenciais, inclusive a exportação dos próprios dados.
- Permitir o uso offline, sem conta obrigatória ou servidor de processamento.
- Expor método, unidades, memória de cálculo e referência técnica de cada resultado.

## Guia de leitura

| Para entender | Consulte |
| --- | --- |
| O que será possível fazer e como verificar cada função | [Requisitos](docs/requisitos.md) |
| Como os cálculos serão definidos e conferidos | [Regras científicas e fontes](docs/regras-cientificas.md) |
| Quais tecnologias foram escolhidas e quais são os riscos | [Arquitetura](docs/arquitetura.md) |
| O que precisa ser decidido antes de cada entrega | [Decisões pendentes](docs/decisoes.md) |
| Em que ordem construir e validar o produto | [Plano incremental](docs/roadmap.md) |
