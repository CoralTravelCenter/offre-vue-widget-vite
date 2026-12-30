((selector, {globalDependencies = {}, runtimes, validate = {}}) => {
  const widgets = window.__widgetLoaderPromises ??= new Map();
  const resources = window.__widgetLoaderResources ??= new Map();
  const key = JSON.stringify([selector, globalDependencies, runtimes]);
  if (widgets.has(key)) return widgets.get(key);

  const target = `#__next ${selector}`;
  const isStyle = url => /\.css(?:[?#]|$)/i.test(url);

  function load(url) {
    if (resources.has(url)) return resources.get(url);
    const loading = new Promise((resolve, reject) => {
      const element = isStyle(url)
        ? Object.assign(document.createElement("link"), {rel: "stylesheet", href: url})
        : Object.assign(document.createElement("script"), {src: url});
      element.onload = resolve;
      element.onerror = () => {
        element.remove();
        reject(new Error(`Не удалось загрузить ${url}`));
      };
      document.head.append(element);
    }).catch(error => {
      resources.delete(url);
      throw error;
    });
    resources.set(url, loading);
    return loading;
  }

  async function loadScripts(urls) {
    for (const url of urls) {
      if (!isStyle(url)) await load(url);
    }
  }

  function checkDependency(name) {
    if (!window[name]) throw new Error(`Не найдена зависимость ${name}`);
    validate[name]?.(window[name]);
  }

  function waitForWidget() {
    return new Promise((resolve, reject) => {
      let host;
      const mutations = new MutationObserver(check);
      const sizes = new ResizeObserver(check);
      const timer = setTimeout(() => finish(false), 5000);

      function finish(ready) {
        clearTimeout(timer);
        mutations.disconnect();
        sizes.disconnect();
        if (!ready && document.querySelector(target)) {
          reject(new Error("Сайт не готов за 5 секунд"));
        } else {
          resolve(ready);
        }
      }

      function check() {
        if (!document.querySelector(target)) return;
        const current = document.querySelector("#__next > div");
        if (current !== host) {
          sizes.disconnect();
          host = current;
          if (host) sizes.observe(host);
        }
        if (host?.getBoundingClientRect().height) finish(true);
      }

      mutations.observe(document, {childList: true, subtree: true});
      check();
    });
  }

  async function start() {
    if (!await waitForWidget()) {
      widgets.delete(key);
      return;
    }

    const missing = Object.entries(globalDependencies).filter(([name]) => {
      if (!window[name]) return true;
      checkDependency(name);
      return false;
    });
    const preloads = runtimes.filter(url => !isStyle(url) && !resources.has(url)).map(href => {
      const link = Object.assign(document.createElement("link"), {rel: "preload", as: "script", href});
      document.head.append(link);
      return link;
    });

    try {
      await Promise.all([
        ...runtimes.filter(isStyle).map(load),
        ...missing.map(async ([name, urls]) => {
          const styles = urls.filter(isStyle);
          if (styles.length) await Promise.all(styles.map(load));
          await loadScripts(urls);
          if (!window[name]) urls.filter(url => !isStyle(url)).forEach(url => resources.delete(url));
          checkDependency(name);
        })
      ]);
      await loadScripts(runtimes);
    } finally {
      preloads.forEach(link => link.remove());
    }
  }

  const loading = start().catch(error => {
    widgets.delete(key);
    console.error(`[Widget ${selector}]`, error);
  });
  widgets.set(key, loading);
  return loading;
})('script[type="application/json"][data-offre-vue]', {
  globalDependencies: {
    Vue: [
      "https://b2ccdn.coral.ru/content/lib/common/vue/vue35runtimeglobalprod.js"
    ]
  },
  validate: {
    Vue(vue) {
      if (!vue.useTemplateRef) throw new Error(`Несовместимая версия Vue: ${vue.version}`);
    }
  },
  runtimes: [
    "https://b2ccdn.coral.ru/content/lib/offre-vue/offre-widgetiife-v2.js",
    "https://b2ccdn.coral.ru/content/lib/offre-vue/offre-widgetiife-v2.css"
  ]
});


/*
(() => {
  async function e(e, t) {
    return new Promise(n => {
      let o = document.createElement("script");
      o.addEventListener("load", () => {
        o.remove(), "function" == typeof t && t(), n()
      }), o.src = e, document.head.append(o)
    })
  }

  function t(e) {
    return new Promise(t => {
      let n = document.createElement("link");
      n.type = "text/css", n.rel = "stylesheet", n.onload = t, n.href = e, document.head.append(n)
    })
  }

  async function n(e = "#__next > div", t = 500, n) {
    return new Promise(n => {
      let o = () => {
        let s = document.querySelector(e);
        s?.getBoundingClientRect().height ? n() : setTimeout(o, t)
      };
      o()
    })
  }

  async function o(n, o, s = !0, l) {
    if (window[n]) return l && l(), Promise.resolve();
    {
      let n = Array.isArray(o) ? o : [o];
      if (!s) return new Promise(async o => {
        for (let o of n) ~o.indexOf(".css") ? await t(o) : await e(o);
        o()
      });
      {
        let o = [];
        for (let s of n) o.push(~s.indexOf(".css") ? t(s) : e(s));
        return new Promise(async e => {
          await Promise.all(o), l && l(), e()
        })
      }
    }
  }

  (async (e, t) => {
    console.log("... await hostReactAppReady"), await n(), console.log("+++ hostReactAppReady");
    let s = !1;
    if ("string" == typeof e ? s = !!document.querySelectorAll(e).length : "function" == typeof e && (s = e()), s) {
      for (let [e, n] of (console.log("+++ shouldRun"), Object.entries(t.globalDependencies))) await o(e, n, !1);
      console.log("+++ loaded globalDependencies"), o("load-always-offre-vue", t.runtimes, !1)
    }
  })("[data-offre-vue]", {
    globalDependencies: {
      Vue: [
        "https://b2ccdn.coral.ru/content/lib/common/vue/vueruntimeglobalprod.js"
      ],
      ElementPlus: [
        "https://b2ccdn.coral.ru/content/lib/common/element-plus/index.css",
        "https://b2ccdn.coral.ru/content/lib/common/element-plus/indexfullmin.js"
      ]
    },
    runtimes: [
      "https://b2ccdn.coral.ru/content/lib/offre-vue/runtime-2026-10-28.css",
      "https://b2ccdn.coral.ru/content/lib/offre-vue/runtime-2026-10-28.js"
    ]
  })
})();
*/
