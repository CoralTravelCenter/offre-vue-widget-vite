import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const config = '<script type="application/json" data-offre-vue>{"hotels":[]}</script>';
const { window } = new JSDOM('<body><div id="__next"></div></body>', {
  url: "https://example.org/",
  runScripts: "outside-only"
});

try {
  const { document } = window;
  const host = document.getElementById("__next");
  const count = () => document.querySelectorAll("[data-offre-widget-mounted]").length;
  const observed = new Map();
  window.IntersectionObserver = class {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
    }
    observe(target) { observed.set(target, this); }
    unobserve(target) { observed.delete(target); }
    disconnect() {
      for (const [target, observer] of observed) {
        if (observer === this) observed.delete(target);
      }
    }
  };
  let requests = 0;
  window.fetch = () => {
    requests++;
    throw new Error("Unexpected request before mount");
  };
  let resized;
  window.ResizeObserver = class {
    constructor(callback) { resized = callback; }
    observe() {}
    disconnect() {}
  };
  const loader = readFileSync("loader.js", "utf8");
  const assets = [];
  let stylesheet;
  document.head.append = element => {
    const name = (element.src || element.href).split("/").pop();
    if (element.rel === "preload") {
      assert.equal(element.as, "script");
      assets.push("preload:" + name);
      return;
    }
    assets.push(name);
    if (name === "runtime.css") {
      stylesheet = element;
      return;
    }
    if (name === "vue35runtimeglobalprod.js") {
      window.eval(readFileSync("node_modules/vue/dist/vue.runtime.global.prod.js", "utf8"));
    } else if (name === "runtime.js") {
      window.eval(readFileSync("dist/offre-widget.iife.js", "utf8"));
    }
    element.onload();
  };
  const originalTimeout = window.setTimeout;
  let expire;
  window.setTimeout = (callback, delay) => {
    assert.equal(delay, 5000);
    expire = callback;
  };
  const empty = window.eval(loader);
  expire();
  await empty;
  assert.deepEqual(assets, []);
  window.setTimeout = originalTimeout;

  const loading = window.eval(loader);
  assert.notEqual(loading, empty);
  assert.equal(window.eval(loader), loading);
  document.body.insertAdjacentHTML("beforeend", config);
  await Promise.resolve();
  assert.deepEqual(assets, []);
  host.insertAdjacentHTML("beforeend", `<div>${config}${config}</div>`);
  await Promise.resolve();
  assert.deepEqual(assets, []);
  host.firstElementChild.getBoundingClientRect = () => ({ height: 100 });
  resized();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(assets, ["preload:runtime.js", "runtime.css", "vue35runtimeglobalprod.js"]);
  stylesheet.onload();
  await loading;
  await window.eval(loader);
  const [first, second] = host.querySelectorAll("[data-offre-vue]");
  const api = window.OffreWidget;
  await window.Vue.nextTick();
  assert.equal(count(), 0);
  assert.equal(requests, 0);
  const root = first.parentElement;
  const observer = observed.get(root);
  assert.equal(observer.options.rootMargin, "1000px 0px");
  assert.ok(observed.has(second.parentElement));
  observer.callback([{ target: root, isIntersecting: false }]);
  assert.equal(count(), 0);
  observer.callback([{ target: root, isIntersecting: true }]);
  assert.equal(count(), 1);
  assert.ok(!observed.has(root));
  assert.equal(requests, 0);

  const widget = api.mount(first);
  assert.ok(widget);
  assert.equal(api.mount(first), widget);
  assert.equal(count(), 1);
  assert.ok(observed.has(second.parentElement));
  assert.equal(api.bootstrap(host).length, 2);
  assert.equal(count(), 2);
  await window.Vue.nextTick();

  const registry = window.__offreMountedWidgetsByInstanceId;
  const section = document.createElement("section");
  host.append(section);
  section.append(widget.rootElement);
  await window.Vue.nextTick();
  assert.equal(api.mount(first), widget, "moving a widget must preserve its instance");
  section.remove();
  await window.Vue.nextTick();
  assert.equal(registry.has(widget.instanceId), false, "detached widget retained");
  assert.equal(registry.size, 1);
  assert.equal(count(), 1);
  assert.equal(first.hasAttribute("data-offre-widget-mounted"), false);
  host.append(section);
  await window.Vue.nextTick();
  assert.ok(observed.has(first.parentElement));
  observer.callback([{ target: first.parentElement, isIntersecting: true }]);
  assert.equal(count(), 2);
  assert.notEqual(api.mount(first), widget);
  assert.equal(widget.unmount(), false);
  assert.equal(api.unmount(first), true);
  assert.equal(count(), 1);
  assert.equal(api.unmount(second), true);
  await window.Vue.nextTick();
  assert.equal(count(), 0);
  assert.equal(observed.size, 0);
  assert.equal(registry.size, 0);

  host.insertAdjacentHTML("beforeend", `${config}<section>${config}</section>`);
  await window.Vue.nextTick();
  const [, , third, fourth] = host.querySelectorAll("[data-offre-vue]");
  assert.equal(observed.size, 2);
  assert.equal(count(), 0);
  observer.callback([{ target: fourth.parentElement, isIntersecting: true }]);
  assert.equal(count(), 1);
  assert.ok(observed.has(third.parentElement));
  const pendingRoot = third.parentElement;
  pendingRoot.remove();
  await window.Vue.nextTick();
  assert.ok(!observed.has(pendingRoot));
  host.append(pendingRoot);
  await window.Vue.nextTick();
  assert.ok(observed.has(pendingRoot));
  const activeRoot = fourth.parentElement;
  activeRoot.remove();
  await window.Vue.nextTick();
  assert.equal(registry.size, 0);
  host.append(activeRoot);
  await window.Vue.nextTick();
  assert.ok(observed.has(activeRoot));
  observer.callback([{ target: activeRoot, isIntersecting: true }]);
  assert.equal(count(), 1);
  assert.equal(api.unmount(third), true);
  assert.equal(api.unmount(fourth), true);
  await window.Vue.nextTick();
  assert.equal(observed.size, 0);

  host.insertAdjacentHTML("beforeend", config);
  await window.Vue.nextTick();
  const removedScript = host.lastElementChild.querySelector("[data-offre-vue]");
  api.mount(removedScript);
  removedScript.remove();
  await window.Vue.nextTick();
  assert.equal(removedScript.isConnected, false);
  assert.equal(registry.size, 0);
  assert.equal(observed.size, 0);
  assert.deepEqual(assets, ["preload:runtime.js", "runtime.css", "vue35runtimeglobalprod.js", "runtime.js"]);
  console.log("IIFE passed with external Vue, lazy mount, bootstrap and unmount");
} finally {
  window.close();
}
