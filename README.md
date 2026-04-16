# 🎮 Jogo da Velha Tático

Um Jogo da Velha moderno e estiloso, construído com HTML, CSS e JavaScript puros — sem dependências externas.

![Screenshot do Jogo](./screenshot.png)

---

## ✨ Funcionalidades

### Modos de Jogo
- **2 Jogadores** — Jogue localmente com um amigo
- **vs Computador** — Enfrente uma IA com 3 níveis de dificuldade:
  - 🟢 **Fácil** — Jogadas aleatórias
  - 🟡 **Médio** — Mistura de estratégia e aleatoriedade
  - 🔴 **Impossível** — Algoritmo Minimax (imbatível)

### Personalização
- 📝 Nomes personalizáveis para cada jogador
- 🎯 Escolha de quem começa (X ou O)
- ⏱️ Temporizador por jogada (sem limite, 10s, 15s ou 30s)
- 🏆 Sistema de séries: **Livre**, **Melhor de 3** ou **Melhor de 5**

### Visual e Efeitos
- 🌙 Tema **Escuro** e ☀️ **Claro** com alternância
- ✨ Animação de **linha riscando** a sequência vencedora
- 🎊 **Confetes** na tela ao vencer
- 🔊 **Efeitos sonoros** (via Web Audio API, sem arquivos externos)
- 💫 Micro-animações e efeito Glassmorphism

### Extras
- 📊 **Placar** com destaque do jogador ativo
- 📜 **Histórico de partidas** com resultado de cada rodada
- 🔵 **Indicador visual da série** (bolinhas coloridas)
- 💾 Preferências de tema e som salvas no navegador

---

## 🚀 Como Jogar

Não é necessário instalar nada. Basta abrir o arquivo `index.html` no seu navegador:

```
index.html  ← Abrir este arquivo
style.css
script.js
```

Ou acesse online: **[👉 Jogar Agora](#)** *(substitua pelo seu link após o deploy)*

---

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| **HTML5** | Estrutura e semântica |
| **CSS3** | Estilização, animações, Glassmorphism, temas |
| **JavaScript** | Lógica do jogo, IA (Minimax), Web Audio API |
| **SVG** | Animação da linha de vitória |

> Nenhuma biblioteca ou framework externo foi utilizado. O projeto é 100% vanilla.

---

## 📁 Estrutura do Projeto

```
📂 jogo-da-velha/
├── index.html      # Página principal (menu, jogo, resultado)
├── style.css       # Estilos, temas e animações
├── script.js       # Lógica, IA, sons e confetes
├── screenshot.png  # Screenshot do jogo
└── README.md       # Documentação
```

---

## 📄 Licença

Este projeto é de uso livre. Sinta-se à vontade para estudar, modificar e compartilhar.
