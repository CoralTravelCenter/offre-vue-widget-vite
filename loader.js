(async () => {
    const base = "https://b2ccdn.coral.ru/content/lib";
    const css = `${base}/offre-vue/runtime.css`;
    const runtime = `${base}/offre-vue/runtime.js`;

    function load(element) {
        return new Promise((resolve, reject) => {
            element.onload = resolve;
            element.onerror = () => reject(new Error(`Не удалось загрузить ${element.src || element.href}`));
            document.head.append(element);
        });
    }

    function loadScript(src) {
        return load(Object.assign(document.createElement("script"), { src }));
    }

    function hostReactAppReady() {
        const deadline = Date.now() + 5_000;
        return new Promise((resolve, reject) => {
            function check() {
                if (document.querySelector("#__next > div")?.getBoundingClientRect().height) return resolve();
                const remaining = deadline - Date.now();
                if (remaining <= 0) return reject(new Error("Сайт не готов за 5 секунд"));
                setTimeout(check, Math.min(300, remaining));
            }
            check();
        });
    }

    await hostReactAppReady();
    if (!document.querySelector('#__next script[type="application/json"][data-offre-vue]')) return;

    await Promise.all([
        load(Object.assign(document.createElement("link"), { rel: "stylesheet", href: css })),
        window.Vue || loadScript(`${base}/common/vue/vueruntimeglobalprod.js`)
    ]);
    await loadScript(runtime);
})().catch(error => console.error("[Offre Widget]", error));
