(() => {
    if (window.__offreWidgetLoading) return window.__offreWidgetLoading;

    const base = "https://b2ccdn.coral.ru/content/lib";
    const css = `${base}/offre-vue/runtime.css`;
    const runtime = `${base}/offre-vue/runtime.js`;
    const vue = `${base}/common/vue/vue35runtimeglobalprod.js`;
    const config = '#__next script[type="application/json"][data-offre-vue]';

    function load(element) {
        return new Promise((resolve, reject) => {
            element.onload = resolve;
            element.onerror = () => {
                element.remove();
                reject(new Error(`Не удалось загрузить ${element.src || element.href}`));
            };
            document.head.append(element);
        });
    }

    function loadScript(src) {
        return load(Object.assign(document.createElement("script"), { src }));
    }

    function waitForWidget() {
        return new Promise((resolve, reject) => {
            const mutations = new MutationObserver(check);
            const sizes = new ResizeObserver(check);
            const timer = setTimeout(() => {
                stop();
                if (document.querySelector(config)) reject(new Error("Сайт не готов за 5 секунд"));
                else resolve(false);
            }, 5000);
            let host;

            function stop() {
                clearTimeout(timer);
                mutations.disconnect();
                sizes.disconnect();
            }

            function check() {
                if (!document.querySelector(config)) return;
                const current = document.querySelector("#__next > div");
                if (current !== host) {
                    sizes.disconnect();
                    host = current;
                    if (host) sizes.observe(host);
                }
                if (!host?.getBoundingClientRect().height) return;
                stop();
                resolve(true);
            }

            mutations.observe(document, { childList: true, subtree: true });
            check();
        });
    }

    async function start() {
        if (!await waitForWidget()) {
            delete window.__offreWidgetLoading;
            return;
        }
        if (window.Vue && !window.Vue.useTemplateRef) {
            throw new Error(`Несовместимая версия Vue: ${window.Vue.version}`);
        }

        // Fetch the widget early, but execute it only after Vue and the styles are ready.
        const preload = Object.assign(document.createElement("link"), {
            rel: "preload", as: "script", href: runtime
        });
        document.head.append(preload);
        try {
            await Promise.all([
                load(Object.assign(document.createElement("link"), { rel: "stylesheet", href: css })),
                window.Vue || loadScript(vue)
            ]);
            await loadScript(runtime);
        } finally {
            preload.remove();
        }
    }

    window.__offreWidgetLoading = start().catch(error => {
        delete window.__offreWidgetLoading;
        console.error("[Offre Widget]", error);
    });
    return window.__offreWidgetLoading;
})();
