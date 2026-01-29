import process from 'node:process';globalThis._importMeta_=globalThis._importMeta_||{url:"file:///_entry.js",env:process.env};import { hasInjectionContext, getCurrentInstance, createApp, provide, onErrorCaptured, onServerPrefetch, unref, createVNode, resolveDynamicComponent, shallowReactive, reactive, effectScope, inject, defineAsyncComponent, mergeProps, getCurrentScope, toRef, ref, watch, computed, defineComponent, h, isReadonly, useSSRContext, isRef, isShallow, isReactive, toRaw } from 'vue';
import { m as hasProtocol, n as isScriptProtocol, l as joinURL, w as withQuery, o as sanitizeStatusCode, p as getContext, $ as $fetch, q as createHooks, i as createError$1, r as isEqual, v as stringifyParsedURL, x as stringifyQuery, y as parseQuery, z as defu } from '../_/nitro.mjs';
import { b as baseURL, p as publicAssetsURL } from '../routes/renderer.mjs';
import { ssrRenderSuspense, ssrRenderComponent, ssrRenderVNode, ssrRenderAttrs, ssrRenderClass, ssrRenderAttr, ssrInterpolate, ssrRenderList } from 'vue/server-renderer';
import * as d3 from 'd3';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';
import 'unhead/plugins';

