# Verificações — Quase 11 v1.6.0

## Automatizadas

Foram aprovadas 23 verificações: 6 gerais de manifest, arquivos, permissões, configuração do worker, filtros, backup e entradas inválidas; 10 de gerenciamento de janelas; 7 de paletas e compatibilidade do backup. As cores principais de texto e dos botões foram medidas nas seis paletas, com contraste mínimo de 4,5:1 nos pares testados. Isso não equivale a uma auditoria integral de acessibilidade.

As verificações de janela usam uma API Chrome simulada para testar IDs independentes por app, concorrência sem duplicação, minimização, reinício do worker, transferência de atualização, migração do registro antigo, fechamento individual e respeito ao posicionamento manual.

## Revisões manuais anteriores à renomeação

No Chrome instalado, foram exercitados dashboard, painel lateral de tarefas, troca de tema entre telas, persistência de Aurora após recarregar, abertura/recolhimento/reabertura de Discord e reutilização das janelas de WhatsApp, Notion e Trello. A página pública do Trello carregou no iframe; o Notion recusou a conexão e a alternativa de janela funcionou.

Na prévia dos mesmos arquivos foram testadas criação/conclusão de tarefa, filtros, busca, editor, persistência e layout em tela ampla e em 390 × 844. Os registros usados na prévia são fictícios. As seis escolhas de tema foram exercitadas; a moldura do painel de apps acompanhou Cobre e Aurora em outro documento.

## Renomeação 1.6.0

O nome público, títulos, marca do dashboard, avatar padrão, ícones, nome do download de backup e documentação foram atualizados para Quase 11. As chaves internas de armazenamento e o protocolo entre páginas e worker foram preservados para manter a compatibilidade com a instalação existente.

## Limites

Não houve login nos sites, envio de mensagens, chamadas, teste de quadros autenticados ou auditoria exaustiva entre navegadores. As restrições de iframe dos sites continuam valendo. As simulações automatizadas não comprovam o comportamento de cada serviço externo.

A renomeação foi conferida também na instalação existente do Chrome: a nova aba exibiu Quase 11, o botão do navegador passou a Abrir Quase 11 no painel lateral e a marca/avatar padrão passou a Q11. O mesmo identificador instalado e as chaves de armazenamento foram mantidos.
