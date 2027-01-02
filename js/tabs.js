// Teclado e rolagem das abas de /sobre (Components/About/AboutTabs.razor).
// Padrão WAI-ARIA "tabs" com ativação automática: setas trocam de aba, Home e End vão para a
// primeira e a última. O clique (disparado aqui ou pelo usuário) é tratado pelo Blazor.
window.aboutTabs = {
    init: function (list) {
        if (!list || list.dataset.tabsReady) {
            return;
        }
        list.dataset.tabsReady = "true";

        list.addEventListener("keydown", function (event) {
            var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
            var index = tabs.indexOf(document.activeElement);
            if (index < 0) {
                return;
            }

            var next;
            switch (event.key) {
                case "ArrowRight": next = (index + 1) % tabs.length; break;
                case "ArrowLeft": next = (index - 1 + tabs.length) % tabs.length; break;
                case "Home": next = 0; break;
                case "End": next = tabs.length - 1; break;
                default: return;
            }

            event.preventDefault();
            tabs[next].focus();
            tabs[next].click();
        });

        list.addEventListener("click", function (event) {
            var tab = event.target.closest('[role="tab"]');
            if (tab) {
                window.aboutTabs.reveal(list, tab);
            }
        });

        // Marca a barra quando ela está presa no topo (o fundo só aparece nesse estado).
        var bar = list.closest(".about-tabs__bar");
        if (bar) {
            var frame = 0;
            var update = function () {
                frame = 0;
                if (!bar.isConnected) {
                    window.removeEventListener("scroll", onScroll);
                    window.removeEventListener("resize", onScroll);
                    return;
                }
                var top = parseFloat(window.getComputedStyle(bar).top) || 0;
                var stuck = window.scrollY > 0 && bar.getBoundingClientRect().top <= top + 0.5;
                bar.classList.toggle("is-stuck", stuck);
            };
            var onScroll = function () {
                if (!frame) {
                    frame = window.requestAnimationFrame(update);
                }
            };
            window.addEventListener("scroll", onScroll, { passive: true });
            window.addEventListener("resize", onScroll, { passive: true });
            update();
        }
    },

    // Atualiza ?chave= sem navegação do Blazor (que rolaria a página para o topo) e sem entrada no histórico.
    setQuery: function (key, value) {
        var url = new URL(window.location.href);
        if (value) {
            url.searchParams.set(key, value);
        } else {
            url.searchParams.delete(key);
        }
        if (url.href !== window.location.href) {
            window.history.replaceState(window.history.state, "", url.href);
        }
    },

    current: function (key) {
        return new URL(window.location.href).searchParams.get(key);
    },

    // Mantém a aba visível na barra (celular) e, se a barra já estiver presa no topo,
    // volta a leitura para o início do painel, logo abaixo dela.
    reveal: function (list, tab) {
        // "instant", e não "auto": o html usa scroll-behavior: smooth, e "auto" herdaria a animação.
        var smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        var behavior = smooth ? "smooth" : "instant";

        if (list.scrollWidth > list.clientWidth) {
            var left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
            list.scrollTo({ left: Math.max(0, left), behavior: behavior });
        }

        var root = list.closest(".about-tabs");
        var bar = root && root.querySelector(".about-tabs__bar");
        if (!bar) {
            return;
        }

        var stickyTop = parseFloat(window.getComputedStyle(bar).top) || 0;
        var rootTop = root.getBoundingClientRect().top;
        if (rootTop < stickyTop - 1) {
            window.scrollTo({ top: window.scrollY + rootTop - stickyTop, behavior: behavior });
        }
    }
};
