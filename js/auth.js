const AUTH_KEY = 'splitpay_currentUser';

function loginBarbearia(email, senha) {
    const data = getData();
    const barbearia = data.barbearias.find(b => b.email === email && b.senha === senha);
    
    if (barbearia) {
        const userSession = {
            type: 'barbearia',
            id: barbearia.id,
            nome: barbearia.nome
        };
        localStorage.setItem(AUTH_KEY, JSON.stringify(userSession));
        return { success: true };
    }
    return { success: false, message: 'Email ou senha incorretos' };
}

function loginBarbeiro(email, senha) {
    const data = getData();
    const barbeiro = data.barbeiros.find(b => b.email === email && b.senha === senha);
    
    if (barbeiro) {
        const userSession = {
            type: 'barbeiro',
            id: barbeiro.id,
            nome: barbeiro.nome,
            barbeariaId: barbeiro.barbeariaId
        };
        localStorage.setItem(AUTH_KEY, JSON.stringify(userSession));
        return { success: true };
    }
    return { success: false, message: 'Email ou senha incorretos' };
}

function getCurrentUser() {
    const userStr = localStorage.getItem(AUTH_KEY);
    return userStr ? JSON.parse(userStr) : null;
}

function logout() {
    localStorage.removeItem(AUTH_KEY);
    window.location.href = 'index.html';
}

function checkAuth(requiredType) {
    const user = getCurrentUser();
    
    if (!user) {
        window.location.href = 'index.html';
        return null;
    }
    
    if (requiredType && user.type !== requiredType) {
        // Redireciona para o dashboard correto se acessar a página errada
        if (user.type === 'barbearia') {
            window.location.href = 'dashboard-barbearia.html';
        } else {
            window.location.href = 'dashboard-barbeiro.html';
        }
        return null;
    }
    
    return user;
}

function redirectIfAuthenticated() {
    const user = getCurrentUser();
    if (user) {
        if (user.type === 'barbearia') {
            window.location.href = 'dashboard-barbearia.html';
        } else {
            window.location.href = 'dashboard-barbeiro.html';
        }
    }
}
