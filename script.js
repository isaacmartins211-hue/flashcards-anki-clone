// Flashcards - Anki Clone
// Implementação completa com algoritmo SuperMemo SM-2

class FlashcardsApp {
    constructor() {
        this.decks = [];
        this.currentDeck = null;
        this.currentCard = null;
        this.studySession = null;
        this.sessionStartTime = null;
        this.theme = 'light';
        
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.updateUI();
        this.loadTheme();
    }

    // ==================== ALGORITMO SM-2 ====================
    
    /**
     * Implementação do algoritmo SuperMemo SM-2 idêntico ao Anki
     * @param {Object} card - Card a ser processado
     * @param {number} quality - Qualidade da resposta (0=Again, 1=Hard, 2=Good, 3=Easy)
     * @returns {Object} Card atualizado
     */
    processCard(card, quality) {
        const now = new Date();
        
        // Inicializar propriedades se for um card novo
        if (!card.interval) card.interval = 1;
        if (!card.easeFactor) card.easeFactor = 2.5;
        if (!card.repetitions) card.repetitions = 0;
        if (!card.lastReviewed) card.lastReviewed = null;
        if (!card.lapses) card.lapses = 0;
        
        // Atualizar estatísticas
        card.lastReviewed = now.toISOString();
        card.reviewCount = (card.reviewCount || 0) + 1;
        
        // Algoritmo SM-2
        if (quality >= 2) { // Good ou Easy
            if (card.repetitions === 0) {
                card.interval = 1;
            } else if (card.repetitions === 1) {
                card.interval = 6;
            } else {
                card.interval = Math.round(card.interval * card.easeFactor);
            }
            card.repetitions++;
        } else { // Again ou Hard
            card.repetitions = 0;
            card.interval = 1;
            if (quality === 0) { // Again
                card.lapses++;
            }
        }
        
        // Ajustar fator de facilidade
        card.easeFactor = card.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
        if (card.easeFactor < 1.3) {
            card.easeFactor = 1.3;
        }
        
        // Ajustes específicos por qualidade
        switch (quality) {
            case 0: // Again
                card.interval = 1;
                break;
            case 1: // Hard
                card.interval = Math.max(1, Math.round(card.interval * 1.2));
                break;
            case 2: // Good
                // Intervalo já calculado acima
                break;
            case 3: // Easy
                card.interval = Math.round(card.interval * card.easeFactor * 1.3);
                break;
        }
        
        // Calcular próxima data de revisão
        const nextReview = new Date(now);
        nextReview.setDate(nextReview.getDate() + card.interval);
        card.nextReview = nextReview.toISOString();
        
        // Atualizar estado do card
        if (card.repetitions === 0) {
            card.state = 'learning';
        } else {
            card.state = 'review';
        }
        
        return card;
    }

    // ==================== GERENCIAMENTO DE DADOS ====================
    
    loadData() {
        try {
            const savedDecks = localStorage.getItem('flashcards_decks');
            if (savedDecks) {
                this.decks = JSON.parse(savedDecks);
            }
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            this.decks = [];
        }
    }

    saveData() {
        try {
            localStorage.setItem('flashcards_decks', JSON.stringify(this.decks));
        } catch (error) {
            console.error('Erro ao salvar dados:', error);
        }
    }

    // ==================== GERENCIAMENTO DE DECKS ====================
    
    createDeck(name, description = '') {
        const deck = {
            id: this.generateId(),
            name: name,
            description: description,
            cards: [],
            created: new Date().toISOString(),
            lastStudied: null,
            stats: {
                totalCards: 0,
                newCards: 0,
                reviewCards: 0,
                lapses: 0,
                totalReviews: 0,
                averageEase: 2.5
            }
        };
        
        this.decks.push(deck);
        this.saveData();
        this.updateUI();
        return deck;
    }

    deleteDeck(deckId) {
        this.decks = this.decks.filter(deck => deck.id !== deckId);
        if (this.currentDeck && this.currentDeck.id === deckId) {
            this.currentDeck = null;
        }
        this.saveData();
        this.updateUI();
    }

