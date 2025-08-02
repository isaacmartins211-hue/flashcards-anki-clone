# Flashcards - Clone do Anki

Um aplicativo web completo de flashcards com algoritmo de repetição espaçada SuperMemo SM-2, idêntico ao Anki. Desenvolvido com HTML5, CSS3 e JavaScript vanilla.

## 🚀 Funcionalidades Principais

### ✅ Sistema de Flashcards
- Cards com frente e verso
- Suporte a HTML básico e caracteres especiais
- Sistema de tags para organização

### ✅ Algoritmo de Repetição Espaçada (SM-2)
- Implementação exata do SuperMemo SM-2 usado pelo Anki
- 4 níveis de avaliação: Again, Hard, Good, Easy
- Cálculo automático de intervalos e fator de facilidade
- Agendamento inteligente de revisões

### ✅ Interface Responsiva
- Design limpo similar ao Anki desktop
- Totalmente responsivo para mobile e desktop
- Modo escuro/claro
- Animações suaves e micro-interações

### ✅ Importação de Dados
- Importação via arquivo CSV
- Formato: "Frente","Verso","Tags" (opcional)
- Preview dos cards antes da importação
- Parsing robusto com suporte a aspas e caracteres especiais

### ✅ Estatísticas Detalhadas
- Estatísticas globais e por deck
- Tracking de precisão e performance
- Contadores de cards novos, em revisão e total
- Facilidade média por deck

### ✅ Recursos Avançados
- Timer de sessão de estudo
- Sistema de busca dentro dos decks
- Persistência local com LocalStorage
- Atalhos de teclado
- Exportação de progresso

## 🎮 Como Usar

### Criando um Deck
1. Clique em "Criar Novo Deck" ou no botão "+" na sidebar
2. Digite o nome do deck e descrição (opcional)
3. Clique em "Criar"

### Importando Cards via CSV
1. Clique no botão "📁" no header ou "Importar Deck CSV"
2. Digite o nome do novo deck
3. Selecione o arquivo CSV no formato correto
4. Visualize o preview dos cards
5. Clique em "Importar"

#### Formato do CSV
```csv
"Hello","Olá","saudação"
"Goodbye","Tchau","despedida"
"Thank you","Obrigado","agradecimento"
```

### Estudando
1. Clique em um deck na sidebar para iniciar o estudo
2. Leia a frente do card
3. Clique em "Mostrar Resposta" ou pressione Espaço
4. Avalie sua resposta:
   - **Again** (1): Não lembrou - intervalo resetado para 1 dia
   - **Hard** (2): Difícil - intervalo × 1.2
   - **Good** (3): Bom - intervalo × fator de facilidade
   - **Easy** (4): Fácil - intervalo × fator × 1.3

### Atalhos de Teclado
- **Espaço**: Mostrar resposta
- **1**: Again
- **2**: Hard
- **3**: Good
- **4**: Easy

### Visualizando Estatísticas
1. Clique no botão "📊" no header
2. Visualize estatísticas globais e por deck
3. Acompanhe seu progresso e performance

## 🔧 Algoritmo SM-2

O aplicativo implementa o algoritmo SuperMemo SM-2 exatamente como usado no Anki:

### Parâmetros Iniciais
- Intervalo inicial: 1 dia
- Fator de facilidade inicial: 2.5
- Repetições: 0

### Lógica de Avaliação
- **Again (0)**: Repetições = 0, Intervalo = 1 dia, Lapses++
- **Hard (1)**: Intervalo × 1.2
- **Good (2)**: Algoritmo SM-2 padrão
- **Easy (3)**: Intervalo × fator × 1.3

### Cálculo do Fator de Facilidade
```
EF = EF + (0.1 - (5-q) × (0.08 + (5-q) × 0.02))
```
Onde q é a qualidade da resposta (0-3) e EF ≥ 1.3

### Estados dos Cards
- **new**: Cards nunca estudados
- **learning**: Cards com repetições = 0
- **review**: Cards com repetições > 0

