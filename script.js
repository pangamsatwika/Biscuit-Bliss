
"use strict";

(function initPreloader() {
    const preloader = document.getElementById("sitePreloader");
    const arc = document.getElementById("preloaderArc");
    const barFill = document.getElementById("preloaderBarFill");
    const percentEl = document.getElementById("preloaderPercent");
    const particlesEl = document.getElementById("preloaderParticles");

    if (!preloader || !arc || !barFill || !percentEl) {
        return;
    }

    document.body.classList.add("is-loading");

    if (particlesEl) {
        const count = 24;
        for (let i = 0; i < count; i++) {
            const dot = document.createElement("span");
            dot.className = "preloader-particle";
            const size = 2 + (i % 4) * 1.3;
            dot.style.width = size + "px";
            dot.style.height = size + "px";
            dot.style.left = ((i * 37 + 11) % 94 + 3) + "%";
            dot.style.top = ((i * 53 + 17) % 88 + 6) + "%";
            dot.style.setProperty("--dur", (3.2 + (i % 5) * 0.6) + "s");
            dot.style.setProperty("--delay", ((i % 7) * 0.25) + "s");
            particlesEl.appendChild(dot);
        }
    }

    const circumference = 2 * Math.PI * 44; // r = 44 -> ~276.46
    const duration = 1850;
    const startTime = performance.now();

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    function tick(now) {
        const elapsed = now - startTime;
        const rawProgress = Math.min(elapsed / duration, 1);
        const eased = easeOutCubic(rawProgress);
        const pct = Math.round(eased * 100);

        arc.style.strokeDashoffset = String(circumference * (1 - eased));
        barFill.style.width = pct + "%";
        percentEl.textContent = pct + " %";

        if (rawProgress < 1) {
            requestAnimationFrame(tick);
        } else {
            setTimeout(function () {
                preloader.classList.add("is-done");
                document.body.classList.remove("is-loading");

                // Re-trigger active slide animations smoothly as curtain lifts
                const activeSlide = document.querySelector(".hero-slide.active");
                if (activeSlide) {
                    activeSlide.classList.remove("active");
                    void activeSlide.offsetWidth;
                    activeSlide.classList.add("active");
                }
            }, 220);
        }
    }

    requestAnimationFrame(tick);
})();

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

menuBtn.addEventListener("click", function () {
    navLinks.classList.toggle("show");

    const icon = menuBtn.querySelector("i");

    if (navLinks.classList.contains("show")) {
        icon.classList.replace("fa-bars", "fa-xmark");
    } else {
        icon.classList.replace("fa-xmark", "fa-bars");
    }
});

document.querySelectorAll(".nav-links a").forEach(function (link) {
    link.addEventListener("click", function () {
        navLinks.classList.remove("show");

        const icon = menuBtn.querySelector("i");
        icon.classList.replace("fa-xmark", "fa-bars");
    });
});


const heroSlides = document.querySelectorAll(".hero-slide");
const nextSlide = document.getElementById("nextSlide");
const prevSlide = document.getElementById("prevSlide");
const heroDots = document.getElementById("heroDots");

let currentSlide = 0;
let slideInterval;
let leaveTimer;


heroSlides.forEach(function (_, index) {
    const dot = document.createElement("button");

    dot.classList.add("hero-dot");

    if (index === 0) {
        dot.classList.add("active");
    }

    dot.setAttribute("aria-label", "Go to slide " + (index + 1));

    dot.addEventListener("click", function () {
        showSlide(index);
        resetSlider();
    });

    heroDots.appendChild(dot);
});

function showSlide(index) {
    const nextIndex = (index + heroSlides.length) % heroSlides.length;
    if (nextIndex === currentSlide) {
        return;
    }

    const previousSlide = heroSlides[currentSlide];
    const incomingSlide = heroSlides[nextIndex];

    clearTimeout(leaveTimer);
    heroSlides.forEach(function (slide) {
        if (slide !== previousSlide && slide !== incomingSlide) {
            slide.classList.remove("active", "leaving");
        }
    });

    previousSlide.classList.remove("active");
    previousSlide.classList.add("leaving");

    
    void incomingSlide.offsetWidth;
    incomingSlide.classList.remove("leaving");
    incomingSlide.classList.add("active");

    leaveTimer = setTimeout(function () {
        previousSlide.classList.remove("leaving");
    }, 820);

    const dots = document.querySelectorAll(".hero-dot");
    dots.forEach(function (dot) {
        dot.classList.remove("active");
    });
    dots[nextIndex].classList.add("active");

    currentSlide = nextIndex;
}

function nextHeroSlide() {
    showSlide(currentSlide + 1);
}

function previousHeroSlide() {
    showSlide(currentSlide - 1);
}

nextSlide.addEventListener("click", function () {
    nextHeroSlide();
    resetSlider();
});

prevSlide.addEventListener("click", function () {
    previousHeroSlide();
    resetSlider();
});

document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
        nextHeroSlide();
        resetSlider();
    } else if (event.key === "ArrowLeft") {
        previousHeroSlide();
        resetSlider();
    }
});

