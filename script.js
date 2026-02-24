const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');
const favoritesResults = document.getElementById('favorites-results');
const favCountLabel = document.getElementById('fav-count');

const searchPage = document.getElementById('search-page');
const favoritesPage = document.getElementById('favorites-page');
const btnSearch = document.getElementById('show-search');
const btnFavs = document.getElementById('show-favs');

let favorites = JSON.parse(localStorage.getItem('my-books')) || [];

// Navigation Logic
btnSearch.onclick = () => {
    searchPage.classList.remove('hidden');
    favoritesPage.classList.add('hidden');
    btnSearch.classList.add('active');
    btnFavs.classList.remove('active');
};

btnFavs.onclick = () => {
    searchPage.classList.add('hidden');
    favoritesPage.classList.remove('hidden');
    btnFavs.classList.add('active');
    btnSearch.classList.remove('active');
    renderFavorites();
};

// API Fetching
searchForm.onsubmit = async (e) => {
    e.preventDefault();
    const query = searchInput.value;
    searchResults.innerHTML = '<p>Searching...</p>';
    
    try {
        const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=12`);
        const data = await response.json();
        renderBooks(data.items || [], searchResults);
    } catch (err) {
        searchResults.innerHTML = '<p>Error loading books.</p>';
    }
};

function renderBooks(books, container) {
    container.innerHTML = books.map(book => {
        const info = book.volumeInfo;
        const isFav = favorites.some(f => f.id === book.id);
        const img = info.imageLinks?.thumbnail || 'https://via.placeholder.com/300x400?text=No+Cover';
        
        return `
            <div class="book-card">
                <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${book.id}', '${btoa(JSON.stringify(book))}')">
                    ${isFav ? '✕' : '♥'}
                </button>
                <img src="${img.replace('http:', 'https:')}" class="book-img">
                <div class="book-info">
                    <h3>${info.title}</h3>
                    <p>${info.authors ? info.authors[0] : 'Unknown Author'}</p>
                </div>
            </div>
        `;
    }).join('');
}

window.toggleFav = (id, base64Data) => {
    const bookData = JSON.parse(atob(base64Data));
    const index = favorites.findIndex(f => f.id === id);
    
    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push(bookData);
    }
    
    localStorage.setItem('my-books', JSON.stringify(favorites));
    updateUI();
};

function renderFavorites() {
    renderBooks(favorites, favoritesResults);
}

function updateUI() {
    favCountLabel.innerText = favorites.length;
    // Re-render current view to update heart buttons
    if (!favoritesPage.classList.contains('hidden')) renderFavorites();
}

updateUI();