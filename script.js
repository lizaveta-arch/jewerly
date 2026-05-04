function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

const burger = document.getElementById('burgerBtn');
const mobileMenu = document.getElementById('mobileMenu');
if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
        mobileMenu.classList.toggle('open');
    });
}

const track = document.getElementById('sliderTrack');
const slides = document.querySelectorAll('.slide');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const dotsContainer = document.getElementById('sliderDots');

let currentIndex = 0;
const totalSlides = slides.length;
let autoSlideInterval;

function createDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (i === currentIndex) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    }
}

function updateDots() {
    if (!dotsContainer) return;
    const dots = document.querySelectorAll('.dot');
    dots.forEach((dot, index) => {
        if (index === currentIndex) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });
}

function goToSlide(index) {
    if (!track) return;
    currentIndex = index;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    updateDots();
    resetAutoSlide();
}

function nextSlide() {
    if (!track) return;
    currentIndex = (currentIndex + 1) % totalSlides;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    updateDots();
    resetAutoSlide();
}

function prevSlide() {
    if (!track) return;
    currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    updateDots();
    resetAutoSlide();
}

function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    autoSlideInterval = setInterval(nextSlide, 5000);
}

if (track && slides.length > 0) {
    createDots();
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    autoSlideInterval = setInterval(nextSlide, 5000);
}

const scrollContainer = document.getElementById('scrollProducts');
const scrollLeftBtn = document.getElementById('scrollLeft');
const scrollRightBtn = document.getElementById('scrollRight');

if (scrollContainer && scrollLeftBtn && scrollRightBtn) {
    scrollLeftBtn.addEventListener('click', () => {
        scrollContainer.scrollBy({ left: -300, behavior: 'smooth' });
    });
    scrollRightBtn.addEventListener('click', () => {
        scrollContainer.scrollBy({ left: 300, behavior: 'smooth' });
    });
}

async function api(action, data = {}) {
    const url = `php/api.php?action=${action}`;
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return response.json();
}

if (document.getElementById('productsContainer')) {
    const productsContainer = document.getElementById('productsContainer');
    const sortSelect = document.getElementById('sortSelect');
    const categorySelect = document.getElementById('categorySelect');
    const materialSelect = document.getElementById('materialSelect');
    const priceMin = document.getElementById('priceMin');
    const priceMax = document.getElementById('priceMax');
    const applyBtn = document.getElementById('applyFilters');
    const resetBtn = document.getElementById('resetFilters');
    const productsCount = document.getElementById('productsCount');

    async function loadProducts() {
        const params = new URLSearchParams();
        if (sortSelect) params.append('sort', sortSelect.value);
        if (categorySelect) params.append('category', categorySelect.value);
        if (materialSelect) params.append('material', materialSelect.value);
        if (priceMin && priceMin.value) params.append('price_min', priceMin.value);
        if (priceMax && priceMax.value) params.append('price_max', priceMax.value);
        
        const products = await api(`get-products&${params.toString()}`, {});
        
        if (productsCount) {
            productsCount.textContent = `Найдено товаров: ${products.length}`;
        }
        
        if (!products || products.length === 0) {
            productsContainer.innerHTML = '<div class="col-12"><div class="loader">Товары не найдены</div></div>';
            return;
        }
        
        let html = '';
        products.forEach(product => {
            html += `
                <div class="col-3 col-md-6 col-sm-12">
                    <div class="product-card" data-id="${product.id}">
                        <div class="product-img">
                            <img src="${product.image_url || 'images/placeholder.jpg'}" alt="${escapeHtml(product.name)}">
                        </div>
                        <div class="product-title">${escapeHtml(product.name)}</div>
                        <div class="product-price">${Number(product.price).toLocaleString()} ₽</div>
                        <button class="btn-buy" data-id="${product.id}">В корзину</button>
                    </div>
                </div>
            `;
        });
        productsContainer.innerHTML = html;
        
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('btn-buy')) {
                    const id = card.getAttribute('data-id');
                    window.location.href = `product.html?id=${id}`;
                }
            });
        });
        
        document.querySelectorAll('.btn-buy').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const result = await api('add-to-cart', { product_id: btn.dataset.id });
                if (result.success) {
                    alert('Товар добавлен в корзину');
                } else {
                    alert(result.error || 'Ошибка, войдите в аккаунт');
                }
            });
        });
    }
    
    if (applyBtn) applyBtn.addEventListener('click', loadProducts);
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (sortSelect) sortSelect.value = 'default';
            if (categorySelect) categorySelect.value = 'all';
            if (materialSelect) materialSelect.value = 'all';
            if (priceMin) priceMin.value = '';
            if (priceMax) priceMax.value = '';
            loadProducts();
        });
    }
    
    loadProducts();
}

