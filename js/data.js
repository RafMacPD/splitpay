const STORAGE_KEY = 'splitpay_data';

// Initial Mock Data
const initialData = {
    barbearias: [
        {
            id: 'barb_1',
            nome: 'Corte & Estilo',
            email: 'admin@corteestilo.com',
            senha: '123', // Simplified for prototype
            barbeiros: ['barbeiro_1', 'barbeiro_2', 'barbeiro_3']
        }
    ],
    barbeiros: [
        { id: 'barbeiro_1', nome: 'Yan', email: 'yan@splitpay.com', senha: '123', barbeariaId: 'barb_1', saldo: 150.00 },
        { id: 'barbeiro_2', nome: 'Helly', email: 'helly@splitpay.com', senha: '123', barbeariaId: 'barb_1', saldo: 85.50 },
        { id: 'barbeiro_3', nome: 'Rafael', email: 'rafael@splitpay.com', senha: '123', barbeariaId: 'barb_1', saldo: 210.00 }
    ],
    servicos: [
        { id: 'serv_1', nome: 'Corte', preco: 45.00 },
        { id: 'serv_2', nome: 'Barba', preco: 30.00 },
        { id: 'serv_3', nome: 'Sobrancelha', preco: 15.00 }
    ],
    pagamentos: [],
    saques: []
};

// Initialize Data if not exists
function initData() {
    if (!localStorage.getItem(STORAGE_KEY)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    } else {
        // Atualiza os dados já salvos no cache do usuário caso ele ainda tenha o "Lucas"
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
        let changed = false;
        data.barbeiros.forEach(b => {
            if (b.nome === 'Lucas') {
                b.nome = 'Helly';
                b.email = 'helly@splitpay.com';
                changed = true;
            }
        });
        if (changed) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        }
    }
}

// Get full data
function getData() {
    const dataStr = localStorage.getItem(STORAGE_KEY);
    return dataStr ? JSON.parse(dataStr) : initialData;
}

// Save full data
function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// --- Specific Data Fetchers ---

function getBarbeirosPorBarbearia(barbeariaId) {
    const data = getData();
    const barbearia = data.barbearias.find(b => b.id === barbeariaId);
    if (!barbearia) return [];
    
    return data.barbeiros.filter(barbeiro => barbearia.barbeiros.includes(barbeiro.id));
}

function getServicos() {
    return getData().servicos;
}

function getBarbeiro(id) {
    return getData().barbeiros.find(b => b.id === id);
}

// --- Specific Data Modifiers ---

function registrarPagamento(barbeiroId, servicosIds) {
    const data = getData();
    const barbeiro = data.barbeiros.find(b => b.id === barbeiroId);
    
    if (!barbeiro) return { success: false, message: 'Barbeiro não encontrado' };

    // Find full service details from IDs
    const servicosRealizados = servicosIds.map(id => {
        const servico = data.servicos.find(s => s.id === id);
        return { nome: servico.nome, preco: servico.preco };
    });

    const total = servicosRealizados.reduce((sum, serv) => sum + serv.preco, 0);

    const novoPagamento = {
        id: 'pag_' + Date.now(),
        barbeiroId: barbeiroId,
        servicos: servicosRealizados,
        total: total,
        data: new Date().toISOString(),
        metodo: "cartão"
    };

    data.pagamentos.push(novoPagamento);
    
    // Atualizar saldo do barbeiro
    barbeiro.saldo += total;

    saveData(data);
    return { success: true, pagamento: novoPagamento, novoSaldo: barbeiro.saldo };
}

function solicitarSaque(barbeiroId, valor) {
    const data = getData();
    const barbeiro = data.barbeiros.find(b => b.id === barbeiroId);

    if (!barbeiro) return { success: false, message: 'Barbeiro não encontrado' };
    if (valor <= 0) return { success: false, message: 'Valor inválido' };
    if (valor > barbeiro.saldo) return { success: false, message: 'Saldo insuficiente' };

    const novoSaque = {
        id: 'saque_' + Date.now(),
        barbeiroId: barbeiroId,
        valor: valor,
        data: new Date().toISOString(),
        status: "concluído"
    };

    data.saques.push(novoSaque);
    
    // Deduzir do saldo
    barbeiro.saldo -= valor;

    saveData(data);
    return { success: true, saque: novoSaque, novoSaldo: barbeiro.saldo };
}

function getHistoricoPagamentos(barbeiroId) {
    return getData().pagamentos
        .filter(p => p.barbeiroId === barbeiroId)
        .sort((a, b) => new Date(b.data) - new Date(a.data));
}

function getHistoricoSaques(barbeiroId) {
    return getData().saques
        .filter(s => s.barbeiroId === barbeiroId)
        .sort((a, b) => new Date(b.data) - new Date(a.data));
}

function getHistoricoGeralBarbearia(barbeariaId) {
    // In a real scenario, we'd filter by barbers in that barbershop.
    // Assuming 1 barbershop for prototype:
    const data = getData();
    const barbearia = data.barbearias.find(b => b.id === barbeariaId);
    if (!barbearia) return [];

    return data.pagamentos
        .filter(p => barbearia.barbeiros.includes(p.barbeiroId))
        .sort((a, b) => new Date(b.data) - new Date(a.data));
}

// Initialize on script load
initData();
