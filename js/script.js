document.addEventListener("DOMContentLoaded", function () {
    // 1. Smooth Anchor Navigation
    const navLinks = document.querySelectorAll('#sidebar-nav a[href^="#"]');
    navLinks.forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 2. Back-to-Top Button, Scroll Progress Ring & Active Sidebar Link
    const backToTopBtn = document.getElementById('backToTopBtn');
    const scrollProgressRing = document.getElementById('scrollProgressRing');
    const sections = document.querySelectorAll('main section[id]');
    const ringCircumference = 2 * Math.PI * 15; // r = 15 => ~94.25

    function updateScrollUI() {
        const scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
        const docHeight = Math.max(
            document.documentElement.scrollHeight,
            document.body.scrollHeight
        ) - window.innerHeight;
        const rawPercent = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
        const percent = Math.max(0, Math.min(100, rawPercent));

        if (scrollProgressRing) {
            const offset = ringCircumference - (percent / 100) * ringCircumference;
            scrollProgressRing.style.strokeDashoffset = offset;
        }

        if (backToTopBtn) {
            if (scrollTop > 120) {
                backToTopBtn.classList.add('is-visible');
            } else {
                backToTopBtn.classList.remove('is-visible');
            }
        }

        // Highlight active section in sidebar
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 130;
            if (scrollTop >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('bg-brand-border/40', 'text-white');
            link.classList.add('text-gray-300');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('bg-brand-border/40', 'text-white');
                link.classList.remove('text-gray-300');
            }
        });
    }

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', function () {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    window.addEventListener('resize', updateScrollUI, { passive: true });
    updateScrollUI();

    // 3. Contact Form Validation & Submission (Errors shown on Send click)
    const form = document.getElementById("contactForm");
    if (!form) return;

    const inputs = form.querySelectorAll("input:not([type='hidden']):not([type='checkbox']), textarea");
    const toastEl = document.getElementById("formToast");
    const toastIcon = document.getElementById("formToastIcon");
    const toastText = document.getElementById("formToastText");
    const toastClose = document.getElementById("formToastClose");
    const submitBtn = document.getElementById("submitBtn");
    const btnText = document.getElementById("btnText");

    const nameRegex = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
    const phonePatternRegex = /^\+?[0-9\s\-]{8,18}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    let hasSubmittedOnce = false;
    let toastTimer = null;

    function hideToast() {
        if (toastTimer) {
            clearTimeout(toastTimer);
            toastTimer = null;
        }
        if (toastEl) {
            toastEl.classList.remove("is-shown");
        }
    }

    function showFlashToast(type, message, duration = 4500) {
        if (!toastEl || !toastIcon || !toastText) return;

        if (toastTimer) {
            clearTimeout(toastTimer);
        }

        toastEl.classList.remove(
            "border-emerald-400/60",
            "text-emerald-300",
            "shadow-emerald-500/20",
            "border-rose-400/60",
            "text-rose-300",
            "shadow-rose-500/20"
        );
        toastIcon.classList.remove(
            "bg-emerald-500/20",
            "text-emerald-400",
            "bg-rose-500/20",
            "text-rose-400"
        );

        if (type === "success") {
            toastEl.classList.add("border-emerald-400/60", "text-emerald-300", "shadow-emerald-500/20");
            toastIcon.classList.add("bg-emerald-500/20", "text-emerald-400");
            toastIcon.innerHTML = `<i class="fa-solid fa-check text-xs"></i>`;
        } else {
            toastEl.classList.add("border-rose-400/60", "text-rose-300", "shadow-rose-500/20");
            toastIcon.classList.add("bg-rose-500/20", "text-rose-400");
            toastIcon.innerHTML = `<i class="fa-solid fa-exclamation text-xs"></i>`;
        }

        toastText.textContent = message;

        // Restart animation cleanly if already visible
        toastEl.classList.remove("is-shown");
        void toastEl.offsetWidth;
        toastEl.classList.add("is-shown");

        toastTimer = setTimeout(() => {
            hideToast();
        }, duration);
    }

    if (toastClose) {
        toastClose.addEventListener("click", hideToast);
    }

    function checkFieldValidity(field) {
        const trimmed = field.value.trim();

        switch (field.name) {
            case "first_name":
            case "last_name":
                return (
                    trimmed.length >= 2 &&
                    trimmed.length <= 30 &&
                    nameRegex.test(trimmed)
                );

            case "phone": {
                if (trimmed === "") return true; // Optional field
                const digitCount = (trimmed.match(/\d/g) || []).length;
                return (
                    phonePatternRegex.test(trimmed) &&
                    digitCount >= 8 &&
                    digitCount <= 15
                );
            }

            case "email":
                return trimmed.length > 0 && emailRegex.test(trimmed);

            case "message":
                return trimmed.length >= 10 && trimmed.length <= 1000;

            default:
                return field.checkValidity();
        }
    }

    function setFieldErrorState(field, isValid) {
        const wrapper = field.closest("div");
        const errorMsg = wrapper ? wrapper.querySelector(".error-msg") : null;

        if (isValid) {
            field.classList.remove("border-red-500");
            field.classList.add("border-brand-border");
            if (errorMsg) {
                errorMsg.classList.add("hidden");
            }
        } else {
            field.classList.remove("border-brand-border");
            field.classList.add("border-red-500");
            if (errorMsg) {
                errorMsg.classList.remove("hidden");
            }
        }
    }

    function validateField(field) {
        const isValid = checkFieldValidity(field);
        setFieldErrorState(field, isValid);
        return isValid;
    }

    function clearFormValidation() {
        hasSubmittedOnce = false;
        inputs.forEach((input) => {
            setFieldErrorState(input, true);
        });
    }

    inputs.forEach((input) => {
        input.addEventListener("input", () => {
            if (hasSubmittedOnce) {
                validateField(input);
            }
        });
    });

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        hasSubmittedOnce = true;

        let isFormValid = true;
        let firstInvalidField = null;

        inputs.forEach((input) => {
            input.value = input.value.trim();
            const valid = validateField(input);
            if (!valid) {
                isFormValid = false;
                if (!firstInvalidField) {
                    firstInvalidField = input;
                }
            }
        });

        if (!isFormValid) {
            showFlashToast("error", "Check the highlighted fields and try again.");
            if (firstInvalidField) {
                firstInvalidField.focus();
            }
            return;
        }

        submitBtn.disabled = true;
        if (btnText) btnText.textContent = "Sending...";
        hideToast();

        const formData = new FormData(form);

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (response.ok && data.success) {
                form.reset();
                clearFormValidation();
                showFlashToast("success", "Message sent! I'll get back to you soon.");
            } else {
                throw new Error(data.message || "Unable to send your message right now.");
            }
        } catch (error) {
            showFlashToast("error", "Couldn't send message. Check connection and retry.");
        } finally {
            submitBtn.disabled = false;
            if (btnText) btnText.textContent = "Send";
        }
    });
});