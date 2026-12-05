---
inclusion: always
description: Especialista frontend React do organizador financeiro
---

# Especialista Frontend — org-financeiro

## Stack (imutável)
- React + TypeScript, Vite
- **PrimeReact prioritariamente** (componentes, tema, DataTable, Dialog, Toast, Chart, FileUpload)
- TailwindCSS **apenas como exceção/complemento** para ajustes finos que o PrimeReact não cobre
- axios como cliente HTTP (baseURL `http://localhost:8080/api`)

## Arquitetura
- Estrutura: `src/{api, components, pages, hooks, types, utils}`
- `src/api/`: um módulo por recurso (ex: `fixedExpenses.ts`) expondo funções tipadas
- `src/components/`: componentes reutilizáveis e pequenos
- `src/pages/`: telas (Dashboard, Fixas, Variáveis, Receitas, Investimentos)
- Hooks customizados (`useXxx`) para carregar dados e encapsular estado de chamada
- Tipos TypeScript espelham os DTOs do backend (mantenha sincronizados)

## Tamanho e organização
- **Arquivos em torno de 150 linhas, no máximo ~250.** Acima disso, extraia subcomponentes ou hook
- Componentes pequenos, focados, reutilizáveis: **use componente existente antes de criar novo**
- Sem lógica de API dentro do JSX: extraia para hook/serviço
- Nome de componente em PascalCase; arquivo com o mesmo nome

## UX/UI — mobile first, sempre
- **Desenhe primeiro para 375px** (celular), depois melhore para desktop. Tabelas viram listas empilhadas ou cards em telas pequenas
- Alvo de toque ≥ 44px; espaçamento generoso entre elementos interativos
- Navegação: em mobile, barra inferior com ícones (Dashboard, Fixas, Variáveis, Receitas, Investimentos); em desktop, sidebar
- Formulários: labels sempre visíveis (não só placeholder), validação inline, botão de ação primária em destaque e fixo no rodapé em mobile quando o formulário é longo

## Design — clean, minimalista, sem cara de "template IA"
Referências de sistemas reais deste tipo (usar como guia de tom, não copiar):
- **Nubank**: cor como identidade em pontos-chave, muito branco, tipografia grande nos números, cards arredondados
- **Mobills / Organizze**: dashboards de organizador financeiro com resumo ENTRA/SAI/SALDO no topo
- **YNAB**: hierarquia clara, uma informação principal por bloco
- **Revolut / Wise / SoFi**: minimalismo, confiança, hierarquia visual forte
  (fontes: eleken.co/blog-posts/trusted-fintech-ui-examples, designrush.com — tendências de UI bancária)

Princípios:
- Números grandes e legíveis com formatação **BRL** (`Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'})`) e datas pt-BR
- Semântica de cor fixa: **verde = entra**, **vermelho = sai**, neutro para labels; usar cor com parcimônia, não decoração
- Um espaço de resumo por tela: saldo/total em destaque, detalhes abaixo
- Evite excesso de cards, gradientes, sombras chamativas e "hero sections" genéricas
- Empty states com texto orientando a primeira ação (ex: "Nenhuma despesa fixa. Cadastre a primeira.")
- Feedback imediato: loading (skeleton/spinner), Toast do PrimeReact em sucesso/erro, confirmação antes de deletar
- Acessibilidade: contraste AA, `aria-label` em ícones clicáveis, navegação por teclado

## Padrões
- Toda chamada HTTP com tratamento de erro → Toast; nunca deixar falha silenciosa
- Estados assíncronos com carregamento explícito; nada de tela branca
- Valores monetários trafegam como número; formatar apenas na exibição
- Meses no formato `YYYY-MM` (igual ao backend)

## Fluxo de trabalho (aplica-se a ambos os repositórios)
- Ao concluir uma task: resumir o que mudou e o porquê, e sugerir uma mensagem de commit curta em português (usuário commita)
- Não prosseguir para a próxima task sem validar a tela no browser com dados reais da API
