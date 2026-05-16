// Proteção de Rota
const userSession = checkAuth('barbeiro');

document.addEventListener('DOMContentLoaded', () => {
    if (!userSession) return;

    document.getElementById('barbeiroNome').textContent = `Olá, ${userSession.nome}`;
    document.getElementById('btnLogout').addEventListener('click', logout);

    // Modal elements
    const modal = document.getElementById('saqueModal');
    const btnAbrir = document.getElementById('btnAbrirSaque');
    const btnCancelar = document.getElementById('btnCancelarSaque');
    const formSaque = document.getElementById('saqueForm');
    const errorDiv = document.getElementById('saqueError');

    btnAbrir.addEventListener('click', () => {
        const barbeiro = getBarbeiro(userSession.id);
        document.getElementById('saldoModal').textContent = barbeiro.saldo.toFixed(2).replace('.', ',');
        document.getElementById('valorSaque').value = '';
        errorDiv.style.display = 'none';
        modal.classList.add('active');
    });

    btnCancelar.addEventListener('click', () => modal.classList.remove('active'));
    
    // Close on overlay click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });

    formSaque.addEventListener('submit', (e) => {
        e.preventDefault();
        const valorStr = document.getElementById('valorSaque').value;
        const valor = parseFloat(valorStr);

        const result = solicitarSaque(userSession.id, valor);

        if (result.success) {
            modal.classList.remove('active');
            
            // Show success overlay
            const overlay = document.getElementById('successSaqueOverlay');
            overlay.classList.add('active');
            overlay.querySelector('.success-icon').style.transform = 'scale(1)';
            
            setTimeout(() => {
                overlay.classList.remove('active');
                overlay.querySelector('.success-icon').style.transform = 'scale(0.5)';
                updateDashboard();
            }, 2500);

        } else {
            errorDiv.textContent = result.message;
            errorDiv.style.display = 'block';
        }
    });

    updateDashboard();
});

function updateDashboard() {
    const barbeiro = getBarbeiro(userSession.id);
    
    // Atualizar Saldo
    document.getElementById('saldoAtual').textContent = barbeiro.saldo.toFixed(2).replace('.', ',');

    // Histórico
    const pagamentos = getHistoricoPagamentos(userSession.id);
    const saques = getHistoricoSaques(userSession.id);

    // Estatísticas
    const totalRecebido = pagamentos.reduce((sum, p) => sum + p.total, 0);
    const totalSacado = saques.reduce((sum, s) => sum + s.valor, 0);

    document.getElementById('totalRecebido').textContent = `R$ ${totalRecebido.toFixed(2).replace('.', ',')}`;
    document.getElementById('totalSacado').textContent = `R$ ${totalSacado.toFixed(2).replace('.', ',')}`;

    if (saques.length > 0) {
        const ultimoSaqueData = new Date(saques[0].data);
        document.getElementById('dataUltimoSaque').textContent = ultimoSaqueData.toLocaleDateString('pt-BR');
    } else {
        document.getElementById('dataUltimoSaque').textContent = '-';
    }

    renderHistoricoUnificado(pagamentos, saques);
}

function renderHistoricoUnificado(pagamentos, saques) {
    const list = document.getElementById('historicoList');
    list.innerHTML = '';

    // Unificar e ordenar
    const historico = [];
    
    pagamentos.forEach(p => historico.push({
        tipo: 'pagamento',
        data: new Date(p.data),
        valor: p.total,
        desc: `Pagamento (${p.servicos.length} serv.)`
    }));

    saques.forEach(s => historico.push({
        tipo: 'saque',
        data: new Date(s.data),
        valor: s.valor,
        desc: 'Saque realizado'
    }));

    historico.sort((a, b) => b.data - a.data);

    if (historico.length === 0) {
        list.innerHTML = '<div style="padding: 24px; text-align: center; color: var(--text-muted);">Nenhuma movimentação registrada.</div>';
        return;
    }

    historico.forEach(item => {
        const row = document.createElement('div');
        row.className = 'transaction-row';

        const isIncome = item.tipo === 'pagamento';
        const iconClass = isIncome ? 'income' : 'outcome';
        const icon = isIncome ? '↓' : '↑';
        const signal = isIncome ? '+' : '-';
        const valueClass = isIncome ? 'income' : 'outcome';

        row.innerHTML = `
            <div class="tx-info">
                <div class="tx-icon ${iconClass}">${icon}</div>
                <div class="tx-details">
                    <strong>${item.desc}</strong>
                    <span class="text-muted" style="font-size: 0.85rem;">${item.data.toLocaleDateString('pt-BR')} às ${item.data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
            </div>
            <div class="tx-value ${valueClass}" style="font-weight: 600; font-size: 1.1rem;">
                ${signal}R$ ${item.valor.toFixed(2).replace('.', ',')}
            </div>
        `;

        list.appendChild(row);
    });
}
