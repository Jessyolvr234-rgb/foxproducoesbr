
/* =====================================================
   FOX PRODUÇÕES BR
   Interações, animações e experiência de navegação
   GSAP + ScrollTrigger + Texto Dinâmico
===================================================== */

document.documentElement.classList.add("js-ready");

document.addEventListener("DOMContentLoaded", () => {

    /* =================================================
       CONFIGURAÇÕES
    ================================================= */

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const hasGSAP = typeof window.gsap !== "undefined";

    const hasScrollTrigger =
        hasGSAP &&
        typeof window.ScrollTrigger !== "undefined";

    /* =================================================
       ELEMENTOS
    ================================================= */

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const header = document.querySelector(".header");
    const currentYear = document.getElementById("currentYear");

    const heroTitle = document.getElementById("heroTitle");
    const heroPrefix = document.getElementById("heroPrefix");
    const heroHighlight = document.getElementById("heroHighlight");
    const heroSuffix = document.getElementById("heroSuffix");

    const heroEyebrow = document.querySelector(".hero-eyebrow");
    const dynamicText = document.getElementById("dynamicText");

    const heroDescription = document.querySelector(".hero-description");
    const heroActions = document.querySelector(".hero-actions");

    const loader = document.querySelector(".page-loader");
    const loaderLine = document.querySelector(".loader-line span");

    /* =================================================
       SÍMBOLO 3D INTERATIVO
    ================================================= */

    const tiltCard = document.querySelector("[data-tilt-card]");

    if (tiltCard) {

        const maxTilt = 22;
        let rotationX = 0;
        let rotationY = 0;
        let dragStart = null;

        const clamp = value =>
            Math.max(-maxTilt, Math.min(maxTilt, value));

        const applyTilt = () => {
            tiltCard.style.setProperty("--tilt-x", `${rotationX}deg`);
            tiltCard.style.setProperty("--tilt-y", `${rotationY}deg`);
        };

        const tiltToPointer = event => {
            const bounds = tiltCard.getBoundingClientRect();
            const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
            const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;

            rotationX = clamp(-vertical * maxTilt);
            rotationY = clamp(horizontal * maxTilt);
            applyTilt();
        };

        tiltCard.addEventListener("pointerdown", event => {
            if (event.pointerType === "mouse" && event.button !== 0) return;

            dragStart = {
                pointerId: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                rotationX,
                rotationY
            };

            tiltCard.classList.add("is-dragging");
            tiltCard.setPointerCapture(event.pointerId);
        });

        tiltCard.addEventListener("pointermove", event => {
            if (dragStart) {
                rotationX = clamp(
                    dragStart.rotationX + (dragStart.y - event.clientY) * 0.35
                );
                rotationY = clamp(
                    dragStart.rotationY + (event.clientX - dragStart.x) * 0.35
                );
                applyTilt();
                return;
            }

            if (event.pointerType === "mouse") {
                tiltToPointer(event);
            }
        });

        const finishDrag = event => {
            if (!dragStart || dragStart.pointerId !== event.pointerId) return;

            dragStart = null;
            tiltCard.classList.remove("is-dragging");
        };

        tiltCard.addEventListener("pointerup", finishDrag);
        tiltCard.addEventListener("pointercancel", finishDrag);

        tiltCard.addEventListener("pointerleave", event => {
            if (dragStart || event.pointerType !== "mouse") return;

            rotationX = 0;
            rotationY = 0;
            applyTilt();
        });

        tiltCard.addEventListener("keydown", event => {
            const rotationStep = 5;

            if (event.key === "ArrowLeft") rotationY -= rotationStep;
            else if (event.key === "ArrowRight") rotationY += rotationStep;
            else if (event.key === "ArrowUp") rotationX += rotationStep;
            else if (event.key === "ArrowDown") rotationX -= rotationStep;
            else if (event.key === "Home") {
                rotationX = 0;
                rotationY = 0;
            } else {
                return;
            }

            event.preventDefault();
            rotationX = clamp(rotationX);
            rotationY = clamp(rotationY);
            applyTilt();
        });

    }

    /* =================================================
       FOTOS ROTATIVAS DOS SERVIÇOS
    ================================================= */

    document.querySelectorAll("[data-photo-slideshow]").forEach(slideshow => {

        const photos = Array.from(slideshow.querySelectorAll("img"));

        if (photos.length < 2 || prefersReducedMotion) return;

        let activeIndex = photos.findIndex(photo =>
            photo.classList.contains("is-active")
        );

        if (activeIndex < 0) activeIndex = 0;

        const showNextPhoto = () => {

            photos[activeIndex].classList.remove("is-active");
            photos[activeIndex].setAttribute("aria-hidden", "true");

            activeIndex = (activeIndex + 1) % photos.length;

            photos[activeIndex].classList.add("is-active");
            photos[activeIndex].removeAttribute("aria-hidden");

        };

        const startSlideshow = () => {
            window.setInterval(showNextPhoto, 5000);
        };

        if ("IntersectionObserver" in window) {
            const slideshowObserver = new IntersectionObserver(entries => {
                if (entries.some(entry => entry.isIntersecting)) {
                    startSlideshow();
                    slideshowObserver.disconnect();
                }
            }, {
                rootMargin: "80px"
            });

            slideshowObserver.observe(slideshow);
        } else {
            startSlideshow();
        }

    });

    /* =================================================
       GALERIAS DE MÍDIAS DO PORTFÓLIO
    ================================================= */

    document.querySelectorAll("[data-media-carousel]").forEach(mediaCarousel => {

        const slides = Array.from(
            mediaCarousel.querySelectorAll("[data-gallery-slide]")
        );
        const previousButton = mediaCarousel.querySelector(
            "[data-gallery-previous]"
        );
        const nextButton = mediaCarousel.querySelector(
            "[data-gallery-next]"
        );
        const counter = mediaCarousel.querySelector(
            "[data-gallery-counter]"
        );
        const message = mediaCarousel.querySelector(
            "[data-gallery-message]"
        );
        const backdrop = mediaCarousel.querySelector(
            "[data-gallery-backdrop]"
        );

        let currentIndex = Math.max(
            0,
            slides.findIndex(slide => slide.classList.contains("is-active"))
        );
        let isVisible = false;
        let photoTimer = null;

        const clearPhotoTimer = () => {
            if (photoTimer !== null) {
                window.clearTimeout(photoTimer);
                photoTimer = null;
            }
        };

        const updateCounter = () => {
            if (counter) {
                counter.textContent = `${currentIndex + 1} / ${slides.length}`;
            }
        };

        const updateBackdrop = slide => {
            if (!backdrop) return;

            const imageUrl = slide instanceof HTMLVideoElement
                ? slide.poster
                : slide.currentSrc || slide.src;

            if (imageUrl) {
                backdrop.style.setProperty(
                    "--gallery-backdrop-image",
                    `url("${imageUrl}")`
                );
            }
        };

        const showNextSlide = () => {
            showSlide(currentIndex + 1);
        };

        const scheduleNextPhoto = () => {
            clearPhotoTimer();

            if (!isVisible || prefersReducedMotion) return;

            if (slides[currentIndex] instanceof HTMLVideoElement) return;

            photoTimer = window.setTimeout(showNextSlide, 5000);
        };

        const playCurrentVideo = video => {
            if (!isVisible) return;

            const playback = video.play();

            if (playback) {
                playback.catch(error => {
                    if (error.name === "AbortError") return;
                    if (slides[currentIndex] !== video) return;

                    if (message) {
                        message.textContent =
                            error.name === "NotAllowedError"
                                ? "Toque no botão de reprodução para assistir ao vídeo."
                                : "Não foi possível iniciar o vídeo. Use os controles para tentar novamente.";
                        message.hidden = false;
                    }

                    console.error("Falha ao reproduzir vídeo da galeria:", error);
                });
            }
        };

        const startCurrentSlide = () => {
            if (!isVisible) return;

            const activeSlide = slides[currentIndex];

            if (activeSlide instanceof HTMLVideoElement) {
                playCurrentVideo(activeSlide);
            } else {
                scheduleNextPhoto();
            }
        };

        function showSlide(nextIndex) {
            if (slides.length === 0) return;

            clearPhotoTimer();

            const previousSlide = slides[currentIndex];

            if (previousSlide) {
                previousSlide.classList.remove("is-active");
                previousSlide.setAttribute("aria-hidden", "true");

                if (previousSlide instanceof HTMLVideoElement) {
                    previousSlide.pause();
                    if (previousSlide.readyState > 0) {
                        previousSlide.currentTime = 0;
                    }
                }
            }

            currentIndex = (nextIndex + slides.length) % slides.length;

            const activeSlide = slides[currentIndex];
            activeSlide.classList.add("is-active");
            activeSlide.removeAttribute("aria-hidden");
            updateBackdrop(activeSlide);

            if (activeSlide instanceof HTMLVideoElement) {
                activeSlide.currentTime = 0;
                if (message) message.hidden = true;
            }

            updateCounter();
            if (slides[currentIndex]) updateBackdrop(slides[currentIndex]);
            startCurrentSlide();
        }

        slides.forEach(slide => {
            if (!(slide instanceof HTMLVideoElement)) return;

            slide.addEventListener("play", () => {
                if (message) message.hidden = true;
            });

            slide.addEventListener("ended", () => {
                if (slides[currentIndex] === slide) showNextSlide();
            });

            slide.addEventListener("error", () => {
                if (slides[currentIndex] !== slide) return;

                if (message) {
                    message.textContent =
                        "Não foi possível carregar este vídeo. Você pode continuar usando as setas.";
                    message.hidden = false;
                }
            });
        });

        previousButton?.addEventListener("click", () => {
            showSlide(currentIndex - 1);
        });

        nextButton?.addEventListener("click", showNextSlide);

        updateCounter();

        if ("IntersectionObserver" in window) {
            const galleryObserver = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        isVisible = true;
                        startCurrentSlide();
                        return;
                    }

                    isVisible = false;
                    clearPhotoTimer();

                    const activeSlide = slides[currentIndex];
                    if (activeSlide instanceof HTMLVideoElement) {
                        activeSlide.pause();
                    }
                });
            }, {
                threshold: 0.2
            });

            galleryObserver.observe(mediaCarousel);
        } else {
            isVisible = true;
            startCurrentSlide();
        }

    });

    /* =================================================
       ANO AUTOMÁTICO
    ================================================= */

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    /* =================================================
       MENU MOBILE
    ================================================= */

    function closeMenu() {
        if (!menuToggle || !navLinks) return;

        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Abrir menu");

        if (menuToggle.querySelector("svg") === null) {
            menuToggle.textContent = "";
        }

        document.body.classList.remove("menu-open");
    }

    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", () => {

            const isOpen =
                menuToggle.getAttribute("aria-expanded") === "true";

            if (isOpen) {
                closeMenu();
            } else {
                navLinks.classList.add("open");

                menuToggle.setAttribute("aria-expanded", "true");
                menuToggle.setAttribute("aria-label", "Fechar menu");

                document.body.classList.add("menu-open");
            }

        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") closeMenu();
        });

        document.addEventListener("click", event => {

            if (
                navLinks.classList.contains("open") &&
                !navLinks.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                closeMenu();
            }

        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 820) closeMenu();
        });

    }

    /* =================================================
       HEADER AO ROLAR
    ================================================= */

    function updateHeader() {

        if (!header) return;

        header.classList.toggle(
            "scrolled",
            window.scrollY > 25
        );

    }

    updateHeader();

    window.addEventListener("scroll", updateHeader, {
        passive: true
    });

    /* =================================================
       FUNÇÕES AUXILIARES
    ================================================= */

    function wait(milliseconds) {
        return new Promise(resolve => setTimeout(resolve, milliseconds));
    }

    function makeVisible(elements) {

        elements.forEach(element => {

            if (!element) return;

            element.style.visibility = "visible";
            element.style.opacity = "1";
            element.style.transform = "none";

        });

    }

    function finishLoader() {

        if (!loader) return;

        if (hasGSAP && !prefersReducedMotion) {

            gsap.to(loader, {
                opacity: 0,
                duration: 0.65,
                ease: "power2.inOut",
                onComplete: () => {
                    loader.classList.add("is-hidden");
                    loader.style.display = "none";
                }
            });

        } else {

            loader.classList.add("is-hidden");
            loader.style.display = "none";

        }

    }

    /* =================================================
       TEXTO DINÂMICO — CONTROLADOR ÚNICO
    ================================================= */

    function animateDynamicText() {

        if (!dynamicText || dynamicText.dataset.animationStarted === "true") {
            return;
        }

        dynamicText.dataset.animationStarted = "true";

        const phrases = [
            "Storymaker e conteúdo",
            "Desenvolvimento digital",
            "Marketing estratégico",
            "Tráfego pago e performance"
        ];

        const TYPE_SPEED = 45;
        const DELETE_SPEED = 25;
        const HOLD_TIME = 1500;
        const TRANSITION_TIME = 180;
        if (prefersReducedMotion) {
            dynamicText.textContent = phrases[0];
            return;
        }

        let phraseIndex = 0;
        let characterIndex = phrases[0].length;
        let timer = null;
        let mode = "holding";
        let remainingTime = HOLD_TIME;
        let deadline = 0;
        let paused = false;

        dynamicText.textContent = phrases[0];

        function clearTimer() {
            if (timer !== null) {
                clearTimeout(timer);
                timer = null;
            }
        }

        function schedule(callback, delay) {

            clearTimer();

            remainingTime = delay;

            if (paused || document.hidden) return;

            deadline = Date.now() + delay;

            timer = setTimeout(() => {

                timer = null;

                if (paused || document.hidden) return;

                callback();

            }, delay);

        }

        function typeNextCharacter() {

            mode = "typing";

            const phrase = phrases[phraseIndex];

            if (characterIndex < phrase.length) {
                characterIndex++;
            }

            dynamicText.textContent = phrase.slice(0, characterIndex);

            if (characterIndex >= phrase.length) {

                mode = "holding";
                characterIndex = phrase.length;

                schedule(deleteNextCharacter, HOLD_TIME);
                return;

            }

            schedule(typeNextCharacter, TYPE_SPEED);

        }

        function deleteNextCharacter() {

            mode = "deleting";

            const phrase = phrases[phraseIndex];

            if (characterIndex > 0) {
                characterIndex--;
            }

            dynamicText.textContent = phrase.slice(0, characterIndex);

            if (characterIndex <= 0) {

                characterIndex = 0;
                dynamicText.textContent = "";

                phraseIndex = (phraseIndex + 1) % phrases.length;

                mode = "transition";

                schedule(beginNextPhrase, TRANSITION_TIME);
                return;

            }

            schedule(deleteNextCharacter, DELETE_SPEED);

        }

        function beginNextPhrase() {

            mode = "typing";
            characterIndex = 0;
            dynamicText.textContent = "";

            typeNextCharacter();

        }

        function pauseAnimation() {

            if (paused) return;

            paused = true;

            if (timer !== null) {
                remainingTime = Math.max(0, deadline - Date.now());
                clearTimer();
            }

        }

        function resumeAnimation() {

            if (!paused || document.hidden) return;

            paused = false;

            const delay = Math.max(0, remainingTime);

            switch (mode) {

                case "holding":
                    schedule(deleteNextCharacter, delay);
                    break;

                case "deleting":
                    schedule(deleteNextCharacter, delay);
                    break;

                case "transition":
                    schedule(beginNextPhrase, delay);
                    break;

                case "typing":
                    schedule(typeNextCharacter, delay);
                    break;

                default:
                    schedule(deleteNextCharacter, HOLD_TIME);

            }

        }

        document.addEventListener("visibilitychange", () => {

            if (document.hidden) {
                pauseAnimation();
            } else {
                resumeAnimation();
            }

        });

        mode = "holding";
        schedule(deleteNextCharacter, HOLD_TIME);

    }

    /* =================================================
       TÍTULO PRINCIPAL — EFEITO DE DIGITAÇÃO
    ================================================= */

    async function typeHeroTitle() {

        if (
            !heroTitle ||
            !heroPrefix ||
            !heroHighlight ||
            !heroSuffix ||
            heroTitle.dataset.animationStarted === "true"
        ) {
            return;
        }

        heroTitle.dataset.animationStarted = "true";

        const parts = [
            {
                element: heroPrefix,
                text: "Ideias que ganham "
            },
            {
                element: heroHighlight,
                text: "forma, presença "
            },
            {
                element: heroSuffix,
                text: "e movimento."
            }
        ];

        heroTitle.classList.remove("typing-complete");

        parts.forEach(part => {
            part.element.textContent = "";
        });

        if (prefersReducedMotion) {

            parts.forEach(part => {
                part.element.textContent = part.text;
            });

            heroTitle.classList.add("typing-complete");
            return;

        }

        await wait(250);

        for (const part of parts) {

            for (const character of part.text) {

                part.element.textContent += character;

                await wait(character === " " ? 18 : 34);

            }

        }

        heroTitle.classList.add("typing-complete");

    }

    /* =================================================
       ELEMENTOS PARA REVEAL
    ================================================= */

    const revealTargets = document.querySelectorAll(`
        .section-heading,
        .about-visual,
        .about-logo,
        .about-copy,
        .project-card,
        .contact-copy,
        .contact-content,
        .contact-actions
    `);

    revealTargets.forEach(element => {
        element.classList.add("reveal");
    });

    /* =================================================
       FALLBACK SEM GSAP
    ================================================= */

    function runFallbackAnimations() {

        document.documentElement.classList.remove("js-ready");

        makeVisible([
            heroEyebrow,
            heroTitle,
            heroDescription,
            heroActions,
            ...document.querySelectorAll(".service-card"),
            ...revealTargets
        ]);

        revealTargets.forEach(element => {
            element.classList.add("is-visible");
        });

        document.querySelectorAll(".service-card").forEach(element => {
            element.classList.add("is-visible");
        });

        typeHeroTitle();
        animateDynamicText();
        finishLoader();

    }

    /* =================================================
       HOVER NOS CARTÕES
    ================================================= */

    function setupCardInteractions() {

        document.querySelectorAll("[data-card]").forEach(card => {

            card.addEventListener("mousemove", event => {

                if (window.matchMedia("(hover: none)").matches) return;

                const rect = card.getBoundingClientRect();

                card.style.setProperty(
                    "--mouse-x",
                    `${event.clientX - rect.left}px`
                );

                card.style.setProperty(
                    "--mouse-y",
                    `${event.clientY - rect.top}px`
                );

            });

        });

    }

    setupCardInteractions();

    /* =================================================
       BOTÕES MAGNÉTICOS
    ================================================= */

    function setupMagneticButtons() {

        const supportsHover = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        ).matches;

        if (!supportsHover || prefersReducedMotion || !hasGSAP) return;

        document.querySelectorAll(".magnetic-btn").forEach(button => {

            button.addEventListener("mousemove", event => {

                const rect = button.getBoundingClientRect();

                const x = event.clientX - rect.left - rect.width / 2;
                const y = event.clientY - rect.top - rect.height / 2;

                gsap.to(button, {
                    x: x * 0.09,
                    y: y * 0.12,
                    duration: 0.35,
                    ease: "power2.out"
                });

            });

            button.addEventListener("mouseleave", () => {

                gsap.to(button, {
                    x: 0,
                    y: 0,
                    duration: 0.5,
                    ease: "elastic.out(1, 0.4)"
                });

            });

        });

    }

    /* =================================================
       INICIALIZAÇÃO GSAP
    ================================================= */

    function initializeGSAP() {

        gsap.registerPlugin(ScrollTrigger);

        ScrollTrigger.config({
            ignoreMobileResize: true
        });

        /* LOADER */

        if (loader) {

            const loaderTimeline = gsap.timeline({
                onComplete: () => {
                    loader.classList.add("is-hidden");
                    loader.style.display = "none";
                }
            });

            if (loaderLine) {

                loaderTimeline.to(loaderLine, {
                    scaleX: 1,
                    duration: 0.9,
                    ease: "power3.inOut"
                });

            }

            loaderTimeline.to(loader, {
                opacity: 0,
                duration: 0.65,
                ease: "power2.inOut"
            }, "+=0.15");

        }

        /* TEXTO DINÂMICO */

        animateDynamicText();

        /* HERO */

        const heroTimeline = gsap.timeline({
            defaults: {
                ease: "power3.out"
            }
        });

        if (heroEyebrow) {

            heroTimeline.fromTo(
                heroEyebrow,
                { y: 25, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    visibility: "visible",
                    duration: 0.8
                }
            );

        }

        if (heroTitle) {

            heroTimeline.fromTo(
                heroTitle,
                { y: 45, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    visibility: "visible",
                    duration: 1
                },
                "-=0.45"
            );

            heroTimeline.add(() => {
                typeHeroTitle();
            }, "-=0.2");

        }

        if (heroDescription) {

            heroTimeline.fromTo(
                heroDescription,
                { y: 25, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    visibility: "visible",
                    duration: 0.8
                },
                "-=0.2"
            );

        }

        if (heroActions) {

            heroTimeline.fromTo(
                heroActions,
                { y: 20, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    visibility: "visible",
                    duration: 0.7
                },
                "-=0.4"
            );

        }

        /* ORBITAS */

        if (document.querySelector(".hero-orbit-one")) {

            gsap.to(".hero-orbit-one", {
                rotation: 360,
                duration: 90,
                repeat: -1,
                ease: "none",
                transformOrigin: "center center"
            });

        }

        if (document.querySelector(".hero-orbit-two")) {

            gsap.to(".hero-orbit-two", {
                rotation: -360,
                duration: 120,
                repeat: -1,
                ease: "none",
                transformOrigin: "center center"
            });

        }

        /* REVEAL */

        revealTargets.forEach((element, index) => {

            gsap.fromTo(
                element,
                { y: 42, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    visibility: "visible",
                    duration: 0.85,
                    delay: (index % 4) * 0.06,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: element,
                        start: "top 88%",
                        once: true
                    }
                }
            );

        });

        /* CARTÕES DE SERVIÇOS */

        const serviceGrid = document.querySelector(".service-grid");

        if (serviceGrid) {

            gsap.fromTo(
                serviceGrid.querySelectorAll(".service-card"),
                { y: 55, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    visibility: "visible",
                    duration: 0.9,
                    stagger: 0.13,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: serviceGrid,
                        start: "top 82%",
                        once: true
                    }
                }
            );

        }

        /* SOBRE */

        const aboutLogo = document.querySelector(".about-logo");

        if (aboutLogo) {

            gsap.to(aboutLogo, {
                y: -12,
                ease: "none",
                scrollTrigger: {
                    trigger: ".about-section",
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 1.2
                }
            });

        }

        if (document.querySelector(".about-orbit-a")) {

            gsap.to(".about-orbit-a", {
                rotation: 360,
                duration: 18,
                repeat: -1,
                ease: "none"
            });

        }

        if (document.querySelector(".about-orbit-b")) {

            gsap.to(".about-orbit-b", {
                y: -15,
                duration: 3,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut"
            });

        }

        /* PORTFÓLIO */

        document.querySelectorAll(".project-image-icon").forEach(icon => {

            gsap.fromTo(
                icon,
                { y: 25 },
                {
                    y: -25,
                    ease: "none",
                    scrollTrigger: {
                        trigger: icon,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: 1
                    }
                }
            );

        });

        /* CONTATO */

        if (document.querySelector(".contact-glow")) {

            gsap.to(".contact-glow", {
                scale: 1.18,
                opacity: 0.7,
                ease: "none",
                scrollTrigger: {
                    trigger: ".contact-section",
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 1
                }
            });

        }

        setupMagneticButtons();

        window.addEventListener("load", () => {
            ScrollTrigger.refresh();
        });

    }

    /* =================================================
       INICIALIZAÇÃO FINAL
    ================================================= */

    if (prefersReducedMotion) {

        document.documentElement.classList.remove("js-ready");

        makeVisible([
            heroEyebrow,
            heroTitle,
            heroDescription,
            heroActions,
            ...revealTargets,
            ...document.querySelectorAll(".service-card")
        ]);

        revealTargets.forEach(element => {
            element.classList.add("is-visible");
        });

        document.querySelectorAll(".service-card").forEach(element => {
            element.classList.add("is-visible");
        });

        typeHeroTitle();
        animateDynamicText();
        finishLoader();

        return;

    }

    if (hasGSAP && hasScrollTrigger) {

        try {
            initializeGSAP();
        } catch (error) {

            console.error(
                "FOX: Não foi possível iniciar as animações GSAP.",
                error
            );

            runFallbackAnimations();

        }

    } else {

        console.warn(
            "FOX: GSAP não foi carregado. Utilizando animações alternativas."
        );

        runFallbackAnimations();

    }

});