function startSlider() {
    slideInterval = setInterval(function () {
        nextHeroSlide();
    }, 5500);
}

function resetSlider() {
    clearInterval(slideInterval);
    startSlider();
}

startSlider();


const filterButtons = document.querySelectorAll(".filter-btn");
const productItems = document.querySelectorAll(".product-item");

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        filterButtons.forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        const filterValue = button.dataset.filter;

        productItems.forEach(function (item) {
            const categories = item.dataset.category.split(" ");

            if (filterValue === "all" || categories.includes(filterValue)) {
                item.classList.remove("hidden");
            } else {
                item.classList.add("hidden");
            }
        });
    });
});



document.querySelectorAll(".like-btn").forEach(function (button) {
    button.addEventListener("click", function () {
        button.classList.toggle("liked");

        const icon = button.querySelector("i");

        if (button.classList.contains("liked")) {
            icon.classList.replace("fa-regular", "fa-solid");
        } else {
            icon.classList.replace("fa-solid", "fa-regular");
        }
    });
});



let cart = [];

const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

const cartOverlay = document.getElementById("cartOverlay");
const openCart = document.getElementById("openCart");
const closeCart = document.getElementById("closeCart");

function addToCart(name, price, image) {
    const existingItem = cart.find(function (item) {
        return item.name === name;
    });

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            image: image,
            quantity: 1
        });
    }

    updateCart();
}

document.querySelectorAll(".add-cart").forEach(function (button) {
    button.addEventListener("click", function () {
        const name = button.dataset.name;
        const price = Number(button.dataset.price);
        const image = button.dataset.image;

        addToCart(name, price, image);
    });
});

function syncAddCartButtons() {
    document.querySelectorAll(".add-cart").forEach(function (button) {
        const isInCart = cart.some(function (item) {
            return item.name === button.dataset.name;
        });

        button.classList.toggle("added", isInCart);
        button.textContent = isInCart ? "Added" : "Add to Cart";
    });
}

function updateCart() {
    cartItems.innerHTML = "";

    let total = 0;
    let totalQuantity = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
    }

    cart.forEach(function (item, index) {
        total += item.price * item.quantity;
        totalQuantity += item.quantity;

        const cartItem = document.createElement("div");
        cartItem.classList.add("cart-item");

        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-info">
                <h6>${item.name}</h6>
                <strong>₹${item.price * item.quantity}</strong>
                <div class="quantity-controls">
                    <button class="decrease-qty" data-index="${index}">-</button>
                    <span>${item.quantity}</span>
                    <button class="increase-qty" data-index="${index}">+</button>
                </div>
            </div>
            <button class="remove-item" data-index="${index}" aria-label="Remove item">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;

        cartItems.appendChild(cartItem);
    });

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = "₹" + total;
    syncAddCartButtons();
}

cartItems.addEventListener("click", function (event) {
    const index = Number(event.target.closest("[data-index]")?.dataset.index);

    if (!Number.isInteger(index) || !cart[index]) {
        return;
    }

    if (event.target.closest(".increase-qty")) {
        cart[index].quantity++;
    }

    if (event.target.closest(".decrease-qty")) {
        cart[index].quantity--;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
    }

    if (event.target.closest(".remove-item")) {
        cart.splice(index, 1);
    }

    updateCart();
});


openCart.addEventListener("click", function () {
    cartOverlay.classList.add("show");
});


closeCart.addEventListener("click", function () {
    cartOverlay.classList.remove("show");
});


cartOverlay.addEventListener("click", function (event) {
    if (event.target === cartOverlay) {
        cartOverlay.classList.remove("show");
    }
});




document.getElementById("checkoutBtn").addEventListener("click", function () {
    if (cart.length === 0) {
        alert("Your cart is empty. Please add some biscuits first.");
        return;
    }

    alert("Thank you for shopping with Biscuit Bliss! This is a demo checkout.");

    cart = [];
    updateCart();
    cartOverlay.classList.remove("show");
});



document.getElementById("newsletterForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("newsletterEmail").value;

    alert("Thank you for subscribing: " + email);

    this.reset();
});



document.getElementById("contactForm").addEventListener("submit", function (event) {
    event.preventDefault();

    alert("Thank you! Your message has been submitted.");

    this.reset();
});


const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
        backToTop.classList.add("show");
    } else {
        backToTop.classList.remove("show");
    }
});

backToTop.addEventListener("click", function () {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});



document.getElementById("registerForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("registerName").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;

    const user = {
        name: name,
        email: email,
        password: password
    };

    localStorage.setItem("biscuitUser", JSON.stringify(user));

    alert("Registration successful! Please login.");

    this.reset();

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("registerModal")
    ).hide();

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("loginModal")
    ).show();
});



document.getElementById("loginForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    const savedUser = JSON.parse(localStorage.getItem("biscuitUser"));

    if (!savedUser) {
        alert("Please register first.");
        return;
    }

    if (email === savedUser.email && password === savedUser.password) {
        alert("Welcome back, " + savedUser.name + "!");

        this.reset();

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("loginModal")
        ).hide();
    } else {
        alert("Invalid email or password.");
    }
});