## 🎨 Design e UX

### Cores dos Botões de Avaliação
- **Again**: Vermelho (#dc3545)
- **Hard**: Laranja (#fd7e14)
- **Good**: Verde (#28a745)
- **Easy**: Azul (#007bff)

### Temas
- **Claro**: Interface limpa com fundo branco
- **Escuro**: Interface escura para estudos noturnos
- Alternância automática com persistência

### Responsividade
- Layout adaptativo para todas as telas
- Sidebar colapsável em mobile
- Botões otimizados para touch
- Texto legível em qualquer tamanho

## 💾 Persistência de Dados

Todos os dados são salvos localmente no navegador usando LocalStorage:
- Decks e cards
- Progresso de estudo
- Estatísticas
- Configurações de tema
- Histórico de sessões

## 🔍 Busca

Sistema de busca avançado que procura em:
- Frente dos cards
- Verso dos cards
- Tags
- Todos os decks ou deck específico

## 📊 Estatísticas Disponíveis

### Globais
- Total de decks
- Total de cards
- Total de revisões
- Precisão geral

### Por Deck
- Número de cards
- Cards novos
- Cards para revisão
- Facilidade média
- Total de lapses

## 🚀 Tecnologias Utilizadas

- **HTML5**: Estrutura semântica
- **CSS3**: Design responsivo e animações
- **JavaScript ES6+**: Lógica da aplicação
- **LocalStorage**: Persistência de dados
- **Responsive Design**: Mobile-first

## 📱 Compatibilidade

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+
- ✅ Mobile browsers

## 🎯 Recursos Implementados

### ✅ Funcionalidades Principais
- [x] Sistema de flashcards com frente e verso
- [x] Algoritmo SM-2 idêntico ao Anki
- [x] Avaliação por botões: Again, Hard, Good, Easy
- [x] Tracking de estatísticas completo
- [x] Importação de decks via CSV
- [x] Interface responsiva similar ao Anki

### ✅ Algoritmo de Repetição Espaçada
- [x] SuperMemo SM-2 exato do Anki
- [x] Again: intervalo resetado para 1 dia
- [x] Hard: intervalo × 1.2
- [x] Good: intervalo × fator de facilidade
- [x] Easy: intervalo × fator × 1.3
- [x] Fator de facilidade ajustado conforme performance
- [x] Cards novos começam com intervalo de 1 dia

### ✅ Interface Visual
- [x] Design limpo similar ao Anki desktop
- [x] Área principal para exibir cards
- [x] Botões de avaliação com cores específicas
- [x] Contador de cards (novos/revisão/total)
- [x] Menu lateral para navegação entre decks

### ✅ Recursos Extras
- [x] Timer por sessão de estudo
- [x] Estatísticas detalhadas (accuracy, tempo médio)
- [x] Busca dentro dos decks
- [x] Exportação de progresso
- [x] Modo escuro/claro

## 🏁 Como Executar

1. Baixe todos os arquivos do projeto
2. Abra o arquivo `index.html` em qualquer navegador moderno
3. Comece criando um deck ou importando um arquivo CSV
4. Aproveite o estudo com repetição espaçada!

## 📄 Estrutura de Arquivos

```
flashcards-anki/
├── index.html          # Estrutura HTML principal
├── styles.css          # Estilos CSS responsivos
├── script.js           # Lógica JavaScript completa
├── exemplo.csv         # Arquivo CSV de exemplo
└── README.md           # Esta documentação
```

## 🎓 Exemplo de Uso

1. **Importe o arquivo exemplo.csv** para ter cards de teste
2. **Clique no deck "Inglês - Frases Básicas"** para começar
3. **Estude os cards** usando as avaliações apropriadas
4. **Acompanhe seu progresso** nas estatísticas
5. **Experimente o modo escuro** para estudos noturnos

---

**Desenvolvido com ❤️ para estudantes que querem maximizar seu aprendizado através da repetição espaçada.**

