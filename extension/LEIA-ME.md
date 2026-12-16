# Quase 11 · 1.6.0

Extensão independente para transformar a nova aba do Chrome em um espaço de produtividade, com dashboard, tarefas, projetos, seis temas e acesso aos seus apps.

## Instalar

1. Baixe `quase-11-v1.6.0.zip` na release do GitHub.
2. Extraia todo o ZIP para uma pasta permanente.
3. Abra `chrome://extensions`, ative Modo do desenvolvedor e escolha Carregar sem compactação.
4. Selecione a pasta `quase-11` que contém `manifest.json`.
5. Abra uma nova aba. Fixe o ícone Quase 11 no menu de extensões para abrir o painel lateral.

Chrome 116 ou posterior. Não precisa compilar, instalar dependências npm ou executar servidor. A substituição da nova aba e as APIs do painel lateral dependem da extensão instalada.

## Temas

Use o ícone de paleta no cabeçalho: Aurora (padrão), Ametista, Oceano, Jade, Cobre e Rosa. A escolha fica salva neste perfil e acompanha o dashboard, os diálogos, o painel de tarefas e a moldura do painel de apps. Os sites externos conservam sua própria aparência.

## Apps

No ícone de quatro quadrados do cabeçalho, escolha o modo de abertura de cada app:

- **Janela reutilizável:** uma janela popup por aplicativo. Trocar de app recolhe o anterior. Recolher minimiza sem encerrar; Reabrir recupera a mesma janela. Fechar pelo X encerra a janela e a próxima abertura cria outra.
- **Painel no Chrome:** solicita o site dentro do painel lateral com iframe. Alguns sites bloqueiam essa incorporação. Abrir em janela recupera o popup existente do app ou cria o primeiro. Recolher conteúdo oculta o iframe atual; fechar o painel nativo pode recriar o documento.

Discord, WhatsApp, Notion, Trello e os demais atalhos abrem os sites oficiais. Isso não importa mensagens ou quadros para o dashboard. O registro das janelas usa `chrome.storage.session`: o reinício do worker é suportado; reiniciar o Chrome ou recarregar externamente a extensão pode limpar esse registro.

## Tarefas, projetos e backup

Crie projetos e tarefas com prazo e prioridade. Filtros, resumo, calendário, atividade e progresso usam os dados locais. O timer de foco acompanha o horário final enquanto a página muda.

Ctrl+K abre a busca; N cria uma tarefa fora dos campos de texto. Configurações permite exportar e importar backup JSON. A importação substitui os dados atuais após confirmação. O arquivo `exemplo-para-demonstracao.json` contém dados fictícios.

Tarefas, preferências e temas ficam neste perfil. Exporte seus dados antes de desinstalar ou mudar a pasta da extensão. Para atualizar uma instalação existente, preserve a mesma pasta e recarregue a extensão. A renomeação para Quase 11 mantém as chaves de armazenamento anteriores para preservar compatibilidade.

## Escopo

É um protótipo local de produtividade. IA, colaboração multiusuário, sincronização entre computadores e integrações de dados por API não estão implementadas. Não houve validação de mensagens, chamadas ou quadros após autenticação.

Permissões: `storage` e `sidePanel`. O código não lê senhas, mensagens ou histórico de navegação. Não há Native Messaging ou aplicação auxiliar. O timer não gera alarme com o navegador fechado.

Quase 11 é uma implementação independente inspirada no fluxo do Quase Dez. Não é oficial, não usa o código do aplicativo original nem acessa sua conta nele. Os ícones de aplicativos têm créditos em `assets/CREDITOS.md`.