if (!globalThis.$fetch) {
  globalThis.$fetch = $fetch.create({
    baseURL: baseURL()
  });
}
if (!("global" in globalThis)) {
  globalThis.global = globalThis;
}
const nuxtLinkDefaults = { "componentName": "NuxtLink" };
const appId = "nuxt-app";
function getNuxtAppCtx(id = appId) {
  return getContext(id, {
    asyncContext: false
  });
}
const NuxtPluginIndicator = "__nuxt_plugin";
function createNuxtApp(options) {
  let hydratingCount = 0;
  const nuxtApp = {
    _id: options.id || appId || "nuxt-app",
    _scope: effectScope(),
    provide: void 0,
    globalName: "nuxt",
    versions: {
      get nuxt() {
        return "3.21.0";
      },
      get vue() {
        return nuxtApp.vueApp.version;
      }
    },
    payload: shallowReactive({
      ...options.ssrContext?.payload || {},
      data: shallowReactive({}),
      state: reactive({}),
      once: /* @__PURE__ */ new Set(),
      _errors: shallowReactive({})
    }),
    static: {
      data: {}
    },
    runWithContext(fn) {
      if (nuxtApp._scope.active && !getCurrentScope()) {
        return nuxtApp._scope.run(() => callWithNuxt(nuxtApp, fn));
      }
      return callWithNuxt(nuxtApp, fn);
    },
    isHydrating: false,
    deferHydration() {
      if (!nuxtApp.isHydrating) {
        return () => {
        };
      }
      hydratingCount++;
      let called = false;
      return () => {
        if (called) {
          return;
        }
        called = true;
        hydratingCount--;
        if (hydratingCount === 0) {
          nuxtApp.isHydrating = false;
          return nuxtApp.callHook("app:suspense:resolve");
        }
      };
    },
    _asyncDataPromises: {},
    _asyncData: shallowReactive({}),
    _payloadRevivers: {},
    ...options
  };
  {
    nuxtApp.payload.serverRendered = true;
  }
  if (nuxtApp.ssrContext) {
    nuxtApp.payload.path = nuxtApp.ssrContext.url;
    nuxtApp.ssrContext.nuxt = nuxtApp;
    nuxtApp.ssrContext.payload = nuxtApp.payload;
    nuxtApp.ssrContext.config = {
      public: nuxtApp.ssrContext.runtimeConfig.public,
      app: nuxtApp.ssrContext.runtimeConfig.app
    };
  }
  nuxtApp.hooks = createHooks();
  nuxtApp.hook = nuxtApp.hooks.hook;
  {
    const contextCaller = async function(hooks, args) {
      for (const hook of hooks) {
        await nuxtApp.runWithContext(() => hook(...args));
      }
    };
    nuxtApp.hooks.callHook = (name, ...args) => nuxtApp.hooks.callHookWith(contextCaller, name, ...args);
  }
  nuxtApp.callHook = nuxtApp.hooks.callHook;
  nuxtApp.provide = (name, value) => {
    const $name = "$" + name;
    defineGetter(nuxtApp, $name, value);
    defineGetter(nuxtApp.vueApp.config.globalProperties, $name, value);
  };
  defineGetter(nuxtApp.vueApp, "$nuxt", nuxtApp);
  defineGetter(nuxtApp.vueApp.config.globalProperties, "$nuxt", nuxtApp);
  const runtimeConfig = options.ssrContext.runtimeConfig;
  nuxtApp.provide("config", runtimeConfig);
  return nuxtApp;
}
function registerPluginHooks(nuxtApp, plugin) {
  if (plugin.hooks) {
    nuxtApp.hooks.addHooks(plugin.hooks);
  }
}
async function applyPlugin(nuxtApp, plugin) {
  if (typeof plugin === "function") {
    const { provide: provide2 } = await nuxtApp.runWithContext(() => plugin(nuxtApp)) || {};
    if (provide2 && typeof provide2 === "object") {
      for (const key in provide2) {
        nuxtApp.provide(key, provide2[key]);
      }
    }
  }
}
async function applyPlugins(nuxtApp, plugins2) {
  const resolvedPlugins = /* @__PURE__ */ new Set();
  const unresolvedPlugins = [];
  const parallels = [];
  let error = void 0;
  let promiseDepth = 0;
  async function executePlugin(plugin) {
    const unresolvedPluginsForThisPlugin = plugin.dependsOn?.filter((name) => plugins2.some((p) => p._name === name) && !resolvedPlugins.has(name)) ?? [];
    if (unresolvedPluginsForThisPlugin.length > 0) {
      unresolvedPlugins.push([new Set(unresolvedPluginsForThisPlugin), plugin]);
    } else {
      const promise = applyPlugin(nuxtApp, plugin).then(async () => {
        if (plugin._name) {
          resolvedPlugins.add(plugin._name);
          await Promise.all(unresolvedPlugins.map(async ([dependsOn, unexecutedPlugin]) => {
            if (dependsOn.has(plugin._name)) {
              dependsOn.delete(plugin._name);
              if (dependsOn.size === 0) {
                promiseDepth++;
                await executePlugin(unexecutedPlugin);
              }
            }
          }));
        }
      }).catch((e) => {
        if (!plugin.parallel && !nuxtApp.payload.error) {
          throw e;
        }
        error ||= e;
      });
      if (plugin.parallel) {
        parallels.push(promise);
      } else {
        await promise;
      }
    }
  }
  for (const plugin of plugins2) {
    if (nuxtApp.ssrContext?.islandContext && plugin.env?.islands === false) {
      continue;
    }
    registerPluginHooks(nuxtApp, plugin);
  }
  for (const plugin of plugins2) {
    if (nuxtApp.ssrContext?.islandContext && plugin.env?.islands === false) {
      continue;
    }
    await executePlugin(plugin);
  }
  await Promise.all(parallels);
  if (promiseDepth) {
    for (let i = 0; i < promiseDepth; i++) {
      await Promise.all(parallels);
    }
  }
  if (error) {
    throw nuxtApp.payload.error || error;
  }
}
// @__NO_SIDE_EFFECTS__
function defineNuxtPlugin(plugin) {
  if (typeof plugin === "function") {
    return plugin;
  }
  const _name = plugin._name || plugin.name;
  delete plugin.name;
  return Object.assign(plugin.setup || (() => {
  }), plugin, { [NuxtPluginIndicator]: true, _name });
}
function callWithNuxt(nuxt, setup, args) {
  const fn = () => setup();
  const nuxtAppCtx = getNuxtAppCtx(nuxt._id);
  {
    return nuxt.vueApp.runWithContext(() => nuxtAppCtx.callAsync(nuxt, fn));
  }
}
function tryUseNuxtApp(id) {
  let nuxtAppInstance;
  if (hasInjectionContext()) {
    nuxtAppInstance = getCurrentInstance()?.appContext.app.$nuxt;
  }
  nuxtAppInstance ||= getNuxtAppCtx(id).tryUse();
  return nuxtAppInstance || null;
}
function useNuxtApp(id) {
  const nuxtAppInstance = tryUseNuxtApp(id);
  if (!nuxtAppInstance) {
    {
      throw new Error("[nuxt] instance unavailable");
    }
  }
  return nuxtAppInstance;
}
// @__NO_SIDE_EFFECTS__
function useRuntimeConfig(_event) {
  return useNuxtApp().$config;
}
function defineGetter(obj, key, val) {
  Object.defineProperty(obj, key, { get: () => val });
}
const PageRouteSymbol = /* @__PURE__ */ Symbol("route");
globalThis._importMeta_.url.replace(/\/app\/.*$/, "/");
const useRouter = () => {
  return useNuxtApp()?.$router;
};
const useRoute = () => {
  if (hasInjectionContext()) {
    return inject(PageRouteSymbol, useNuxtApp()._route);
  }
  return useNuxtApp()._route;
};
// @__NO_SIDE_EFFECTS__
function defineNuxtRouteMiddleware(middleware) {
  return middleware;
}
const isProcessingMiddleware = () => {
  try {
    if (useNuxtApp()._processingMiddleware) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
};
const URL_QUOTE_RE = /"/g;
const navigateTo = (to, options) => {
  to ||= "/";
  const toPath = typeof to === "string" ? to : "path" in to ? resolveRouteObject(to) : useRouter().resolve(to).href;
  const isExternalHost = hasProtocol(toPath, { acceptRelative: true });
  const isExternal = options?.external || isExternalHost;
  if (isExternal) {
    if (!options?.external) {
      throw new Error("Navigating to an external URL is not allowed by default. Use `navigateTo(url, { external: true })`.");
    }
    const { protocol } = new URL(toPath, "http://localhost");
    if (protocol && isScriptProtocol(protocol)) {
      throw new Error(`Cannot navigate to a URL with '${protocol}' protocol.`);
    }
  }
  const inMiddleware = isProcessingMiddleware();
  const router = useRouter();
  const nuxtApp = useNuxtApp();
  {
    if (nuxtApp.ssrContext) {
      const fullPath = typeof to === "string" || isExternal ? toPath : router.resolve(to).fullPath || "/";
      const location2 = isExternal ? toPath : joinURL((/* @__PURE__ */ useRuntimeConfig()).app.baseURL, fullPath);
      const redirect = async function(response) {
        await nuxtApp.callHook("app:redirected");
        const encodedLoc = location2.replace(URL_QUOTE_RE, "%22");
        const encodedHeader = encodeURL(location2, isExternalHost);
        nuxtApp.ssrContext["~renderResponse"] = {
          statusCode: sanitizeStatusCode(options?.redirectCode || 302, 302),
          body: `<!DOCTYPE html><html><head><meta http-equiv="refresh" content="0; url=${encodedLoc}"></head></html>`,
          headers: { location: encodedHeader }
        };
        return response;
      };
      if (!isExternal && inMiddleware) {
        router.afterEach((final) => final.fullPath === fullPath ? redirect(false) : void 0);
        return to;
      }
      return redirect(!inMiddleware ? void 0 : (
        /* abort route navigation */
        false
      ));
    }
  }
  if (isExternal) {
    nuxtApp._scope.stop();
    if (options?.replace) {
      (void 0).replace(toPath);
    } else {
      (void 0).href = toPath;
    }
    if (inMiddleware) {
      if (!nuxtApp.isHydrating) {
        return false;
      }
      return new Promise(() => {
      });
    }
    return Promise.resolve();
  }
  return options?.replace ? router.replace(to) : router.push(to);
};
function resolveRouteObject(to) {
  return withQuery(to.path || "", to.query || {}) + (to.hash || "");
}
function encodeURL(location2, isExternalHost = false) {
  const url = new URL(location2, "http://localhost");
  if (!isExternalHost) {
    return url.pathname + url.search + url.hash;
  }
  if (location2.startsWith("//")) {
    return url.toString().replace(url.protocol, "");
  }
  return url.toString();
}
const NUXT_ERROR_SIGNATURE = "__nuxt_error";
const useError = /* @__NO_SIDE_EFFECTS__ */ () => toRef(useNuxtApp().payload, "error");
const showError = (error) => {
  const nuxtError = createError(error);
  try {
    const error2 = /* @__PURE__ */ useError();
    if (false) ;
    error2.value ||= nuxtError;
  } catch {
    throw nuxtError;
  }
  return nuxtError;
};
const isNuxtError = (error) => !!error && typeof error === "object" && NUXT_ERROR_SIGNATURE in error;
const createError = (error) => {
  if (typeof error !== "string" && error.statusText) {
    error.message ??= error.statusText;
  }
  const nuxtError = createError$1(error);
  Object.defineProperty(nuxtError, NUXT_ERROR_SIGNATURE, {
    value: true,
    configurable: false,
    writable: false
  });
  return nuxtError;
};
const unhead_k2P3m_ZDyjlr2mMYnoDPwavjsDN8hBlk9cFai0bbopU = /* @__PURE__ */ defineNuxtPlugin({
  name: "nuxt:head",
  enforce: "pre",
  setup(nuxtApp) {
    const head = nuxtApp.ssrContext.head;
    nuxtApp.vueApp.use(head);
  }
});
const matcher = (m, p) => {
  return [];
};
const _routeRulesMatcher = (path) => defu({}, ...matcher().map((r) => r.data).reverse());
const routeRulesMatcher = _routeRulesMatcher;
function getRouteRules(arg) {
  const path = typeof arg === "string" ? arg : arg.path;
  try {
    return routeRulesMatcher(path);
  } catch (e) {
    console.error("[nuxt] Error matching route rules.", e);
    return {};
  }
}
const manifest_45route_45rule = /* @__PURE__ */ defineNuxtRouteMiddleware((to) => {
  {
    return;
  }
});
const globalMiddleware = [
  manifest_45route_45rule
];
function getRouteFromPath(fullPath) {
  const route = fullPath && typeof fullPath === "object" ? fullPath : {};
  if (typeof fullPath === "object") {
    fullPath = stringifyParsedURL({
      pathname: fullPath.path || "",
      search: stringifyQuery(fullPath.query || {}),
      hash: fullPath.hash || ""
    });
  }
  const url = new URL(fullPath.toString(), "http://localhost");
  return {
    path: url.pathname,
    fullPath,
    query: parseQuery(url.search),
    hash: url.hash,
    // stub properties for compat with vue-router
    params: route.params || {},
    name: void 0,
    matched: route.matched || [],
    redirectedFrom: void 0,
    meta: route.meta || {},
    href: fullPath
  };
}
const router_DclsWNDeVV7SyG4lslgLnjbQUK1ws8wgf2FHaAbo7Cw = /* @__PURE__ */ defineNuxtPlugin({
  name: "nuxt:router",
  enforce: "pre",
  setup(nuxtApp) {
    const initialURL = nuxtApp.ssrContext.url;
    const routes = [];
    const hooks = {
      "navigate:before": [],
      "resolve:before": [],
      "navigate:after": [],
      "error": []
    };
    const registerHook = (hook, guard) => {
      hooks[hook].push(guard);
      return () => hooks[hook].splice(hooks[hook].indexOf(guard), 1);
    };
    (/* @__PURE__ */ useRuntimeConfig()).app.baseURL;
    const route = reactive(getRouteFromPath(initialURL));
    async function handleNavigation(url, replace) {
      try {
        const to = getRouteFromPath(url);
        for (const middleware of hooks["navigate:before"]) {
          const result = await middleware(to, route);
          if (result === false || result instanceof Error) {
            return;
          }
          if (typeof result === "string" && result.length) {
            return handleNavigation(result, true);
          }
        }
        for (const handler of hooks["resolve:before"]) {
          await handler(to, route);
        }
        Object.assign(route, to);
        if (false) ;
        for (const middleware of hooks["navigate:after"]) {
          await middleware(to, route);
        }
      } catch (err) {
        for (const handler of hooks.error) {
          await handler(err);
        }
      }
    }
    const currentRoute = computed(() => route);
    const router = {
      currentRoute,
      isReady: () => Promise.resolve(),
      // These options provide a similar API to vue-router but have no effect
      options: {},
      install: () => Promise.resolve(),
      // Navigation
      push: (url) => handleNavigation(url),
      replace: (url) => handleNavigation(url),
      back: () => (void 0).history.go(-1),
      go: (delta) => (void 0).history.go(delta),
      forward: () => (void 0).history.go(1),
      // Guards
      beforeResolve: (guard) => registerHook("resolve:before", guard),
      beforeEach: (guard) => registerHook("navigate:before", guard),
      afterEach: (guard) => registerHook("navigate:after", guard),
      onError: (handler) => registerHook("error", handler),
      // Routes
      resolve: getRouteFromPath,
      addRoute: (parentName, route2) => {
        routes.push(route2);
      },
      getRoutes: () => routes,
      hasRoute: (name) => routes.some((route2) => route2.name === name),
      removeRoute: (name) => {
        const index = routes.findIndex((route2) => route2.name === name);
        if (index !== -1) {
          routes.splice(index, 1);
        }
      }
    };
    nuxtApp.vueApp.component("RouterLink", defineComponent({
      functional: true,
      props: {
        to: {
          type: String,
          required: true
        },
        custom: Boolean,
        replace: Boolean,
        // Not implemented
        activeClass: String,
        exactActiveClass: String,
        ariaCurrentValue: String
      },
      setup: (props, { slots }) => {
        const navigate = () => handleNavigation(props.to, props.replace);
        return () => {
          const route2 = router.resolve(props.to);
          return props.custom ? slots.default?.({ href: props.to, navigate, route: route2 }) : h("a", { href: props.to, onClick: (e) => {
            e.preventDefault();
            return navigate();
          } }, slots);
        };
      }
    }));
    nuxtApp._route = route;
    nuxtApp._middleware ||= {
      global: [],
      named: {}
    };
    const initialLayout = nuxtApp.payload.state._layout;
    const initialLayoutProps = nuxtApp.payload.state._layoutProps;
    nuxtApp.hooks.hookOnce("app:created", async () => {
      router.beforeEach(async (to, from) => {
        to.meta = reactive(to.meta || {});
        if (nuxtApp.isHydrating && initialLayout && !isReadonly(to.meta.layout)) {
          to.meta.layout = initialLayout;
          to.meta.layoutProps = initialLayoutProps;
        }
        nuxtApp._processingMiddleware = true;
        if (!nuxtApp.ssrContext?.islandContext) {
          const middlewareEntries = /* @__PURE__ */ new Set([...globalMiddleware, ...nuxtApp._middleware.global]);
          const routeRules = getRouteRules({ path: to.path });
          if (routeRules.appMiddleware) {
            for (const key in routeRules.appMiddleware) {
              const guard = nuxtApp._middleware.named[key];
              if (!guard) {
                continue;
              }
              if (routeRules.appMiddleware[key]) {
                middlewareEntries.add(guard);
              } else {
                middlewareEntries.delete(guard);
              }
            }
          }
          for (const middleware of middlewareEntries) {
            const result = await nuxtApp.runWithContext(() => middleware(to, from));
            {
              if (result === false || result instanceof Error) {
                const error = result || createError$1({
                  status: 404,
                  statusText: `Page Not Found: ${initialURL}`,
                  data: {
                    path: initialURL
                  }
                });
                delete nuxtApp._processingMiddleware;
                return nuxtApp.runWithContext(() => showError(error));
              }
            }
            if (result === true) {
              continue;
            }
            if (result || result === false) {
              return result;
            }
          }
        }
      });
      router.afterEach(() => {
        delete nuxtApp._processingMiddleware;
      });
      await router.replace(initialURL);
      if (!isEqual(route.fullPath, initialURL)) {
        await nuxtApp.runWithContext(() => navigateTo(route.fullPath));
      }
    });
    return {
      provide: {
        route,
        router
      }
    };
  }
});
function definePayloadReducer(name, reduce) {
  {
    useNuxtApp().ssrContext["~payloadReducers"][name] = reduce;
  }
}
const reducers = [
  ["NuxtError", (data) => isNuxtError(data) && data.toJSON()],
  ["EmptyShallowRef", (data) => isRef(data) && isShallow(data) && !data.value && (typeof data.value === "bigint" ? "0n" : JSON.stringify(data.value) || "_")],
  ["EmptyRef", (data) => isRef(data) && !data.value && (typeof data.value === "bigint" ? "0n" : JSON.stringify(data.value) || "_")],
  ["ShallowRef", (data) => isRef(data) && isShallow(data) && data.value],
  ["ShallowReactive", (data) => isReactive(data) && isShallow(data) && toRaw(data)],
  ["Ref", (data) => isRef(data) && data.value],
  ["Reactive", (data) => isReactive(data) && toRaw(data)]
];
const revive_payload_server_MVtmlZaQpj6ApFmshWfUWl5PehCebzaBf2NuRMiIbms = /* @__PURE__ */ defineNuxtPlugin({
  name: "nuxt:revive-payload:server",
  setup() {
    for (const [reducer, fn] of reducers) {
      definePayloadReducer(reducer, fn);
    }
  }
});
const components_plugin_z4hgvsiddfKkfXTP6M8M4zG5Cb7sGnDhcryKVM45Di4 = /* @__PURE__ */ defineNuxtPlugin({
  name: "nuxt:global-components"
});
const plugins = [
  unhead_k2P3m_ZDyjlr2mMYnoDPwavjsDN8hBlk9cFai0bbopU,
  router_DclsWNDeVV7SyG4lslgLnjbQUK1ws8wgf2FHaAbo7Cw,
  revive_payload_server_MVtmlZaQpj6ApFmshWfUWl5PehCebzaBf2NuRMiIbms,
  components_plugin_z4hgvsiddfKkfXTP6M8M4zG5Cb7sGnDhcryKVM45Di4
];
const _imports_0 = publicAssetsURL("/avatar.jpg");
const _export_sfc = (sfc, props) => {
  const target = sfc.__vccOpts || sfc;
  for (const [key, val] of props) {
    target[key] = val;
  }
  return target;
};
const _sfc_main$3 = {
  __name: "ResumePage",
  __ssrInlineRender: true,
  setup(__props) {
    const currentLang = ref("zh");
    const radarChart = ref(null);
    const barChart = ref(null);
    const resume = {
      name: "张三",
      title: "全栈开发工程师",
      contact: [
        "电话: 138****8888",
        "邮箱: example@example.com",
        "地址: 北京市朝阳区",
        "GitHub: github.com/example"
      ],
      profile: {
        zh: "我是一名拥有5年经验的全栈开发工程师，专注于Web应用开发和系统架构设计。我擅长使用Vue、React、Node.js等技术栈，具有良好的团队协作能力和问题解决能力。",
        en: "I am a full-stack developer with 5 years of experience, focusing on web application development and system architecture design. I am proficient in using Vue, React, Node.js and other technology stacks, with good team collaboration and problem-solving abilities."
      },
      workExperience: [
        {
          company: "字节跳动",
          period: "2022-至今",
          position: "高级全栈开发工程师",
          description: {
            zh: [
              "负责公司核心产品的前端开发和后端服务搭建",
              "参与系统架构设计和技术选型",
              "带领团队完成多个重要项目的开发和上线",
              "优化系统性能，提升用户体验"
            ],
            en: [
              "Responsible for front-end development and back-end service construction of the company's core products",
              "Participated in system architecture design and technology selection",
              "Led the team to complete the development and launch of multiple important projects",
              "Optimized system performance and improved user experience"
            ]
          }
        },
        {
          company: "IBM",
          period: "2020-2022",
          position: "软件工程师",
          description: {
            zh: [
              "参与企业级应用的开发和维护",
              "使用Java、Spring Boot等技术栈构建后端服务",
              "与团队协作完成项目需求分析和技术实现",
              "编写技术文档和测试用例"
            ],
            en: [
              "Participated in the development and maintenance of enterprise-level applications",
              "Used Java, Spring Boot and other technology stacks to build back-end services",
              "Collaborated with the team to complete project requirement analysis and technical implementation",
              "Wrote technical documentation and test cases"
            ]
          }
        }
      ],
      education: [
        {
          school: "大连东软信息学院",
          period: "2020-2024",
          major: "计算机科学与技术"
        }
      ],
      projects: [
        {
          name: "企业管理系统",
          period: "2023-2024",
          role: "技术负责人",
          description: {
            zh: [
              "设计并实现了企业管理系统的前端和后端",
              "使用Vue 3 + TypeScript + Node.js技术栈",
              "实现了用户管理、权限控制、数据统计等功能",
              "系统上线后得到客户的一致好评"
            ],
            en: [
              "Designed and implemented the front-end and back-end of the enterprise management system",
              "Used Vue 3 + TypeScript + Node.js technology stack",
              "Implemented user management, permission control, data statistics and other functions",
              "The system received unanimous praise from customers after going online"
            ]
          }
        }
      ]
    };
    const skillData = {
      categories: ["前端开发", "后端开发", "系统架构", "数据库", "DevOps", "项目管理"],
      zh: {
        categories: ["前端开发", "后端开发", "系统架构", "数据库", "DevOps", "项目管理"]
      },
      en: {
        categories: ["Frontend", "Backend", "Architecture", "Database", "DevOps", "Project Mgmt"]
      },
      values: [85, 80, 75, 70, 65, 70]
    };
    const initSkillRadar = () => {
      if (!radarChart.value) return;
      d3.select(radarChart.value).selectAll("*").remove();
      const width = 300;
      const height = 300;
      const radius = Math.min(width, height) / 2 - 10;
      const svg = d3.select(radarChart.value).append("svg").attr("width", width).attr("height", height).append("g").attr("transform", `translate(${width / 2}, ${height / 2})`);
      const angleSlice = Math.PI * 2 / skillData.categories.length;
      const radarData = skillData.categories.map((category, i) => {
        const angle = angleSlice * i - Math.PI / 2;
        const value = skillData.values[i];
        const radiusScale = d3.scaleLinear().domain([0, 100]).range([0, radius]);
        return {
          category: currentLang === "zh" ? skillData.zh.categories[i] : skillData.en.categories[i],
          value,
          angle,
          x: radiusScale(value) * Math.cos(angle),
          y: radiusScale(value) * Math.sin(angle)
        };
      });
      const gridLevels = 5;
      for (let i = 1; i <= gridLevels; i++) {
        const levelRadius = radius * (i / gridLevels);
        svg.append("circle").attr("r", levelRadius).attr("fill", "none").attr("stroke", "#e0e0e0").attr("stroke-width", 1);
      }
      skillData.categories.forEach((category, i) => {
        const angle = angleSlice * i - Math.PI / 2;
        const endX = radius * Math.cos(angle);
        const endY = radius * Math.sin(angle);
        svg.append("line").attr("x1", 0).attr("y1", 0).attr("x2", endX).attr("y2", endY).attr("stroke", "#e0e0e0").attr("stroke-width", 1);
        const labelX = (radius + 20) * Math.cos(angle);
        const labelY = (radius + 20) * Math.sin(angle);
        svg.append("text").attr("x", labelX).attr("y", labelY).attr("text-anchor", "middle").attr("dominant-baseline", "central").attr("font-size", "10px").attr("fill", "#666").text(currentLang === "zh" ? skillData.zh.categories[i] : skillData.en.categories[i]);
      });
      const line = d3.line().x((d) => d.x).y((d) => d.y).curve(d3.curveLinearClosed);
      svg.append("path").datum(radarData).attr("fill", "rgba(59, 130, 246, 0.2)").attr("stroke", "rgb(59, 130, 246)").attr("stroke-width", 2).attr("d", line);
      svg.selectAll(".radar-dot").data(radarData).enter().append("circle").attr("cx", (d) => d.x).attr("cy", (d) => d.y).attr("r", 4).attr("fill", "rgb(59, 130, 246)");
    };
    const initSkillBar = () => {
      if (!barChart.value) return;
      d3.select(barChart.value).selectAll("*").remove();
      const width = 300;
      const height = 300;
      const margin = { top: 20, right: 20, bottom: 60, left: 40 };
      const innerWidth = width - margin.left - margin.right;
      const innerHeight = height - margin.top - margin.bottom;
      const svg = d3.select(barChart.value).append("svg").attr("width", width).attr("height", height).append("g").attr("transform", `translate(${margin.left}, ${margin.top})`);
      const x = d3.scaleBand().domain(skillData.categories.map((_, i) => currentLang === "zh" ? skillData.zh.categories[i] : skillData.en.categories[i])).range([0, innerWidth]).padding(0.2);
      const y = d3.scaleLinear().domain([0, 100]).range([innerHeight, 0]);
      svg.append("g").attr("transform", `translate(0, ${innerHeight})`).call(d3.axisBottom(x)).selectAll("text").attr("transform", "rotate(-45)").attr("text-anchor", "end").attr("font-size", "10px");
      svg.append("g").call(d3.axisLeft(y));
      svg.selectAll(".bar").data(skillData.values).enter().append("rect").attr("x", (d, i) => x(currentLang === "zh" ? skillData.zh.categories[i] : skillData.en.categories[i])).attr("y", (d) => y(d)).attr("width", x.bandwidth()).attr("height", (d) => innerHeight - y(d)).attr("fill", "rgb(59, 130, 246)");
      svg.selectAll(".bar-label").data(skillData.values).enter().append("text").attr("x", (d, i) => x(currentLang === "zh" ? skillData.zh.categories[i] : skillData.en.categories[i]) + x.bandwidth() / 2).attr("y", (d) => y(d) - 5).attr("text-anchor", "middle").attr("font-size", "10px").attr("fill", "#666").text((d) => d + "%");
    };
    watch(currentLang, () => {
      initSkillRadar();
      initSkillBar();
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "max-w-4xl mx-auto bg-white shadow-lg rounded-lg overflow-hidden" }, _attrs))} data-v-09f89585><div class="language-switch flex justify-end p-4 bg-gray-100" data-v-09f89585><button class="${ssrRenderClass([{ "bg-blue-500 text-white": currentLang.value === "zh", "bg-gray-200 text-gray-700": currentLang.value !== "zh" }, "language-btn px-4 py-2 mx-1 rounded-md"])}" data-v-09f89585> 中文 </button><button class="${ssrRenderClass([{ "bg-blue-500 text-white": currentLang.value === "en", "bg-gray-200 text-gray-700": currentLang.value !== "en" }, "language-btn px-4 py-2 mx-1 rounded-md"])}" data-v-09f89585> English </button></div><div class="personal-info flex flex-col md:flex-row items-center p-6 bg-gradient-to-r from-blue-50 to-gray-50" data-v-09f89585><div class="avatar mr-0 md:mr-6 mb-4 md:mb-0" data-v-09f89585><img${ssrRenderAttr("src", _imports_0)} alt="Avatar" class="w-32 h-32 rounded-full object-cover border-4 border-white shadow" data-v-09f89585></div><div class="info text-center md:text-left" data-v-09f89585><h2 class="text-2xl font-bold text-gray-900" data-v-09f89585>${ssrInterpolate(resume.name)}</h2><p class="text-gray-600 mb-2" data-v-09f89585>${ssrInterpolate(resume.title)}</p><div class="contact-info space-y-1" data-v-09f89585><!--[-->`);
      ssrRenderList(resume.contact, (item, index) => {
        _push(`<p class="text-sm text-gray-600" data-v-09f89585>${ssrInterpolate(item)}</p>`);
      });
      _push(`<!--]--></div></div></div><div class="content p-6" data-v-09f89585><section class="mb-8" data-v-09f89585><h3 class="text-xl font-semibold text-gray-900 mb-4 border-b pb-2" data-v-09f89585>${ssrInterpolate(currentLang.value === "zh" ? "个人简介" : "Profile")}</h3><p class="text-gray-600 leading-relaxed" data-v-09f89585>${ssrInterpolate(resume.profile[currentLang.value])}</p></section><section class="mb-8" data-v-09f89585><h3 class="text-xl font-semibold text-gray-900 mb-4 border-b pb-2" data-v-09f89585>${ssrInterpolate(currentLang.value === "zh" ? "工作经历" : "Work Experience")}</h3><div class="space-y-6" data-v-09f89585><!--[-->`);
      ssrRenderList(resume.workExperience, (job, index) => {
        _push(`<div class="job-item" data-v-09f89585><div class="flex justify-between items-start mb-2" data-v-09f89585><h4 class="text-lg font-medium text-gray-900" data-v-09f89585>${ssrInterpolate(job.company)}</h4><span class="text-sm text-gray-500" data-v-09f89585>${ssrInterpolate(job.period)}</span></div><p class="text-md font-medium text-gray-700 mb-2" data-v-09f89585>${ssrInterpolate(job.position)}</p><ul class="list-disc list-inside text-gray-600 space-y-2" data-v-09f89585><!--[-->`);
        ssrRenderList(job.description[currentLang.value], (desc, i) => {
          _push(`<li data-v-09f89585>${ssrInterpolate(desc)}</li>`);
        });
        _push(`<!--]--></ul></div>`);
      });
      _push(`<!--]--></div></section><section class="mb-8" data-v-09f89585><h3 class="text-xl font-semibold text-gray-900 mb-4 border-b pb-2" data-v-09f89585>${ssrInterpolate(currentLang.value === "zh" ? "教育背景" : "Education")}</h3><div class="space-y-4" data-v-09f89585><!--[-->`);
      ssrRenderList(resume.education, (edu, index) => {
        _push(`<div class="edu-item" data-v-09f89585><div class="flex justify-between items-start mb-2" data-v-09f89585><h4 class="text-lg font-medium text-gray-900" data-v-09f89585>${ssrInterpolate(edu.school)}</h4><span class="text-sm text-gray-500" data-v-09f89585>${ssrInterpolate(edu.period)}</span></div><p class="text-gray-600" data-v-09f89585>${ssrInterpolate(edu.major)}</p></div>`);
      });
      _push(`<!--]--></div></section><section class="mb-8" data-v-09f89585><h3 class="text-xl font-semibold text-gray-900 mb-4 border-b pb-2" data-v-09f89585>${ssrInterpolate(currentLang.value === "zh" ? "技术技能" : "Technical Skills")}</h3><div class="grid grid-cols-1 md:grid-cols-2 gap-6" data-v-09f89585><div class="skill-radar" data-v-09f89585><h4 class="text-lg font-medium text-gray-900 mb-4" data-v-09f89585>${ssrInterpolate(currentLang.value === "zh" ? "技能雷达图" : "Skill Radar")}</h4><div class="w-full h-64" data-v-09f89585></div></div><div class="skill-bar" data-v-09f89585><h4 class="text-lg font-medium text-gray-900 mb-4" data-v-09f89585>${ssrInterpolate(currentLang.value === "zh" ? "技能熟练度" : "Skill Proficiency")}</h4><div class="w-full h-64" data-v-09f89585></div></div></div></section><section class="mb-8" data-v-09f89585><h3 class="text-xl font-semibold text-gray-900 mb-4 border-b pb-2" data-v-09f89585>${ssrInterpolate(currentLang.value === "zh" ? "项目经验" : "Project Experience")}</h3><div class="space-y-6" data-v-09f89585><!--[-->`);
      ssrRenderList(resume.projects, (project, index) => {
        _push(`<div class="project-item" data-v-09f89585><div class="flex justify-between items-start mb-2" data-v-09f89585><h4 class="text-lg font-medium text-gray-900" data-v-09f89585>${ssrInterpolate(project.name)}</h4><span class="text-sm text-gray-500" data-v-09f89585>${ssrInterpolate(project.period)}</span></div><p class="text-md font-medium text-gray-700 mb-2" data-v-09f89585>${ssrInterpolate(project.role)}</p><ul class="list-disc list-inside text-gray-600 space-y-2" data-v-09f89585><!--[-->`);
        ssrRenderList(project.description[currentLang.value], (desc, i) => {
          _push(`<li data-v-09f89585>${ssrInterpolate(desc)}</li>`);
        });
        _push(`<!--]--></ul></div>`);
      });
      _push(`<!--]--></div></section></div></div>`);
    };
  }
};
const _sfc_setup$3 = _sfc_main$3.setup;
_sfc_main$3.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ResumePage.vue");
  return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
const ResumePage = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["__scopeId", "data-v-09f89585"]]);
const _sfc_main$2 = {
  __name: "app",
  __ssrInlineRender: true,
  setup(__props) {
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "min-h-screen bg-gray-50" }, _attrs))}><header class="bg-white shadow"><div class="container mx-auto px-4 py-6"><h1 class="text-3xl font-bold text-gray-900">个人简历</h1></div></header><main class="container mx-auto px-4 py-8">`);
      _push(ssrRenderComponent(ResumePage, null, null, _parent));
      _push(`</main></div>`);
    };
  }
};
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("app.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const _sfc_main$1 = {
  __name: "nuxt-error-page",
  __ssrInlineRender: true,
  props: {
    error: Object
  },
  setup(__props) {
    const props = __props;
    const _error = props.error;
    const status = Number(_error.statusCode || 500);
    const is404 = status === 404;
    const statusText = _error.statusMessage ?? (is404 ? "Page Not Found" : "Internal Server Error");
    const description = _error.message || _error.toString();
    const stack = void 0;
    const _Error404 = defineAsyncComponent(() => import('./error-404-C5yrm_aM.mjs'));
    const _Error = defineAsyncComponent(() => import('./error-500-CEfjd0Nj.mjs'));
    const ErrorTemplate = is404 ? _Error404 : _Error;
    return (_ctx, _push, _parent, _attrs) => {
      _push(ssrRenderComponent(unref(ErrorTemplate), mergeProps({ status: unref(status), statusText: unref(statusText), statusCode: unref(status), statusMessage: unref(statusText), description: unref(description), stack: unref(stack) }, _attrs), null, _parent));
    };
  }
};
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("node_modules/nuxt/dist/app/components/nuxt-error-page.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const _sfc_main = {
  __name: "nuxt-root",
  __ssrInlineRender: true,
  setup(__props) {
    const IslandRenderer = () => null;
    const nuxtApp = useNuxtApp();
    nuxtApp.deferHydration();
    nuxtApp.ssrContext.url;
    const SingleRenderer = false;
    provide(PageRouteSymbol, useRoute());
    nuxtApp.hooks.callHookWith((hooks) => hooks.map((hook) => hook()), "vue:setup");
    const error = /* @__PURE__ */ useError();
    const abortRender = error.value && !nuxtApp.ssrContext.error;
    onErrorCaptured((err, target, info) => {
      nuxtApp.hooks.callHook("vue:error", err, target, info).catch((hookError) => console.error("[nuxt] Error in `vue:error` hook", hookError));
      {
        const p = nuxtApp.runWithContext(() => showError(err));
        onServerPrefetch(() => p);
        return false;
      }
    });
    const islandContext = nuxtApp.ssrContext.islandContext;
    return (_ctx, _push, _parent, _attrs) => {
      ssrRenderSuspense(_push, {
        default: () => {
          if (unref(abortRender)) {
            _push(`<div></div>`);
          } else if (unref(error)) {
            _push(ssrRenderComponent(unref(_sfc_main$1), { error: unref(error) }, null, _parent));
          } else if (unref(islandContext)) {
            _push(ssrRenderComponent(unref(IslandRenderer), { context: unref(islandContext) }, null, _parent));
          } else if (unref(SingleRenderer)) {
            ssrRenderVNode(_push, createVNode(resolveDynamicComponent(unref(SingleRenderer)), null, null), _parent);
          } else {
            _push(ssrRenderComponent(unref(_sfc_main$2), null, null, _parent));
          }
        },
        _: 1
      });
    };
  }
};
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("node_modules/nuxt/dist/app/components/nuxt-root.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
let entry;
{
  entry = async function createNuxtAppServer(ssrContext) {
    const vueApp = createApp(_sfc_main);
    const nuxt = createNuxtApp({ vueApp, ssrContext });
    try {
      await applyPlugins(nuxt, plugins);
      await nuxt.hooks.callHook("app:created", vueApp);
    } catch (error) {
      await nuxt.hooks.callHook("app:error", error);
      nuxt.payload.error ||= createError(error);
    }
    if (ssrContext && (ssrContext["~renderResponse"] || ssrContext._renderResponse)) {
      throw new Error("skipping render");
    }
    return vueApp;
  };
}
const entry_default = ((ssrContext) => entry(ssrContext));

export { _export_sfc as _, useNuxtApp as a, useRuntimeConfig as b, nuxtLinkDefaults as c, entry_default as default, navigateTo as n, resolveRouteObject as r, tryUseNuxtApp as t, useRouter as u };
//# sourceMappingURL=server.mjs.map
