document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const navbar = document.querySelector(".container-navbar");
    const menuButton = document.getElementById("hamburger");
    const menu = document.getElementById("ul-navbar");

    // 1. Navigasi mobile (Slide Drawer dari kanan)
    const mobileQuery = window.matchMedia("(max-width: 700px)");
    const backdrop = document.createElement("div");
    backdrop.className = "nav-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    document.body.appendChild(backdrop);

    // Header kecil + tombol tutup di dalam drawer (tampil khusus mobile)
    if (menu) {
        const drawerHead = document.createElement("li");
        drawerHead.className = "drawer-head";

        const drawerTitle = document.createElement("span");
        drawerTitle.className = "drawer-title";
        drawerTitle.textContent = "MENU";

        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "drawer-close";
        closeBtn.setAttribute("aria-label", "Tutup menu");
        closeBtn.textContent = "✕";
        closeBtn.addEventListener("click", () => {
            closeMenu();
            menuButton?.focus();
        });

        drawerHead.append(drawerTitle, closeBtn);
        menu.prepend(drawerHead);
    }

    function setMenuOpen(open) {
        if (!menu) return;
        menu.classList.toggle("open", open);
        navbar?.classList.toggle("menu-open", open);
        backdrop.classList.toggle("open", open);
        document.body.classList.toggle("menu-locked", open);
        menuButton?.setAttribute("aria-expanded", String(open));
        menuButton?.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    }

    function closeMenu() {
        setMenuOpen(false);
    }

    menuButton?.addEventListener("click", () => {
        if (!menu) return;
        setMenuOpen(!menu.classList.contains("open"));
    });

    backdrop.addEventListener("click", closeMenu);
    menu?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && menu?.classList.contains("open")) {
            closeMenu();
            menuButton?.focus();
        }
    });
    window.matchMedia("(min-width: 701px)").addEventListener("change", event => {
        if (event.matches) closeMenu();
    });

    // 2. Tema gelap dan terang (menggunakan class di <html> agar tidak berkedip)
    const themeButton = document.querySelector(".theme-toggle");
    const THEME_KEY = "irpan-theme";

    function applyTheme(theme) {
        const light = theme === "light";
        root.classList.toggle("light-mode", light);
        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) themeMeta.setAttribute("content", light ? "#e6ebf2" : "#141820");
        if (themeButton) {
            themeButton.textContent = light ? "☾" : "☀";
            themeButton.setAttribute("aria-label", light ? "Aktifkan mode gelap" : "Aktifkan mode terang");
            themeButton.title = light ? "Mode gelap" : "Mode terang";
        }
    }

    let savedTheme = "dark";
    try { savedTheme = localStorage.getItem(THEME_KEY) || "dark"; } catch {}
    applyTheme(savedTheme);

    themeButton?.addEventListener("click", () => {
        const nextTheme = root.classList.contains("light-mode") ? "dark" : "light";
        applyTheme(nextTheme);
        try { localStorage.setItem(THEME_KEY, nextTheme); } catch {}
    });

    // 2b. Pilihan warna aksen (Sage / Ocean / Amber), tersimpan di localStorage
    const ACCENT_KEY = "irpan-accent";
    const ACCENTS = [
        { id: "sage", label: "Hijau Sage" },
        { id: "ocean", label: "Biru Ocean" },
        { id: "amber", label: "Emas Hangat" }
    ];

    function applyAccent(accentId, buttons = []) {
        const valid = ACCENTS.some(item => item.id === accentId) ? accentId : "sage";
        root.dataset.accent = valid;
        buttons.forEach(btn => {
            const active = btn.dataset.accentChoice === valid;
            btn.setAttribute("aria-pressed", String(active));
            btn.classList.toggle("active", active);
        });
    }

    if (navbar && themeButton) {
        const picker = document.createElement("div");
        picker.className = "accent-picker";
        picker.setAttribute("role", "group");
        picker.setAttribute("aria-label", "Pilih warna aksen");

        const swatchButtons = ACCENTS.map(item => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `accent-dot accent-${item.id}`;
            btn.dataset.accentChoice = item.id;
            btn.setAttribute("aria-label", `Aksen ${item.label}`);
            btn.title = item.label;
            btn.addEventListener("click", () => {
                applyAccent(item.id, swatchButtons);
                try { localStorage.setItem(ACCENT_KEY, item.id); } catch {}
            });
            picker.appendChild(btn);
            return btn;
        });

        const drawerAccentItem = menu ? document.createElement("li") : null;
        if (drawerAccentItem && menu) {
            drawerAccentItem.className = "drawer-accent";
            const accentLabel = document.createElement("span");
            accentLabel.className = "drawer-accent-label";
            accentLabel.textContent = "Warna Aksen";
            drawerAccentItem.appendChild(accentLabel);
            menu.appendChild(drawerAccentItem);
        }

        const placeAccentPicker = () => {
            if (mobileQuery.matches && drawerAccentItem) {
                drawerAccentItem.appendChild(picker);
            } else {
                navbar.insertBefore(picker, themeButton);
            }
        };

        placeAccentPicker();
        mobileQuery.addEventListener("change", placeAccentPicker);

        let savedAccent = "sage";
        try { savedAccent = localStorage.getItem(ACCENT_KEY) || "sage"; } catch {}
        applyAccent(savedAccent, swatchButtons);
    }

    // 2c. Scroll Progress Bar & tombol Back to Top
    let progressBar = null;
    if (navbar) {
        progressBar = document.createElement("div");
        progressBar.className = "scroll-progress";
        progressBar.setAttribute("aria-hidden", "true");
        navbar.appendChild(progressBar);
    }

    const backToTop = document.createElement("button");
    backToTop.type = "button";
    backToTop.className = "back-to-top";
    backToTop.setAttribute("aria-label", "Kembali ke atas");
    backToTop.title = "Kembali ke atas";
    backToTop.textContent = "↑";
    document.body.appendChild(backToTop);

    backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: motion.matches ? "auto" : "smooth" });
    });

    function updateScrollUI() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (progressBar) {
            const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
            progressBar.style.width = `${pct.toFixed(2)}%`;
        }
        backToTop.classList.toggle("show", scrollTop > 260);
    }

    window.addEventListener("scroll", updateScrollUI, { passive: true });
    window.addEventListener("resize", updateScrollUI, { passive: true });
    updateScrollUI();

    // 3. Animasi halaman, efek ketik, dan reveal saat scroll
    if (!motion.matches) {
        document.querySelectorAll(".page").forEach(page => page.classList.add("enter"));

        const subtitle = document.querySelector(".h3-navbar1");
        if (subtitle) {
            const fullText = subtitle.textContent.trim();
            const visual = document.createElement("span");
            visual.setAttribute("aria-hidden", "true");
            const accessible = document.createElement("span");
            accessible.className = "sr-only";
            accessible.textContent = fullText;
            subtitle.replaceChildren(accessible, visual);
            subtitle.classList.add("typing");

            let index = 0;
            function typeNext() {
                visual.textContent = fullText.slice(0, ++index);
                if (index < fullText.length) setTimeout(typeNext, 45);
                else subtitle.classList.remove("typing");
            }
            setTimeout(typeNext, 650);
        }

        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.08 });

            document.querySelectorAll("[data-reveal]").forEach(card => {
                card.classList.add("reveal-ready");
                observer.observe(card);
            });
        }
    }

    // 4. Foto profil fallback, efek cahaya & 3D Tilt Card saat disentuh/diklik/hover
    const photo = document.querySelector(".img-content");
    if (photo) {
        const hideMissingPhoto = () => { photo.hidden = true; };
        photo.addEventListener("error", hideMissingPhoto);
        if (photo.complete && photo.naturalWidth === 0) hideMissingPhoto();
    }

    const photoContainer = document.querySelector(".container-img");
    const photoFrame = document.querySelector(".photo-frame");
    const scorpioWrap = document.querySelector(".scorpio-wrap");
    let glowTimer;

    if (photoContainer && photoFrame) {
        let tiltRaf = null;
        let tiltHoldTimer = null;
        let pointerActive = false;
        let gyroListening = false;
        const MAX_TILT = 15; // derajat kemiringan 3D

        const applyTilt = (rotateX, rotateY, xPct, yPct, lit = true) => {
            if (tiltRaf) cancelAnimationFrame(tiltRaf);
            tiltRaf = requestAnimationFrame(() => {
                photoFrame.classList.add("tilting");
                if (lit) photoContainer.classList.add("photo-lit");
                photoFrame.style.setProperty("--mx", `${(xPct * 100).toFixed(1)}%`);
                photoFrame.style.setProperty("--my", `${(yPct * 100).toFixed(1)}%`);
                photoFrame.style.transform =
                    `perspective(850px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.04, 1.04, 1.04)`;
                // Efek paralaks 4D & pantulan cahaya metalik pada kalajengking di belakang bingkai
                if (scorpioWrap) {
                    const tx = (xPct - 0.5) * -22;
                    const ty = (yPct - 0.5) * -16;
                    scorpioWrap.classList.add("tilting");
                    scorpioWrap.style.setProperty("--sx", `${((1 - xPct) * 100).toFixed(1)}%`);
                    scorpioWrap.style.setProperty("--sy", `${((1 - yPct) * 100).toFixed(1)}%`);
                    scorpioWrap.style.transform =
                        `perspective(950px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateX(${(rotateX * 0.6).toFixed(2)}deg) rotateY(${(rotateY * 0.6).toFixed(2)}deg) scale(1.05)`;
                }
            });
        };

        const resetTilt = () => {
            pointerActive = false;
            clearTimeout(tiltHoldTimer);
            if (tiltRaf) cancelAnimationFrame(tiltRaf);
            photoFrame.classList.remove("tilting");
            photoContainer.classList.remove("photo-lit");
            photoFrame.style.transform = "";
            if (scorpioWrap) {
                scorpioWrap.classList.remove("tilting");
                scorpioWrap.style.transform = "";
            }
        };

        const handleTiltPoint = (clientX, clientY, holdAfter = false) => {
            pointerActive = true;
            const rect = photoFrame.getBoundingClientRect();
            const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
            const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
            let rotateY = (x - 0.5) * MAX_TILT * 2;
            let rotateX = (0.5 - y) * MAX_TILT * 2;

            // Kalau diklik/disentuh tepat di tengah, tetap beri sedikit gerak miring agar terasa hidup
            if (holdAfter && Math.abs(rotateX) < 4 && Math.abs(rotateY) < 4) {
                rotateX = 7;
                rotateY = -9;
            }

            applyTilt(rotateX, rotateY, x, y, true);

            if (holdAfter) {
                clearTimeout(tiltHoldTimer);
                tiltHoldTimer = setTimeout(resetTilt, 550);
            }
        };

        // Sensor miring HP (Gyroscope 4D): otomatis aktif di Android, izin saat sentuhan pertama di iOS
        const handleOrientation = event => {
            if (pointerActive || event.gamma === null || event.beta === null) return;
            const gamma = Math.max(-28, Math.min(28, event.gamma));
            const beta = Math.max(-28, Math.min(28, event.beta - 42));
            const xPct = 0.5 + gamma / 56;
            const yPct = 0.5 + beta / 56;
            const rotY = (gamma / 28) * 10;
            const rotX = (-beta / 28) * 8;
            applyTilt(rotX, rotY, xPct, yPct, false);
        };

        const startGyro = () => {
            if (gyroListening || motion.matches || !("DeviceOrientationEvent" in window)) return;
            if (typeof DeviceOrientationEvent.requestPermission === "function") {
                DeviceOrientationEvent.requestPermission()
                    .then(state => {
                        if (state === "granted" && !gyroListening) {
                            gyroListening = true;
                            window.addEventListener("deviceorientation", handleOrientation, { passive: true });
                        }
                    })
                    .catch(() => {});
            } else {
                gyroListening = true;
                window.addEventListener("deviceorientation", handleOrientation, { passive: true });
            }
        };

        if ("DeviceOrientationEvent" in window && typeof DeviceOrientationEvent.requestPermission !== "function" && !motion.matches) {
            startGyro();
        }

        photoFrame.addEventListener("pointermove", event => {
            if (event.pointerType === "mouse" || event.buttons > 0) {
                clearTimeout(tiltHoldTimer);
                handleTiltPoint(event.clientX, event.clientY, false);
            }
        });
        photoFrame.addEventListener("pointerleave", resetTilt);
        photoFrame.addEventListener("pointercancel", resetTilt);
        photoFrame.addEventListener("pointerdown", event => {
            startGyro();
            clearTimeout(glowTimer);
            photoContainer.classList.add("photo-glow");
            glowTimer = setTimeout(() => photoContainer.classList.remove("photo-glow"), 700);
            handleTiltPoint(event.clientX, event.clientY, true);
        });
        // Gunakan event mouse hanya jika browser belum mendukung Pointer Events.
        if (!("PointerEvent" in window)) {
            photoFrame.addEventListener("mousemove", event => {
                clearTimeout(tiltHoldTimer);
                handleTiltPoint(event.clientX, event.clientY, false);
            });
            photoFrame.addEventListener("mouseleave", resetTilt);
        }
    }

    // 4b. Latar belakang bergerak halus (sesuai tema Neumorphism)
    if (!document.querySelector(".bg-motion")) {
        const bgLayer = document.createElement("div");
        bgLayer.className = "bg-motion";
        bgLayer.setAttribute("aria-hidden", "true");
        for (let i = 1; i <= 4; i++) {
            const shape = document.createElement("span");
            shape.className = `bg-shape bg-shape-${i}`;
            bgLayer.appendChild(shape);
        }
        document.body.prepend(bgLayer);
    }

    // 5. Salam otomatis sesuai jam (halaman Home)
    const greeting = document.getElementById("greeting");
    if (greeting) {
        const hour = new Date().getHours();
        let text = "SELAMAT MALAM";
        if (hour >= 4 && hour < 11) text = "SELAMAT PAGI";
        else if (hour >= 11 && hour < 15) text = "SELAMAT SIANG";
        else if (hour >= 15 && hour < 18) text = "SELAMAT SORE";
        greeting.textContent = text;
    }

    // 6. Form kirim pesan langsung ke WhatsApp (halaman Contact)
    const waForm = document.getElementById("wa-form");
    if (waForm) {
        const nameInput = document.getElementById("sender-name");
        const messageInput = document.getElementById("sender-message");
        const statusText = document.getElementById("form-status");
        const WA_NUMBER = "6282250833018";

        waForm.addEventListener("submit", event => {
            event.preventDefault();
            const sender = nameInput?.value.trim() || "";
            const message = messageInput?.value.trim() || "";

            if (!sender || !message) {
                if (statusText) statusText.textContent = "Mohon isi nama dan pesan terlebih dahulu.";
                if (!sender) nameInput?.focus();
                else messageInput?.focus();
                return;
            }

            const fullMessage = `Halo Irpan, saya ${sender}.\n\n${message}`;
            const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(fullMessage)}`;
            if (statusText) statusText.textContent = "Membuka WhatsApp...";
            window.open(waUrl, "_blank", "noopener,noreferrer");
        });
    }

    // 6b. Tahun copyright otomatis di footer
    const currentYear = String(new Date().getFullYear());
    document.querySelectorAll(".current-year").forEach(el => {
        el.textContent = currentYear;
    });

    // 6c. Tab Switcher kartu Spotify (Podcast / Lagu / Tambahan)
    const spotifyTabs = document.querySelectorAll(".spotify-tab");
    const spotifyEmbed = document.getElementById("spotify-embed");
    const spotifyFrame = document.getElementById("spotify-frame");
    const spotifyOpen = document.getElementById("spotify-open");
    const spotifyEyebrow = document.getElementById("spotify-eyebrow");
    const spotifyTitle = document.getElementById("spotify-title");

    if (spotifyTabs.length > 0 && spotifyEmbed) {
        spotifyEmbed.addEventListener("load", () => {
            spotifyFrame?.classList.remove("switching");
        });

        spotifyTabs.forEach(tab => {
            tab.addEventListener("click", () => {
                if (tab.classList.contains("active")) return;

                spotifyTabs.forEach(item => {
                    const isActive = item === tab;
                    item.classList.toggle("active", isActive);
                    item.setAttribute("aria-pressed", String(isActive));
                });

                const { embed, url, eyebrow, title, frameTitle } = tab.dataset;
                if (spotifyEyebrow && eyebrow) spotifyEyebrow.textContent = eyebrow;
                if (spotifyTitle && title) spotifyTitle.textContent = title;
                if (spotifyOpen && url) spotifyOpen.href = url;
                if (embed) {
                    spotifyFrame?.classList.add("switching");
                    spotifyEmbed.title = frameTitle || "Player Spotify";
                    spotifyEmbed.src = embed;
                    // Fallback jika event load tidak terpicu cepat
                    setTimeout(() => spotifyFrame?.classList.remove("switching"), 900);
                }
            });
        });
    }

    // 6d. Lightbox preview untuk sertifikat & penghargaan
    const certButtons = document.querySelectorAll("[data-cert-img]");
    if (certButtons.length > 0) {
        const modal = document.createElement("div");
        modal.className = "cert-modal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-hidden", "true");

        const box = document.createElement("div");
        box.className = "cert-modal-box";

        const head = document.createElement("div");
        head.className = "cert-modal-head";

        const titleEl = document.createElement("h3");
        titleEl.className = "cert-modal-title";

        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "cert-modal-close";
        closeBtn.setAttribute("aria-label", "Tutup pratinjau sertifikat");
        closeBtn.textContent = "✕";

        const imgWrap = document.createElement("div");
        imgWrap.className = "cert-modal-img-wrap";

        const imgEl = document.createElement("img");
        imgEl.className = "cert-modal-img";
        imgEl.alt = "";

        const foot = document.createElement("div");
        foot.className = "cert-modal-foot";
        const pdfLink = document.createElement("a");
        pdfLink.className = "button secondary cert-modal-pdf";
        pdfLink.target = "_blank";
        pdfLink.rel = "noopener noreferrer";
        pdfLink.innerHTML = '<i class="fa-regular fa-file-pdf" aria-hidden="true"></i> Buka File PDF';
        foot.appendChild(pdfLink);

        head.append(titleEl, closeBtn);
        imgWrap.appendChild(imgEl);
        box.append(head, imgWrap, foot);
        modal.appendChild(box);
        document.body.appendChild(modal);

        let lastTrigger = null;
        const closeCertModal = () => {
            modal.classList.remove("open");
            modal.setAttribute("aria-hidden", "true");
            document.body.classList.remove("menu-locked");
            lastTrigger?.focus();
        };

        certButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                lastTrigger = btn;
                const certTitle = btn.dataset.certTitle || "Sertifikat";
                const certPdf = btn.dataset.certPdf || "";
                titleEl.textContent = certTitle;
                imgEl.src = btn.dataset.certImg;
                imgEl.alt = certTitle;
                if (certPdf) {
                    pdfLink.href = certPdf;
                    foot.hidden = false;
                } else {
                    foot.hidden = true;
                }
                modal.classList.add("open");
                modal.setAttribute("aria-hidden", "false");
                document.body.classList.add("menu-locked");
                closeBtn.focus();
            });
        });

        closeBtn.addEventListener("click", closeCertModal);
        modal.addEventListener("click", event => {
            if (event.target === modal) closeCertModal();
        });
        document.addEventListener("keydown", event => {
            if (event.key === "Escape" && modal.classList.contains("open")) {
                closeCertModal();
            }
        });
    }

    // 7. Efek angkat saat disentuh, diklik, atau diaktifkan lewat keyboard
    const liftTimers = new WeakMap();
    const liftTargets = ".hamburger, .theme-toggle, .button, .skills li, .ul-navbar a, .edu-logo, .education li";

    function lift(element) {
        clearTimeout(liftTimers.get(element));
        element.classList.add("tap-lift-active");
        liftTimers.set(element, setTimeout(() => element.classList.remove("tap-lift-active"), 500));
    }

    document.addEventListener("pointerdown", event => {
        const element = event.target.closest(liftTargets);
        if (element) lift(element);

        // Gelombang sentuhan tombol kontak tanpa memblokir target="_blank"
        const contactLink = event.target.closest(".contact .actions a.button");
        if (contactLink && !motion.matches) {
            contactLink.classList.remove("contact-wave");
            void contactLink.offsetWidth;
            contactLink.classList.add("contact-wave");
        }

        // Efek cahaya pinggir kartu Contact
        const card = event.target.closest(".contact .card");
        if (card && !motion.matches) {
            card.classList.remove("card-glow");
            void card.offsetWidth;
            card.classList.add("card-glow");
        }
    });

    document.addEventListener("click", event => {
        if (event.detail !== 0) return;
        const element = event.target.closest(liftTargets);
        if (element) lift(element);
    });

    document.addEventListener("animationend", event => {
        if (event.animationName === "cardEdgeGlow") {
            event.target.classList.remove("card-glow");
        }
        if (event.animationName === "contactWave") {
            event.target.classList.remove("contact-wave");
        }
    });

    // 8. Registrasi Service Worker agar web bisa di-install sebagai aplikasi (PWA)
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
        window.addEventListener("load", () => {
            navigator.serviceWorker.register("./sw.js")
                .then(reg => reg.update())
                .catch(() => {});
        });
    }
});