    getDeck(deckId) {
        return this.decks.find(deck => deck.id === deckId);
    }

    // ==================== GERENCIAMENTO DE CARDS ====================
    
    addCard(deckId, front, back, tags = []) {
        const deck = this.getDeck(deckId);
        if (!deck) return null;

        const card = {
            id: this.generateId(),
            front: front,
            back: back,
            tags: tags,
            created: new Date().toISOString(),
            state: 'new',
            interval: 1,
            easeFactor: 2.5,
            repetitions: 0,
            lapses: 0,
            reviewCount: 0,
            lastReviewed: null,
            nextReview: new Date().toISOString()
        };

        deck.cards.push(card);
        this.updateDeckStats(deck);
        this.saveData();
        return card;
    }

    updateDeckStats(deck) {
        const now = new Date();
        const stats = {
            totalCards: deck.cards.length,
            newCards: 0,
            reviewCards: 0,
            lapses: 0,
            totalReviews: 0,
            averageEase: 0
        };

        let totalEase = 0;
        let easeCount = 0;

        deck.cards.forEach(card => {
            if (card.state === 'new' || !card.lastReviewed) {
                stats.newCards++;
            } else {
                const nextReview = new Date(card.nextReview);
                if (nextReview <= now) {
                    stats.reviewCards++;
                }
            }
            
            stats.lapses += card.lapses || 0;
            stats.totalReviews += card.reviewCount || 0;
            
            if (card.easeFactor) {
                totalEase += card.easeFactor;
                easeCount++;
            }
        });

        if (easeCount > 0) {
            stats.averageEase = totalEase / easeCount;
        }

        deck.stats = stats;
    }

    // ==================== SESSÃO DE ESTUDO ====================
    
    startStudySession(deckId) {
        const deck = this.getDeck(deckId);
        if (!deck) return false;

        this.currentDeck = deck;
        this.sessionStartTime = new Date();
        
        // Obter cards para estudar
        const cardsToStudy = this.getCardsToStudy(deck);
        
        if (cardsToStudy.length === 0) {
            alert('Não há cards para estudar neste deck!');
            return false;
        }

        this.studySession = {
            deck: deck,
            cards: cardsToStudy,
            currentIndex: 0,
            cardsStudied: 0,
            startTime: this.sessionStartTime,
            responses: []
        };

        this.showStudySession();
        this.loadNextCard();
        this.startSessionTimer();
        return true;
    }

    getCardsToStudy(deck) {
        const now = new Date();
        const cardsToStudy = [];

        // Cards novos
        const newCards = deck.cards.filter(card => 
            card.state === 'new' || !card.lastReviewed
        ).slice(0, 20); // Limite de 20 cards novos por sessão

        // Cards para revisão
        const reviewCards = deck.cards.filter(card => {
            if (card.state === 'new' || !card.lastReviewed) return false;
            const nextReview = new Date(card.nextReview);
            return nextReview <= now;
        });

        // Combinar e embaralhar
        cardsToStudy.push(...newCards, ...reviewCards);
        return this.shuffleArray(cardsToStudy);
    }

    loadNextCard() {
        if (!this.studySession || this.studySession.currentIndex >= this.studySession.cards.length) {
            this.endStudySession();
            return;
        }

        this.currentCard = this.studySession.cards[this.studySession.currentIndex];
        this.showCard();
        this.updateProgress();
    }

    answerCard(quality) {
        if (!this.currentCard || !this.studySession) return;

        // Processar card com algoritmo SM-2
        this.currentCard = this.processCard(this.currentCard, quality);
        
        // Registrar resposta
        this.studySession.responses.push({
            cardId: this.currentCard.id,
            quality: quality,
            timestamp: new Date().toISOString()
        });

        this.studySession.cardsStudied++;
        this.studySession.currentIndex++;

        // Atualizar deck
        this.updateDeckStats(this.currentDeck);
        this.saveData();

        // Próximo card
        this.loadNextCard();
    }

