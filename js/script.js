document.addEventListener("DOMContentLoaded", function () {
    // Start at top on initial load unless a section hash is targeted
    if (!window.location.hash || window.location.hash === "#top") {
        if ("scrollRestoration" in history) {
            history.scrollRestoration = "manual";
        }
        window.scrollTo(0, 0);
    }

    // 1. Smooth Anchor Navigation
    const navLinks = document.querySelectorAll('#sidebar-nav a[href^="#"]');
    navLinks.forEach((anchor) => {
        anchor.addEventListener("click", function (e) {
            e.preventDefault();
            const targetId = this.getAttribute("href");
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            }
        });
    });

    // 2. Back-to-Top Button, Scroll Progress Ring & Active Sidebar Link
    const backToTopBtn = document.getElementById("backToTopBtn");
    const scrollProgressRing = document.getElementById("scrollProgressRing");
    const sections = document.querySelectorAll("main section[id]");
    const ringCircumference = 2 * Math.PI * 15;

    function updateScrollUI() {
        const scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
        const docHeight = Math.max(
            document.documentElement.scrollHeight,
            document.body.scrollHeight
        ) - window.innerHeight;
        const rawPercent = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
        const percent = Math.max(0, Math.min(100, rawPercent));

        if (scrollProgressRing) {
            scrollProgressRing.style.strokeDashoffset = ringCircumference - (percent / 100) * ringCircumference;
        }

        if (backToTopBtn) {
            backToTopBtn.classList.toggle("is-visible", scrollTop > 120);
        }

        let current = "";
        sections.forEach((section) => {
            if (scrollTop >= section.offsetTop - 130) {
                current = section.getAttribute("id");
            }
        });

        navLinks.forEach((link) => {
            const isActive = link.getAttribute("href") === `#${current}`;
            link.classList.toggle("bg-brand-border/40", isActive);
            link.classList.toggle("text-white", isActive);
            link.classList.toggle("text-gray-300", !isActive);
        });
    }

    if (backToTopBtn) {
        backToTopBtn.addEventListener("click", function () {
            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        });
    }

    window.addEventListener("scroll", updateScrollUI, { passive: true });
    window.addEventListener("resize", updateScrollUI, { passive: true });
    updateScrollUI();

    // 3. Contact Form Validation & Auto-Dismissing Floating Toast
    const form = document.getElementById("contactForm");
    if (!form) return;

    const inputs = Array.from(
        form.querySelectorAll("input:not([type='hidden']):not([type='checkbox']), textarea")
    );
    const messageField = document.getElementById("message");
    const messageCount = document.getElementById("messageCount");
    const toastEl = document.getElementById("formToast");
    const toastIcon = document.getElementById("formToastIcon");
    const toastText = document.getElementById("formToastText");
    const toastClose = document.getElementById("formToastClose");
    const submitBtn = document.getElementById("submitBtn");
    const btnText = document.getElementById("btnText");

    const nameRegex = /^[\p{L}]+(?:[' -][\p{L}]+)*$/u;
    const phonePatternRegex = /^\+?[0-9\s\-]{8,18}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    let hasSubmittedOnce = false;
    let toastTimer = null;

    function updateMessageCounter() {
        if (!messageField || !messageCount) return;
        const len = messageField.value.length;
        messageCount.textContent = `${len} / 1000`;
        messageCount.classList.toggle("text-emerald-400", len >= 10);
        messageCount.classList.toggle("text-gray-500", len < 10);
    }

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
        toastEl.classList.remove("is-shown");
        void toastEl.offsetWidth;
        toastEl.classList.add("is-shown");

        toastTimer = setTimeout(hideToast, duration);
    }

    if (toastClose) {
        toastClose.addEventListener("click", hideToast);
    }

    function checkFieldValidity(field) {
        const trimmed = field.value.trim();

        switch (field.name) {
            case "first_name":
            case "last_name":
                return trimmed.length >= 2 && trimmed.length <= 30 && nameRegex.test(trimmed);

            case "phone": {
                if (trimmed === "") return true;
                const digitCount = (trimmed.match(/\d/g) || []).length;
                return phonePatternRegex.test(trimmed) && digitCount >= 8 && digitCount <= 15;
            }

            case "email":
                return trimmed.length > 0 && emailRegex.test(trimmed);

            case "message":
                return trimmed.length >= 10 && trimmed.length <= 1000;

            default:
                return field.checkValidity();
        }
    }

    function getErrorElement(field) {
        if (field.id) {
            const byId = document.getElementById(`${field.id}-error`);
            if (byId) return byId;
        }
        const wrapper = field.closest(".space-y-1") || field.closest("div");
        return wrapper ? wrapper.querySelector(".error-msg") : null;
    }

    function setFieldErrorState(field, isValid) {
        if (!field) return;
        const errorMsg = getErrorElement(field);

        field.classList.remove("border-red-500", "border-brand-border");
        field.classList.add(isValid ? "border-brand-border" : "border-red-500");
        field.style.borderColor = "";
        field.style.outline = "";

        if (isValid) {
            field.removeAttribute("aria-invalid");
        } else {
            field.setAttribute("aria-invalid", "true");
        }

        if (errorMsg) {
            errorMsg.classList.toggle("hidden", isValid);
            errorMsg.style.display = "";
        }
    }

    function validateField(field) {
        const isValid = checkFieldValidity(field);
        setFieldErrorState(field, isValid);
        return isValid;
    }

    function clearFormValidation() {
        hasSubmittedOnce = false;
        inputs.forEach((input) => setFieldErrorState(input, true));
        if (messageField) {
            setFieldErrorState(messageField, true);
        }
    }

    inputs.forEach((input) => {
        input.addEventListener("input", () => {
            if (input === messageField) {
                updateMessageCounter();
            }
            if (hasSubmittedOnce) {
                validateField(input);
            }
        });

        input.addEventListener("blur", () => {
            setFieldErrorState(input, true);
        });
    });

    function handleOutsideClick(e) {
        const target = e.target;
        if (!(target instanceof Element)) return;
        if (form.contains(target)) return;
        if (toastEl && toastEl.contains(target)) return;
        requestAnimationFrame(clearFormValidation);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("click", handleOutsideClick);

    updateMessageCounter();

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        hasSubmittedOnce = true;

        let isFormValid = true;
        let firstInvalidField = null;

        inputs.forEach((input) => {
            const trimmed = input.value.trim();
            if (input.value !== trimmed) {
                input.value = trimmed;
            }
            const valid = validateField(input);
            if (!valid) {
                isFormValid = false;
                if (!firstInvalidField) {
                    firstInvalidField = input;
                }
            }
        });

        updateMessageCounter();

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
        const submitUrl = form.getAttribute("action") || "https://api.web3forms.com/submit";

        try {
            const response = await fetch(submitUrl, {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (response.ok && data.success) {
                form.reset();
                clearFormValidation();
                updateMessageCounter();
                showFlashToast("success", "Message sent! I'll get back to you soon.");
            } else {
                throw new Error(data.message || "Unable to send your message right now.");
            }
        } catch {
            showFlashToast("error", "Couldn't send message. Check connection and retry.");
        } finally {
            submitBtn.disabled = false;
            if (btnText) btnText.textContent = "Send Message";
        }
    });
});