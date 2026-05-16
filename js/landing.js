// Redireciona se já estiver logado
redirectIfAuthenticated();

document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('loginModal');
    const btnOpen = document.getElementById('btnOpenLogin');
    const btnStart = document.getElementById('btnStartNow');
    const tabs = document.querySelectorAll('.login-tab');
    const loginForm = document.getElementById('loginForm');
    const errorDiv = document.getElementById('loginError');
    
    let currentLoginType = 'barbearia'; // default

    // Abrir Modal
    const openModal = () => {
        modal.classList.add('active');
    };

    btnOpen.addEventListener('click', openModal);
    btnStart.addEventListener('click', openModal);

    // Fechar modal ao clicar fora
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
            errorDiv.style.display = 'none';
        }
    });

    // Trocar abas
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentLoginType = tab.dataset.type;
            errorDiv.style.display = 'none'; // limpa erro ao trocar de aba
            loginForm.reset();
        });
    });

    // Submissão do form
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const senha = document.getElementById('loginSenha').value;
        
        let result;
        if (currentLoginType === 'barbearia') {
            result = loginBarbearia(email, senha);
            if (result.success) {
                window.location.href = 'dashboard-barbearia.html';
            }
        } else {
            result = loginBarbeiro(email, senha);
            if (result.success) {
                window.location.href = 'dashboard-barbeiro.html';
            }
        }

        if (!result.success) {
            errorDiv.textContent = result.message;
            errorDiv.style.display = 'block';
        }
    });
});
