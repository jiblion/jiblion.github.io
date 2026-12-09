(function () {
    "use strict";

    var toggle = document.querySelector("[data-nav-toggle]");
    var mobileNav = document.querySelector("[data-mobile-nav]");

    if (toggle && mobileNav) {
        function closeMobileNav() {
            if (!mobileNav.classList.contains("is-open")) { return; }
            mobileNav.classList.remove("is-open");
            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-label", "فتح القائمة");
        }

        toggle.addEventListener("click", function () {
            var isOpen = mobileNav.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
            toggle.setAttribute("aria-label", isOpen ? "إغلاق القائمة" : "فتح القائمة");
        });

        mobileNav.addEventListener("click", function (e) {
            var link = e.target.closest("a");
            if (link) { closeMobileNav(); }
        });

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") { closeMobileNav(); }
        });

        document.addEventListener("click", function (e) {
            if (!mobileNav.classList.contains("is-open")) { return; }
            if (mobileNav.contains(e.target) || toggle.contains(e.target)) { return; }
            closeMobileNav();
        });
    }

    // Contact dock: one button that opens phone, WhatsApp and Facebook.
    var contactDock = document.querySelector("[data-contact-dock]");
    if (contactDock) {
        var contactMenu = contactDock.querySelector("details");
        if (contactMenu) {
            document.addEventListener("click", function (e) {
                if (contactMenu.open && !contactDock.contains(e.target)) {
                    contactMenu.open = false;
                }
            });

            document.addEventListener("keydown", function (e) {
                if (e.key === "Escape" && contactMenu.open) {
                    contactMenu.open = false;
                    var trigger = contactMenu.querySelector("summary");
                    if (trigger) { trigger.focus(); }
                }
            });
        }
    }

    // Prevent double submission of order forms without blocking validation.
    var forms = document.querySelectorAll("form[data-submit-once]");
    forms.forEach(function (form) {
        form.addEventListener("submit", function () {
            if (!form.checkValidity()) {
                return;
            }

            var button = form.querySelector("[data-submit-button]");
            if (button) {
                button.disabled = true;
                button.textContent = "جارٍ إرسال الطلب...";
            }
        });
    });

    // Filter selects submit their form immediately (no inline handlers: CSP friendly).
    var autoSubmit = document.querySelectorAll("[data-auto-submit]");
    autoSubmit.forEach(function (select) {
        select.addEventListener("change", function () {
            if (select.form) {
                select.form.submit();
            }
        });
    });

    // Destructive forms ask for confirmation without inline handlers (CSP friendly).
    var confirmForms = document.querySelectorAll("form[data-confirm]");
    confirmForms.forEach(function (form) {
        form.addEventListener("submit", function (event) {
            var message = form.getAttribute("data-confirm");
            if (message && !window.confirm(message)) {
                event.preventDefault();
            }
        });
    });

    // Numeric inputs: keep the value friendly on mobile keyboards.
    var phoneInput = document.querySelector("input[data-phone]");
    if (phoneInput) {
        phoneInput.addEventListener("input", function () {
            this.value = this.value.replace(/[^\d+\s-]/g, "");
        });
    }

    // Project filters on /work: hide cards that do not match the selected category.
    var filters = document.querySelectorAll("[data-project-filter]");
    var projectItems = document.querySelectorAll("[data-project-item]");

    if (filters.length && projectItems.length) {
        filters.forEach(function (button) {
            button.addEventListener("click", function () {
                var value = button.getAttribute("data-project-filter") || "all";

                filters.forEach(function (other) {
                    other.setAttribute("aria-pressed", other === button ? "true" : "false");
                });

                projectItems.forEach(function (item) {
                    var category = item.getAttribute("data-project-category") || "";
                    item.hidden = value !== "all" && category !== value;
                });
            });
        });
    }

    // Portrait config: apply from data attributes (no inline styles in HTML, CSP-safe).
    var portraitFrames = document.querySelectorAll("[data-portrait-frame]");
    portraitFrames.forEach(function (frame) {
        var bg = frame.getAttribute("data-bg") || "#14161a";
        var bgImage = frame.getAttribute("data-bg-image") || "";
        if (bgImage) {
            // Only allow local/static paths or simple https urls to avoid injection.
            if (/^(\/|https:\/\/)/.test(bgImage)) {
                frame.style.background = "url('" + bgImage.replace(/'/g, "\\'") + "') center / cover no-repeat, " + bg;
            } else {
                frame.style.background = bg;
            }
        } else {
            frame.style.background = bg;
        }

        var img = frame.querySelector("[data-portrait-img]");
        if (img) {
            var fit = img.getAttribute("data-fit") || "cover";
            var posX = img.getAttribute("data-pos-x") || "50%";
            var posY = img.getAttribute("data-pos-y") || "50%";
            var scale = parseFloat(img.getAttribute("data-scale") || "1");
            if (!isFinite(scale) || scale <= 0) { scale = 1; }
            img.style.objectFit = fit;
            img.style.objectPosition = posX + " " + posY;
            img.style.transform = "scale(" + scale + ")";
        }

        var tone = frame.querySelector("[data-portrait-tone]");
        if (tone) {
            var toneColor = tone.getAttribute("data-tone-color") || bg;
            var toneOpacity = parseFloat(tone.getAttribute("data-tone-opacity") || "0");
            if (!isFinite(toneOpacity) || toneOpacity < 0) { toneOpacity = 0; }
            if (toneOpacity > 1) { toneOpacity = 1; }
            tone.style.background = toneColor;
            tone.style.opacity = String(toneOpacity);
        }
    });

    // Back to top: appears after the visitor scrolls down.
    var topButton = document.querySelector("[data-back-to-top]");
    if (topButton) {
        var toggleTop = function () {
            topButton.classList.toggle("is-visible", window.scrollY > 520);
        };
        window.addEventListener("scroll", toggleTop, { passive: true });
        topButton.addEventListener("click", function () {
            var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        });
        toggleTop();
    }

    // WhatsApp: mention the page the visitor is looking at.
    var waLink = document.querySelector(".pf-dock__option--wa");
    if (waLink) {
        var heading = document.querySelector("h1");
        var label = (heading ? heading.textContent : document.title.split("|")[0]) || "";
        label = label.replace(/\s+/g, " ").trim();
        if (label.length > 70) { label = label.slice(0, 67) + "…"; }
        if (label) {
            var text = "مرحباً، شاهدت صفحة «" + label + "» على موقع JibLion وأريد مناقشة مشروع.";
            if (document.documentElement.lang === "en") {
                text = "Hello, I saw the “" + label + "” page on the JibLion website and I'd like to discuss a project.";
            }
            waLink.href = "https://wa.me/201050402834?text=" + encodeURIComponent(text);
        }
    }

    // Bottom tab bar: highlight the tab that matches the current page.
    var tabbar = document.querySelector("[data-tabbar]");
    if (tabbar) {
        var tabPath = location.pathname.replace(/\/index\.html$/, "/");
        var tabIsEn = /^\/en(\/|$)/.test(tabPath);
        var tabRest = tabIsEn ? (tabPath.replace(/^\/en(\/|$)/, "/") || "/") : tabPath;
        var currentTab = null;
        if (tabRest === "/") { currentTab = "home"; }
        else if (/^\/work(\/|$)/.test(tabRest)) { currentTab = "work"; }
        else if (/^\/services(\/|$)/.test(tabRest)) { currentTab = "services"; }
        else if (/^\/articles(\/|$)/.test(tabRest)) { currentTab = "articles"; }
        else if (/^\/contact(\/|$)/.test(tabRest)) { currentTab = "contact"; }
        if (currentTab) {
            tabbar.querySelectorAll("a[data-tab]").forEach(function (link) {
                if (link.getAttribute("data-tab") === currentTab) {
                    link.classList.add("is-active");
                    link.setAttribute("aria-current", "page");
                }
            });
        }
    }

    // App-like back arrow on mobile sub-pages (project, article, service detail).
    var headerInner = document.querySelector(".pf-header__inner");
    var backPath = location.pathname.replace(/\/index\.html$/, "/");
    var backIsEn = /^\/en(\/|$)/.test(backPath);
    var backRest = backIsEn ? (backPath.replace(/^\/en(\/|$)/, "/") || "/") : backPath;
    var parentHref = null;
    if (/^\/work\/[^/]+\/$/.test(backRest)) { parentHref = (backIsEn ? "/en" : "") + "/work/"; }
    else if (/^\/articles\/[^/]+\/$/.test(backRest)) { parentHref = (backIsEn ? "/en" : "") + "/articles/"; }
    else if (/^\/services\/[^/]+\/$/.test(backRest)) { parentHref = (backIsEn ? "/en" : "") + "/#services"; }
    if (parentHref && headerInner) {
        var backLink = document.createElement("a");
        backLink.className = "pf-back";
        backLink.href = parentHref;
        backLink.setAttribute("aria-label", backIsEn ? "Back" : "رجوع");
        var backRtl = document.documentElement.getAttribute("dir") !== "ltr";
        backLink.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (backRtl ? "m10 6 6 6-6 6" : "m14 6-6 6 6 6") + '" /></svg>';
        headerInner.insertBefore(backLink, headerInner.firstChild);
        if (document.referrer && document.referrer.indexOf(location.origin) === 0) {
            backLink.addEventListener("click", function (e) {
                if (window.history.length > 1) {
                    e.preventDefault();
                    window.history.back();
                }
            });
        }
    }

    // Language bar after an automatic language switch.
    var langBarFlag = null;
    try { langBarFlag = sessionStorage.getItem("jiblion-langbar"); } catch (e) {}
    if (langBarFlag) {
        try { sessionStorage.removeItem("jiblion-langbar"); } catch (e) {}
        var isEn = document.documentElement.lang === "en";
        var otherPath = isEn
            ? (location.pathname.replace(/^\/en(\/|$)/, "/") || "/")
            : ("/en" + (location.pathname === "/" ? "/" : location.pathname));
        var bar = document.createElement("div");
        bar.className = "pf-langbar";
        bar.setAttribute("dir", isEn ? "ltr" : "rtl");
        if (isEn) {
            bar.innerHTML = '<span>You are browsing in English based on your device.</span>' +
                '<a href="' + otherPath + '?lang=ar" data-lang-switch data-lang="ar">اقرأ بالعربية</a>' +
                '<button type="button" aria-label="Close language notice">×</button>';
        } else {
            bar.innerHTML = '<span>تم تحويلك حسب لغة جهازك.</span>' +
                '<a href="' + otherPath + '?lang=en" data-lang-switch data-lang="en">Read in English</a>' +
                '<button type="button" aria-label="إغلاق تنبيه اللغة">×</button>';
        }
        var headerEl = document.querySelector(".pf-header");
        if (headerEl && headerEl.parentNode) {
            headerEl.parentNode.insertBefore(bar, headerEl);
        } else {
            document.body.insertBefore(bar, document.body.firstChild);
        }
        var barClose = bar.querySelector("button");
        if (barClose) {
            barClose.addEventListener("click", function () { bar.remove(); });
        }
    }

    // Analytics: send contact actions to GA4 (WhatsApp, phone, email, forms).
    document.addEventListener("click", function (e) {
        if (typeof window.gtag !== "function") { return; }
        var link = e.target.closest ? e.target.closest("a[href]") : null;
        if (!link) { return; }
        var href = link.getAttribute("href") || "";
        var eventName = null;
        if (href.indexOf("wa.me") !== -1) { eventName = "whatsapp_click"; }
        else if (href.indexOf("tel:") === 0) { eventName = "phone_click"; }
        else if (href.indexOf("mailto:") === 0) { eventName = "email_click"; }
        if (eventName) {
            window.gtag("event", eventName, { link_url: href, page_location: location.href });
        }
    });

    document.addEventListener("submit", function (e) {
        if (typeof window.gtag !== "function") { return; }
        var form = e.target;
        window.gtag("event", "form_submit", {
            form_id: form.id || "",
            form_destination: form.getAttribute("action") || ""
        });
    }, true);
})();