    endStudySession() {
        if (!this.studySession) return;

        const sessionDuration = new Date() - this.studySession.startTime;
        const minutes = Math.floor(sessionDuration / 60000);
        const seconds = Math.floor((sessionDuration % 60000) / 1000);

        // Atualizar estatísticas do deck
        this.currentDeck.lastStudied = new Date().toISOString();
        this.saveData();

        // Mostrar resumo
        alert(`Sessão finalizada!\nCards estudados: ${this.studySession.cardsStudied}\nTempo: ${minutes}:${seconds.toString().padStart(2, '0')}`);

        this.studySession = null;
        this.currentCard = null;
        this.showWelcomeScreen();
        this.updateUI();
    }

    // ==================== IMPORTAÇÃO CSV ====================
    
    parseCSV(csvText, deckName) {
        const lines = csvText.split('\n').filter(line => line.trim());
        const cards = [];
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            try {
                // Parse CSV considerando aspas
                const fields = this.parseCSVLine(line);
                
                if (fields.length >= 2) {
                    const front = fields[0].trim();
                    const back = fields[1].trim();
                    const tags = fields[2] ? fields[2].split(',').map(tag => tag.trim()) : [];
                    
                    if (front && back) {
                        cards.push({ front, back, tags });
                    }
                }
            } catch (error) {
                console.warn(`Erro na linha ${i + 1}: ${error.message}`);
            }
        }
        
