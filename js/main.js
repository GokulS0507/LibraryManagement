document.addEventListener('DOMContentLoaded', () => {
    initLibrary();

    // Navigation scroll effect
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.padding = '0.5rem 0';
            header.style.boxShadow = 'var(--shadow-md)';
        } else {
            header.style.padding = '1rem 0';
            header.style.boxShadow = 'var(--shadow-sm)';
        }
    });

    // Active link highlighting
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinksContainer = document.querySelector('.nav-links');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            navLinksContainer.style.display = navLinksContainer.style.display === 'flex' ? 'none' : 'flex';
        });
    }

    // Homepage Search
    const homeSearch = document.getElementById('home-search');
    if (homeSearch) {
        homeSearch.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const books = getBooks();
            const filtered = books.filter(b =>
                b.title.toLowerCase().includes(term) ||
                b.author.toLowerCase().includes(term)
            );

            const newArrivalsGrid = document.getElementById('new-arrivals-grid');
            const popularBooksGrid = document.getElementById('popular-books-grid');

            if (newArrivalsGrid) {
                newArrivalsGrid.innerHTML = filtered.filter(b => b.newArrival).map(b => createBookCard(b, !!document.getElementById('home-search'))).join('');
            }
            if (popularBooksGrid) {
                popularBooksGrid.innerHTML = filtered.filter(b => b.popular).map(b => createBookCard(b, !!document.getElementById('home-search'))).join('');
            }
        });
    }
});

// Mock Data for 10 Unique Books
const initialBooks = [
    { id: 1, title: "The Midnight Library", author: "Matt Haig", category: "Fiction", description: "A library between life and death offering infinite lives.", rating: 4.5, image: "../img/The Midnight Library.webp", newArrival: true, popular: true },
    { id: 2, title: "Atomic Habits", author: "James Clear", category: "Self-Help", description: "Tiny changes, remarkable results in habit building.", rating: 4.8, image: "../img/Atomic Habits.webp", newArrival: true, popular: true },
    { id: 3, title: "Project Hail Mary", author: "Andy Weir", category: "Sci-Fi", description: "A lone astronaut must save Earth from extinction.", rating: 4.7, image: "../img/Project Hail Mary.jpg", newArrival: true, popular: false },
    { id: 4, title: "The Alchemist", author: "Paulo Coelho", category: "Fiction", description: "A shepherd boy's journey to find his treasure.", rating: 4.6, image: "../img/The Alchemist.webp", newArrival: false, popular: true },
    { id: 5, title: "Deep Work", author: "Cal Newport", category: "Self-Help", description: "Rules for focused success in a distracted world.", rating: 4.4, image: "../img/Deep Work.jpeg", newArrival: false, popular: true },
    { id: 6, title: "Dune", author: "Frank Herbert", category: "Sci-Fi", description: "The epic saga of Arrakis and spice.", rating: 4.9, image: "../img/Dune.jpg", newArrival: true, popular: true },
    { id: 7, title: "1984", author: "George Orwell", category: "Fiction", description: "A chilling prophecy about the future.", rating: 4.8, image: "../img/1984.webp", newArrival: false, popular: true },
    { id: 8, title: "Sapiens", author: "Yuval Noah Harari", category: "Non-Fiction", description: "Brief history of human evolution and society.", rating: 4.6, image: "../img/Sapiens.jpg", newArrival: true, popular: false },
    { id: 9, title: "The Silent Patient", author: "Alex Michaelides", category: "Thriller", description: "A woman's act of violence against her husband.", rating: 4.7, image: "../img/The Silent Patient.png", newArrival: true, popular: true },
    { id: 10, title: "Psychology of Money", author: "Morgan Housel", category: "Self-Help", description: "Lessons on wealth, greed, and happiness.", rating: 4.8, image: "../img/Psychology of Money.jpg", newArrival: true, popular: true }
];

// Local Storage Functions
const DATA_VERSION = '5.0'; // Increment this to force reset

function initLibrary() {
    const storedVersion = localStorage.getItem('lumina_version');

    // Reset if version changed or no data exists
    if (storedVersion !== DATA_VERSION || !localStorage.getItem('lumina_books')) {
        localStorage.setItem('lumina_version', DATA_VERSION);
        localStorage.setItem('lumina_books', JSON.stringify(initialBooks.map(b => ({ ...b, status: 'Available' }))));
        localStorage.setItem('lumina_loans', JSON.stringify([]));
        localStorage.setItem('lumina_recommendations', JSON.stringify([]));
    }
}

function getBooks() {
    return JSON.parse(localStorage.getItem('lumina_books'));
}

function updateBookStatus(bookId, status) {
    const books = getBooks();
    const updated = books.map(b => b.id == bookId ? { ...b, status } : b);
    localStorage.setItem('lumina_books', JSON.stringify(updated));
}

function getLoans() {
    return JSON.parse(localStorage.getItem('lumina_loans'));
}

function addLoan(loan) {
    const loans = getLoans();
    loans.push(loan);
    localStorage.setItem('lumina_loans', JSON.stringify(loans));
    updateBookStatus(loan.bookId, 'Borrowed');
}

function removeLoan(bookId) {
    const loans = getLoans();
    const filtered = loans.filter(l => l.bookId != bookId);
    localStorage.setItem('lumina_loans', JSON.stringify(filtered));
    updateBookStatus(bookId, 'Available');
}

function getRecommendations() {
    return JSON.parse(localStorage.getItem('lumina_recommendations')) || [];
}

function addRecommendation(rec) {
    const recs = getRecommendations();
    recs.push({ ...rec, date: new Date().toLocaleDateString() });
    localStorage.setItem('lumina_recommendations', JSON.stringify(recs));
}

// Global UI Logic
function createBookCard(book, isRoot = false) {
    const isBorrowed = book.status === 'Borrowed';
    // Adjust image path for root index.html
    const imagePath = isRoot ? book.image.replace('../', '') : book.image;
    // Adjust borrow link path for root index.html
    const borrowLink = isRoot ? `html/borrow.html?id=${book.id}` : `borrow.html?id=${book.id}`;

    return `
        <div class="book-card" data-id="${book.id}">
            <div class="book-image">
                <img src="${imagePath}" alt="${book.title}">
                <div class="book-category">${book.category}</div>
            </div>
            <div class="book-info">
                <h3>${book.title}</h3>
                <p class="author">By ${book.author}</p>
                <p class="desc">${book.description}</p>
                <div class="book-footer">
                    <div class="rating">
                        ${generateStars(book.rating)}
                    </div>
                    <button class="btn-borrow ${isBorrowed ? 'disabled' : ''}" 
                            ${isBorrowed ? 'disabled' : ''} 
                            onclick="location.href='${borrowLink}'">
                        ${isBorrowed ? 'Borrowed' : 'Borrow'}
                    </button>
                </div>
            </div>
        </div>
    `;
}

function generateStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(rating)) {
            stars += '<span class="star filled">★</span>';
        } else if (i === Math.ceil(rating) && rating % 1 !== 0) {
            stars += '<span class="star half">★</span>';
        } else {
            stars += '<span class="star">★</span>';
        }
    }
    return stars;
}
