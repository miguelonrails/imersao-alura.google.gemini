document.addEventListener('DOMContentLoaded', () => {
    const cardContainer = document.querySelector('.card-container');
    const searchInput = document.querySelector('header input');
    const navButtons = document.querySelectorAll('nav button');
    let animesData = []; // Armazena os dados dos animes
    let currentView = 'catalogo'; // Visão padrão
    let allAnimes = []; // Guarda a lista completa de animes

    // Função para buscar os dados do JSON
    async function carregarAnimes() {
        try {
            const response = await fetch('data.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            allAnimes = await response.json();
            updateView(); // Renderiza a visão inicial
        } catch (error) {
            console.error("Não foi possível carregar os dados dos animes:", error);
            cardContainer.innerHTML = "<p>Erro ao carregar os animes. Tente novamente mais tarde.</p>";
        }
    }

    // Função para renderizar os cards na tela
    function renderizarCards(animes) {
        cardContainer.innerHTML = ''; // Limpa o container antes de renderizar
        if (animes.length === 0) {
            cardContainer.innerHTML = "<p>Nenhum anime encontrado.</p>";
            return;
        }

        animes.forEach(anime => {
            const card = document.createElement('article');
            card.className = 'card';
            card.innerHTML = `
                <img src="${anime.imagem}" alt="Pôster de ${anime.nome}" class="card-imagem">
                <div class="card-conteudo">
                    <h2>${anime.nome}</h2>
                    <p><strong>Ano:</strong> ${anime.ano} | <strong>Status:</strong> ${anime.status}</p>
                    <p>${anime.descricao}</p>
                    <a href="${anime.link}" target="_blank">Saiba mais</a>
                </div>
            `;
            // Adiciona um evento de clique para abrir o link do Wikipedia
            card.addEventListener('click', () => window.open(anime.link, '_blank'));
            cardContainer.appendChild(card);
        });
    }

    // Função para filtrar os animes com base na busca
    function iniciarBusca() {
        const termoBusca = searchInput.value.toLowerCase();

        const animesFiltrados = allAnimes.filter(anime => 
            anime.nome.toLowerCase().includes(termoBusca)
        );
        renderizarCards(animesFiltrados);
    }

    // Função para atualizar a visão com base no botão clicado
    function updateView() {
        let dataToShow = [];
        const termoBusca = searchInput.value.toLowerCase();

        // Filtra os dados com base na visão atual
        switch (currentView) {
            case 'calendario':
                // Ordena por data de lançamento, mais recentes primeiro
                dataToShow = [...allAnimes].sort((a, b) => new Date(b.data_lancamento) - new Date(a.data_lancamento));
                break;
            case 'populares':
                // Ordena por popularidade, mais populares primeiro
                dataToShow = [...allAnimes].sort((a, b) => b.popularidade - a.popularidade);
                break;
            case 'filmes':
                // Filtra apenas os que são do tipo "Filme"
                dataToShow = allAnimes.filter(anime => anime.tipo === 'Filme');
                break;
            case 'catalogo':
            default:
                // Mostra todos os animes, ordenados por nome
                dataToShow = [...allAnimes].sort((a, b) => a.nome.localeCompare(b.nome));
                break;
        }

        // Aplica o filtro de busca se houver algum texto
        if (termoBusca) {
            dataToShow = dataToShow.filter(anime => anime.nome.toLowerCase().includes(termoBusca));
        }

        renderizarCards(dataToShow);

        // Atualiza o estilo do botão ativo
        navButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === currentView);
        });
    }

    // Adiciona os eventos
    searchInput.addEventListener('keyup', updateView); // A busca agora chama updateView
    navButtons.forEach(button => button.addEventListener('click', () => {
        currentView = button.dataset.view;
        updateView();
    }));

    // Carrega os animes ao iniciar a página
    carregarAnimes();
});