        return cards;
    }

    parseCSVLine(line) {
        const fields = [];
        let current = '';
        let inQuotes = false;
        let i = 0;
        
        while (i < line.length) {
            const char = line[i];
            
            if (char === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    // Aspas duplas escapadas
                    current += '"';
                    i += 2;
                } else {
                    // Início ou fim de aspas
                    inQuotes = !inQuotes;
                    i++;
                }
            } else if (char === ',' && !inQuotes) {
                // Separador de campo
                fields.push(current);
                current = '';
                i++;
            } else {
                current += char;
                i++;
            }
        }
        
        fields.push(current);
        return fields;
    }

    importCSV(csvText, deckName) {
        try {
            const cards = this.parseCSV(csvText, deckName);
            
            if (cards.length === 0) {
                throw new Error('Nenhum card válido encontrado no arquivo CSV');
            }
            
            // Criar deck
            const deck = this.createDeck(deckName);
            
            // Adicionar cards
            cards.forEach(cardData => {
                this.addCard(deck.id, cardData.front, cardData.back, cardData.tags);
            });
            
            this.updateUI();
            return { success: true, count: cards.length };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // ==================== BUSCA ====================
    
    searchCards(query, deckId = null) {
        const results = [];
        const searchTerm = query.toLowerCase();
        
        const decksToSearch = deckId ? [this.getDeck(deckId)] : this.decks;
        
        decksToSearch.forEach(deck => {
            if (!deck) return;
            
            deck.cards.forEach(card => {
                const frontMatch = card.front.toLowerCase().includes(searchTerm);
                const backMatch = card.back.toLowerCase().includes(searchTerm);
                const tagsMatch = card.tags.some(tag => tag.toLowerCase().includes(searchTerm));
                
                if (frontMatch || backMatch || tagsMatch) {
                    results.push({
                        card: card,
                        deck: deck,
                        matchType: frontMatch ? 'front' : (backMatch ? 'back' : 'tags')
                    });
                }
            });
        });
        
        return results;
    }

    // ==================== INTERFACE ====================
    
    setupEventListeners() {
        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Header buttons
        document.getElementById('stats-btn').addEventListener('click', () => {
            this.showStatsModal();
        });

        document.getElementById('import-btn').addEventListener('click', () => {
            this.showImportModal();
        });

        // Welcome screen buttons
        document.getElementById('welcome-import-btn').addEventListener('click', () => {
            this.showImportModal();
        });

        document.getElementById('welcome-create-btn').addEventListener('click', () => {
            this.showCreateDeckModal();
        });

        // Create deck modal
        document.getElementById('create-deck-btn').addEventListener('click', () => {
            this.showCreateDeckModal();
        });

        document.getElementById('confirm-create-deck').addEventListener('click', () => {
            this.handleCreateDeck();
        });

        document.getElementById('cancel-create-deck').addEventListener('click', () => {
            this.hideModal('create-deck-modal');
        });

        // Import modal
        document.getElementById('csv-file-input').addEventListener('change', (e) => {
            this.handleFileSelect(e);
        });

        document.getElementById('confirm-import').addEventListener('click', () => {
            this.handleImport();
        });

        document.getElementById('cancel-import').addEventListener('click', () => {
            this.hideModal('import-modal');
        });

        // Study session
        document.getElementById('show-answer-btn').addEventListener('click', () => {
            this.showAnswer();
        });

        document.getElementById('again-btn').addEventListener('click', () => {
            this.answerCard(0);
        });

        document.getElementById('hard-btn').addEventListener('click', () => {
            this.answerCard(1);
        });

        document.getElementById('good-btn').addEventListener('click', () => {
            this.answerCard(2);
        });

        document.getElementById('easy-btn').addEventListener('click', () => {
            this.answerCard(3);
        });

        document.getElementById('end-session-btn').addEventListener('click', () => {
            this.endStudySession();
        });

        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) {
                    this.hideModal(modal.id);
                }
            });
        });

        // Close modal on background click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal(modal.id);
                }
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });
    }

    handleKeyboard(e) {
        if (this.studySession && this.currentCard) {
            // Durante sessão de estudo
            if (e.code === 'Space') {
                e.preventDefault();
                if (document.getElementById('show-answer-btn').style.display !== 'none') {
                    this.showAnswer();
                }
            } else if (e.code === 'Digit1') {
                e.preventDefault();
                this.answerCard(0); // Again
            } else if (e.code === 'Digit2') {
                e.preventDefault();
                this.answerCard(1); // Hard
            } else if (e.code === 'Digit3') {
                e.preventDefault();
                this.answerCard(2); // Good
            } else if (e.code === 'Digit4') {
                e.preventDefault();
                this.answerCard(3); // Easy
            }
        }
    }

    updateUI() {
        this.updateDeckList();
        this.updateCardCounts();
    }

    updateDeckList() {
        const deckList = document.getElementById('deck-list');
        deckList.innerHTML = '';

        this.decks.forEach(deck => {
            this.updateDeckStats(deck);
            
            const deckElement = document.createElement('div');
            deckElement.className = 'deck-item';
            deckElement.innerHTML = `
                <div class="deck-name">${this.escapeHtml(deck.name)}</div>
                <div class="deck-stats">
                    ${deck.stats.newCards} novos • ${deck.stats.reviewCards} revisão
                </div>
            `;
            
            deckElement.addEventListener('click', () => {
                this.selectDeck(deck.id);
            });
            
            deckList.appendChild(deckElement);
        });
    }

    selectDeck(deckId) {
        const deck = this.getDeck(deckId);
        if (!deck) return;

        // Atualizar UI
        document.querySelectorAll('.deck-item').forEach(item => {
            item.classList.remove('active');
        });
        
        event.currentTarget.classList.add('active');
        
        // Iniciar sessão de estudo
        this.startStudySession(deckId);
    }

    updateCardCounts() {
        let totalNew = 0;
        let totalReview = 0;
        let totalCards = 0;

        this.decks.forEach(deck => {
            totalNew += deck.stats.newCards;
            totalReview += deck.stats.reviewCards;
            totalCards += deck.stats.totalCards;
        });

        document.getElementById('new-count').textContent = totalNew;
        document.getElementById('review-count').textContent = totalReview;
        document.getElementById('total-count').textContent = totalCards;
    }

    showWelcomeScreen() {
        document.getElementById('welcome-screen').classList.remove('hidden');
        document.getElementById('study-session').classList.add('hidden');
    }

    showStudySession() {
        document.getElementById('welcome-screen').classList.add('hidden');
        document.getElementById('study-session').classList.remove('hidden');
        
        if (this.currentDeck) {
            document.getElementById('current-deck-name').textContent = this.currentDeck.name;
        }
    }

    showCard() {
        if (!this.currentCard) return;

        document.getElementById('front-text').innerHTML = this.currentCard.front;
        document.getElementById('back-text').innerHTML = this.currentCard.back;
        
        // Mostrar frente, esconder verso
        document.getElementById('card-front').classList.remove('hidden');
        document.getElementById('card-back').classList.add('hidden');
        document.getElementById('show-answer-btn').classList.remove('hidden');
        document.getElementById('answer-buttons').classList.add('hidden');
    }

    showAnswer() {
        document.getElementById('card-back').classList.remove('hidden');
        document.getElementById('show-answer-btn').classList.add('hidden');
        document.getElementById('answer-buttons').classList.remove('hidden');
    }

    updateProgress() {
        if (!this.studySession) return;

        const progress = (this.studySession.cardsStudied / this.studySession.cards.length) * 100;
        document.getElementById('progress-fill').style.width = `${progress}%`;
        document.getElementById('cards-studied').textContent = this.studySession.cardsStudied;
        document.getElementById('cards-total').textContent = this.studySession.cards.length;
    }

    // ==================== MODAIS ====================
    
    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
        
        // Limpar formulários
        if (modalId === 'create-deck-modal') {
            document.getElementById('deck-name-input').value = '';
            document.getElementById('deck-description-input').value = '';
        } else if (modalId === 'import-modal') {
            document.getElementById('import-deck-name').value = '';
            document.getElementById('csv-file-input').value = '';
            document.getElementById('import-preview').classList.add('hidden');
            document.getElementById('confirm-import').disabled = true;
        }
    }

    showCreateDeckModal() {
        this.showModal('create-deck-modal');
        document.getElementById('deck-name-input').focus();
    }

    handleCreateDeck() {
        const name = document.getElementById('deck-name-input').value.trim();
        const description = document.getElementById('deck-description-input').value.trim();
        
        if (!name) {
            alert('Por favor, insira um nome para o deck.');
            return;
        }
        
        this.createDeck(name, description);
        this.hideModal('create-deck-modal');
    }

    showImportModal() {
        this.showModal('import-modal');
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const csvText = e.target.result;
            this.previewCSV(csvText);
        };
        reader.readAsText(file);
    }

    previewCSV(csvText) {
        try {
            const cards = this.parseCSV(csvText, 'preview');
            const previewContainer = document.getElementById('preview-content');
            
            previewContainer.innerHTML = '';
            
            cards.slice(0, 5).forEach(card => {
                const cardElement = document.createElement('div');
                cardElement.className = 'preview-card';
                cardElement.innerHTML = `
                    <div class="preview-front">${this.escapeHtml(card.front)}</div>
                    <div class="preview-back">${this.escapeHtml(card.back)}</div>
                `;
                previewContainer.appendChild(cardElement);
            });
            
            if (cards.length > 5) {
                const moreElement = document.createElement('div');
                moreElement.textContent = `... e mais ${cards.length - 5} cards`;
                moreElement.style.textAlign = 'center';
                moreElement.style.color = 'var(--text-secondary)';
                previewContainer.appendChild(moreElement);
            }
            
            document.getElementById('import-preview').classList.remove('hidden');
            document.getElementById('confirm-import').disabled = false;
            
        } catch (error) {
            alert('Erro ao processar arquivo CSV: ' + error.message);
        }
    }

    handleImport() {
        const deckName = document.getElementById('import-deck-name').value.trim();
        const fileInput = document.getElementById('csv-file-input');
        
        if (!deckName) {
            alert('Por favor, insira um nome para o deck.');
            return;
        }
        
        if (!fileInput.files[0]) {
            alert('Por favor, selecione um arquivo CSV.');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const result = this.importCSV(e.target.result, deckName);
            
            if (result.success) {
                alert(`Deck importado com sucesso! ${result.count} cards adicionados.`);
                this.hideModal('import-modal');
            } else {
                alert('Erro ao importar: ' + result.error);
            }
        };
        reader.readAsText(fileInput.files[0]);
    }

    showStatsModal() {
        const statsContent = document.getElementById('stats-content');
        
        // Calcular estatísticas globais
        let totalCards = 0;
        let totalReviews = 0;
        let totalLapses = 0;
        let totalDecks = this.decks.length;
        
        this.decks.forEach(deck => {
            totalCards += deck.stats.totalCards;
            totalReviews += deck.stats.totalReviews;
            totalLapses += deck.stats.lapses;
        });
        
        const accuracy = totalReviews > 0 ? ((totalReviews - totalLapses) / totalReviews * 100).toFixed(1) : 0;
        
        statsContent.innerHTML = `
            <div class="stats-grid">
                <div class="stat-item">
                    <h4>Total de Decks</h4>
                    <div class="stat-value">${totalDecks}</div>
                </div>
                <div class="stat-item">
                    <h4>Total de Cards</h4>
                    <div class="stat-value">${totalCards}</div>
                </div>
                <div class="stat-item">
                    <h4>Total de Revisões</h4>
                    <div class="stat-value">${totalReviews}</div>
                </div>
                <div class="stat-item">
                    <h4>Precisão</h4>
                    <div class="stat-value">${accuracy}%</div>
                </div>
            </div>
            
            <h4 style="margin-top: 2rem; margin-bottom: 1rem;">Estatísticas por Deck</h4>
            <div class="deck-stats-list">
                ${this.decks.map(deck => `
                    <div class="deck-stat-item">
                        <h5>${this.escapeHtml(deck.name)}</h5>
                        <div class="deck-stat-details">
                            <span>Cards: ${deck.stats.totalCards}</span>
                            <span>Novos: ${deck.stats.newCards}</span>
                            <span>Revisão: ${deck.stats.reviewCards}</span>
                            <span>Facilidade Média: ${deck.stats.averageEase.toFixed(2)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        this.showModal('stats-modal');
    }

    // ==================== TIMER ====================
    
    startSessionTimer() {
        if (this.sessionTimer) {
            clearInterval(this.sessionTimer);
        }
        
        this.sessionTimer = setInterval(() => {
            if (this.sessionStartTime) {
                const elapsed = new Date() - this.sessionStartTime;
                const minutes = Math.floor(elapsed / 60000);
                const seconds = Math.floor((elapsed % 60000) / 1000);
                document.getElementById('session-time').textContent = 
                    `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }

    // ==================== TEMA ====================
    
    loadTheme() {
        const savedTheme = localStorage.getItem('flashcards_theme') || 'light';
        this.setTheme(savedTheme);
    }

    toggleTheme() {
        const newTheme = this.theme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    setTheme(theme) {
        this.theme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        document.getElementById('theme-toggle').textContent = theme === 'light' ? '🌙' : '☀️';
        localStorage.setItem('flashcards_theme', theme);
    }

    // ==================== UTILITÁRIOS ====================
    
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Inicializar aplicação
document.addEventListener('DOMContentLoaded', () => {
    window.flashcardsApp = new FlashcardsApp();
});

// Adicionar estilos CSS para estatísticas
const additionalStyles = `
.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
}

.stat-item {
    text-align: center;
    padding: 1rem;
    background-color: var(--bg-secondary);
    border-radius: 8px;
    border: 1px solid var(--border-color);
}

.stat-item h4 {
    margin-bottom: 0.5rem;
    color: var(--text-secondary);
    font-size: 0.875rem;
    font-weight: 500;
}

.stat-value {
    font-size: 2rem;
    font-weight: 600;
    color: var(--accent-primary);
}

.deck-stats-list {
    max-height: 300px;
    overflow-y: auto;
}

.deck-stat-item {
    padding: 1rem;
    margin-bottom: 0.5rem;
    background-color: var(--bg-secondary);
    border-radius: 6px;
    border: 1px solid var(--border-color);
}

.deck-stat-item h5 {
    margin-bottom: 0.5rem;
    color: var(--text-primary);
}

.deck-stat-details {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
    font-size: 0.875rem;
    color: var(--text-secondary);
}

@media (max-width: 768px) {
    .deck-stat-details {
        flex-direction: column;
        gap: 0.25rem;
    }
    
    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}
`;

// Adicionar estilos ao documento
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

