# Quase 11

Um espaço para seus projetos, tarefas e ferramentas, direto na nova aba do Chrome.

**Dashboard · Painel lateral · Seis temas · Uma janela reutilizável por app**

![Dashboard Quase 11 no tema Aurora, com dados fictícios](docs/dashboard.jpg)

## Baixar e instalar

1. Abra a [release mais recente](https://github.com/OtavioNotFound/quase-11/releases/latest) e baixe o arquivo `quase-11-v1.6.0.zip`.
2. Extraia o ZIP para uma pasta permanente.
3. No Chrome, abra `chrome://extensions` e ative **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e selecione a pasta `quase-11` que contém `manifest.json`.
5. Abra uma nova aba. Fixe o ícone da extensão para abrir o painel lateral junto de qualquer site.

Para instalar a partir do código-fonte deste repositório, selecione a pasta `extension/` no passo 4. Requer Chrome 116 ou posterior. Não precisa de servidor, dependências npm ou compilação para usar.

## O que funciona

- Projetos e tarefas com prazo, prioridade, conclusão, filtros e busca.
- Resumo, calendário, atividade e progresso calculados a partir dos dados locais.
- Timer de foco persistente ao trocar de aba.
- Favoritos, biblioteca e inclusão de sites HTTP/HTTPS.
- Seis temas completos: Aurora, Ametista, Oceano, Jade, Cobre e Rosa.
- Preferência individual de abertura: janela reutilizável ou painel embutido.
- Exportação e importação de backup JSON, incluindo temas e preferências.

**Aurora** é o tema padrão. Use o ícone de paleta no topo para escolher outro. Nova aba e painel de tarefas compartilham os mesmos dados neste perfil do Chrome.

## Apps e janelas

Discord, WhatsApp, Notion, Trello e os outros apps abrem seus sites oficiais.

**Janela reutilizável:** cada app conserva seu próprio popup do Chrome. Abrir outro recolhe o anterior. Reabrir recupera a mesma janela, sem criar outra nem acrescentar uma aba à janela principal. Fechar pelo X encerra a janela. Reiniciar o navegador ou recarregar externamente a extensão pode limpar o registro temporário das janelas.

**Painel no Chrome:** solicita o site dentro do painel lateral usando iframe. Alguns sites bloqueiam esse modo. O botão Abrir em janela recupera o popup existente ou cria o primeiro. Fechar o painel nativo pode recriar o documento. Os sites mantêm sua própria aparência; o tema da extensão colore a moldura e os controles.

Abrir o site de um serviço não importa seus dados para o dashboard. Não são integrações por API.

## Dados e permissões

Permissões: `storage` e `sidePanel`. O dashboard guarda dados no perfil do navegador, sem servidor de tarefas ou sincronização em nuvem. Não lê mensagens, senhas ou histórico de navegação. Os sites externos realizam suas próprias conexões normais.

Exporte um backup nas configurações antes de desinstalar, reinstalar ou trocar a pasta. Para atualizar uma instalação existente, preserve a pasta carregada pelo Chrome. As chaves internas anteriores foram mantidas na renomeação para preservar compatibilidade.

Ctrl+K abre a busca e N cria uma tarefa fora dos campos de texto. O exemplo JSON incluído na extensão contém dados fictícios e sua importação substitui os registros atuais após confirmação.

## Desenvolvimento e verificações

Com Node.js 20 ou posterior:

```sh
npm test
npm run package
```

Não há dependências externas. O pacote e seu SHA-256 são gerados em `dist/`. A pasta distribuída dentro do ZIP chama-se `quase-11/`.

As verificações cobrem modelo e backup, manifest e worker, gerenciamento independente de janelas, concorrência e contraste das seis paletas. Os testes de API usam uma simulação de Chrome; a revisão manual e os limites estão em [VERIFICACAO.md](extension/VERIFICACAO.md).

## Escopo e créditos

Este é um protótipo local. IA, colaboração entre pessoas, sincronização entre computadores e integração de dados com APIs externas não estão implementadas. Não foram testados mensagens, chamadas ou quadros após login nos serviços.

Quase 11 é uma implementação independente inspirada no fluxo do Quase Dez. Não é oficial, não usa o código do produto original e não acessa sua conta nele. Logos de terceiros mantêm suas respectivas marcas; fontes e créditos estão em [CREDITOS.md](extension/assets/CREDITOS.md).
