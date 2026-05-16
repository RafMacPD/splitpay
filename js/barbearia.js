// Proteção de Rota
const user = checkAuth('barbearia');

let selectedBarbeiroId = null;
let selectedServicosIds = new Set();
let barbeiros = [];
let servicos = [];

document.addEventListener('DOMContentLoaded', () => {
    if (!user) return;

    // Configurar interface básica
    document.getElementById('barbeariaNome').textContent = user.nome;
    
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('dateDisplay').textContent = new Date().toLocaleDateString('pt-BR', options);

    document.getElementById('btnLogout').addEventListener('click', logout);

    // Carregar dados
    barbeiros = getBarbeirosPorBarbearia(user.id);
    barbeiros.sort((a, b) => a.nome.localeCompare(b.nome));
    servicos = getServicos();

    renderBarbeiros();
    renderServicos();
    renderHistory();

    // Evento do botão de pagamento
    document.getElementById('btnProcessar').addEventListener('click', processPayment);
});

function renderBarbeiros() {
    const grid = document.getElementById('barbeirosGrid');
    grid.innerHTML = '';

    barbeiros.forEach(barbeiro => {
        const card = document.createElement('div');
        card.className = 'card glass-panel card-interactive barbeiro-card';
        card.dataset.id = barbeiro.id;
        
        // Inicial simples para o avatar
        const inicial = barbeiro.nome.charAt(0).toUpperCase();

        card.innerHTML = `
            <div class="avatar">${inicial}</div>
            <h3 style="font-size: 1.1rem;">${barbeiro.nome}</h3>
        `;

        card.addEventListener('click', () => selectBarbeiro(barbeiro.id, card));
        grid.appendChild(card);
    });
}

function renderServicos() {
    const grid = document.getElementById('servicosGrid');
    grid.innerHTML = '';

    servicos.forEach(servico => {
        const card = document.createElement('div');
        card.className = 'card glass-panel card-interactive servico-card';
        card.dataset.id = servico.id;

        card.innerHTML = `
            <div class="servico-info">
                <strong style="font-size: 1.1rem; margin-bottom: 4px;">${servico.nome}</strong>
                <span class="text-muted">R$ ${servico.preco.toFixed(2).replace('.', ',')}</span>
            </div>
            <div class="custom-checkbox"></div>
        `;

        card.addEventListener('click', () => toggleServico(servico.id, card));
        grid.appendChild(card);
    });
}

function selectBarbeiro(id, cardElement) {
    selectedBarbeiroId = id;
    
    // Atualizar UI dos cards de barbeiro
    document.querySelectorAll('.barbeiro-card').forEach(c => c.classList.remove('selected'));
    cardElement.classList.add('selected');

    // Liberar passo 2 (Serviços)
    document.getElementById('step2Title').style.opacity = '1';
    const servicosGrid = document.getElementById('servicosGrid');
    servicosGrid.style.opacity = '1';
    servicosGrid.style.pointerEvents = 'auto';

    const barbeiro = barbeiros.find(b => b.id === id);
    document.getElementById('checkoutBarbeiroName').textContent = barbeiro.nome;

    updateCheckoutState();
}

function toggleServico(id, cardElement) {
    if (selectedServicosIds.has(id)) {
        selectedServicosIds.delete(id);
        cardElement.classList.remove('selected');
    } else {
        selectedServicosIds.add(id);
        cardElement.classList.add('selected');
    }

    updateCheckoutState();
}

function updateCheckoutState() {
    const panel = document.getElementById('checkoutPanel');
    
    if (selectedBarbeiroId && selectedServicosIds.size > 0) {
        panel.classList.add('active');
        
        // Calcular total
        let total = 0;
        selectedServicosIds.forEach(id => {
            const servico = servicos.find(s => s.id === id);
            if (servico) total += servico.preco;
        });

        document.getElementById('totalValue').textContent = total.toFixed(2).replace('.', ',');
    } else {
        panel.classList.remove('active');
    }
}

function processPayment() {
    if (!selectedBarbeiroId || selectedServicosIds.size === 0) return;

    // Chamar função da camada de dados
    const result = registrarPagamento(selectedBarbeiroId, Array.from(selectedServicosIds));

    if (result.success) {
        // Mostrar animação de sucesso
        const overlay = document.getElementById('successOverlay');
        overlay.classList.add('active');

        setTimeout(() => {
            overlay.classList.remove('active');
            resetForm();
            renderHistory();
        }, 2500); // Esconde após 2.5s
    } else {
        alert("Erro ao processar pagamento: " + result.message);
    }
}

function resetForm() {
    selectedBarbeiroId = null;
    selectedServicosIds.clear();
    
    document.querySelectorAll('.barbeiro-card, .servico-card').forEach(c => c.classList.remove('selected'));
    
    document.getElementById('step2Title').style.opacity = '0.5';
    const servicosGrid = document.getElementById('servicosGrid');
    servicosGrid.style.opacity = '0.5';
    servicosGrid.style.pointerEvents = 'none';
    
    document.getElementById('checkoutPanel').classList.remove('active');
}

function renderHistory() {
    const list = document.getElementById('historyList');
    list.innerHTML = '';
    
    const historico = getHistoricoGeralBarbearia(user.id);
    
    if (historico.length === 0) {
        list.innerHTML = '<p class="text-muted" style="font-size: 0.9rem;">Nenhuma transação ainda.</p>';
        return;
    }

    // Mostrar os 10 mais recentes
    historico.slice(0, 10).forEach(transacao => {
        const item = document.createElement('div');
        item.className = 'history-item';
        
        const barbeiro = getBarbeiro(transacao.barbeiroId);
        const nomeBarbeiro = barbeiro ? barbeiro.nome : 'Desconhecido';
        
        const dataStr = new Date(transacao.data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

        item.innerHTML = `
            <div class="history-item-details">
                <span style="font-size: 0.95rem; font-weight: 500;">${nomeBarbeiro}</span>
                <span class="text-muted" style="font-size: 0.8rem;">${dataStr} • ${transacao.servicos.length} serv.</span>
            </div>
            <div style="color: var(--success); font-weight: bold;">
                +R$ ${transacao.total.toFixed(2).replace('.', ',')}
            </div>
        `;
        
        list.appendChild(item);
    });
}