if (document.getElementById('productPageContainer')) {
    (async function() {
        const container = document.getElementById('productPageContainer');
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        
        if (!productId) {
            container.innerHTML = '<div class="loader">Товар не указан</div>';
            return;
        }
        
        const product = await api('get-product', { id: productId });
        
        if (!product || !product.id) {
            container.innerHTML = '<div class="loader">Товар не найден</div>';
            return;
        }
        
        let imagesArray = [];
        if (product.images && product.images !== '') {
            imagesArray = product.images.split(',');
        } else if (product.image_url && product.image_url !== '') {
            imagesArray = [product.image_url];
        } else {
            imagesArray = ['images/placeholder.jpg'];
        }
        
        let thumbnailsHtml = '';
        imagesArray.forEach((img, index) => {
            thumbnailsHtml += `
                <div class="product-page-thumb ${index === 0 ? 'active' : ''}" data-img="${img}">
                    <img src="${img}" alt="Фото ${index + 1}">
                </div>
            `;
        });
        
        container.innerHTML = `
            <div class="product-page">
                <div class="product-page-left">
                    <div class="product-page-main-photo" id="mainPhotoContainer">
                        <img src="${imagesArray[0]}" alt="${escapeHtml(product.name)}" id="mainPhotoImg">
                    </div>
                    <div class="product-page-thumbnails" id="thumbnailsContainer">
                        ${thumbnailsHtml}
                    </div>
                </div>
                <div class="product-page-right">
                    <h1 class="product-page-title">${escapeHtml(product.name)}</h1>
                    <div class="product-page-price">${Number(product.price).toLocaleString()} ₽</div>
                    <button class="product-page-btn" data-id="${product.id}">Добавить в корзину</button>
                    <div class="product-page-description">
                        <h3>Описание</h3>
                        <p>${escapeHtml(product.description || 'Нет описания')}</p>
                    </div>
                    <div class="product-page-meta">
                        <div class="product-page-meta-item">
                            <span class="product-page-meta-label">Категория:</span>
                            <span>${escapeHtml(product.category)}</span>
                        </div>
                        <div class="product-page-meta-item">
                            <span class="product-page-meta-label">Материал:</span>
                            <span>${escapeHtml(product.material || 'Не указан')}</span>
                        </div>
                        <div class="product-page-meta-item">
                            <span class="product-page-meta-label">Артикул:</span>
                            <span>${escapeHtml(product.sku || product.id)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const thumbnails = document.querySelectorAll('.product-page-thumb');
        const mainPhotoImg = document.getElementById('mainPhotoImg');
        
        thumbnails.forEach(thumb => {
            thumb.addEventListener('click', () => {
                thumbnails.forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
                mainPhotoImg.src = thumb.getAttribute('data-img');
            });
        });
        
        const buyBtn = document.querySelector('.product-page-btn');
        if (buyBtn) {
            buyBtn.addEventListener('click', async () => {
                const result = await api('add-to-cart', { product_id: product.id });
                if (result.success) {
                    alert('Товар добавлен в корзину');
                } else {
                    alert(result.error || 'Ошибка, войдите в аккаунт');
                }
            });
        }
    })();
}

let currentUser = null;

async function checkAuth() {
    const data = await api('get-user');
    if (data.success && data.user) {
        currentUser = data.user;
        if (document.getElementById('profileContainer')) {
            document.getElementById('authContainer').style.display = 'none';
            document.getElementById('profileContainer').style.display = 'block';
            document.getElementById('bonusBalance').textContent = currentUser.bonus || 0;
            document.getElementById('profileName').value = currentUser.full_name || '';
            document.getElementById('profilePhone').value = currentUser.phone || '';
            document.getElementById('profileEmail').value = currentUser.email || '';
            loadOrders();
        }
    } else {
        if (document.getElementById('profileContainer')) {
            document.getElementById('authContainer').style.display = 'block';
            document.getElementById('profileContainer').style.display = 'none';
        }
    }
}

async function loadOrders() {
    const data = await api('get-orders');
    const ordersList = document.getElementById('ordersList');
    if (data.orders && data.orders.length > 0) {
        ordersList.innerHTML = data.orders.map(order => `
            <div class="order-item">
                <div>Заказ №${order.id}</div>
                <div>Сумма: ${Number(order.total_amount).toLocaleString()} ₽</div>
                <div>Адрес: ${escapeHtml(order.pickup_address)}</div>
                <div class="order-status ${order.status === 'готов' ? 'ready' : ''}">${escapeHtml(order.status)}</div>
            </div>
        `).join('');
    } else {
        ordersList.innerHTML = '<div class="loader">У вас пока нет заказов</div>';
    }
}

if (document.getElementById('loginBtn')) {
    document.getElementById('loginBtn').addEventListener('click', async () => {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const result = await api('login', { email, password });
        if (result.success) {
            location.reload();
        } else {
            document.getElementById('loginError').textContent = result.error;
        }
    });
}

if (document.getElementById('registerBtn')) {
    document.getElementById('registerBtn').addEventListener('click', async () => {
        const full_name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const phone = document.getElementById('regPhone').value;
        const password = document.getElementById('regPassword').value;
        const result = await api('register', { email, password, full_name, phone });
        if (result.success) {
            const loginResult = await api('login', { email, password });
            if (loginResult.success) location.reload();
        } else {
            document.getElementById('regError').textContent = result.error;
        }
    });
}

if (document.getElementById('updateProfileBtn')) {
    document.getElementById('updateProfileBtn').addEventListener('click', async () => {
        const full_name = document.getElementById('profileName').value;
        const phone = document.getElementById('profilePhone').value;
        const result = await api('update-profile', { full_name, phone });
        if (result.success) alert('Данные обновлены');
        else alert(result.error);
    });
}

if (document.getElementById('logoutBtn')) {
    document.getElementById('logoutBtn').addEventListener('click', async () => {
        await api('logout');
        location.reload();
    });
}

const authTabs = document.querySelectorAll('.auth-tab');
if (authTabs.length) {
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
            document.getElementById(`${tab.dataset.tab}Form`).classList.add('active');
        });
    });
}

if (document.getElementById('cartContainer')) {
    async function loadCart() {
        const data = await api('get-cart');
        const cartContainer = document.getElementById('cartContainer');
        if (data.cart && data.cart.length > 0) {
            cartContainer.innerHTML = data.cart.map(item => `
                <div class="cart-item" data-id="${item.id}">
                    <div class="cart-item-img"><img src="${item.image_url || 'images/placeholder.jpg'}" alt="${escapeHtml(item.name)}"></div>
                    <div class="cart-item-info">
                        <div class="cart-item-title">${escapeHtml(item.name)}</div>
                        <div class="cart-item-price">${Number(item.price).toLocaleString()} ₽</div>
                    </div>
                    <input type="number" class="cart-item-quantity" value="${item.quantity}" min="1" data-id="${item.id}" data-price="${item.price}">
                    <div class="cart-item-total">${(item.price * item.quantity).toLocaleString()} ₽</div>
                    <button class="cart-remove" data-id="${item.id}">✕</button>
                </div>
            `).join('');
            cartContainer.innerHTML += `<div class="cart-total">Итого: ${data.total.toLocaleString()} ₽</div>`;
            const checkoutSection = document.getElementById('checkoutSection');
            if (checkoutSection) checkoutSection.style.display = 'block';
            
            document.querySelectorAll('.cart-item-quantity').forEach(input => {
                input.addEventListener('change', async (e) => {
                    const cartId = e.target.dataset.id;
                    const quantity = e.target.value;
                    await api('update-cart', { cart_id: cartId, quantity });
                    loadCart();
                });
            });
            
            document.querySelectorAll('.cart-remove').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const cartId = e.target.dataset.id;
                    await api('remove-from-cart', { cart_id: cartId });
                    loadCart();
                });
            });
        } else {
            cartContainer.innerHTML = '<div class="loader">Корзина пуста</div>';
            const checkoutSection = document.getElementById('checkoutSection');
            if (checkoutSection) checkoutSection.style.display = 'none';
        }
    }
    
    if (document.getElementById('createOrderBtn')) {
        document.getElementById('createOrderBtn').addEventListener('click', async () => {
            const selected = document.querySelector('input[name="pickup"]:checked');
            if (!selected) {
                alert('Выберите адрес самовывоза');
                return;
            }
            const result = await api('create-order', { pickup_address: selected.value });
            if (result.success) {
                alert(`Заказ оформлен! Сумма: ${result.total.toLocaleString()} ₽`);
                loadCart();
            } else {
                alert(result.error);
            }
        });
    }
    
    loadCart();
}

if (document.getElementById('newLink')) {
    document.getElementById('newLink').addEventListener('click', (e) => {
        e.preventDefault();
        const newSection = document.getElementById('newCollection');
        if (newSection) {
            newSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
}

if (document.getElementById('mobileNewLink')) {
    document.getElementById('mobileNewLink').addEventListener('click', (e) => {
        e.preventDefault();
        const newSection = document.getElementById('newCollection');
        if (newSection) {
            newSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            if (mobileMenu) mobileMenu.classList.remove('open');
        }
    });
}

if (document.getElementById('actualLink')) {
    document.getElementById('actualLink').addEventListener('click', (e) => {
        e.preventDefault();
        const actualSection = document.getElementById('actualSection');
        if (actualSection) {
            actualSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
}

if (document.getElementById('mobileActualLink')) {
    document.getElementById('mobileActualLink').addEventListener('click', (e) => {
        e.preventDefault();
        const actualSection = document.getElementById('actualSection');
        if (actualSection) {
            actualSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            if (mobileMenu) mobileMenu.classList.remove('open');
        }
    });
}

checkAuth();

(function() {
    const savedTheme = localStorage.getItem('isabella-theme');
    const themeToggle = document.getElementById('themeToggle');
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        if (themeToggle) themeToggle.innerHTML = 'Светлая тема';
    } else {
        document.body.classList.remove('dark-theme');
        if (themeToggle) themeToggle.innerHTML = 'Темная тема';
        if (!savedTheme) localStorage.setItem('isabella-theme', 'light');
    }
    
    function toggleTheme() {
        const isDark = document.body.classList.toggle('dark-theme');
        localStorage.setItem('isabella-theme', isDark ? 'dark' : 'light');
        
        if (themeToggle) {
            themeToggle.innerHTML = isDark ? 'Светлая тема' : 'Темная тема';
        }
    }
    
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
})();