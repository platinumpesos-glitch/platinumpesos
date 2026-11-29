
/* =====================================================
   PLATINUMPESOS®
   WEBSITE SCRIPT — CLEAN VERSION
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* =================================================
       ELEMENTS
    ================================================= */

    const body = document.body;
    const website = document.getElementById("website");
    const videoGate = document.getElementById("videoGate");
    const enterStore = document.getElementById("enterStore");
    const introVideo = document.getElementById("introVideo");
    const header = document.querySelector(".header");

    const cartDrawer = document.querySelector(".cart-drawer");
    const cartBody = document.querySelector(".cart-body");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");

    // IMPORTANT: This matches your actual HTML.
    const openCartBtn = document.getElementById("cartButton");
    const closeCartBtn = document.getElementById("closeCart");
    const checkoutButton = document.getElementById("checkoutBtn");

    /* =================================================
       INTRO / SHOP NOW
    ================================================= */

    // Keep the main store hidden until SHOP NOW is clicked.
    if (website) {
        website.style.setProperty("display", "none", "important");
    }

    if (videoGate) {
        videoGate.style.setProperty("display", "flex", "important");
    }

    if (enterStore) {
        enterStore.addEventListener("click", () => {

            if (videoGate) {
                videoGate.style.setProperty("display", "none", "important");
            }

            if (website) {
                website.style.setProperty("display", "block", "important");
                website.style.visibility = "visible";
                website.style.opacity = "1";
            }

            body.classList.remove("no-scroll");

            if (introVideo) {
                introVideo.pause();
            }

            window.scrollTo({
                top: 0,
                behavior: "instant"
            });

        });
    }

    /* =================================================
       HEADER SCROLL EFFECT
    ================================================= */

    function updateHeader() {
        if (!header) return;

        header.classList.toggle("scrolled", window.scrollY > 50);
        header.classList.toggle("shadow", window.scrollY > 20);
    }

    window.addEventListener("scroll", updateHeader);
    updateHeader();

    /* =================================================
       PRODUCT IMAGE SLIDERS
    ================================================= */

    document.querySelectorAll(".product-card").forEach(card => {

        const images = card.querySelectorAll(".product-image");
        const dots = card.querySelectorAll(".slider-dot");

        if (images.length < 2 || dots.length < 2) return;

        function showImage(index) {
            images.forEach((image, i) => {
                image.classList.toggle("active", i === index);
            });

            dots.forEach((dot, i) => {
                dot.classList.toggle("active", i === index);
            });
        }

        dots.forEach((dot, index) => {
            dot.addEventListener("click", () => showImage(index));
        });

        // Desktop hover preview.
        card.addEventListener("mouseenter", () => {
            if (window.innerWidth > 992) showImage(1);
        });

        card.addEventListener("mouseleave", () => {
            if (window.innerWidth > 992) showImage(0);
        });

    });

    /* =================================================
       PRODUCT SIZE SELECTION
    ================================================= */

    const selectedSizes = {};

    document.querySelectorAll(".product-card").forEach(card => {

        const productButton = card.querySelector(".cart-btn");
        const sizeButtons = card.querySelectorAll(".size-btn");

        if (!productButton || sizeButtons.length === 0) return;

        const productName = productButton.dataset.name;
        const defaultSize = card.querySelector(".active-size");

        if (defaultSize) {
            selectedSizes[productName] = defaultSize.textContent.trim();
        }

        sizeButtons.forEach(button => {

            button.type = "button";

            button.addEventListener("click", () => {

                sizeButtons.forEach(size => {
                    size.classList.remove("active-size");
                });

                button.classList.add("active-size");

                selectedSizes[productName] =
                    button.textContent.trim();

            });

        });

    });

    function getSelectedSize(productName) {
        return selectedSizes[productName] || "M";
    }

    /* =================================================
       CART DATA
    ================================================= */

    let cart = [];

    try {
        const savedCart = localStorage.getItem("pp_cart");

        if (savedCart) {
            const parsedCart = JSON.parse(savedCart);

            if (Array.isArray(parsedCart)) {
                cart = parsedCart.filter(item =>
                    item &&
                    typeof item.name === "string" &&
                    Number.isFinite(Number(item.price)) &&
                    Number.isFinite(Number(item.quantity)) &&
                    typeof item.size === "string"
                );
            }
        }
    } catch (error) {
        console.warn("Could not load saved cart:", error);
        cart = [];
    }

    function saveCart() {
        try {
            localStorage.setItem("pp_cart", JSON.stringify(cart));
        } catch (error) {
            console.warn("Could not save cart:", error);
        }
    }

    /* =================================================
       CART COUNT AND TOTAL
    ================================================= */

    function updateCartSummary() {

        const quantity = cart.reduce(
            (sum, item) => sum + Number(item.quantity),
            0
        );

        const total = cart.reduce(
            (sum, item) =>
                sum + Number(item.price) * Number(item.quantity),
            0
        );

        if (cartCount) {
            cartCount.textContent = quantity;
        }

        if (cartTotal) {
            cartTotal.textContent = `P${total}`;
        }

    }

    /* =================================================
       CART OPEN / CLOSE
    ================================================= */

    function openCart() {
        if (!cartDrawer) return;

        cartDrawer.classList.add("open");
        body.classList.add("no-scroll");
    }

    function closeCart() {
        if (!cartDrawer) return;

        cartDrawer.classList.remove("open");
        body.classList.remove("no-scroll");
    }

    if (openCartBtn) {
        openCartBtn.addEventListener("click", openCart);
    }

    if (closeCartBtn) {
        closeCartBtn.addEventListener("click", closeCart);
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeCart();
        }
    });

    document.addEventListener("click", event => {

        if (!cartDrawer || !cartDrawer.classList.contains("open")) {
            return;
        }

        const clickedInsideCart = cartDrawer.contains(event.target);
        const clickedCartButton =
            openCartBtn && openCartBtn.contains(event.target);

        if (!clickedInsideCart && !clickedCartButton) {
            closeCart();
        }

    });

    /* =================================================
       CART RENDERING
    ================================================= */

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function renderCart() {

        if (!cartBody) return;

        if (cart.length === 0) {

            cartBody.innerHTML = `
                <div class="empty-cart">
                    <p>Your cart is empty.</p>
                </div>
            `;

            updateCartSummary();
            saveCart();
            return;
        }

        cartBody.innerHTML = cart.map((item, index) => `

            <div class="cart-item">

                <div class="cart-item-info">

                    <h4>${escapeHTML(item.name)}</h4>

                    <div class="cart-item-price">
                        Size: ${escapeHTML(item.size)}
                    </div>

                    <div class="cart-item-price">
                        P${Number(item.price)}
                    </div>

                </div>

                <div class="quantity-controls">

                    <button
                        type="button"
                        class="quantity-btn minus-btn"
                        data-index="${index}">
                        −
                    </button>

                    <span class="quantity-value">
                        ${Number(item.quantity)}
                    </span>

                    <button
                        type="button"
                        class="quantity-btn plus-btn"
                        data-index="${index}">
                        +
                    </button>

                </div>

                <button
                    type="button"
                    class="remove-item"
                    data-index="${index}">
                    REMOVE
                </button>

            </div>

        `).join("");

        updateCartSummary();
        saveCart();

    }

    /* =================================================
       CART QUANTITY AND REMOVE BUTTONS
    ================================================= */

    if (cartBody) {

        cartBody.addEventListener("click", event => {

            const button = event.target.closest("button");
            if (!button) return;

            const index = Number(button.dataset.index);

            if (!Number.isInteger(index) || !cart[index]) return;

            if (button.classList.contains("plus-btn")) {
                cart[index].quantity++;
            }

            else if (button.classList.contains("minus-btn")) {
                cart[index].quantity--;

                if (cart[index].quantity <= 0) {
                    cart.splice(index, 1);
                }
            }

            else if (button.classList.contains("remove-item")) {
                cart.splice(index, 1);
            }

            else {
                return;
            }

            renderCart();

        });

    }

    /* =================================================
       ADD PRODUCTS TO CART
    ================================================= */

    document.querySelectorAll(".cart-btn").forEach(button => {

        button.type = "button";

        button.addEventListener("click", () => {

            const name = button.dataset.name;
            const price = Number(button.dataset.price);

            if (!name || !Number.isFinite(price) || price <= 0) {
                console.error("Product information is missing:", button);
                return;
            }

            const size = getSelectedSize(name);

            const existingItem = cart.find(item =>
                item.name === name && item.size === size
            );

            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({
                    name: name,
                    price: price,
                    size: size,
                    quantity: 1
                });
            }

            renderCart();
            openCart();
            showNotification("Added to cart");

        });

    });

    /* =================================================
       WHATSAPP CHECKOUT
    ================================================= */

    function buildWhatsAppMessage() {

        let total = 0;

        let message =
            "PLATINUMPESOS ORDER\n\n";

        cart.forEach((item, index) => {

            const subtotal =
                Number(item.price) * Number(item.quantity);

            total += subtotal;

            message +=
                `${index + 1}. ${item.name}\n` +
                `Size: ${item.size}\n` +
                `Quantity: ${item.quantity}\n` +
                `Price: P${item.price}\n` +
                `Subtotal: P${subtotal}\n\n`;

        });

        message +=
            `TOTAL: P${total}\n\n` +
            "Thank you for shopping with PLATINUMPESOS®.";

        return message;

    }

    if (checkoutButton) {

        checkoutButton.addEventListener("click", () => {

            if (cart.length === 0) {
                alert("Your cart is empty.");
                return;
            }

            // Replace this with your WhatsApp number.
            // Botswana country code: 267.
            // Use digits only — no +, spaces or dashes.
            const phone = "26774303330";

            if (!/^\d{8,15}$/.test(phone)) {
                alert("Please add your correct WhatsApp number in script.js.");
                return;
            }

            const message = encodeURIComponent(
                buildWhatsAppMessage()
            );

            const whatsappURL =
                `https://wa.me/${phone}?text=${message}`;

            window.open(whatsappURL, "_blank", "noopener");

        });

    }

    /* =================================================
       NOTIFICATIONS
    ================================================= */

    function showNotification(message) {

        const oldNotice = document.querySelector(".pp-notification");

        if (oldNotice) oldNotice.remove();

        const notice = document.createElement("div");

        notice.className = "pp-notification";
        notice.textContent = message;

        document.body.appendChild(notice);

        requestAnimationFrame(() => {
            notice.classList.add("show");
        });

        setTimeout(() => {
            notice.classList.remove("show");

            setTimeout(() => notice.remove(), 300);
        }, 2200);

    }

    /* =================================================
       SCROLL TO TOP
    ================================================= */

    const scrollTopButton = document.createElement("button");

    scrollTopButton.type = "button";
    scrollTopButton.className = "scroll-top";
    scrollTopButton.setAttribute("aria-label", "Scroll to top");
    scrollTopButton.textContent = "↑";

    document.body.appendChild(scrollTopButton);

    scrollTopButton.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

    window.addEventListener("scroll", () => {

        scrollTopButton.classList.toggle(
            "show",
            window.scrollY > 500
        );

    });

    /* =================================================
       SMOOTH INTERNAL LINKS
    ================================================= */

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });

    /* =================================================
       SCROLL REVEAL
    ================================================= */

    const revealElements = document.querySelectorAll(
        ".product-card, .collection, .collection-header, " +
        ".info-box, .newsletter, .footer-grid, " +
        ".store-information"
    );

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("show");
                        revealObserver.unobserve(entry.target);

                    }

                });

            },
            { threshold: 0.15 }
        );

        revealElements.forEach(element => {
            element.classList.add("fade-in");
            revealObserver.observe(element);
        });

    } else {

        revealElements.forEach(element => {
            element.classList.add("show");
        });

    }

    /* =================================================
       PRELOAD PRODUCT IMAGES
    ================================================= */

    document.querySelectorAll(".product-image").forEach(image => {

        const preload = new Image();
        preload.src = image.src;

    });

    /* =================================================
       INITIAL CART DISPLAY
    ================================================= */

    renderCart();

    console.log("PLATINUMPESOS® website ready.");

});
