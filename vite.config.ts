import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import {existsSync, readFileSync, writeFileSync} from "node:fs";
import {fileURLToPath, URL} from "node:url";
import {defineConfig, loadEnv} from "vite";
import monkey from "vite-plugin-monkey";

const widgetMajor = 2;
const versionFile = new URL("./.build-version", import.meta.url);

function nextWidgetVersion() {
    if (!existsSync(versionFile)) return `v${widgetMajor}-1`;
    const previous = readFileSync(versionFile, "utf8").trim().match(/^v(\d+)-(\d+)$/);
    if (!previous) throw new Error("Некорректная версия в .build-version");
    const build = Number(previous[1]) === widgetMajor ? Number(previous[2]) + 1 : 1;
    return `v${widgetMajor}-${build}`;
}

const widgetEntry = fileURLToPath(
    new URL("./src/widget/entry.ts", import.meta.url),
);
const monkeyEntry = fileURLToPath(
    new URL("./src/monkey/dev.ts", import.meta.url),
);
function resolveMonkeyMatches(rawValue: string | undefined) {
    return (rawValue ?? "https://www.coral.ru/monkey/*,https://www.sunmar.ru/monkey/*")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean);
}

export default defineConfig(({mode, command}) => {
    const env = loadEnv(mode, process.cwd(), "");
    const isMonkeyMode = mode === "monkey";
    const version = command === "build" && !isMonkeyMode ? nextWidgetVersion() : null;
    const fileName = version ? `offre-widget-${version}` : "offre-widget";
    const plugins = [
        vue(),
        tailwindcss(),
        version !== null && {
            name: "offre-build-version",
            writeBundle() {
                writeFileSync(versionFile, version + "\n");
            },
        },
        isMonkeyMode &&
        monkey({
            entry: monkeyEntry,
            userscript: {
                name: "Offre Widget Dev Sandbox",
                namespace: "coral-offre-widget",
                description:
                    "Локальный dev-userscript для визуальной проверки виджета на живом сайте.",
                match: resolveMonkeyMatches(env.VITE_MONKEY_MATCH),
                version: "0.1.0",
            },
        }),
    ].filter(Boolean);

    return {
        plugins,
        define: command === "build" ? { "process.env.NODE_ENV": JSON.stringify("production") } : {},
        css: {
            postcss: {
                plugins: [{
                    postcssPlugin: "offre-tailwind-isolation",
                    OnceExit(root) {
                        // Tailwind generates document-level registrations and fallback resets.
                        root.walkDecls((declaration) => {
                            declaration.prop = declaration.prop.replace(/^--tw-/, "--offre-tw-");
                            declaration.value = declaration.value.replace(/--tw-(?=[\w-])/g, "--offre-tw-");
                        });
                        root.walkAtRules("property", (rule) => {
                            rule.params = rule.params.replace(/^--tw-/, "--offre-tw-");
                        });
                        root.walkAtRules("layer", (layer) => {
                            if (layer.params === "properties") {
                                layer.params = "offre-properties";
                                layer.walkRules((rule) => {
                                    rule.selectors = rule.selectors.flatMap((selector) => [
                                        `.offre-widget-host${selector === "*" ? "" : selector}`,
                                        `.offre-widget-host ${selector}`,
                                    ]);
                                });
                            }
                        });
                    },
                }],
            },
        },
        resolve: {
            alias: {
                "@": fileURLToPath(new URL("./src", import.meta.url)),
            },
        },
        server: isMonkeyMode
            ? {
                host: "127.0.0.1",
                open: "/__vite-plugin-monkey.install.user.js",
            }
            : undefined,
        build: {
            target: "esnext",
            minify: "terser",
            sourcemap: false,
            cssCodeSplit: false,
            reportCompressedSize: true,
            lib: {
                entry: widgetEntry,
                name: "OffreWidget",
                formats: ["iife"],
                fileName: () => `${fileName}.js`,
                cssFileName: fileName,
            },
            rollupOptions: {
                // Vue Query also imports the Vue 3 runtime through vue-demi.
                external: ["vue", "vue-demi"],
                output: {
                    extend: true,
                    globals: {
                        vue: "Vue",
                        "vue-demi": "Vue",
                    },
                    assetFileNames: "[name][extname]",
                },
            },
        },
    };
});
