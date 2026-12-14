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
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const rawPercent = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
        const percent = Math.max(0, Math.min(100, rawPercent));

        if (scrollProgressRing) {
            const offset = ringCircumference - (percent / 100) * ringCircumference;
            scrollProgressRing.style.strokeDashoffset = offset;
        }

        if (backToTopBtn) {
            if (scrollTop > 180) {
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

    // 3. Contact Form Validation & Submission
    const form = document.getElementById("contactForm");
    if (!form) return;

    const inputs = form.querySelectorAll("input:not([type='hidden']), textarea");
    const statusBanner = document.getElementById("formStatus");
    const submitBtn = document.getElementById("submitBtn");
    const btnText = document.getElementById("btnText");

    function validateField(field) {
        const errorMsg = field.parentElement.querySelector(".error-msg");
        let isValid = field.checkValidity();

        if (field.name === "phone" && field.value.trim() === "") {
            isValid = true;
        }

        if (!isValid) {
            field.classList.add("border-red-500");
            field.classList.remove("border-brand-border");
            if (errorMsg) errorMsg.classList.remove("hidden");
            return false;
        } else {
            field.classList.remove("border-red-500");
            field.classList.add("border-brand-border");
            if (errorMsg) errorMsg.classList.add("hidden");
            return true;
        }
    }

    inputs.forEach((input) => {
        input.addEventListener("blur", () => validateField(input));
        input.addEventListener("input", () => {
            if (input.classList.contains("border-red-500")) {
                validateField(input);
            }
        });
    });

    form.addEventListener("submit", async function (e) {
        e.preventDefault();

        let isFormValid = true;
        inputs.forEach((input) => {
            if (!validateField(input)) {
                isFormValid = false;
            }
        });

        if (!isFormValid) return;

        submitBtn.disabled = true;
        btnText.textContent = "Sending...";
        statusBanner.classList.add("hidden");

        const formData = new FormData(form);

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (data.success) {
                statusBanner.className =
                    "p-3 rounded text-xs xl:text-sm text-center bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 flex items-center justify-center gap-2";
                statusBanner.innerHTML = `<i class="fa-solid fa-circle-check"></i> Thank you! Your message has been sent successfully.`;
                statusBanner.classList.remove("hidden");
                form.reset();
            } else {
                throw new Error(data.message || "Something went wrong.");
            }
        } catch (error) {
            statusBanner.className =
                "p-3 rounded text-xs xl:text-sm text-center bg-red-500/10 border border-red-500/50 text-red-400 flex items-center justify-center gap-2";
            statusBanner.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Failed to send message. Please check your connection and try again.`;
            statusBanner.classList.remove("hidden");
        } finally {
            submitBtn.disabled = false;
            btnText.textContent = "Send";
        }
    });
});