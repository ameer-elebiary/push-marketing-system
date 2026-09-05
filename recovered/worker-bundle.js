--9300870095f2ab33169f46af54e8df528d7d2a4698af25f6dd7a618b1ad8
Content-Disposition: form-data; name="index.js"

var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// node_modules/hono/dist/compose.js
var compose = /* @__PURE__ */ __name((middleware, onError, onNotFound) => {
  return (context, next) => {
    let index = -1;
    return dispatch(0);
    async function dispatch(i) {
      if (i <= index) {
        throw new Error("next() called multiple times");
      }
      index = i;
      let res;
      let isError = false;
      let handler;
      if (middleware[i]) {
        handler = middleware[i][0][0];
        context.req.routeIndex = i;
      } else {
        handler = i === middleware.length && next || void 0;
      }
      if (handler) {
        try {
          res = await handler(context, () => dispatch(i + 1));
        } catch (err) {
          if (err instanceof Error && onError) {
            context.error = err;
            res = await onError(err, context);
            isError = true;
          } else {
            throw err;
          }
        }
      } else {
        if (context.finalized === false && onNotFound) {
          res = await onNotFound(context);
        }
      }
      if (res && (context.finalized === false || isError)) {
        context.res = res;
      }
      return context;
    }
    __name(dispatch, "dispatch");
  };
}, "compose");

// node_modules/hono/dist/request/constants.js
var GET_MATCH_RESULT = /* @__PURE__ */ Symbol();

// node_modules/hono/dist/utils/buffer.js
var bufferToFormData = /* @__PURE__ */ __name((arrayBuffer, contentType) => {
  const response = new Response(arrayBuffer, {
    headers: {
      // Normalize the media type (case-insensitive) while keeping parameters like the boundary
      "Content-Type": contentType.replace(/^[^;]+/, (mediaType) => mediaType.toLowerCase())
    }
  });
  return response.formData();
}, "bufferToFormData");

// node_modules/hono/dist/utils/body.js
var isRawRequest = /* @__PURE__ */ __name((request) => "headers" in request, "isRawRequest");
var parseBody = /* @__PURE__ */ __name(async (request, options = /* @__PURE__ */ Object.create(null)) => {
  const { all = false, dot = false } = options;
  const headers = isRawRequest(request) ? request.headers : request.raw.headers;
  const contentType = headers.get("Content-Type");
  const mediaType = contentType?.split(";")[0].trim().toLowerCase();
  if (mediaType === "multipart/form-data" || mediaType === "application/x-www-form-urlencoded") {
    return parseFormData(request, { all, dot });
  }
  return {};
}, "parseBody");
async function parseFormData(request, options) {
  const headers = isRawRequest(request) ? request.headers : request.raw.headers;
  const arrayBuffer = await request.arrayBuffer();
  const formDataPromise = bufferToFormData(arrayBuffer, headers.get("Content-Type") || "");
  if (!isRawRequest(request)) {
    request.bodyCache.formData = formDataPromise;
  }
  const formData = await formDataPromise;
  if (formData) {
    return convertFormDataToBodyData(formData, options);
  }
  return {};
}
__name(parseFormData, "parseFormData");
function convertFormDataToBodyData(formData, options) {
  const form2 = /* @__PURE__ */ Object.create(null);
  formData.forEach((value, key) => {
    const shouldParseAllValues = options.all || key.endsWith("[]");
    if (!shouldParseAllValues) {
      form2[key] = value;
    } else {
      handleParsingAllValues(form2, key, value);
    }
  });
  if (options.dot) {
    Object.entries(form2).forEach(([key, value]) => {
      const shouldParseDotValues = key.includes(".");
      if (shouldParseDotValues) {
        handleParsingNestedValues(form2, key, value);
        delete form2[key];
      }
    });
  }
  return form2;
}
__name(convertFormDataToBodyData, "convertFormDataToBodyData");
var handleParsingAllValues = /* @__PURE__ */ __name((form2, key, value) => {
  if (form2[key] !== void 0) {
    if (Array.isArray(form2[key])) {
      ;
      form2[key].push(value);
    } else {
      form2[key] = [form2[key], value];
    }
  } else {
    if (!key.endsWith("[]")) {
      form2[key] = value;
    } else {
      form2[key] = [value];
    }
  }
}, "handleParsingAllValues");
var handleParsingNestedValues = /* @__PURE__ */ __name((form2, key, value) => {
  if (/(?:^|\.)__proto__\./.test(key)) {
    return;
  }
  let nestedForm = form2;
  const keys = key.split(".");
  keys.forEach((key2, index) => {
    if (index === keys.length - 1) {
      nestedForm[key2] = value;
    } else {
      if (!nestedForm[key2] || typeof nestedForm[key2] !== "object" || Array.isArray(nestedForm[key2]) || nestedForm[key2] instanceof File) {
        nestedForm[key2] = /* @__PURE__ */ Object.create(null);
      }
      nestedForm = nestedForm[key2];
    }
  });
}, "handleParsingNestedValues");

// node_modules/hono/dist/utils/url.js
var splitPath = /* @__PURE__ */ __name((path) => {
  const paths = path.split("/");
  if (paths[0] === "") {
    paths.shift();
  }
  return paths;
}, "splitPath");
var splitRoutingPath = /* @__PURE__ */ __name((routePath) => {
  const { groups, path } = extractGroupsFromPath(routePath);
  const paths = splitPath(path);
  return replaceGroupMarks(paths, groups);
}, "splitRoutingPath");
var extractGroupsFromPath = /* @__PURE__ */ __name((path) => {
  const groups = [];
  path = path.replace(/\{[^}]+\}/g, (match2, index) => {
    const mark = `@${index}`;
    groups.push([mark, match2]);
    return mark;
  });
  return { groups, path };
}, "extractGroupsFromPath");
var replaceGroupMarks = /* @__PURE__ */ __name((paths, groups) => {
  for (let i = groups.length - 1; i >= 0; i--) {
    const [mark] = groups[i];
    for (let j = paths.length - 1; j >= 0; j--) {
      if (paths[j].includes(mark)) {
        paths[j] = paths[j].replace(mark, groups[i][1]);
        break;
      }
    }
  }
  return paths;
}, "replaceGroupMarks");
var patternCache = {};
var getPattern = /* @__PURE__ */ __name((label, next) => {
  if (label === "*") {
    return "*";
  }
  const match2 = label.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);
  if (match2) {
    const cacheKey = `${label}#${next}`;
    if (!patternCache[cacheKey]) {
      if (match2[2]) {
        patternCache[cacheKey] = next && next[0] !== ":" && next[0] !== "*" ? [cacheKey, match2[1], new RegExp(`^${match2[2]}(?=/${next})`)] : [label, match2[1], new RegExp(`^${match2[2]}$`)];
      } else {
        patternCache[cacheKey] = [label, match2[1], true];
      }
    }
    return patternCache[cacheKey];
  }
  return null;
}, "getPattern");
var tryDecode = /* @__PURE__ */ __name((str, decoder) => {
  try {
    return decoder(str);
  } catch {
    return str.replace(/(?:%[0-9A-Fa-f]{2})+/g, (match2) => {
      try {
        return decoder(match2);
      } catch {
        return match2;
      }
    });
  }
}, "tryDecode");
var tryDecodeURI = /* @__PURE__ */ __name((str) => tryDecode(str, decodeURI), "tryDecodeURI");
var getPath = /* @__PURE__ */ __name((request) => {
  const url = request.url;
  const start = url.indexOf("/", url.indexOf(":") + 4);
  let i = start;
  for (; i < url.length; i++) {
    const charCode = url.charCodeAt(i);
    if (charCode === 37) {
      const queryIndex = url.indexOf("?", i);
      const hashIndex = url.indexOf("#", i);
      const end = queryIndex === -1 ? hashIndex === -1 ? void 0 : hashIndex : hashIndex === -1 ? queryIndex : Math.min(queryIndex, hashIndex);
      const path = url.slice(start, end);
      return tryDecodeURI(path.includes("%25") ? path.replace(/%25/g, "%2525") : path);
    } else if (charCode === 63 || charCode === 35) {
      break;
    }
  }
  return url.slice(start, i);
}, "getPath");
var getPathNoStrict = /* @__PURE__ */ __name((request) => {
  const result = getPath(request);
  return result.length > 1 && result.at(-1) === "/" ? result.slice(0, -1) : result;
}, "getPathNoStrict");
var mergePath = /* @__PURE__ */ __name((base, sub, ...rest) => {
  if (rest.length) {
    sub = mergePath(sub, ...rest);
  }
  return `${base?.[0] === "/" ? "" : "/"}${base}${sub === "/" ? "" : `${base?.at(-1) === "/" ? "" : "/"}${sub?.[0] === "/" ? sub.slice(1) : sub}`}`;
}, "mergePath");
var checkOptionalParameter = /* @__PURE__ */ __name((path) => {
  if (path.charCodeAt(path.length - 1) !== 63 || !path.includes(":")) {
    return null;
  }
  const segments = path.split("/");
  const results = [];
  let basePath = "";
  segments.forEach((segment) => {
    if (segment !== "" && !/\:/.test(segment)) {
      basePath += "/" + segment;
    } else if (/\:/.test(segment)) {
      if (/\?/.test(segment)) {
        if (results.length === 0 && basePath === "") {
          results.push("/");
        } else {
          results.push(basePath);
        }
        const optionalSegment = segment.replace("?", "");
        basePath += "/" + optionalSegment;
        results.push(basePath);
      } else {
        basePath += "/" + segment;
      }
    }
  });
  return results.filter((v, i, a) => a.indexOf(v) === i);
}, "checkOptionalParameter");
var _decodeURI = /* @__PURE__ */ __name((value) => {
  if (!/[%+]/.test(value)) {
    return value;
  }
  if (value.indexOf("+") !== -1) {
    value = value.replace(/\+/g, " ");
  }
  return value.indexOf("%") !== -1 ? tryDecode(value, decodeURIComponent_) : value;
}, "_decodeURI");
var _getQueryParam = /* @__PURE__ */ __name((url, key, multiple) => {
  let encoded;
  if (!multiple && key && !/[%+]/.test(key)) {
    let keyIndex2 = url.indexOf("?", 8);
    if (keyIndex2 === -1) {
      return void 0;
    }
    if (!url.startsWith(key, keyIndex2 + 1)) {
      keyIndex2 = url.indexOf(`&${key}`, keyIndex2 + 1);
    }
    while (keyIndex2 !== -1) {
      const trailingKeyCode = url.charCodeAt(keyIndex2 + key.length + 1);
      if (trailingKeyCode === 61) {
        const valueIndex = keyIndex2 + key.length + 2;
        const endIndex = url.indexOf("&", valueIndex);
        return _decodeURI(url.slice(valueIndex, endIndex === -1 ? void 0 : endIndex));
      } else if (trailingKeyCode == 38 || isNaN(trailingKeyCode)) {
        return "";
      }
      keyIndex2 = url.indexOf(`&${key}`, keyIndex2 + 1);
    }
    encoded = /[%+]/.test(url);
    if (!encoded) {
      return void 0;
    }
  }
  const results = {};
  encoded ??= /[%+]/.test(url);
  let keyIndex = url.indexOf("?", 8);
  while (keyIndex !== -1) {
    const nextKeyIndex = url.indexOf("&", keyIndex + 1);
    let valueIndex = url.indexOf("=", keyIndex);
    if (valueIndex > nextKeyIndex && nextKeyIndex !== -1) {
      valueIndex = -1;
    }
    let name = url.slice(
      keyIndex + 1,
      valueIndex === -1 ? nextKeyIndex === -1 ? void 0 : nextKeyIndex : valueIndex
    );
    if (encoded) {
      name = _decodeURI(name);
    }
    keyIndex = nextKeyIndex;
    if (name === "") {
      continue;
    }
    let value;
    if (valueIndex === -1) {
      value = "";
    } else {
      value = url.slice(valueIndex + 1, nextKeyIndex === -1 ? void 0 : nextKeyIndex);
      if (encoded) {
        value = _decodeURI(value);
      }
    }
    if (multiple) {
      if (!(results[name] && Array.isArray(results[name]))) {
        results[name] = [];
      }
      ;
      results[name].push(value);
    } else {
      results[name] ??= value;
    }
  }
  return key ? results[key] : results;
}, "_getQueryParam");
var getQueryParam = _getQueryParam;
var getQueryParams = /* @__PURE__ */ __name((url, key) => {
  return _getQueryParam(url, key, true);
}, "getQueryParams");
var decodeURIComponent_ = decodeURIComponent;

// node_modules/hono/dist/request.js
var tryDecodeURIComponent = /* @__PURE__ */ __name((str) => tryDecode(str, decodeURIComponent_), "tryDecodeURIComponent");
var HonoRequest = class {
  static {
    __name(this, "HonoRequest");
  }
  /**
   * `.raw` can get the raw Request object.
   *
   * @see {@link https://hono.dev/docs/api/request#raw}
   *
   * @example
   * ```ts
   * // For Cloudflare Workers
   * app.post('/', async (c) => {
   *   const metadata = c.req.raw.cf?.hostMetadata?
   *   ...
   * })
   * ```
   */
  raw;
  #validatedData;
  // Short name of validatedData
  #matchResult;
  routeIndex = 0;
  /**
   * `.path` can get the pathname of the request.
   *
   * @see {@link https://hono.dev/docs/api/request#path}
   *
   * @example
   * ```ts
   * app.get('/about/me', (c) => {
   *   const pathname = c.req.path // `/about/me`
   * })
   * ```
   */
  path;
  bodyCache = {};
  constructor(request, path = "/", matchResult = [[]]) {
    this.raw = request;
    this.path = path;
    this.#matchResult = matchResult;
    this.#validatedData = {};
  }
  param(key) {
    return key ? this.#getDecodedParam(key) : this.#getAllDecodedParams();
  }
  #getDecodedParam(key) {
    const paramKey = this.#matchResult[0][this.routeIndex][1][key];
    const param = this.#getParamValue(paramKey);
    return param && /\%/.test(param) ? tryDecodeURIComponent(param) : param;
  }
  #getAllDecodedParams() {
    const decoded = {};
    const keys = Object.keys(this.#matchResult[0][this.routeIndex][1]);
    for (const key of keys) {
      const value = this.#getParamValue(this.#matchResult[0][this.routeIndex][1][key]);
      if (value !== void 0) {
        decoded[key] = /\%/.test(value) ? tryDecodeURIComponent(value) : value;
      }
    }
    return decoded;
  }
  #getParamValue(paramKey) {
    return this.#matchResult[1] ? this.#matchResult[1][paramKey] : paramKey;
  }
  query(key) {
    return getQueryParam(this.url, key);
  }
  queries(key) {
    return getQueryParams(this.url, key);
  }
  header(name) {
    if (name) {
      return this.raw.headers.get(name) ?? void 0;
    }
    const headerData = {};
    this.raw.headers.forEach((value, key) => {
      headerData[key] = value;
    });
    return headerData;
  }
  async parseBody(options) {
    return parseBody(this, options);
  }
  #cachedBody = /* @__PURE__ */ __name((key) => {
    const { bodyCache, raw: raw2 } = this;
    const cachedBody = bodyCache[key];
    if (cachedBody) {
      return cachedBody;
    }
    const anyCachedKey = Object.keys(bodyCache)[0];
    if (anyCachedKey) {
      return bodyCache[anyCachedKey].then((body) => {
        if (anyCachedKey === "json") {
          body = JSON.stringify(body);
        }
        return new Response(body)[key]();
      });
    }
    return bodyCache[key] = raw2[key]();
  }, "#cachedBody");
  /**
   * `.json()` can parse Request body of type `application/json`
   *
   * @see {@link https://hono.dev/docs/api/request#json}
   *
   * @example
   * ```ts
   * app.post('/entry', async (c) => {
   *   const body = await c.req.json()
   * })
   * ```
   */
  json() {
    return this.#cachedBody("text").then((text) => JSON.parse(text));
  }
  /**
   * `.text()` can parse Request body of type `text/plain`
   *
   * @see {@link https://hono.dev/docs/api/request#text}
   *
   * @example
   * ```ts
   * app.post('/entry', async (c) => {
   *   const body = await c.req.text()
   * })
   * ```
   */
  text() {
    return this.#cachedBody("text");
  }
  /**
   * `.arrayBuffer()` parse Request body as an `ArrayBuffer`
   *
   * @see {@link https://hono.dev/docs/api/request#arraybuffer}
   *
   * @example
   * ```ts
   * app.post('/entry', async (c) => {
   *   const body = await c.req.arrayBuffer()
   * })
   * ```
   */
  arrayBuffer() {
    return this.#cachedBody("arrayBuffer");
  }
  /**
   * `.bytes()` parses the request body as a `Uint8Array`.
   *
   * @see {@link https://hono.dev/docs/api/request#bytes}
   *
   * @example
   * ```ts
   * app.post('/entry', async (c) => {
   *   const body = await c.req.bytes()
   * })
   * ```
   */
  bytes() {
    return this.#cachedBody("arrayBuffer").then((buffer) => new Uint8Array(buffer));
  }
  /**
   * Parses the request body as a `Blob`.
   * @example
   * ```ts
   * app.post('/entry', async (c) => {
   *   const body = await c.req.blob();
   * });
   * ```
   * @see https://hono.dev/docs/api/request#blob
   */
  blob() {
    return this.#cachedBody("blob");
  }
  /**
   * Parses the request body as `FormData`.
   * @example
   * ```ts
   * app.post('/entry', async (c) => {
   *   const body = await c.req.formData();
   * });
   * ```
   * @see https://hono.dev/docs/api/request#formdata
   */
  formData() {
    return this.#cachedBody("formData");
  }
  /**
   * Adds validated data to the request.
   *
   * @param target - The target of the validation.
   * @param data - The validated data to add.
   */
  addValidatedData(target, data) {
    this.#validatedData[target] = data;
  }
  valid(target) {
    return this.#validatedData[target];
  }
  /**
   * `.url()` can get the request url strings.
   *
   * @see {@link https://hono.dev/docs/api/request#url}
   *
   * @example
   * ```ts
   * app.get('/about/me', (c) => {
   *   const url = c.req.url // `http://localhost:8787/about/me`
   *   ...
   * })
   * ```
   */
  get url() {
    return this.raw.url;
  }
  /**
   * `.method()` can get the method name of the request.
   *
   * @see {@link https://hono.dev/docs/api/request#method}
   *
   * @example
   * ```ts
   * app.get('/about/me', (c) => {
   *   const method = c.req.method // `GET`
   * })
   * ```
   */
  get method() {
    return this.raw.method;
  }
  get [GET_MATCH_RESULT]() {
    return this.#matchResult;
  }
  /**
   * `.matchedRoutes()` can return a matched route in the handler
   *
   * @deprecated
   *
   * Use matchedRoutes helper defined in "hono/route" instead.
   *
   * @see {@link https://hono.dev/docs/api/request#matchedroutes}
   *
   * @example
   * ```ts
   * app.use('*', async function logger(c, next) {
   *   await next()
   *   c.req.matchedRoutes.forEach(({ handler, method, path }, i) => {
   *     const name = handler.name || (handler.length < 2 ? '[handler]' : '[middleware]')
   *     console.log(
   *       method,
   *       ' ',
   *       path,
   *       ' '.repeat(Math.max(10 - path.length, 0)),
   *       name,
   *       i === c.req.routeIndex ? '<- respond from here' : ''
   *     )
   *   })
   * })
   * ```
   */
  get matchedRoutes() {
    return this.#matchResult[0].map(([[, route]]) => route);
  }
  /**
   * `routePath()` can retrieve the path registered within the handler
   *
   * @deprecated
   *
   * Use routePath helper defined in "hono/route" instead.
   *
   * @see {@link https://hono.dev/docs/api/request#routepath}
   *
   * @example
   * ```ts
   * app.get('/posts/:id', (c) => {
   *   return c.json({ path: c.req.routePath })
   * })
   * ```
   */
  get routePath() {
    return this.#matchResult[0].map(([[, route]]) => route)[this.routeIndex].path;
  }
};

// node_modules/hono/dist/utils/html.js
var HtmlEscapedCallbackPhase = {
  Stringify: 1,
  BeforeStream: 2,
  Stream: 3
};
var raw = /* @__PURE__ */ __name((value, callbacks) => {
  const escapedString = new String(value);
  escapedString.isEscaped = true;
  escapedString.callbacks = callbacks;
  return escapedString;
}, "raw");
var escapeRe = /[&<>'"]/;
var stringBufferToString = /* @__PURE__ */ __name(async (buffer, callbacks) => {
  let str = "";
  callbacks ||= [];
  const resolvedBuffer = await Promise.all(buffer);
  for (let i = resolvedBuffer.length - 1; ; i--) {
    str += resolvedBuffer[i];
    i--;
    if (i < 0) {
      break;
    }
    let r = resolvedBuffer[i];
    if (typeof r === "object") {
      callbacks.push(...r.callbacks || []);
    }
    const isEscaped = r.isEscaped;
    r = await (typeof r === "object" ? r.toString() : r);
    if (typeof r === "object") {
      callbacks.push(...r.callbacks || []);
    }
    if (r.isEscaped ?? isEscaped) {
      str += r;
    } else {
      const buf = [str];
      escapeToBuffer(r, buf);
      str = buf[0];
    }
  }
  return raw(str, callbacks);
}, "stringBufferToString");
var escapeToBuffer = /* @__PURE__ */ __name((str, buffer) => {
  const match2 = str.search(escapeRe);
  if (match2 === -1) {
    buffer[0] += str;
    return;
  }
  let escape;
  let index;
  let lastIndex = 0;
  for (index = match2; index < str.length; index++) {
    switch (str.charCodeAt(index)) {
      case 34:
        escape = "&quot;";
        break;
      case 39:
        escape = "&#39;";
        break;
      case 38:
        escape = "&amp;";
        break;
      case 60:
        escape = "&lt;";
        break;
      case 62:
        escape = "&gt;";
        break;
      default:
        continue;
    }
    buffer[0] += str.substring(lastIndex, index) + escape;
    lastIndex = index + 1;
  }
  buffer[0] += str.substring(lastIndex, index);
}, "escapeToBuffer");
var resolveCallbackSync = /* @__PURE__ */ __name((str) => {
  const callbacks = str.callbacks;
  if (!callbacks?.length) {
    return str;
  }
  const buffer = [str];
  const context = {};
  callbacks.forEach((c) => c({ phase: HtmlEscapedCallbackPhase.Stringify, buffer, context }));
  return buffer[0];
}, "resolveCallbackSync");
var resolveCallback = /* @__PURE__ */ __name(async (str, phase, preserveCallbacks, context, buffer) => {
  if (typeof str === "object" && !(str instanceof String)) {
    if (!(str instanceof Promise)) {
      str = str.toString();
    }
    if (str instanceof Promise) {
      str = await str;
    }
  }
  const callbacks = str.callbacks;
  if (!callbacks?.length) {
    return Promise.resolve(str);
  }
  if (buffer) {
    buffer[0] += str;
  } else {
    buffer = [str];
  }
  const resStr = Promise.all(callbacks.map((c) => c({ phase, buffer, context }))).then(
    (res) => Promise.all(
      res.filter(Boolean).map((str2) => resolveCallback(str2, phase, false, context, buffer))
    ).then(() => buffer[0])
  );
  if (preserveCallbacks) {
    return raw(await resStr, callbacks);
  } else {
    return resStr;
  }
}, "resolveCallback");

// node_modules/hono/dist/context.js
var TEXT_PLAIN = "text/plain; charset=UTF-8";
var setDefaultContentType = /* @__PURE__ */ __name((contentType, headers) => {
  return {
    "Content-Type": contentType,
    ...headers
  };
}, "setDefaultContentType");
var createResponseInstance = /* @__PURE__ */ __name((body, init) => new Response(body, init), "createResponseInstance");
var Context = class {
  static {
    __name(this, "Context");
  }
  #rawRequest;
  #req;
  /**
   * `.env` can get bindings (environment variables, secrets, KV namespaces, D1 database, R2 bucket etc.) in Cloudflare Workers.
   *
   * @see {@link https://hono.dev/docs/api/context#env}
   *
   * @example
   * ```ts
   * // Environment object for Cloudflare Workers
   * app.get('*', async c => {
   *   const counter = c.env.COUNTER
   * })
   * ```
   */
  env = {};
  #var;
  finalized = false;
  /**
   * `.error` can get the error object from the middleware if the Handler throws an error.
   *
   * @see {@link https://hono.dev/docs/api/context#error}
   *
   * @example
   * ```ts
   * app.use('*', async (c, next) => {
   *   await next()
   *   if (c.error) {
   *     // do something...
   *   }
   * })
   * ```
   */
  error;
  #status;
  #executionCtx;
  #res;
  #layout;
  #renderer;
  #notFoundHandler;
  #preparedHeaders;
  #matchResult;
  #path;
  /**
   * Creates an instance of the Context class.
   *
   * @param req - The Request object.
   * @param options - Optional configuration options for the context.
   */
  constructor(req, options) {
    this.#rawRequest = req;
    if (options) {
      this.#executionCtx = options.executionCtx;
      this.env = options.env;
      this.#notFoundHandler = options.notFoundHandler;
      this.#path = options.path;
      this.#matchResult = options.matchResult;
    }
  }
  /**
   * `.req` is the instance of {@link HonoRequest}.
   */
  get req() {
    this.#req ??= new HonoRequest(this.#rawRequest, this.#path, this.#matchResult);
    return this.#req;
  }
  /**
   * @see {@link https://hono.dev/docs/api/context#event}
   * The FetchEvent associated with the current request.
   *
   * @throws Will throw an error if the context does not have a FetchEvent.
   */
  get event() {
    if (this.#executionCtx && "respondWith" in this.#executionCtx) {
      return this.#executionCtx;
    } else {
      throw Error("This context has no FetchEvent");
    }
  }
  /**
   * @see {@link https://hono.dev/docs/api/context#executionctx}
   * The ExecutionContext associated with the current request.
   *
   * @throws Will throw an error if the context does not have an ExecutionContext.
   */
  get executionCtx() {
    if (this.#executionCtx) {
      return this.#executionCtx;
    } else {
      throw Error("This context has no ExecutionContext");
    }
  }
  /**
   * @see {@link https://hono.dev/docs/api/context#res}
   * The Response object for the current request.
   */
  get res() {
    return this.#res ||= createResponseInstance(null, {
      headers: this.#preparedHeaders ??= new Headers()
    });
  }
  /**
   * Sets the Response object for the current request.
   *
   * @param _res - The Response object to set.
   */
  set res(_res) {
    if (this.#res && _res) {
      _res = createResponseInstance(_res.body, _res);
      for (const [k, v] of this.#res.headers.entries()) {
        if (k === "content-type") {
          continue;
        }
        if (k === "set-cookie") {
          const cookies = this.#res.headers.getSetCookie();
          _res.headers.delete("set-cookie");
          for (const cookie of cookies) {
            _res.headers.append("set-cookie", cookie);
          }
        } else {
          _res.headers.set(k, v);
        }
      }
    }
    this.#res = _res;
    this.finalized = true;
  }
  /**
   * `.render()` can create a response within a layout.
   *
   * @see {@link https://hono.dev/docs/api/context#render-setrenderer}
   *
   * @example
   * ```ts
   * app.get('/', (c) => {
   *   return c.render('Hello!')
   * })
   * ```
   */
  render = /* @__PURE__ */ __name((...args) => {
    this.#renderer ??= (content) => this.html(content);
    return this.#renderer(...args);
  }, "render");
  /**
   * Sets the layout for the response.
   *
   * @param layout - The layout to set.
   * @returns The layout function.
   */
  setLayout = /* @__PURE__ */ __name((layout) => this.#layout = layout, "setLayout");
  /**
   * Gets the current layout for the response.
   *
   * @returns The current layout function.
   */
  getLayout = /* @__PURE__ */ __name(() => this.#layout, "getLayout");
  /**
   * `.setRenderer()` can set the layout in the custom middleware.
   *
   * @see {@link https://hono.dev/docs/api/context#render-setrenderer}
   *
   * @example
   * ```tsx
   * app.use('*', async (c, next) => {
   *   c.setRenderer((content) => {
   *     return c.html(
   *       <html>
   *         <body>
   *           <p>{content}</p>
   *         </body>
   *       </html>
   *     )
   *   })
   *   await next()
   * })
   * ```
   */
  setRenderer = /* @__PURE__ */ __name((renderer) => {
    this.#renderer = renderer;
  }, "setRenderer");
  /**
   * `.header()` can set headers.
   *
   * @see {@link https://hono.dev/docs/api/context#header}
   *
   * @example
   * ```ts
   * app.get('/welcome', (c) => {
   *   // Set headers
   *   c.header('X-Message', 'Hello!')
   *   c.header('Content-Type', 'text/plain')
   *
   *   return c.body('Thank you for coming')
   * })
   * ```
   */
  header = /* @__PURE__ */ __name((name, value, options) => {
    if (this.finalized) {
      this.#res = createResponseInstance(this.#res.body, this.#res);
    }
    const headers = this.#res ? this.#res.headers : this.#preparedHeaders ??= new Headers();
    if (value === void 0) {
      headers.delete(name);
    } else if (options?.append) {
      headers.append(name, value);
    } else {
      headers.set(name, value);
    }
  }, "header");
  status = /* @__PURE__ */ __name((status) => {
    this.#status = status;
  }, "status");
  /**
   * `.set()` can set the value specified by the key.
   *
   * @see {@link https://hono.dev/docs/api/context#set-get}
   *
   * @example
   * ```ts
   * app.use('*', async (c, next) => {
   *   c.set('message', 'Hono is hot!!')
   *   await next()
   * })
   * ```
   */
  set = /* @__PURE__ */ __name((key, value) => {
    this.#var ??= /* @__PURE__ */ new Map();
    this.#var.set(key, value);
  }, "set");
  /**
   * `.get()` can use the value specified by the key.
   *
   * @see {@link https://hono.dev/docs/api/context#set-get}
   *
   * @example
   * ```ts
   * app.get('/', (c) => {
   *   const message = c.get('message')
   *   return c.text(`The message is "${message}"`)
   * })
   * ```
   */
  get = /* @__PURE__ */ __name((key) => {
    return this.#var ? this.#var.get(key) : void 0;
  }, "get");
  /**
   * `.var` can access the value of a variable.
   *
   * @see {@link https://hono.dev/docs/api/context#var}
   *
   * @example
   * ```ts
   * const result = c.var.client.oneMethod()
   * ```
   */
  // c.var.propName is a read-only
  get var() {
    if (!this.#var) {
      return {};
    }
    return Object.fromEntries(this.#var);
  }
  #newResponse(data, arg, headers) {
    const responseHeaders = this.#res ? new Headers(this.#res.headers) : this.#preparedHeaders ?? new Headers();
    if (typeof arg === "object" && "headers" in arg) {
      const argHeaders = arg.headers instanceof Headers ? arg.headers : new Headers(arg.headers);
      for (const [key, value] of argHeaders) {
        if (key.toLowerCase() === "set-cookie") {
          responseHeaders.append(key, value);
        } else {
          responseHeaders.set(key, value);
        }
      }
    }
    if (headers) {
      for (const [k, v] of Object.entries(headers)) {
        if (typeof v === "string") {
          responseHeaders.set(k, v);
        } else {
          responseHeaders.delete(k);
          for (const v2 of v) {
            responseHeaders.append(k, v2);
          }
        }
      }
    }
    const status = typeof arg === "number" ? arg : arg?.status ?? this.#status;
    return createResponseInstance(data, { status, headers: responseHeaders });
  }
  newResponse = /* @__PURE__ */ __name((...args) => this.#newResponse(...args), "newResponse");
  /**
   * `.body()` can return the HTTP response.
   * You can set headers with `.header()` and set HTTP status code with `.status`.
   * This can also be set in `.text()`, `.json()` and so on.
   *
   * @see {@link https://hono.dev/docs/api/context#body}
   *
   * @example
   * ```ts
   * app.get('/welcome', (c) => {
   *   // Set headers
   *   c.header('X-Message', 'Hello!')
   *   c.header('Content-Type', 'text/plain')
   *   // Set HTTP status code
   *   c.status(201)
   *
   *   // Return the response body
   *   return c.body('Thank you for coming')
   * })
   * ```
   */
  body = /* @__PURE__ */ __name((data, arg, headers) => this.#newResponse(data, arg, headers), "body");
  /**
   * `.text()` can render text as `Content-Type:text/plain`.
   *
   * @see {@link https://hono.dev/docs/api/context#text}
   *
   * @example
   * ```ts
   * app.get('/say', (c) => {
   *   return c.text('Hello!')
   * })
   * ```
   */
  text = /* @__PURE__ */ __name((text, arg, headers) => {
    return !this.#preparedHeaders && !this.#status && !arg && !headers && !this.finalized ? new Response(text) : this.#newResponse(
      text,
      arg,
      setDefaultContentType(TEXT_PLAIN, headers)
    );
  }, "text");
  /**
   * `.json()` can render JSON as `Content-Type:application/json`.
   *
   * @see {@link https://hono.dev/docs/api/context#json}
   *
   * @example
   * ```ts
   * app.get('/api', (c) => {
   *   return c.json({ message: 'Hello!' })
   * })
   * ```
   */
  json = /* @__PURE__ */ __name((object, arg, headers) => {
    return this.#newResponse(
      JSON.stringify(object),
      arg,
      setDefaultContentType("application/json", headers)
    );
  }, "json");
  html = /* @__PURE__ */ __name((html2, arg, headers) => {
    const res = /* @__PURE__ */ __name((html22) => this.#newResponse(html22, arg, setDefaultContentType("text/html; charset=UTF-8", headers)), "res");
    return typeof html2 === "object" ? resolveCallback(html2, HtmlEscapedCallbackPhase.Stringify, false, {}).then(res) : res(html2);
  }, "html");
  /**
   * `.redirect()` can Redirect, default status code is 302.
   *
   * @see {@link https://hono.dev/docs/api/context#redirect}
   *
   * @example
   * ```ts
   * app.get('/redirect', (c) => {
   *   return c.redirect('/')
   * })
   * app.get('/redirect-permanently', (c) => {
   *   return c.redirect('/', 301)
   * })
   * ```
   */
  redirect = /* @__PURE__ */ __name((location, status) => {
    const locationString = String(location);
    this.header(
      "Location",
      // Multibyes should be encoded
      // eslint-disable-next-line no-control-regex
      !/[^\x00-\xFF]/.test(locationString) ? locationString : encodeURI(locationString)
    );
    return this.newResponse(null, status ?? 302);
  }, "redirect");
  /**
   * `.notFound()` can return the Not Found Response.
   *
   * @see {@link https://hono.dev/docs/api/context#notfound}
   *
   * @example
   * ```ts
   * app.get('/notfound', (c) => {
   *   return c.notFound()
   * })
   * ```
   */
  notFound = /* @__PURE__ */ __name(() => {
    this.#notFoundHandler ??= () => createResponseInstance();
    return this.#notFoundHandler(this);
  }, "notFound");
};

// node_modules/hono/dist/router.js
var METHOD_NAME_ALL = "ALL";
var METHOD_NAME_ALL_LOWERCASE = "all";
var METHODS = ["get", "post", "put", "delete", "options", "patch"];
var MESSAGE_MATCHER_IS_ALREADY_BUILT = "Can not add a route since the matcher is already built.";
var UnsupportedPathError = class extends Error {
  static {
    __name(this, "UnsupportedPathError");
  }
};

// node_modules/hono/dist/utils/constants.js
var COMPOSED_HANDLER = "__COMPOSED_HANDLER";

// node_modules/hono/dist/hono-base.js
var notFoundHandler = /* @__PURE__ */ __name((c) => {
  return c.text("404 Not Found", 404);
}, "notFoundHandler");
var errorHandler = /* @__PURE__ */ __name((err, c) => {
  if ("getResponse" in err) {
    const res = err.getResponse();
    return c.newResponse(res.body, res);
  }
  console.error(err);
  return c.text("Internal Server Error", 500);
}, "errorHandler");
var Hono = class _Hono {
  static {
    __name(this, "_Hono");
  }
  get;
  post;
  put;
  delete;
  options;
  patch;
  all;
  on;
  use;
  /*
    This class is like an abstract class and does not have a router.
    To use it, inherit the class and implement router in the constructor.
  */
  router;
  getPath;
  // Cannot use `#` because it requires visibility at JavaScript runtime.
  _basePath = "/";
  #path = "/";
  routes = [];
  constructor(options = {}) {
    const allMethods = [...METHODS, METHOD_NAME_ALL_LOWERCASE];
    allMethods.forEach((method) => {
      this[method] = (args1, ...args) => {
        if (typeof args1 === "string") {
          this.#path = args1;
        } else {
          this.#addRoute(method, this.#path, args1);
        }
        args.forEach((handler) => {
          this.#addRoute(method, this.#path, handler);
        });
        return this;
      };
    });
    this.on = (method, path, ...handlers) => {
      for (const p of [path].flat()) {
        this.#path = p;
        for (const m of [method].flat()) {
          handlers.map((handler) => {
            this.#addRoute(m.toUpperCase(), this.#path, handler);
          });
        }
      }
      return this;
    };
    this.use = (arg1, ...handlers) => {
      if (typeof arg1 === "string") {
        this.#path = arg1;
      } else {
        this.#path = "*";
        handlers.unshift(arg1);
      }
      handlers.forEach((handler) => {
        this.#addRoute(METHOD_NAME_ALL, this.#path, handler);
      });
      return this;
    };
    const { strict, ...optionsWithoutStrict } = options;
    Object.assign(this, optionsWithoutStrict);
    this.getPath = strict ?? true ? options.getPath ?? getPath : getPathNoStrict;
  }
  #clone() {
    const clone = new _Hono({
      router: this.router,
      getPath: this.getPath
    });
    clone.errorHandler = this.errorHandler;
    clone.#notFoundHandler = this.#notFoundHandler;
    clone.routes = this.routes;
    return clone;
  }
  #notFoundHandler = notFoundHandler;
  // Cannot use `#` because it requires visibility at JavaScript runtime.
  errorHandler = errorHandler;
  /**
   * `.route()` allows grouping other Hono instance in routes.
   *
   * @see {@link https://hono.dev/docs/api/routing#grouping}
   *
   * @param {string} path - base Path
   * @param {Hono} app - other Hono instance
   * @returns {Hono} routed Hono instance
   *
   * @example
   * ```ts
   * const app = new Hono()
   * const app2 = new Hono()
   *
   * app2.get("/user", (c) => c.text("user"))
   * app.route("/api", app2) // GET /api/user
   * ```
   */
  route(path, app2) {
    const subApp = this.basePath(path);
    app2.routes.map((r) => {
      let handler;
      if (app2.errorHandler === errorHandler) {
        handler = r.handler;
      } else {
        handler = /* @__PURE__ */ __name(async (c, next) => (await compose([], app2.errorHandler)(c, () => r.handler(c, next))).res, "handler");
        handler[COMPOSED_HANDLER] = r.handler;
      }
      subApp.#addRoute(r.method, r.path, handler, r.basePath);
    });
    return this;
  }
  /**
   * `.basePath()` allows base paths to be specified.
   *
   * @see {@link https://hono.dev/docs/api/routing#base-path}
   *
   * @param {string} path - base Path
   * @returns {Hono} changed Hono instance
   *
   * @example
   * ```ts
   * const api = new Hono().basePath('/api')
   * ```
   */
  basePath(path) {
    const subApp = this.#clone();
    subApp._basePath = mergePath(this._basePath, path);
    return subApp;
  }
  /**
   * `.onError()` handles an error and returns a customized Response.
   *
   * @see {@link https://hono.dev/docs/api/hono#error-handling}
   *
   * @param {ErrorHandler} handler - request Handler for error
   * @returns {Hono} changed Hono instance
   *
   * @example
   * ```ts
   * app.onError((err, c) => {
   *   console.error(`${err}`)
   *   return c.text('Custom Error Message', 500)
   * })
   * ```
   */
  onError = /* @__PURE__ */ __name((handler) => {
    this.errorHandler = handler;
    return this;
  }, "onError");
  /**
   * `.notFound()` allows you to customize a Not Found Response.
   *
   * @see {@link https://hono.dev/docs/api/hono#not-found}
   *
   * @param {NotFoundHandler} handler - request handler for not-found
   * @returns {Hono} changed Hono instance
   *
   * @example
   * ```ts
   * app.notFound((c) => {
   *   return c.text('Custom 404 Message', 404)
   * })
   * ```
   */
  notFound = /* @__PURE__ */ __name((handler) => {
    this.#notFoundHandler = handler;
    return this;
  }, "notFound");
  /**
   * `.mount()` allows you to mount applications built with other frameworks into your Hono application.
   *
   * @see {@link https://hono.dev/docs/api/hono#mount}
   *
   * @param {string} path - base Path
   * @param {Function} applicationHandler - other Request Handler
   * @param {MountOptions} [options] - options of `.mount()`
   * @returns {Hono} mounted Hono instance
   *
   * @example
   * ```ts
   * import { Router as IttyRouter } from 'itty-router'
   * import { Hono } from 'hono'
   * // Create itty-router application
   * const ittyRouter = IttyRouter()
   * // GET /itty-router/hello
   * ittyRouter.get('/hello', () => new Response('Hello from itty-router'))
   *
   * const app = new Hono()
   * app.mount('/itty-router', ittyRouter.handle)
   * ```
   *
   * @example
   * ```ts
   * const app = new Hono()
   * // Send the request to another application without modification.
   * app.mount('/app', anotherApp, {
   *   replaceRequest: (req) => req,
   * })
   * ```
   */
  mount(path, applicationHandler, options) {
    let replaceRequest;
    let optionHandler;
    if (options) {
      if (typeof options === "function") {
        optionHandler = options;
      } else {
        optionHandler = options.optionHandler;
        if (options.replaceRequest === false) {
          replaceRequest = /* @__PURE__ */ __name((request) => request, "replaceRequest");
        } else {
          replaceRequest = options.replaceRequest;
        }
      }
    }
    const getOptions = optionHandler ? (c) => {
      const options2 = optionHandler(c);
      return Array.isArray(options2) ? options2 : [options2];
    } : (c) => {
      let executionContext = void 0;
      try {
        executionContext = c.executionCtx;
      } catch {
      }
      return [c.env, executionContext];
    };
    replaceRequest ||= (() => {
      const mergedPath = mergePath(this._basePath, path);
      const pathPrefixLength = mergedPath === "/" ? 0 : mergedPath.length;
      return (request) => {
        const url = new URL(request.url);
        url.pathname = this.getPath(request).slice(pathPrefixLength) || "/";
        return new Request(url, request);
      };
    })();
    const handler = /* @__PURE__ */ __name(async (c, next) => {
      const res = await applicationHandler(replaceRequest(c.req.raw), ...getOptions(c));
      if (res) {
        return res;
      }
      await next();
    }, "handler");
    this.#addRoute(METHOD_NAME_ALL, mergePath(path, "*"), handler);
    return this;
  }
  #addRoute(method, path, handler, baseRoutePath) {
    method = method.toUpperCase();
    path = mergePath(this._basePath, path);
    const r = {
      basePath: baseRoutePath !== void 0 ? mergePath(this._basePath, baseRoutePath) : this._basePath,
      path,
      method,
      handler
    };
    this.router.add(method, path, [handler, r]);
    this.routes.push(r);
  }
  #handleError(err, c) {
    if (err instanceof Error) {
      return this.errorHandler(err, c);
    }
    throw err;
  }
  #dispatch(request, executionCtx, env, method) {
    if (method === "HEAD") {
      return (async () => new Response(null, await this.#dispatch(request, executionCtx, env, "GET")))();
    }
    const path = this.getPath(request, { env });
    const matchResult = this.router.match(method, path);
    const c = new Context(request, {
      path,
      matchResult,
      env,
      executionCtx,
      notFoundHandler: this.#notFoundHandler
    });
    if (matchResult[0].length === 1) {
      let res;
      try {
        res = matchResult[0][0][0][0](c, async () => {
          c.res = await this.#notFoundHandler(c);
        });
      } catch (err) {
        return this.#handleError(err, c);
      }
      return res instanceof Promise ? res.then(
        (resolved) => resolved || (c.finalized ? c.res : this.#notFoundHandler(c))
      ).catch((err) => this.#handleError(err, c)) : res ?? this.#notFoundHandler(c);
    }
    const composed = compose(matchResult[0], this.errorHandler, this.#notFoundHandler);
    return (async () => {
      try {
        const context = await composed(c);
        if (!context.finalized) {
          throw new Error(
            "Context is not finalized. Did you forget to return a Response object or `await next()`?"
          );
        }
        return context.res;
      } catch (err) {
        return this.#handleError(err, c);
      }
    })();
  }
  /**
   * `.fetch()` will be entry point of your app.
   *
   * @see {@link https://hono.dev/docs/api/hono#fetch}
   *
   * @param {Request} request - request Object of request
   * @param {Env} Env - env Object
   * @param {ExecutionContext} - context of execution
   * @returns {Response | Promise<Response>} response of request
   *
   */
  fetch = /* @__PURE__ */ __name((request, ...rest) => {
    return this.#dispatch(request, rest[1], rest[0], request.method);
  }, "fetch");
  /**
   * `.request()` is a useful method for testing.
   * You can pass a URL or pathname to send a GET request.
   * app will return a Response object.
   * ```ts
   * test('GET /hello is ok', async () => {
   *   const res = await app.request('/hello')
   *   expect(res.status).toBe(200)
   * })
   * ```
   * @see https://hono.dev/docs/api/hono#request
   */
  request = /* @__PURE__ */ __name((input2, requestInit, Env, executionCtx) => {
    if (input2 instanceof Request) {
      return this.fetch(requestInit ? new Request(input2, requestInit) : input2, Env, executionCtx);
    }
    input2 = input2.toString();
    return this.fetch(
      new Request(
        /^https?:\/\//.test(input2) ? input2 : `http://localhost${mergePath("/", input2)}`,
        requestInit
      ),
      Env,
      executionCtx
    );
  }, "request");
  /**
   * `.fire()` automatically adds a global fetch event listener.
   * This can be useful for environments that adhere to the Service Worker API, such as non-ES module Cloudflare Workers.
   * @deprecated
   * Use `fire` from `hono/service-worker` instead.
   * ```ts
   * import { Hono } from 'hono'
   * import { fire } from 'hono/service-worker'
   *
   * const app = new Hono()
   * // ...
   * fire(app)
   * ```
   * @see https://hono.dev/docs/api/hono#fire
   * @see https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API
   * @see https://developers.cloudflare.com/workers/reference/migrate-to-module-workers/
   */
  fire = /* @__PURE__ */ __name(() => {
    addEventListener("fetch", (event) => {
      event.respondWith(this.#dispatch(event.request, event, void 0, event.request.method));
    });
  }, "fire");
};

// node_modules/hono/dist/router/reg-exp-router/matcher.js
var emptyParam = [];
function match(method, path) {
  const matchers = this.buildAllMatchers();
  const match2 = /* @__PURE__ */ __name(((method2, path2) => {
    const matcher = matchers[method2] || matchers[METHOD_NAME_ALL];
    const staticMatch = matcher[2][path2];
    if (staticMatch) {
      return staticMatch;
    }
    const match3 = path2.match(matcher[0]);
    if (!match3) {
      return [[], emptyParam];
    }
    const index = match3.indexOf("", 1);
    return [matcher[1][index], match3];
  }), "match2");
  this.match = match2;
  return match2(method, path);
}
__name(match, "match");

// node_modules/hono/dist/router/reg-exp-router/node.js
var LABEL_REG_EXP_STR = "[^/]+";
var ONLY_WILDCARD_REG_EXP_STR = ".*";
var TAIL_WILDCARD_REG_EXP_STR = "(?:|/.*)";
var PATH_ERROR = /* @__PURE__ */ Symbol();
var regExpMetaChars = new Set(".\\+*[^]$()");
function compareKey(a, b) {
  if (a.length === 1) {
    return b.length === 1 ? a < b ? -1 : 1 : -1;
  }
  if (b.length === 1) {
    return 1;
  }
  if (a === ONLY_WILDCARD_REG_EXP_STR || a === TAIL_WILDCARD_REG_EXP_STR) {
    return 1;
  } else if (b === ONLY_WILDCARD_REG_EXP_STR || b === TAIL_WILDCARD_REG_EXP_STR) {
    return -1;
  }
  if (a === LABEL_REG_EXP_STR) {
    return 1;
  } else if (b === LABEL_REG_EXP_STR) {
    return -1;
  }
  return a.length === b.length ? a < b ? -1 : 1 : b.length - a.length;
}
__name(compareKey, "compareKey");
var Node = class _Node {
  static {
    __name(this, "_Node");
  }
  #index;
  #varIndex;
  #children = /* @__PURE__ */ Object.create(null);
  insert(tokens, index, paramMap, context, pathErrorCheckOnly) {
    if (tokens.length === 0) {
      if (this.#index !== void 0) {
        throw PATH_ERROR;
      }
      if (pathErrorCheckOnly) {
        return;
      }
      this.#index = index;
      return;
    }
    const [token, ...restTokens] = tokens;
    const pattern = token === "*" ? restTokens.length === 0 ? ["", "", ONLY_WILDCARD_REG_EXP_STR] : ["", "", LABEL_REG_EXP_STR] : token === "/*" ? ["", "", TAIL_WILDCARD_REG_EXP_STR] : token.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);
    let node;
    if (pattern) {
      const name = pattern[1];
      let regexpStr = pattern[2] || LABEL_REG_EXP_STR;
      if (name && pattern[2]) {
        if (regexpStr === ".*") {
          throw PATH_ERROR;
        }
        regexpStr = regexpStr.replace(/^\((?!\?:)(?=[^)]+\)$)/, "(?:");
        if (/\((?!\?:)/.test(regexpStr)) {
          throw PATH_ERROR;
        }
      }
      node = this.#children[regexpStr];
      if (!node) {
        if (Object.keys(this.#children).some(
          (k) => k !== ONLY_WILDCARD_REG_EXP_STR && k !== TAIL_WILDCARD_REG_EXP_STR
        )) {
          throw PATH_ERROR;
        }
        if (pathErrorCheckOnly) {
          return;
        }
        node = this.#children[regexpStr] = new _Node();
        if (name !== "") {
          node.#varIndex = context.varIndex++;
        }
      }
      if (!pathErrorCheckOnly && name !== "") {
        paramMap.push([name, node.#varIndex]);
      }
    } else {
      node = this.#children[token];
      if (!node) {
        if (Object.keys(this.#children).some(
          (k) => k.length > 1 && k !== ONLY_WILDCARD_REG_EXP_STR && k !== TAIL_WILDCARD_REG_EXP_STR
        )) {
          throw PATH_ERROR;
        }
        if (pathErrorCheckOnly) {
          return;
        }
        node = this.#children[token] = new _Node();
      }
    }
    node.insert(restTokens, index, paramMap, context, pathErrorCheckOnly);
  }
  buildRegExpStr() {
    const childKeys = Object.keys(this.#children).sort(compareKey);
    const strList = childKeys.map((k) => {
      const c = this.#children[k];
      return (typeof c.#varIndex === "number" ? `(${k})@${c.#varIndex}` : regExpMetaChars.has(k) ? `\\${k}` : k) + c.buildRegExpStr();
    });
    if (typeof this.#index === "number") {
      strList.unshift(`#${this.#index}`);
    }
    if (strList.length === 0) {
      return "";
    }
    if (strList.length === 1) {
      return strList[0];
    }
    return "(?:" + strList.join("|") + ")";
  }
};

// node_modules/hono/dist/router/reg-exp-router/trie.js
var Trie = class {
  static {
    __name(this, "Trie");
  }
  #context = { varIndex: 0 };
  #root = new Node();
  insert(path, index, pathErrorCheckOnly) {
    const paramAssoc = [];
    const groups = [];
    for (let i = 0; ; ) {
      let replaced = false;
      path = path.replace(/\{[^}]+\}/g, (m) => {
        const mark = `@\\${i}`;
        groups[i] = [mark, m];
        i++;
        replaced = true;
        return mark;
      });
      if (!replaced) {
        break;
      }
    }
    const tokens = path.match(/(?::[^\/]+)|(?:\/\*$)|./g) || [];
    for (let i = groups.length - 1; i >= 0; i--) {
      const [mark] = groups[i];
      for (let j = tokens.length - 1; j >= 0; j--) {
        if (tokens[j].indexOf(mark) !== -1) {
          tokens[j] = tokens[j].replace(mark, groups[i][1]);
          break;
        }
      }
    }
    this.#root.insert(tokens, index, paramAssoc, this.#context, pathErrorCheckOnly);
    return paramAssoc;
  }
  buildRegExp() {
    let regexp = this.#root.buildRegExpStr();
    if (regexp === "") {
      return [/^$/, [], []];
    }
    let captureIndex = 0;
    const indexReplacementMap = [];
    const paramReplacementMap = [];
    regexp = regexp.replace(/#(\d+)|@(\d+)|\.\*\$/g, (_, handlerIndex, paramIndex) => {
      if (handlerIndex !== void 0) {
        indexReplacementMap[++captureIndex] = Number(handlerIndex);
        return "$()";
      }
      if (paramIndex !== void 0) {
        paramReplacementMap[Number(paramIndex)] = ++captureIndex;
        return "";
      }
      return "";
    });
    return [new RegExp(`^${regexp}`), indexReplacementMap, paramReplacementMap];
  }
};

// node_modules/hono/dist/router/reg-exp-router/router.js
var nullMatcher = [/^$/, [], /* @__PURE__ */ Object.create(null)];
var wildcardRegExpCache = /* @__PURE__ */ Object.create(null);
function buildWildcardRegExp(path) {
  return wildcardRegExpCache[path] ??= new RegExp(
    path === "*" ? "" : `^${path.replace(
      /\/\*$|([.\\+*[^\]$()])/g,
      (_, metaChar) => metaChar ? `\\${metaChar}` : "(?:|/.*)"
    )}$`
  );
}
__name(buildWildcardRegExp, "buildWildcardRegExp");
function clearWildcardRegExpCache() {
  wildcardRegExpCache = /* @__PURE__ */ Object.create(null);
}
__name(clearWildcardRegExpCache, "clearWildcardRegExpCache");
function buildMatcherFromPreprocessedRoutes(routes) {
  const trie = new Trie();
  const handlerData = [];
  if (routes.length === 0) {
    return nullMatcher;
  }
  const routesWithStaticPathFlag = routes.map(
    (route) => [!/\*|\/:/.test(route[0]), ...route]
  ).sort(
    ([isStaticA, pathA], [isStaticB, pathB]) => isStaticA ? 1 : isStaticB ? -1 : pathA.length - pathB.length
  );
  const staticMap = /* @__PURE__ */ Object.create(null);
  for (let i = 0, j = -1, len = routesWithStaticPathFlag.length; i < len; i++) {
    const [pathErrorCheckOnly, path, handlers] = routesWithStaticPathFlag[i];
    if (pathErrorCheckOnly) {
      staticMap[path] = [handlers.map(([h]) => [h, /* @__PURE__ */ Object.create(null)]), emptyParam];
    } else {
      j++;
    }
    let paramAssoc;
    try {
      paramAssoc = trie.insert(path, j, pathErrorCheckOnly);
    } catch (e) {
      throw e === PATH_ERROR ? new UnsupportedPathError(path) : e;
    }
    if (pathErrorCheckOnly) {
      continue;
    }
    handlerData[j] = handlers.map(([h, paramCount]) => {
      const paramIndexMap = /* @__PURE__ */ Object.create(null);
      paramCount -= 1;
      for (; paramCount >= 0; paramCount--) {
        const [key, value] = paramAssoc[paramCount];
        paramIndexMap[key] = value;
      }
      return [h, paramIndexMap];
    });
  }
  const [regexp, indexReplacementMap, paramReplacementMap] = trie.buildRegExp();
  for (let i = 0, len = handlerData.length; i < len; i++) {
    for (let j = 0, len2 = handlerData[i].length; j < len2; j++) {
      const map = handlerData[i][j]?.[1];
      if (!map) {
        continue;
      }
      const keys = Object.keys(map);
      for (let k = 0, len3 = keys.length; k < len3; k++) {
        map[keys[k]] = paramReplacementMap[map[keys[k]]];
      }
    }
  }
  const handlerMap = [];
  for (const i in indexReplacementMap) {
    handlerMap[i] = handlerData[indexReplacementMap[i]];
  }
  return [regexp, handlerMap, staticMap];
}
__name(buildMatcherFromPreprocessedRoutes, "buildMatcherFromPreprocessedRoutes");
function findMiddleware(middleware, path) {
  if (!middleware) {
    return void 0;
  }
  for (const k of Object.keys(middleware).sort((a, b) => b.length - a.length)) {
    if (buildWildcardRegExp(k).test(path)) {
      return [...middleware[k]];
    }
  }
  return void 0;
}
__name(findMiddleware, "findMiddleware");
var RegExpRouter = class {
  static {
    __name(this, "RegExpRouter");
  }
  name = "RegExpRouter";
  #middleware;
  #routes;
  constructor() {
    this.#middleware = { [METHOD_NAME_ALL]: /* @__PURE__ */ Object.create(null) };
    this.#routes = { [METHOD_NAME_ALL]: /* @__PURE__ */ Object.create(null) };
  }
  add(method, path, handler) {
    const middleware = this.#middleware;
    const routes = this.#routes;
    if (!middleware || !routes) {
      throw new Error(MESSAGE_MATCHER_IS_ALREADY_BUILT);
    }
    if (!middleware[method]) {
      ;
      [middleware, routes].forEach((handlerMap) => {
        handlerMap[method] = /* @__PURE__ */ Object.create(null);
        Object.keys(handlerMap[METHOD_NAME_ALL]).forEach((p) => {
          handlerMap[method][p] = [...handlerMap[METHOD_NAME_ALL][p]];
        });
      });
    }
    if (path === "/*") {
      path = "*";
    }
    const paramCount = (path.match(/\/:/g) || []).length;
    if (/\*$/.test(path)) {
      const re = buildWildcardRegExp(path);
      if (method === METHOD_NAME_ALL) {
        Object.keys(middleware).forEach((m) => {
          middleware[m][path] ||= findMiddleware(middleware[m], path) || findMiddleware(middleware[METHOD_NAME_ALL], path) || [];
        });
      } else {
        middleware[method][path] ||= findMiddleware(middleware[method], path) || findMiddleware(middleware[METHOD_NAME_ALL], path) || [];
      }
      Object.keys(middleware).forEach((m) => {
        if (method === METHOD_NAME_ALL || method === m) {
          Object.keys(middleware[m]).forEach((p) => {
            re.test(p) && middleware[m][p].push([handler, paramCount]);
          });
        }
      });
      Object.keys(routes).forEach((m) => {
        if (method === METHOD_NAME_ALL || method === m) {
          Object.keys(routes[m]).forEach(
            (p) => re.test(p) && routes[m][p].push([handler, paramCount])
          );
        }
      });
      return;
    }
    const paths = checkOptionalParameter(path) || [path];
    for (let i = 0, len = paths.length; i < len; i++) {
      const path2 = paths[i];
      Object.keys(routes).forEach((m) => {
        if (method === METHOD_NAME_ALL || method === m) {
          routes[m][path2] ||= [
            ...findMiddleware(middleware[m], path2) || findMiddleware(middleware[METHOD_NAME_ALL], path2) || []
          ];
          routes[m][path2].push([handler, paramCount - len + i + 1]);
        }
      });
    }
  }
  match = match;
  buildAllMatchers() {
    const matchers = /* @__PURE__ */ Object.create(null);
    Object.keys(this.#routes).concat(Object.keys(this.#middleware)).forEach((method) => {
      matchers[method] ||= this.#buildMatcher(method);
    });
    this.#middleware = this.#routes = void 0;
    clearWildcardRegExpCache();
    return matchers;
  }
  #buildMatcher(method) {
    const routes = [];
    let hasOwnRoute = method === METHOD_NAME_ALL;
    [this.#middleware, this.#routes].forEach((r) => {
      const ownRoute = r[method] ? Object.keys(r[method]).map((path) => [path, r[method][path]]) : [];
      if (ownRoute.length !== 0) {
        hasOwnRoute ||= true;
        routes.push(...ownRoute);
      } else if (method !== METHOD_NAME_ALL) {
        routes.push(
          ...Object.keys(r[METHOD_NAME_ALL]).map((path) => [path, r[METHOD_NAME_ALL][path]])
        );
      }
    });
    if (!hasOwnRoute) {
      return null;
    } else {
      return buildMatcherFromPreprocessedRoutes(routes);
    }
  }
};

// node_modules/hono/dist/router/smart-router/router.js
var SmartRouter = class {
  static {
    __name(this, "SmartRouter");
  }
  name = "SmartRouter";
  #routers = [];
  #routes = [];
  constructor(init) {
    this.#routers = init.routers;
  }
  add(method, path, handler) {
    if (!this.#routes) {
      throw new Error(MESSAGE_MATCHER_IS_ALREADY_BUILT);
    }
    this.#routes.push([method, path, handler]);
  }
  match(method, path) {
    if (!this.#routes) {
      throw new Error("Fatal error");
    }
    const routers = this.#routers;
    const routes = this.#routes;
    const len = routers.length;
    let i = 0;
    let res;
    for (; i < len; i++) {
      const router = routers[i];
      try {
        for (let i2 = 0, len2 = routes.length; i2 < len2; i2++) {
          router.add(...routes[i2]);
        }
        res = router.match(method, path);
      } catch (e) {
        if (e instanceof UnsupportedPathError) {
          continue;
        }
        throw e;
      }
      this.match = router.match.bind(router);
      this.#routers = [router];
      this.#routes = void 0;
      break;
    }
    if (i === len) {
      throw new Error("Fatal error");
    }
    this.name = `SmartRouter + ${this.activeRouter.name}`;
    return res;
  }
  get activeRouter() {
    if (this.#routes || this.#routers.length !== 1) {
      throw new Error("No active router has been determined yet.");
    }
    return this.#routers[0];
  }
};

// node_modules/hono/dist/router/trie-router/node.js
var emptyParams = /* @__PURE__ */ Object.create(null);
var hasChildren = /* @__PURE__ */ __name((children) => {
  for (const _ in children) {
    return true;
  }
  return false;
}, "hasChildren");
var Node2 = class _Node2 {
  static {
    __name(this, "_Node");
  }
  #methods;
  #children;
  #patterns;
  #order = 0;
  #params = emptyParams;
  constructor(method, handler, children) {
    this.#children = children || /* @__PURE__ */ Object.create(null);
    this.#methods = [];
    if (method && handler) {
      const m = /* @__PURE__ */ Object.create(null);
      m[method] = { handler, possibleKeys: [], score: 0 };
      this.#methods = [m];
    }
    this.#patterns = [];
  }
  insert(method, path, handler) {
    this.#order = ++this.#order;
    let curNode = this;
    const parts = splitRoutingPath(path);
    const possibleKeys = [];
    for (let i = 0, len = parts.length; i < len; i++) {
      const p = parts[i];
      const nextP = parts[i + 1];
      const pattern = getPattern(p, nextP);
      const key = Array.isArray(pattern) ? pattern[0] : p;
      if (key in curNode.#children) {
        curNode = curNode.#children[key];
        if (pattern) {
          possibleKeys.push(pattern[1]);
        }
        continue;
      }
      curNode.#children[key] = new _Node2();
      if (pattern) {
        curNode.#patterns.push(pattern);
        possibleKeys.push(pattern[1]);
      }
      curNode = curNode.#children[key];
    }
    curNode.#methods.push({
      [method]: {
        handler,
        possibleKeys: possibleKeys.filter((v, i, a) => a.indexOf(v) === i),
        score: this.#order
      }
    });
    return curNode;
  }
  #pushHandlerSets(handlerSets, node, method, nodeParams, params) {
    for (let i = 0, len = node.#methods.length; i < len; i++) {
      const m = node.#methods[i];
      const handlerSet = m[method] || m[METHOD_NAME_ALL];
      const processedSet = {};
      if (handlerSet !== void 0) {
        handlerSet.params = /* @__PURE__ */ Object.create(null);
        handlerSets.push(handlerSet);
        if (nodeParams !== emptyParams || params && params !== emptyParams) {
          for (let i2 = 0, len2 = handlerSet.possibleKeys.length; i2 < len2; i2++) {
            const key = handlerSet.possibleKeys[i2];
            const processed = processedSet[handlerSet.score];
            handlerSet.params[key] = params?.[key] && !processed ? params[key] : nodeParams[key] ?? params?.[key];
            processedSet[handlerSet.score] = true;
          }
        }
      }
    }
  }
  search(method, path) {
    const handlerSets = [];
    this.#params = emptyParams;
    const curNode = this;
    let curNodes = [curNode];
    const parts = splitPath(path);
    const curNodesQueue = [];
    const len = parts.length;
    let partOffsets = null;
    for (let i = 0; i < len; i++) {
      const part = parts[i];
      const isLast = i === len - 1;
      const tempNodes = [];
      for (let j = 0, len2 = curNodes.length; j < len2; j++) {
        const node = curNodes[j];
        const nextNode = node.#children[part];
        if (nextNode) {
          nextNode.#params = node.#params;
          if (isLast) {
            if (nextNode.#children["*"]) {
              this.#pushHandlerSets(handlerSets, nextNode.#children["*"], method, node.#params);
            }
            this.#pushHandlerSets(handlerSets, nextNode, method, node.#params);
          } else {
            tempNodes.push(nextNode);
          }
        }
        for (let k = 0, len3 = node.#patterns.length; k < len3; k++) {
          const pattern = node.#patterns[k];
          const params = node.#params === emptyParams ? {} : { ...node.#params };
          if (pattern === "*") {
            const astNode = node.#children["*"];
            if (astNode) {
              this.#pushHandlerSets(handlerSets, astNode, method, node.#params);
              astNode.#params = params;
              tempNodes.push(astNode);
            }
            continue;
          }
          const [key, name, matcher] = pattern;
          if (!part && !(matcher instanceof RegExp)) {
            continue;
          }
          const child = node.#children[key];
          if (matcher instanceof RegExp) {
            if (partOffsets === null) {
              partOffsets = new Array(len);
              let offset = path[0] === "/" ? 1 : 0;
              for (let p = 0; p < len; p++) {
                partOffsets[p] = offset;
                offset += parts[p].length + 1;
              }
            }
            const restPathString = path.substring(partOffsets[i]);
            const m = matcher.exec(restPathString);
            if (m) {
              params[name] = m[0];
              this.#pushHandlerSets(handlerSets, child, method, node.#params, params);
              if (hasChildren(child.#children)) {
                child.#params = params;
                const componentCount = m[0].match(/\//)?.length ?? 0;
                const targetCurNodes = curNodesQueue[componentCount] ||= [];
                targetCurNodes.push(child);
              }
              continue;
            }
          }
          if (matcher === true || matcher.test(part)) {
            params[name] = part;
            if (isLast) {
              this.#pushHandlerSets(handlerSets, child, method, params, node.#params);
              if (child.#children["*"]) {
                this.#pushHandlerSets(
                  handlerSets,
                  child.#children["*"],
                  method,
                  params,
                  node.#params
                );
              }
            } else {
              child.#params = params;
              tempNodes.push(child);
            }
          }
        }
      }
      const shifted = curNodesQueue.shift();
      curNodes = shifted ? tempNodes.concat(shifted) : tempNodes;
    }
    if (handlerSets.length > 1) {
      handlerSets.sort((a, b) => {
        return a.score - b.score;
      });
    }
    return [handlerSets.map(({ handler, params }) => [handler, params])];
  }
};

// node_modules/hono/dist/router/trie-router/router.js
var TrieRouter = class {
  static {
    __name(this, "TrieRouter");
  }
  name = "TrieRouter";
  #node;
  constructor() {
    this.#node = new Node2();
  }
  add(method, path, handler) {
    const results = checkOptionalParameter(path);
    if (results) {
      for (let i = 0, len = results.length; i < len; i++) {
        this.#node.insert(method, results[i], handler);
      }
      return;
    }
    this.#node.insert(method, path, handler);
  }
  match(method, path) {
    return this.#node.search(method, path);
  }
};

// node_modules/hono/dist/hono.js
var Hono2 = class extends Hono {
  static {
    __name(this, "Hono");
  }
  /**
   * Creates an instance of the Hono class.
   *
   * @param options - Optional configuration options for the Hono instance.
   */
  constructor(options = {}) {
    super(options);
    this.router = options.router ?? new SmartRouter({
      routers: [new RegExpRouter(), new TrieRouter()]
    });
  }
};

// node_modules/hono/dist/utils/cookie.js
var validCookieNameRegEx = /^[\w!#$%&'*.^`|~+-]+$/;
var validCookieValueRegEx = /^[ !#-:<-[\]-~]*$/;
var trimCookieWhitespace = /* @__PURE__ */ __name((value) => {
  let start = 0;
  let end = value.length;
  while (start < end) {
    const charCode = value.charCodeAt(start);
    if (charCode !== 32 && charCode !== 9) {
      break;
    }
    start++;
  }
  while (end > start) {
    const charCode = value.charCodeAt(end - 1);
    if (charCode !== 32 && charCode !== 9) {
      break;
    }
    end--;
  }
  return start === 0 && end === value.length ? value : value.slice(start, end);
}, "trimCookieWhitespace");
var parse = /* @__PURE__ */ __name((cookie, name) => {
  if (name && cookie.indexOf(name) === -1) {
    return {};
  }
  const pairs = cookie.split(";");
  const parsedCookie = /* @__PURE__ */ Object.create(null);
  for (const pairStr of pairs) {
    const valueStartPos = pairStr.indexOf("=");
    if (valueStartPos === -1) {
      continue;
    }
    const cookieName = trimCookieWhitespace(pairStr.substring(0, valueStartPos));
    if (name && name !== cookieName || !validCookieNameRegEx.test(cookieName) || cookieName in parsedCookie) {
      continue;
    }
    let cookieValue = trimCookieWhitespace(pairStr.substring(valueStartPos + 1));
    if (cookieValue.startsWith('"') && cookieValue.endsWith('"')) {
      cookieValue = cookieValue.slice(1, -1);
    }
    if (validCookieValueRegEx.test(cookieValue)) {
      parsedCookie[cookieName] = cookieValue.indexOf("%") !== -1 ? tryDecode(cookieValue, decodeURIComponent_) : cookieValue;
      if (name) {
        break;
      }
    }
  }
  return parsedCookie;
}, "parse");
var _serialize = /* @__PURE__ */ __name((name, value, opt = {}) => {
  if (!validCookieNameRegEx.test(name)) {
    throw new Error("Invalid cookie name");
  }
  let cookie = `${name}=${value}`;
  if (name.startsWith("__Secure-") && !opt.secure) {
    throw new Error("__Secure- Cookie must have Secure attributes");
  }
  if (name.startsWith("__Host-")) {
    if (!opt.secure) {
      throw new Error("__Host- Cookie must have Secure attributes");
    }
    if (opt.path !== "/") {
      throw new Error('__Host- Cookie must have Path attributes with "/"');
    }
    if (opt.domain) {
      throw new Error("__Host- Cookie must not have Domain attributes");
    }
  }
  for (const key of ["domain", "path", "sameSite", "priority"]) {
    if (opt[key] && /[;\r\n]/.test(opt[key])) {
      throw new Error(`${key} must not contain ";", "\\r", or "\\n"`);
    }
  }
  if (opt && typeof opt.maxAge === "number" && opt.maxAge >= 0) {
    if (opt.maxAge > 3456e4) {
      throw new Error(
        "Cookies Max-Age SHOULD NOT be greater than 400 days (34560000 seconds) in duration."
      );
    }
    cookie += `; Max-Age=${opt.maxAge | 0}`;
  }
  if (opt.domain && opt.prefix !== "host") {
    cookie += `; Domain=${opt.domain}`;
  }
  if (opt.path) {
    cookie += `; Path=${opt.path}`;
  }
  if (opt.expires) {
    if (opt.expires.getTime() - Date.now() > 3456e7) {
      throw new Error(
        "Cookies Expires SHOULD NOT be greater than 400 days (34560000 seconds) in the future."
      );
    }
    cookie += `; Expires=${opt.expires.toUTCString()}`;
  }
  if (opt.httpOnly) {
    cookie += "; HttpOnly";
  }
  if (opt.secure) {
    cookie += "; Secure";
  }
  if (opt.sameSite) {
    cookie += `; SameSite=${opt.sameSite.charAt(0).toUpperCase() + opt.sameSite.slice(1)}`;
  }
  if (opt.priority) {
    cookie += `; Priority=${opt.priority.charAt(0).toUpperCase() + opt.priority.slice(1)}`;
  }
  if (opt.partitioned) {
    if (!opt.secure) {
      throw new Error("Partitioned Cookie must have Secure attributes");
    }
    cookie += "; Partitioned";
  }
  return cookie;
}, "_serialize");
var serialize = /* @__PURE__ */ __name((name, value, opt) => {
  value = encodeURIComponent(value);
  return _serialize(name, value, opt);
}, "serialize");

// node_modules/hono/dist/helper/cookie/index.js
var getCookie = /* @__PURE__ */ __name((c, key, prefix) => {
  const cookie = c.req.raw.headers.get("Cookie");
  if (typeof key === "string") {
    if (!cookie) {
      return void 0;
    }
    let finalKey = key;
    if (prefix === "secure") {
      finalKey = "__Secure-" + key;
    } else if (prefix === "host") {
      finalKey = "__Host-" + key;
    }
    const obj2 = parse(cookie, finalKey);
    return obj2[finalKey];
  }
  if (!cookie) {
    return {};
  }
  const obj = parse(cookie);
  return obj;
}, "getCookie");
var generateCookie = /* @__PURE__ */ __name((name, value, opt) => {
  let cookie;
  if (opt?.prefix === "secure") {
    cookie = serialize("__Secure-" + name, value, { path: "/", ...opt, secure: true });
  } else if (opt?.prefix === "host") {
    cookie = serialize("__Host-" + name, value, {
      ...opt,
      path: "/",
      secure: true,
      domain: void 0
    });
  } else {
    cookie = serialize(name, value, { path: "/", ...opt });
  }
  return cookie;
}, "generateCookie");
var setCookie = /* @__PURE__ */ __name((c, name, value, opt) => {
  const cookie = generateCookie(name, value, opt);
  c.header("Set-Cookie", cookie, { append: true });
}, "setCookie");
var deleteCookie = /* @__PURE__ */ __name((c, name, opt) => {
  const deletedCookie = getCookie(c, name, opt?.prefix);
  setCookie(c, name, "", { ...opt, maxAge: 0 });
  return deletedCookie;
}, "deleteCookie");

// src/db/sessions.ts
var DEFAULT_TTL_MS = 1e3 * 60 * 60 * 24 * 30;
async function createSession(db, userId, accountId, ttlMs = DEFAULT_TTL_MS) {
  const id = crypto.randomUUID();
  const expires = Date.now() + ttlMs;
  await db.prepare("INSERT INTO sessions (id,user_id,account_id,expires_at) VALUES (?,?,?,?)").bind(id, userId, accountId, expires).run();
  return id;
}
__name(createSession, "createSession");
async function getSession(db, id) {
  const s = await db.prepare("SELECT * FROM sessions WHERE id = ?").bind(id).first();
  if (!s) return null;
  if (s.expires_at < Date.now()) {
    await destroySession(db, id);
    return null;
  }
  return s;
}
__name(getSession, "getSession");
async function destroySession(db, id) {
  await db.prepare("DELETE FROM sessions WHERE id = ?").bind(id).run();
}
__name(destroySession, "destroySession");
function deleteUserSessionsStmt(db, userId) {
  return db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId);
}
__name(deleteUserSessionsStmt, "deleteUserSessionsStmt");

// src/auth/middleware.ts
async function requireAuth(c, next) {
  const sid = getCookie(c, "sid");
  if (!sid) return c.json({ error: "unauthorized" }, 401);
  const session = await getSession(c.env.DB, sid);
  if (!session) return c.json({ error: "unauthorized" }, 401);
  c.set("accountId", session.account_id);
  c.set("userId", session.user_id);
  await next();
}
__name(requireAuth, "requireAuth");
async function requirePage(c, next) {
  const sid = getCookie(c, "sid");
  const session = sid ? await getSession(c.env.DB, sid) : null;
  if (!session) return c.redirect("/login", 303);
  c.set("accountId", session.account_id);
  c.set("userId", session.user_id);
  await next();
}
__name(requirePage, "requirePage");

// src/auth/password.ts
var ITER = 1e5;
var MIN_PASSWORD_LENGTH = 6;
function toB64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
__name(toB64, "toB64");
function fromB64(s) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
__name(fromB64, "fromB64");
async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, key, 256);
  return `pbkdf2$${ITER}$${toB64(salt.buffer)}$${toB64(bits)}`;
}
__name(hashPassword, "hashPassword");
async function verifyPassword(password, stored) {
  const [scheme, iterStr, saltB64, hashB64] = stored.split("$");
  if (scheme !== "pbkdf2") return false;
  const salt = fromB64(saltB64);
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: Number(iterStr), hash: "SHA-256" }, key, 256);
  return timingSafeEqual(toB64(bits), hashB64);
}
__name(verifyPassword, "verifyPassword");
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
__name(timingSafeEqual, "timingSafeEqual");

// src/auth/reset-token.ts
var RESET_TOKEN_PREFIX = "prst_";
function b64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
__name(b64url, "b64url");
async function sha256Hex(input2) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input2));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(sha256Hex, "sha256Hex");
async function mintResetToken() {
  const selector = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const token = `${RESET_TOKEN_PREFIX}${selector}.${verifier}`;
  return { token, selector, hash: await sha256Hex(token) };
}
__name(mintResetToken, "mintResetToken");
var SAFE_SEGMENT = /^[A-Za-z0-9_-]+$/;
function parseResetToken(raw2) {
  if (typeof raw2 !== "string") return null;
  if (!raw2.startsWith(RESET_TOKEN_PREFIX)) return null;
  const parts = raw2.slice(RESET_TOKEN_PREFIX.length).split(".");
  if (parts.length !== 2) return null;
  const [selector, verifier] = parts;
  if (!SAFE_SEGMENT.test(selector) || !SAFE_SEGMENT.test(verifier)) return null;
  return { selector, token: raw2 };
}
__name(parseResetToken, "parseResetToken");
var DUMMY_HASH = "0".repeat(64);
async function resetTokenMatches(raw2, storedHash) {
  const candidate = await sha256Hex(raw2);
  const matches = timingSafeEqual(candidate, storedHash ?? DUMMY_HASH);
  return matches && storedHash !== null;
}
__name(resetTokenMatches, "resetTokenMatches");

// src/db/accounts.ts
async function createAccountWithUser(db, accountName, email, passwordHash) {
  const now = Date.now();
  const account = { id: crypto.randomUUID(), name: accountName, created_at: now };
  const user = { id: crypto.randomUUID(), account_id: account.id, email, password_hash: passwordHash, role: "owner", created_at: now };
  await db.batch([
    db.prepare("INSERT INTO accounts (id,name,created_at) VALUES (?,?,?)").bind(account.id, account.name, now),
    db.prepare("INSERT INTO users (id,account_id,email,password_hash,role,created_at) VALUES (?,?,?,?,?,?)").bind(user.id, user.account_id, user.email, user.password_hash, user.role, now),
    db.prepare("INSERT INTO settings (account_id, social_requires_approval) VALUES (?, 1)").bind(account.id)
  ]);
  return { account, user };
}
__name(createAccountWithUser, "createAccountWithUser");
async function getAccountBilling(db, accountId) {
  const r = await db.prepare("SELECT plan, plan_status, stripe_customer_id, stripe_subscription_id FROM accounts WHERE id = ?").bind(accountId).first();
  return r ?? { plan: "free", plan_status: "active", stripe_customer_id: null, stripe_subscription_id: null };
}
__name(getAccountBilling, "getAccountBilling");
async function setAccountPlan(db, accountId, plan, status) {
  await db.prepare("UPDATE accounts SET plan = ?, plan_status = ? WHERE id = ?").bind(plan, status, accountId).run();
}
__name(setAccountPlan, "setAccountPlan");
async function setStripeIds(db, accountId, customerId, subscriptionId) {
  await db.prepare("UPDATE accounts SET stripe_customer_id = ?, stripe_subscription_id = ? WHERE id = ?").bind(customerId, subscriptionId, accountId).run();
}
__name(setStripeIds, "setStripeIds");
async function findAccountByCustomer(db, customerId) {
  return await db.prepare("SELECT id FROM accounts WHERE stripe_customer_id = ?").bind(customerId).first();
}
__name(findAccountByCustomer, "findAccountByCustomer");
async function findUserByEmail(db, email) {
  return await db.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
}
__name(findUserByEmail, "findUserByEmail");
async function findUserById(db, id) {
  return await db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
}
__name(findUserById, "findUserById");
async function listMembers(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM users WHERE account_id = ? ORDER BY created_at").bind(accountId).all();
  return results;
}
__name(listMembers, "listMembers");
async function listMemberEmails(db, accountId) {
  const { results } = await db.prepare("SELECT id, email FROM users WHERE account_id = ? ORDER BY created_at").bind(accountId).all();
  return results;
}
__name(listMemberEmails, "listMemberEmails");
async function listAccountsWithOwnerPage(db, opts = {}) {
  const limit = Math.max(1, Math.trunc(opts.limit ?? 100));
  const after = opts.after ?? null;
  const keyset = after ? "AND (a.created_at > ? OR (a.created_at = ? AND a.id > ?))" : "";
  const sql = "SELECT a.id AS accountId, a.name AS name, a.created_at AS createdAt, (SELECT u.email FROM users u WHERE u.account_id = a.id AND u.role = 'owner' ORDER BY u.created_at, u.id LIMIT 1) AS ownerEmail FROM accounts a WHERE EXISTS (SELECT 1 FROM users u2 WHERE u2.account_id = a.id AND u2.role = 'owner') " + keyset + " ORDER BY a.created_at, a.id LIMIT ?";
  const binds = after ? [after.createdAt, after.createdAt, after.id, limit] : [limit];
  const { results } = await db.prepare(sql).bind(...binds).all();
  const last = results[results.length - 1];
  return {
    rows: results,
    next: last ? { createdAt: last.createdAt, id: last.accountId } : null,
    // A SHORT page means the keyspace is exhausted. A FULL page never claims
    // completion even if it happens to be the last one — the next tick asks again,
    // gets nothing, and closes the cycle. One wasted query is the right price for
    // never guessing that there is nothing left.
    complete: results.length < limit
  };
}
__name(listAccountsWithOwnerPage, "listAccountsWithOwnerPage");
async function createMember(db, accountId, email, passwordHash, role) {
  const now = Date.now();
  const user = { id: crypto.randomUUID(), account_id: accountId, email, password_hash: passwordHash, role, created_at: now };
  await db.prepare("INSERT INTO users (id,account_id,email,password_hash,role,created_at) VALUES (?,?,?,?,?,?)").bind(user.id, user.account_id, user.email, user.password_hash, user.role, user.created_at).run();
  return user;
}
__name(createMember, "createMember");
async function setMemberRole(db, accountId, userId, role) {
  await db.prepare("UPDATE users SET role = ? WHERE id = ? AND account_id = ?").bind(role, userId, accountId).run();
}
__name(setMemberRole, "setMemberRole");
async function removeMember(db, accountId, userId) {
  const [, users] = await db.batch([
    db.prepare(
      "DELETE FROM sessions WHERE account_id = ? AND user_id IN (SELECT id FROM users WHERE id = ? AND account_id = ? AND role != 'owner')"
    ).bind(accountId, userId, accountId),
    db.prepare("DELETE FROM users WHERE id = ? AND account_id = ? AND role != 'owner'").bind(userId, accountId)
  ]);
  return (users.meta?.changes ?? 0) > 0;
}
__name(removeMember, "removeMember");
async function updatePassword(db, userId, passwordHash) {
  await db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(passwordHash, userId).run();
}
__name(updatePassword, "updatePassword");
var ACCOUNT_SCOPED_TABLES = [
  "metrics",
  "corrections",
  // Comments carry review feedback about people's work — they must not outlive the account.
  "post_comments",
  // Approval casts name WHO signed off on WHOSE work — same class of content as the comments.
  "post_approvals",
  // Budget approval casts (migration 0025) — who signed off on whose spending request.
  "entity_approvals",
  "scroll_pushes",
  "posts",
  "campaigns",
  "recurring_jobs",
  "audience_stats",
  "research_reports",
  "brand_facts",
  "brands",
  "connections",
  "usage",
  // Notifications carry rejection notes (free text about a person's work).
  "notifications",
  // Per-user notification preferences (migration 0024).
  "notify_prefs",
  "sessions",
  // Outstanding password-reset links (migration 0028) — inert once the user row is gone,
  // but account-scoped rows naming a deleted tenant's users, so "delete" has to mean it.
  "password_resets",
  "settings",
  "users"
];
async function deleteAccountCascade(db, accountId) {
  await db.batch([
    ...ACCOUNT_SCOPED_TABLES.map((t) => db.prepare(`DELETE FROM ${t} WHERE account_id = ?`).bind(accountId)),
    db.prepare("DELETE FROM accounts WHERE id = ?").bind(accountId)
  ]);
}
__name(deleteAccountCascade, "deleteAccountCascade");

// src/db/password-reset.ts
var RESET_TTL_MS = 60 * 60 * 1e3;
var RESET_TTL_MINUTES = RESET_TTL_MS / 6e4;
async function createResetForEmail(db, opts) {
  const ttl = opts.ttlMs ?? RESET_TTL_MS;
  const [, inserted] = await db.batch([
    db.prepare("DELETE FROM password_resets WHERE user_id IN (SELECT id FROM users WHERE email = ?)").bind(opts.email),
    db.prepare(
      "INSERT INTO password_resets (id, token_hash, user_id, account_id, created_at, expires_at, used_at) SELECT ?, ?, id, account_id, ?, ?, NULL FROM users WHERE email = ? LIMIT 1"
    ).bind(opts.selector, opts.tokenHash, opts.now, opts.now + ttl, opts.email)
  ]);
  return (inserted.meta?.changes ?? 0) === 1;
}
__name(createResetForEmail, "createResetForEmail");
async function getReset(db, selector) {
  return await db.prepare("SELECT * FROM password_resets WHERE id = ?").bind(selector).first();
}
__name(getReset, "getReset");
async function consumeReset(db, selector, now) {
  const res = await db.prepare(
    "UPDATE password_resets SET used_at = ? WHERE id = ? AND used_at IS NULL AND expires_at > ?"
  ).bind(now, selector, now).run();
  return (res.meta?.changes ?? 0) === 1;
}
__name(consumeReset, "consumeReset");
function deleteUserResetsStmt(db, userId) {
  return db.prepare("DELETE FROM password_resets WHERE user_id = ?").bind(userId);
}
__name(deleteUserResetsStmt, "deleteUserResetsStmt");

// src/mw/ratelimit.ts
async function checkRate(kv, key, limit, windowSec, cost = 1) {
  const units = Number.isFinite(cost) && cost > 0 ? Math.ceil(cost) : 1;
  const raw2 = await kv.get(key);
  const count = raw2 ? parseInt(raw2, 10) || 0 : 0;
  const remaining = Math.max(0, limit - count);
  if (count + units > limit) return { ok: false, remaining, retryAfter: windowSec };
  await kv.put(key, String(count + units), { expirationTtl: windowSec });
  return { ok: true, remaining: limit - count - units, retryAfter: 0 };
}
__name(checkRate, "checkRate");
function rateLimited(c, retryAfter) {
  c.header("Retry-After", String(retryAfter));
  return c.json({ error: "rate limit exceeded \u2014 slow down" }, 429);
}
__name(rateLimited, "rateLimited");
function rateLimit(opts) {
  return async (c, next) => {
    const key = opts.keyFn(c);
    const res = await checkRate(c.env.RL, key, opts.limit, opts.windowSec);
    if (!res.ok) return rateLimited(c, res.retryAfter);
    await next();
  };
}
__name(rateLimit, "rateLimit");
var clientIp = /* @__PURE__ */ __name((c) => c.req.header("cf-connecting-ip") ?? "unknown", "clientIp");

// src/email/send.ts
async function sendEmail(env, msg, fetchImpl = fetch) {
  if (!env.RESEND_API_KEY) return { sent: false, skipped: true };
  try {
    const res = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { "authorization": `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [msg.to],
        subject: msg.subject,
        html: msg.html,
        ...msg.text ? { text: msg.text } : {}
      })
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return { sent: false, error: `resend ${res.status}: ${body.slice(0, 200)}` };
    }
    const data = await res.json().catch(() => ({}));
    return { sent: true, id: data.id };
  } catch (e) {
    return { sent: false, error: e instanceof Error ? e.message : "email error" };
  }
}
__name(sendEmail, "sendEmail");

// src/email/templates.ts
function inviteEmail(opts) {
  const subject = `You've been invited to ${opts.accountName} on PUSH Marketing System`;
  const html2 = wrap(`
    <h1 style="margin:0 0 12px">You're invited</h1>
    <p>You've been added as <b>${escapeHtml(opts.role)}</b> to <b>${escapeHtml(opts.accountName)}</b> on PUSH Marketing System.</p>
    <p>Set your password and join:</p>
    <p><a href="${opts.inviteUrl}" style="display:inline-block;background:#E0703C;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Accept invite</a></p>
    <p style="color:#667">This link works once and expires in 7 days.</p>
  `);
  const text = `You've been invited to ${opts.accountName} as ${opts.role}. Accept: ${opts.inviteUrl} (works once, expires in 7 days).`;
  return { subject, html: html2, text };
}
__name(inviteEmail, "inviteEmail");
function welcomeEmail(opts) {
  const subject = `Welcome to PUSH Marketing System`;
  const html2 = wrap(`
    <h1 style="margin:0 0 12px">Welcome, ${escapeHtml(opts.accountName)}</h1>
    <p>Your marketing department is ready. Teach it your brand (or import from your website), and it will write, publish, and prove the ROI.</p>
    <p><a href="${opts.appUrl}" style="display:inline-block;background:#1B2A44;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Open your studio</a></p>
  `);
  const text = `Welcome to PUSH Marketing System. Open your studio: ${opts.appUrl}`;
  return { subject, html: html2, text };
}
__name(welcomeEmail, "welcomeEmail");
function passwordResetEmail(opts) {
  const mins = Math.max(1, Math.round(Number(opts.expiresMinutes) || 0));
  const subject = `Reset your PUSH Marketing System password`;
  const html2 = wrap(`
    <h1 style="margin:0 0 12px">Reset your password</h1>
    <p>Someone asked for a password reset on your PUSH Marketing System account. If that was you, set a new password here:</p>
    <p><a href="${opts.resetUrl}" style="display:inline-block;background:#1B2A44;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Set a new password</a></p>
    <p style="color:#667">This link works once and expires in ${mins} minutes.</p>
    <p style="color:#667">If you didn't ask for this, ignore this email \u2014 nothing has changed, and your password stays exactly as it is.</p>
  `);
  const text = `Reset your PUSH Marketing System password: ${opts.resetUrl}

This link works once and expires in ${mins} minutes.

If you didn't ask for this, ignore this email \u2014 nothing has changed and your password stays exactly as it is.`;
  return { subject, html: html2, text };
}
__name(passwordResetEmail, "passwordResetEmail");
function rejectionEmail(opts) {
  const subject = `Your ${opts.platform} post was rejected`;
  const note = opts.note ? `<p style="background:#faf0f1;border-left:3px solid #A6404E;border-radius:0 10px 10px 0;padding:12px 14px;margin:0 0 16px;white-space:pre-wrap">${escapeHtml(opts.note)}</p>` : `<p style="color:#667">No note was left with the rejection.</p>`;
  const html2 = wrap(`
    <h1 style="margin:0 0 12px">Your ${escapeHtml(opts.platform)} post was rejected</h1>
    <p>A reviewer sent this one back. Here's what they said:</p>
    ${note}
    <p>Edit it and submit it again whenever you're ready.</p>
    <p><a href="${opts.appUrl}" style="display:inline-block;background:#1B2A44;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Open the post</a></p>
  `);
  const text = `Your ${opts.platform} post was rejected.${opts.note ? ` Note: ${opts.note}` : ""} Edit and resubmit: ${opts.appUrl}`;
  return { subject, html: html2, text };
}
__name(rejectionEmail, "rejectionEmail");
function approvalEmail(opts) {
  const subject = `Your ${opts.platform} post was approved`;
  const note = opts.note ? `<p style="background:#f1f7f2;border-left:3px solid #2e7d32;border-radius:0 10px 10px 0;padding:12px 14px;margin:0 0 16px;white-space:pre-wrap">${escapeHtml(opts.note)}</p>` : "";
  const html2 = wrap(`
    <h1 style="margin:0 0 12px">Your ${escapeHtml(opts.platform)} post was approved</h1>
    <p>It's cleared review and is ready to go out.</p>
    ${note}
    <p><a href="${opts.appUrl}" style="display:inline-block;background:#E0703C;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Open the post</a></p>
  `);
  const text = `Your ${opts.platform} post was approved.${opts.note ? ` Note: ${opts.note}` : ""} ${opts.appUrl}`;
  return { subject, html: html2, text };
}
__name(approvalEmail, "approvalEmail");
function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
__name(escapeHtml, "escapeHtml");
function wrap(inner) {
  return `<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f1729">
    <div style="background:#1B2A44;color:#fff;padding:16px 20px;border-radius:0 0 14px 14px;font-weight:700">PUSH Marketing System</div>
    <div style="padding:20px">${inner}</div>
    <div style="padding:12px 20px;color:#889;font-size:12px">PUSH Marketing System \u2014 a PUSH company.</div>
  </div>`;
}
__name(wrap, "wrap");

// src/db/audit.ts
var DEFAULT_LIMIT = 100;
var MAX_LIMIT = 500;
function safeJsonStringify(meta2) {
  if (meta2 === null || meta2 === void 0) return null;
  try {
    return JSON.stringify(meta2) ?? null;
  } catch {
    return null;
  }
}
__name(safeJsonStringify, "safeJsonStringify");
function parseMeta(raw2) {
  if (!raw2) return null;
  try {
    const parsed = JSON.parse(raw2);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
__name(parseMeta, "parseMeta");
async function recordAudit(db, entry) {
  try {
    await db.prepare(
      "INSERT INTO audit_log (id,account_id,actor_user_id,actor_email,actor_role,action,entity_type,entity_id,summary,meta,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)"
    ).bind(
      crypto.randomUUID(),
      entry.account_id,
      entry.actor_user_id ?? null,
      entry.actor_email ?? null,
      entry.actor_role ?? null,
      entry.action,
      entry.entity_type,
      entry.entity_id ?? null,
      entry.summary ?? null,
      safeJsonStringify(entry.meta),
      Date.now()
    ).run();
  } catch {
  }
}
__name(recordAudit, "recordAudit");
async function listAudit(db, accountId, opts = {}) {
  const where = ["account_id = ?"];
  const vals = [accountId];
  if (opts.entityType !== void 0) {
    where.push("entity_type = ?");
    vals.push(opts.entityType);
  }
  if (opts.entityId !== void 0) {
    where.push("entity_id = ?");
    vals.push(opts.entityId);
  }
  if (opts.action !== void 0) {
    where.push("action = ?");
    vals.push(opts.action);
  }
  if (opts.actorUserId !== void 0) {
    where.push("actor_user_id = ?");
    vals.push(opts.actorUserId);
  }
  if (opts.actor === "system") {
    where.push("actor_user_id IS NULL");
  } else if (opts.actor === "human") {
    where.push("actor_user_id IS NOT NULL");
  }
  if (opts.since !== void 0 && Number.isFinite(Number(opts.since))) {
    where.push("created_at >= ?");
    vals.push(Math.trunc(Number(opts.since)));
  }
  const requested = Math.trunc(Number(opts.limit));
  const limit = Number.isFinite(requested) && requested > 0 ? Math.min(requested, MAX_LIMIT) : DEFAULT_LIMIT;
  vals.push(limit);
  const { results } = await db.prepare(
    `SELECT * FROM audit_log WHERE ${where.join(" AND ")} ORDER BY created_at DESC, seq DESC LIMIT ?`
  ).bind(...vals).all();
  return results.map((r) => ({ ...r, meta: parseMeta(r.meta) }));
}
__name(listAudit, "listAudit");

// src/db/audit-actor.ts
var SYSTEM_ACTOR_EMAIL = "system@cron";
var SYSTEM_ACTOR_ROLE = "system";
async function resolveActor(db, userId) {
  const user = await findUserById(db, userId).catch(() => null);
  return { actor_user_id: userId, actor_email: user?.email ?? null, actor_role: user?.role ?? null };
}
__name(resolveActor, "resolveActor");
async function auditAsUser(db, accountId, userId, entry) {
  await recordAudit(db, { ...entry, account_id: accountId, ...await resolveActor(db, userId) });
}
__name(auditAsUser, "auditAsUser");
async function auditAsSystem(db, accountId, entry) {
  await recordAudit(db, {
    ...entry,
    account_id: accountId,
    actor_user_id: null,
    actor_email: SYSTEM_ACTOR_EMAIL,
    actor_role: SYSTEM_ACTOR_ROLE
  });
}
__name(auditAsSystem, "auditAsSystem");

// src/routes/auth.ts
var authRoutes = new Hono2();
var DUMMY_HASH2 = "pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
function setSid(c, sid) {
  setCookie(c, "sid", sid, { httpOnly: true, secure: true, sameSite: "Lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
}
__name(setSid, "setSid");
authRoutes.post("/signup", rateLimit({ limit: 10, windowSec: 3600, keyFn: /* @__PURE__ */ __name((c) => `signup:${clientIp(c)}`, "keyFn") }), async (c) => {
  const { accountName, email, password } = await c.req.json();
  if (!accountName || !email || !password || password.length < MIN_PASSWORD_LENGTH)
    return c.json({ error: "invalid input" }, 400);
  if (await findUserByEmail(c.env.DB, email)) return c.json({ error: "email taken" }, 409);
  const hash = await hashPassword(password);
  const { user, account } = await createAccountWithUser(c.env.DB, accountName, email, hash);
  const sid = await createSession(c.env.DB, user.id, account.id);
  setSid(c, sid);
  const appUrl = new URL(c.req.url).origin + "/app";
  const tpl = welcomeEmail({ accountName, appUrl });
  await sendEmail(c.env, { to: email, subject: tpl.subject, html: tpl.html, text: tpl.text });
  return c.json({ ok: true });
});
authRoutes.post("/login", rateLimit({ limit: 20, windowSec: 900, keyFn: /* @__PURE__ */ __name((c) => `login:${clientIp(c)}`, "keyFn") }), async (c) => {
  const { email, password } = await c.req.json();
  const user = await findUserByEmail(c.env.DB, email);
  const hash = user?.password_hash ?? DUMMY_HASH2;
  const ok = await verifyPassword(password, hash);
  if (!user || !ok) return c.json({ error: "invalid credentials" }, 401);
  const sid = await createSession(c.env.DB, user.id, user.account_id);
  setSid(c, sid);
  return c.json({ ok: true });
});
authRoutes.post("/accept-invite", rateLimit({ limit: 20, windowSec: 900, keyFn: /* @__PURE__ */ __name((c) => `accept:${clientIp(c)}`, "keyFn") }), async (c) => {
  const { token, password } = await c.req.json();
  if (typeof token !== "string" || !token) return c.json({ error: "invalid token" }, 400);
  const raw2 = await c.env.RL.get("invite:" + token);
  if (!raw2) return c.json({ error: "invalid or expired invite" }, 400);
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) return c.json({ error: "invalid input" }, 400);
  const { userId, accountId } = JSON.parse(raw2);
  const hash = await hashPassword(password);
  const res = await c.env.DB.prepare("UPDATE users SET password_hash = ? WHERE id = ? AND account_id = ?").bind(hash, userId, accountId).run();
  if (res.meta.changes !== 1) {
    await c.env.RL.delete("invite:" + token);
    return c.json({ error: "invite no longer valid" }, 400);
  }
  await c.env.RL.delete("invite:" + token);
  const sid = await createSession(c.env.DB, userId, accountId);
  setSid(c, sid);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "user.joined",
    entity_type: "user",
    entity_id: userId,
    summary: "Accepted an invite and joined the account"
  });
  return c.json({ ok: true });
});
var BAD_TOKEN = { error: "invalid or expired reset link" };
var RESET_IP_LIMIT = 5;
var RESET_EMAIL_LIMIT = 3;
var RESET_WINDOW_SEC = 3600;
async function deliverReset(env, opts) {
  try {
    const row = await getReset(env.DB, opts.selector);
    if (!row) return;
    const tpl = passwordResetEmail({ resetUrl: opts.resetUrl, expiresMinutes: RESET_TTL_MINUTES });
    const sent = await sendEmail(env, { to: opts.email, subject: tpl.subject, html: tpl.html, text: tpl.text });
    await auditAsUser(env.DB, row.account_id, row.user_id, {
      action: "user.password_reset_requested",
      entity_type: "user",
      entity_id: row.user_id,
      summary: "Requested a password reset link",
      meta: { emailed: sent.sent }
    });
  } catch {
  }
}
__name(deliverReset, "deliverReset");
authRoutes.post(
  "/forgot-password",
  rateLimit({ limit: RESET_IP_LIMIT, windowSec: RESET_WINDOW_SEC, keyFn: /* @__PURE__ */ __name((c) => `pwreset-ip:${clientIp(c)}`, "keyFn") }),
  async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const raw2 = body.email;
    const email = typeof raw2 === "string" ? raw2.trim() : "";
    if (!email || email.length > 320) return c.json({ error: "invalid input" }, 400);
    const emailKey = `pwreset-em:${await sha256Hex(email.toLowerCase())}`;
    const perEmail = await checkRate(c.env.RL, emailKey, RESET_EMAIL_LIMIT, RESET_WINDOW_SEC);
    if (!perEmail.ok) return rateLimited(c, perEmail.retryAfter);
    const minted = await mintResetToken();
    const created = await createResetForEmail(c.env.DB, {
      selector: minted.selector,
      tokenHash: minted.hash,
      email,
      now: Date.now(),
      ttlMs: RESET_TTL_MS
    });
    if (created) {
      const resetUrl = `${new URL(c.req.url).origin}/reset?token=${minted.token}`;
      const work = deliverReset(c.env, { email, selector: minted.selector, resetUrl });
      try {
        c.executionCtx.waitUntil(work);
      } catch {
        await work;
      }
    }
    return c.json({ ok: true });
  }
);
authRoutes.post(
  "/reset-password",
  rateLimit({ limit: 20, windowSec: 900, keyFn: /* @__PURE__ */ __name((c) => `pwreset-set:${clientIp(c)}`, "keyFn") }),
  async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const { token, password } = body;
    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH)
      return c.json({ error: "invalid input" }, 400);
    const parsed = parseResetToken(token);
    if (!parsed) return c.json(BAD_TOKEN, 400);
    const row = await getReset(c.env.DB, parsed.selector);
    const matches = await resetTokenMatches(parsed.token, row?.token_hash ?? null);
    if (!row || !matches) return c.json(BAD_TOKEN, 400);
    if (!await consumeReset(c.env.DB, row.id, Date.now())) return c.json(BAD_TOKEN, 400);
    const hash = await hashPassword(password);
    const [pw] = await c.env.DB.batch([
      c.env.DB.prepare("UPDATE users SET password_hash = ? WHERE id = ? AND account_id = ?").bind(hash, row.user_id, row.account_id),
      // EVERY session, including any an intruder is holding. See deleteUserSessionsStmt —
      // in this batch, so the password change and the logout land together or not at all.
      deleteUserSessionsStmt(c.env.DB, row.user_id),
      // The spent link is erased, not just flagged — see deleteUserResetsStmt.
      deleteUserResetsStmt(c.env.DB, row.user_id)
    ]);
    if ((pw.meta?.changes ?? 0) !== 1) return c.json(BAD_TOKEN, 400);
    const sid = await createSession(c.env.DB, row.user_id, row.account_id);
    setSid(c, sid);
    await auditAsUser(c.env.DB, row.account_id, row.user_id, {
      action: "user.password_reset",
      entity_type: "user",
      entity_id: row.user_id,
      summary: "Reset their password using an emailed link, ending all other sessions"
    });
    return c.json({ ok: true });
  }
);
authRoutes.post("/logout", async (c) => {
  const sid = getCookie(c, "sid");
  if (sid) await destroySession(c.env.DB, sid);
  deleteCookie(c, "sid", { path: "/" });
  return c.json({ ok: true });
});

// src/auth/roles.ts
var ROLES = ["viewer", "editor", "approver", "admin", "owner"];
function rank(role) {
  const i = ROLES.indexOf(role);
  return i === -1 ? -1 : i;
}
__name(rank, "rank");
function atLeast(role, min) {
  return rank(role) >= rank(min);
}
__name(atLeast, "atLeast");
function requireRole(min) {
  return async (c, next) => {
    const user = await findUserById(c.env.DB, c.get("userId"));
    if (!user) return c.json({ error: "unauthorized" }, 401);
    if (!atLeast(user.role, min)) return c.json({ error: "insufficient role" }, 403);
    c.set("role", user.role);
    await next();
  };
}
__name(requireRole, "requireRole");

// src/approval/policy.ts
var MAX_APPROVALS_REQUIRED = 2;
var DEFAULT_POLICY = { approvals_required: 1, allow_self_approve: true };
function normalizePolicy(raw2) {
  const n = raw2?.approvals_required;
  const required = typeof n === "number" && Number.isFinite(n) ? Math.min(Math.max(Math.floor(n), 1), MAX_APPROVALS_REQUIRED) : DEFAULT_POLICY.approvals_required;
  return {
    approvals_required: required,
    allow_self_approve: raw2?.allow_self_approve === void 0 ? DEFAULT_POLICY.allow_self_approve : !!raw2.allow_self_approve
  };
}
__name(normalizePolicy, "normalizePolicy");
function countApprovals(casts) {
  const users = /* @__PURE__ */ new Set();
  for (const c of casts) if (c.decision === "approved" && c.user_id) users.add(c.user_id);
  return users.size;
}
__name(countApprovals, "countApprovals");
function hasApproved(casts, userId) {
  return casts.some((c) => c.decision === "approved" && c.user_id === userId);
}
__name(hasApproved, "hasApproved");
function approvalProgress(casts, policy) {
  const p = normalizePolicy(policy);
  const approvers = [];
  for (const c of casts) {
    if (c.decision === "approved" && c.user_id && !approvers.includes(c.user_id)) approvers.push(c.user_id);
  }
  const have = approvers.length;
  return {
    have,
    need: p.approvals_required,
    remaining: Math.max(0, p.approvals_required - have),
    approvers,
    complete: have >= p.approvals_required
  };
}
__name(approvalProgress, "approvalProgress");
function evaluateCast(input2) {
  const policy = normalizePolicy(input2.policy);
  const { post, actorUserId, casts, decision } = input2;
  const noun = input2.entity === "budget" ? "budget" : "post";
  if (decision === "rejected") return { allowed: true, decision: "rejected", effect: "reject" };
  if (!policy.allow_self_approve && post.submitted_by && post.submitted_by === actorUserId) {
    return {
      allowed: false,
      reason: "self_approval",
      message: `you cannot approve your own ${noun} \u2014 this account requires a different approver`
    };
  }
  if (hasApproved(casts, actorUserId)) {
    return {
      allowed: false,
      reason: "already_approved",
      message: `you have already approved this ${noun} \u2014 it needs a different approver`
    };
  }
  const have = countApprovals(casts) + 1;
  const need = policy.approvals_required;
  return {
    allowed: true,
    decision: "approved",
    effect: have >= need ? "complete" : "partial",
    have,
    need,
    remaining: Math.max(0, need - have)
  };
}
__name(evaluateCast, "evaluateCast");

// src/approval/budget.ts
var MAX_BUDGET_CENTS = 1e12;
function normalizeCents(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return n === Infinity ? MAX_BUDGET_CENTS : 0;
  const t = Math.trunc(n);
  if (t <= 0) return 0;
  return Math.min(t, MAX_BUDGET_CENTS);
}
__name(normalizeCents, "normalizeCents");
function isCentsInput(v) {
  return typeof v === "number" && Number.isSafeInteger(v) && v >= 0 && v <= MAX_BUDGET_CENTS;
}
__name(isCentsInput, "isCentsInput");
function evaluateBudgetChange(input2) {
  const from = normalizeCents(input2.current);
  const amount = normalizeCents(input2.requested);
  const threshold = normalizeCents(input2.threshold);
  if (amount === from) return { effect: "none", amount, from };
  if (amount < from) return { effect: "apply", amount, from };
  if (threshold <= 0) return { effect: "apply", amount, from };
  return { effect: amount > threshold ? "review" : "apply", amount, from };
}
__name(evaluateBudgetChange, "evaluateBudgetChange");
function formatCents(cents) {
  const n = normalizeCents(cents);
  return "$" + (n / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
__name(formatCents, "formatCents");

// src/db/settings.ts
var DEFAULT_BRAND_NAME = "PUSH Marketing System";
var DEFAULT_ACCENT = "#1B2A44";
async function getSettings(db, accountId) {
  const row = await db.prepare("SELECT * FROM settings WHERE account_id = ?").bind(accountId).first();
  const policy = normalizePolicy({
    approvals_required: row?.approvals_required ?? void 0,
    allow_self_approve: row ? row.allow_self_approve !== 0 : void 0
  });
  return {
    account_id: accountId,
    social_requires_approval: row ? row.social_requires_approval === 1 : true,
    approvals_required: policy.approvals_required,
    allow_self_approve: policy.allow_self_approve,
    // A MISSING OR CORRUPT VALUE MUST READ AS 0, i.e. as "budget approval off" — the
    // same direction every other default here degrades in, and the one that cannot
    // freeze an account's campaigns because of a bad row.
    budget_approval_cents: normalizeCents(row?.budget_approval_cents ?? 0),
    active_brand_id: row?.active_brand_id ?? null,
    wl_brand_name: row?.wl_brand_name ?? null,
    wl_accent: row?.wl_accent ?? null,
    wl_logo_key: row?.wl_logo_key ?? null
  };
}
__name(getSettings, "getSettings");
async function setWhiteLabel(db, accountId, fields) {
  const sets = [];
  const binds = [];
  if ("brand_name" in fields) {
    sets.push("wl_brand_name = ?");
    binds.push(fields.brand_name ?? null);
  }
  if ("accent" in fields) {
    sets.push("wl_accent = ?");
    binds.push(fields.accent ?? null);
  }
  if ("logo_key" in fields) {
    sets.push("wl_logo_key = ?");
    binds.push(fields.logo_key ?? null);
  }
  if (!sets.length) return;
  binds.push(accountId);
  await db.prepare(`UPDATE settings SET ${sets.join(", ")} WHERE account_id = ?`).bind(...binds).run();
}
__name(setWhiteLabel, "setWhiteLabel");
async function getBranding(db, accountId) {
  const s = await getSettings(db, accountId);
  const name = s.wl_brand_name && s.wl_brand_name.trim() ? s.wl_brand_name.trim() : DEFAULT_BRAND_NAME;
  const accent = s.wl_accent && /^#[0-9a-fA-F]{6}$/.test(s.wl_accent) ? s.wl_accent : DEFAULT_ACCENT;
  const logoUrl = s.wl_logo_key ? "/wl-logo/" + accountId : null;
  const whiteLabeled = !!(s.wl_brand_name && s.wl_brand_name.trim());
  return { name, accent, logoUrl, whiteLabeled };
}
__name(getBranding, "getBranding");
async function getWhiteLabelLogoKey(db, accountId) {
  const r = await db.prepare("SELECT wl_logo_key FROM settings WHERE account_id = ?").bind(accountId).first();
  return r?.wl_logo_key ?? null;
}
__name(getWhiteLabelLogoKey, "getWhiteLabelLogoKey");
async function getApprovalPolicy(db, accountId) {
  const s = await getSettings(db, accountId);
  return normalizePolicy({ approvals_required: s.approvals_required, allow_self_approve: s.allow_self_approve });
}
__name(getApprovalPolicy, "getApprovalPolicy");
async function setApprovalPolicy(db, accountId, fields) {
  const sets = [];
  const binds = [];
  if (fields.approvals_required !== void 0) {
    sets.push("approvals_required = ?");
    binds.push(normalizePolicy({ approvals_required: fields.approvals_required }).approvals_required);
  }
  if (fields.allow_self_approve !== void 0) {
    sets.push("allow_self_approve = ?");
    binds.push(fields.allow_self_approve ? 1 : 0);
  }
  if (!sets.length) return;
  binds.push(accountId);
  await db.prepare(`UPDATE settings SET ${sets.join(", ")} WHERE account_id = ?`).bind(...binds).run();
}
__name(setApprovalPolicy, "setApprovalPolicy");
async function getBudgetThreshold(db, accountId) {
  return (await getSettings(db, accountId)).budget_approval_cents;
}
__name(getBudgetThreshold, "getBudgetThreshold");
async function setBudgetThreshold(db, accountId, cents) {
  await db.prepare("UPDATE settings SET budget_approval_cents = ? WHERE account_id = ?").bind(normalizeCents(cents), accountId).run();
}
__name(setBudgetThreshold, "setBudgetThreshold");
async function setSocialApproval(db, accountId, required) {
  await db.prepare("UPDATE settings SET social_requires_approval = ? WHERE account_id = ?").bind(required ? 1 : 0, accountId).run();
}
__name(setSocialApproval, "setSocialApproval");
async function setActiveBrand(db, accountId, brandId) {
  await db.prepare("UPDATE settings SET active_brand_id = ? WHERE account_id = ?").bind(brandId, accountId).run();
}
__name(setActiveBrand, "setActiveBrand");
async function setDashboardToken(db, accountId, token) {
  await db.prepare("UPDATE settings SET dashboard_token = ? WHERE account_id = ?").bind(token, accountId).run();
}
__name(setDashboardToken, "setDashboardToken");
async function getDashboardToken(db, accountId) {
  const r = await db.prepare("SELECT dashboard_token FROM settings WHERE account_id = ?").bind(accountId).first();
  return r?.dashboard_token ?? null;
}
__name(getDashboardToken, "getDashboardToken");
async function getAccountByDashboardToken(db, token) {
  if (!token) return null;
  const r = await db.prepare("SELECT account_id FROM settings WHERE dashboard_token = ?").bind(token).first();
  return r?.account_id ?? null;
}
__name(getAccountByDashboardToken, "getAccountByDashboardToken");

// src/db/brands.ts
var FACT_KINDS = ["voice", "audience", "offer", "do", "dont", "sample"];
async function createBrand(db, accountId, name) {
  const brand = { id: crypto.randomUUID(), account_id: accountId, name, created_at: Date.now() };
  await db.prepare("INSERT INTO brands (id,account_id,name,created_at) VALUES (?,?,?,?)").bind(brand.id, brand.account_id, brand.name, brand.created_at).run();
  return brand;
}
__name(createBrand, "createBrand");
async function getBrandForAccount(db, accountId, brandId) {
  return await db.prepare("SELECT * FROM brands WHERE id = ? AND account_id = ?").bind(brandId, accountId).first();
}
__name(getBrandForAccount, "getBrandForAccount");
async function listBrands(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM brands WHERE account_id = ? ORDER BY created_at").bind(accountId).all();
  return results;
}
__name(listBrands, "listBrands");
async function renameBrand(db, accountId, brandId, name) {
  await db.prepare("UPDATE brands SET name = ? WHERE id = ? AND account_id = ?").bind(name, brandId, accountId).run();
}
__name(renameBrand, "renameBrand");
async function addFact(db, accountId, brandId, kind, content) {
  const id = crypto.randomUUID();
  await db.prepare("INSERT INTO brand_facts (id,brand_id,account_id,kind,content,created_at) VALUES (?,?,?,?,?,?)").bind(id, brandId, accountId, kind, content, Date.now()).run();
  return id;
}
__name(addFact, "addFact");
async function listFacts(db, accountId, brandId) {
  const { results } = await db.prepare("SELECT * FROM brand_facts WHERE account_id = ? AND brand_id = ? ORDER BY created_at").bind(accountId, brandId).all();
  return results;
}
__name(listFacts, "listFacts");
async function getFact(db, accountId, factId) {
  return await db.prepare("SELECT * FROM brand_facts WHERE id = ? AND account_id = ?").bind(factId, accountId).first();
}
__name(getFact, "getFact");
async function updateFact(db, accountId, factId, content) {
  await db.prepare("UPDATE brand_facts SET content = ? WHERE id = ? AND account_id = ?").bind(content, factId, accountId).run();
}
__name(updateFact, "updateFact");
async function deleteFact(db, accountId, factId) {
  await db.prepare("DELETE FROM brand_facts WHERE id = ? AND account_id = ?").bind(factId, accountId).run();
}
__name(deleteFact, "deleteFact");
async function listBrandImageKeys(db, accountId, brandId, limit = 1e4) {
  const { results } = await db.prepare(
    "SELECT image_key FROM posts WHERE account_id = ? AND brand_id = ? AND image_key IS NOT NULL LIMIT ?"
  ).bind(accountId, brandId, limit).all();
  return results.map((r) => r.image_key);
}
__name(listBrandImageKeys, "listBrandImageKeys");
async function deleteBrandCascade(db, accountId, brandId) {
  await db.batch([
    db.prepare("DELETE FROM metrics WHERE account_id = ? AND post_id IN (SELECT id FROM posts WHERE brand_id = ? AND account_id = ?)").bind(accountId, brandId, accountId),
    db.prepare("DELETE FROM corrections WHERE account_id = ? AND brand_id = ?").bind(accountId, brandId),
    db.prepare("DELETE FROM posts WHERE account_id = ? AND brand_id = ?").bind(accountId, brandId),
    db.prepare("DELETE FROM brand_facts WHERE account_id = ? AND brand_id = ?").bind(accountId, brandId),
    db.prepare("DELETE FROM brands WHERE account_id = ? AND id = ?").bind(accountId, brandId)
  ]);
}
__name(deleteBrandCascade, "deleteBrandCascade");
async function resolveActiveBrand(db, accountId) {
  const s = await getSettings(db, accountId);
  if (s.active_brand_id) {
    const b = await getBrandForAccount(db, accountId, s.active_brand_id);
    if (b) return b;
  }
  return await db.prepare("SELECT * FROM brands WHERE account_id = ? ORDER BY created_at DESC LIMIT 1").bind(accountId).first();
}
__name(resolveActiveBrand, "resolveActiveBrand");

// src/db/media.ts
var MEDIA_DELETE_BATCH = 1e3;
var MEDIA_LIST_PAGE = 1e3;
var MEDIA_SWEEP_MAX_OBJECTS = 1e4;
function accountMediaPrefix(accountId) {
  return accountId + "/";
}
__name(accountMediaPrefix, "accountMediaPrefix");
function ownsMediaKey(accountId, key) {
  if (!accountId || !key) return false;
  return key.startsWith(accountMediaPrefix(accountId)) || key === `wl/${accountId}.png`;
}
__name(ownsMediaKey, "ownsMediaKey");
async function sweepAccountMedia(bucket, accountId, opts = {}) {
  if (!accountId) throw new Error("sweepAccountMedia: accountId required");
  const pageSize = opts.pageSize ?? MEDIA_LIST_PAGE;
  const batchSize = opts.batchSize ?? MEDIA_DELETE_BATCH;
  const maxObjects = opts.maxObjects ?? MEDIA_SWEEP_MAX_OBJECTS;
  const prefix = accountMediaPrefix(accountId);
  let deleted = 0;
  let cursor;
  for (; ; ) {
    const page = await bucket.list({ prefix, cursor, limit: pageSize });
    for (let i = 0; i < page.objects.length; i += batchSize) {
      const slice = page.objects.slice(i, i + batchSize).map((o) => o.key);
      await bucket.delete(slice);
      deleted += slice.length;
    }
    if (!page.truncated) return { deleted, complete: true };
    cursor = page.cursor;
    if (deleted >= maxObjects) return { deleted, complete: false };
  }
}
__name(sweepAccountMedia, "sweepAccountMedia");
async function deleteMediaKeys(bucket, accountId, keys, batchSize = MEDIA_DELETE_BATCH) {
  const owned = [...new Set(keys.filter((k) => ownsMediaKey(accountId, k)))];
  for (let i = 0; i < owned.length; i += batchSize) {
    await bucket.delete(owned.slice(i, i + batchSize));
  }
  return owned.length;
}
__name(deleteMediaKeys, "deleteMediaKeys");

// src/brain/importer.ts
async function importBrandFromUrl(url, model, fetchImpl = fetch) {
  const clean = validateUrl(url);
  const res = await fetchImpl(clean, { headers: { "user-agent": "PUSH-Marketing-System-Bot/1.0" }, redirect: "manual" });
  if (res.status >= 300 && res.status < 400) throw new Error("redirects not allowed");
  if (!res.ok) throw new Error("fetch failed");
  const html2 = await res.text();
  const text = htmlToText(html2).slice(0, 6e3);
  const system = `You extract a brand profile from website text. Output ONLY a JSON object with keys: name (string), voice (string describing tone), audience (string), offers (array of short strings), donts (array of short strings the brand should avoid). No commentary.`;
  const user = `Website text:
${text}

Return the JSON brand profile now.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject(raw2);
  if (!obj) throw new Error("could not parse brand profile");
  return sanitizeProposal(obj);
}
__name(importBrandFromUrl, "importBrandFromUrl");
function validateUrl(url) {
  let u;
  try {
    u = new URL(url.trim());
  } catch {
    throw new Error("invalid url");
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("url must be http(s)");
  if (u.username || u.password) throw new Error("credentials not allowed in url");
  let host = u.hostname.toLowerCase();
  if (host.endsWith(".")) host = host.slice(0, -1);
  const bare = host.replace(/^\[/, "").replace(/\]$/, "");
  if (host === "localhost" || host.endsWith(".localhost") || bare === "::1" || bare === "0.0.0.0" || bare === "0000:0000:0000:0000:0000:0000:0000:0001" || /^127\./.test(bare) || /^10\./.test(bare) || /^192\.168\./.test(bare) || /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(bare) || /^169\.254\./.test(bare) || /^fe80:/i.test(bare) || /^fc/i.test(bare) || /^fd/i.test(bare)) throw new Error("url host not allowed");
  return u.toString();
}
__name(validateUrl, "validateUrl");
function htmlToText(html2) {
  return html2.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/\s+/g, " ").trim();
}
__name(htmlToText, "htmlToText");
function extractJsonObject(text) {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}
__name(extractJsonObject, "extractJsonObject");
function sanitizeProposal(o) {
  const str = /* @__PURE__ */ __name((v) => typeof v === "string" ? v.slice(0, 500) : void 0, "str");
  const arr = /* @__PURE__ */ __name((v) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 8).map((x) => x.slice(0, 200)) : void 0, "arr");
  return { name: str(o.name), voice: str(o.voice), audience: str(o.audience), offers: arr(o.offers), donts: arr(o.donts) };
}
__name(sanitizeProposal, "sanitizeProposal");

// src/ai/claude.ts
async function callClaude(p) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": p.apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json"
    },
    body: JSON.stringify({
      model: p.model,
      max_tokens: p.maxTokens ?? 2e3,
      system: p.system,
      messages: [{ role: "user", content: p.user }]
    })
  });
  if (!res.ok) throw new Error(`Claude API ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.content.filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
}
__name(callClaude, "callClaude");

// src/ai/workersai.ts
async function callWorkersAI(ai, model, system, user) {
  const res = await ai.run(model, {
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    max_tokens: 1024
  });
  const out = res?.response;
  if (typeof out === "string") return out;
  if (out === void 0 || out === null) return "";
  return JSON.stringify(out);
}
__name(callWorkersAI, "callWorkersAI");

// src/ai/model.ts
function makeModelFn(env) {
  if (env.ANTHROPIC_API_KEY && env.ANTHROPIC_API_KEY.length > 0) {
    return (system, user) => callClaude({ apiKey: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL, system, user });
  }
  return (system, user) => callWorkersAI(env.AI, env.WORKERS_AI_MODEL, system, user);
}
__name(makeModelFn, "makeModelFn");

// src/billing/plans.ts
var PLANS = {
  free: { key: "free", name: "Free", priceLabel: "$0", limits: { brands: 1, generationsPerMonth: 30, members: 1, connections: 1 } },
  starter: { key: "starter", name: "Starter", priceLabel: "$29/mo", limits: { brands: 3, generationsPerMonth: 300, members: 3, connections: 3 } },
  pro: { key: "pro", name: "Pro", priceLabel: "$99/mo", limits: { brands: -1, generationsPerMonth: 2e3, members: 10, connections: -1 } }
};
function planFor(key) {
  return PLANS[key ?? "free"] ?? PLANS.free;
}
__name(planFor, "planFor");
function withinLimit(used, limit) {
  return limit === -1 || used < limit;
}
__name(withinLimit, "withinLimit");

// src/billing/enforce.ts
async function planLimits(env, accountId) {
  const billing = await getAccountBilling(env.DB, accountId);
  return { plan: planFor(billing.plan), billing };
}
__name(planLimits, "planLimits");

// src/routes/onboarding.ts
var brandRoutes = new Hono2();
brandRoutes.use("*", requireAuth);
brandRoutes.post("/import", requireRole("editor"), rateLimit({ limit: 30, windowSec: 86400, keyFn: /* @__PURE__ */ __name((c) => `import:${c.get("accountId")}`, "keyFn") }), async (c) => {
  const { url } = await c.req.json();
  if (typeof url !== "string" || !url) return c.json({ error: "url required" }, 400);
  try {
    const proposal = await importBrandFromUrl(url, makeModelFn(c.env));
    return c.json({ proposal });
  } catch {
    return c.json({ error: "could not import from that URL \u2014 check it and try again" }, 502);
  }
});
brandRoutes.post("/", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const b = await c.req.json();
  if (!b.name) return c.json({ error: "name required" }, 400);
  const { plan } = await planLimits(c.env, accountId);
  const existing = await listBrands(c.env.DB, accountId);
  if (!withinLimit(existing.length, plan.limits.brands))
    return c.json({ error: "brand limit reached \u2014 upgrade your plan", upgrade: true }, 402);
  const brand = await createBrand(c.env.DB, accountId, b.name);
  const add = /* @__PURE__ */ __name((kind, content) => addFact(c.env.DB, accountId, brand.id, kind, content), "add");
  if (b.voice) await add("voice", b.voice);
  if (b.audience) await add("audience", b.audience);
  for (const o of b.offers ?? []) await add("offer", o);
  for (const d of b.dos ?? []) await add("do", d);
  for (const d of b.donts ?? []) await add("dont", d);
  for (const s of b.samples ?? []) await add("sample", s);
  await setActiveBrand(c.env.DB, accountId, brand.id);
  return c.json({ brandId: brand.id });
});
brandRoutes.get("/", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ brand: null, facts: [] });
  const facts = await listFacts(c.env.DB, accountId, brand.id);
  return c.json({ brand, facts });
});
brandRoutes.get("/list", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  return c.json({ brands: await listBrands(c.env.DB, accountId) });
});
brandRoutes.post("/active", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const { brandId } = await c.req.json();
  if (!brandId) return c.json({ error: "brandId required" }, 400);
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  await setActiveBrand(c.env.DB, accountId, brandId);
  return c.json({ ok: true });
});
brandRoutes.patch("/:brandId", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const brandId = c.req.param("brandId");
  const { name } = await c.req.json();
  if (!name) return c.json({ error: "name required" }, 400);
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  await renameBrand(c.env.DB, accountId, brandId, name);
  return c.json({ ok: true });
});
brandRoutes.delete("/:brandId", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const brandId = c.req.param("brandId");
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  const imageKeys = await listBrandImageKeys(c.env.DB, accountId, brandId);
  const mediaDeleted = await deleteMediaKeys(c.env.MEDIA, accountId, imageKeys);
  await deleteBrandCascade(c.env.DB, accountId, brandId);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "brand.deleted",
    entity_type: "brand",
    entity_id: brandId,
    summary: `Deleted brand "${brand.name}" and all of its data`,
    meta: { name: brand.name, media_deleted: mediaDeleted }
  });
  const s = await getSettings(c.env.DB, accountId);
  if (s.active_brand_id === brandId) {
    await c.env.DB.prepare("UPDATE settings SET active_brand_id = NULL WHERE account_id = ?").bind(accountId).run();
  }
  return c.json({ ok: true });
});
brandRoutes.post("/:brandId/facts", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const brandId = c.req.param("brandId");
  const { kind, content } = await c.req.json();
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  if (!FACT_KINDS.includes(kind)) return c.json({ error: "invalid kind" }, 400);
  if (typeof content !== "string" || !content) return c.json({ error: "content required" }, 400);
  const id = await addFact(c.env.DB, accountId, brandId, kind, content);
  return c.json({ id });
});
brandRoutes.patch("/facts/:factId", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const factId = c.req.param("factId");
  const { content } = await c.req.json();
  if (typeof content !== "string" || !content) return c.json({ error: "content required" }, 400);
  const fact = await getFact(c.env.DB, accountId, factId);
  if (!fact) return c.json({ error: "not found" }, 404);
  await updateFact(c.env.DB, accountId, factId, content);
  return c.json({ ok: true });
});
brandRoutes.delete("/facts/:factId", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const factId = c.req.param("factId");
  const fact = await getFact(c.env.DB, accountId, factId);
  if (!fact) return c.json({ error: "not found" }, 404);
  await deleteFact(c.env.DB, accountId, factId);
  return c.json({ ok: true });
});

// src/brain/assembler.ts
var LABELS = {
  voice: "VOICE",
  audience: "AUDIENCE",
  offer: "OFFERS",
  do: "DO",
  dont: "DONT",
  sample: "SAMPLE POSTS"
};
var ORDER = ["voice", "audience", "offer", "do", "dont", "sample"];
function assembleBrainContext(brandName, facts) {
  const lines = [`Brand: ${brandName}`, ""];
  for (const kind of ORDER) {
    const items = facts.filter((f) => f.kind === kind);
    if (items.length === 0) continue;
    lines.push(`${LABELS[kind]}:`);
    for (const it of items) lines.push(`- ${it.content}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}
__name(assembleBrainContext, "assembleBrainContext");
function assembleLearnings(corrections, approvedBodies, performers = []) {
  const lines = [];
  const recentCorrections = corrections.slice(-5);
  if (recentCorrections.length > 0) {
    lines.push("STYLE CORRECTIONS (the human rewrote the first into the second \u2014 prefer the second style, avoid the first):");
    for (const c of recentCorrections) {
      lines.push(`- BEFORE: ${truncate(c.before)}`);
      lines.push(`  AFTER: ${truncate(c.after)}`);
    }
    lines.push("");
  }
  const top = performers.slice(0, 5);
  if (top.length > 0) {
    lines.push("PROVEN PERFORMERS (these posts made real money \u2014 study what works and make more like them):");
    for (const p of top) {
      const roi = p.roi_pct == null ? "n/a" : `${Math.round(p.roi_pct)}%`;
      lines.push(`- ($${(p.revenue_cents / 100).toFixed(0)} revenue, ${roi} ROI) ${truncate(p.body)}`);
    }
    lines.push("");
  }
  const winners = approvedBodies.slice(0, 5);
  if (winners.length > 0) {
    lines.push("APPROVED WINNERS (the human approved these \u2014 make new posts in this spirit):");
    for (const w of winners) lines.push(`- ${truncate(w)}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}
__name(assembleLearnings, "assembleLearnings");
function truncate(s, n = 240) {
  return s.length > n ? s.slice(0, n) + "\u2026" : s;
}
__name(truncate, "truncate");

// src/ai/generate.ts
var SYSTEM = `You are an expert social media copywriter. You write posts that strictly match the brand's voice, audience, and rules given to you. Never break a DONT rule. Output ONLY a JSON array of strings, one string per post. No commentary, no preamble, no text after the array.`;
async function generatePosts(input2, claude) {
  const user = [
    input2.brandContext,
    "",
    `Platform: ${input2.platform}`,
    `Goal of this batch: ${input2.goal}`,
    `Write ${input2.count} distinct posts. Return ONLY a JSON array of ${input2.count} strings.`
  ].join("\n");
  const raw2 = await claude(SYSTEM, user);
  const posts = extractPosts(raw2);
  if (!posts || posts.length === 0) throw new Error("Could not parse posts from model output");
  return posts;
}
__name(generatePosts, "generatePosts");
var VARIATION_SYSTEM = `You are an expert social media copywriter. You are given a brand context and ONE post that already works. Write NEW variations that keep what makes the original work (hook, angle, offer) but vary the wording, structure, or angle so they feel fresh \u2014 not copies. Strictly follow the brand's voice and DONT rules. Output ONLY a JSON array of strings, one per variation. No commentary.`;
async function generateVariations(input2, claude) {
  const user = [
    input2.brandContext,
    "",
    `Platform: ${input2.platform}`,
    `The post that works (write ${input2.count} fresh variations of it):`,
    input2.seedBody,
    "",
    `Return ONLY a JSON array of ${input2.count} strings.`
  ].join("\n");
  const raw2 = await claude(VARIATION_SYSTEM, user);
  const posts = extractPosts(raw2);
  if (!posts || posts.length === 0) throw new Error("Could not parse posts from model output");
  return posts;
}
__name(generateVariations, "generateVariations");
function extractPosts(text) {
  return firstBalancedJsonArray(text) ?? markeredListFallback(text);
}
__name(extractPosts, "extractPosts");
function markeredListFallback(text) {
  const posts = [];
  for (const line of text.split("\n")) {
    const m = line.trim().match(/^(?:\d+[.)]|[-*•])\s+(.+)$/);
    if (!m) continue;
    const s = m[1].trim().replace(/^["'`]+/, "").replace(/["'`,]+$/, "").trim();
    if (s.length >= 8) posts.push(s);
  }
  return posts.length > 0 ? posts : null;
}
__name(markeredListFallback, "markeredListFallback");
function firstBalancedJsonArray(text) {
  const start = text.indexOf("[");
  if (start === -1) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) {
        try {
          const a = JSON.parse(text.slice(start, i + 1));
          if (Array.isArray(a) && a.length > 0 && a.every((x) => typeof x === "string")) return a;
        } catch {
        }
        return null;
      }
    }
  }
  return null;
}
__name(firstBalancedJsonArray, "firstBalancedJsonArray");

// src/ai/repurpose.ts
var SYSTEM2 = `You are an expert social copywriter. You are given a brand context and ONE source idea/post. Rewrite it as a single post tailored to the target platform's format, length, and norms (e.g. LinkedIn = professional + a hook + whitespace; TikTok/Instagram = punchy, casual, emoji-light; X = tight and witty). Keep it strictly on-brand and never break a DONT rule. Output ONLY a JSON array with exactly ONE string. No commentary.`;
async function repurpose(input2, claude) {
  const user = [
    input2.brandContext,
    "",
    `Target platform: ${input2.platform}`,
    `Source idea/post to adapt:`,
    input2.source,
    "",
    `Return ONLY a JSON array with ONE tailored post string for ${input2.platform}.`
  ].join("\n");
  const raw2 = await claude(SYSTEM2, user);
  const arr = extractPosts(raw2);
  if (!arr || arr.length === 0) throw new Error("Could not parse repurposed post");
  return arr[0];
}
__name(repurpose, "repurpose");

// src/db/approvals.ts
async function recordApproval(db, accountId, postId, userId, decision, note) {
  const row = {
    id: crypto.randomUUID(),
    account_id: accountId,
    post_id: postId,
    user_id: userId,
    decision,
    note: note ?? null,
    created_at: Date.now()
  };
  await db.prepare(
    "INSERT INTO post_approvals (id,account_id,post_id,user_id,decision,note,created_at) VALUES (?,?,?,?,?,?,?)"
  ).bind(row.id, row.account_id, row.post_id, row.user_id, row.decision, row.note, row.created_at).run();
  return row;
}
__name(recordApproval, "recordApproval");
async function listApprovals(db, accountId, postId) {
  const { results } = await db.prepare(
    "SELECT * FROM post_approvals WHERE account_id = ? AND post_id = ? ORDER BY created_at ASC, rowid ASC"
  ).bind(accountId, postId).all();
  return results;
}
__name(listApprovals, "listApprovals");
async function listApprovalsForPosts(db, accountId, postIds) {
  const out = /* @__PURE__ */ new Map();
  if (postIds.length === 0) return out;
  const unique = [...new Set(postIds)];
  const placeholders = unique.map(() => "?").join(",");
  const { results } = await db.prepare(
    `SELECT * FROM post_approvals WHERE account_id = ? AND post_id IN (${placeholders})
     ORDER BY created_at ASC, rowid ASC`
  ).bind(accountId, ...unique).all();
  for (const row of results) {
    const arr = out.get(row.post_id) ?? [];
    arr.push(row);
    out.set(row.post_id, arr);
  }
  return out;
}
__name(listApprovalsForPosts, "listApprovalsForPosts");
async function clearApprovals(db, accountId, postId) {
  await db.prepare("DELETE FROM post_approvals WHERE account_id = ? AND post_id = ?").bind(accountId, postId).run();
}
__name(clearApprovals, "clearApprovals");

// src/publish/failure.ts
var MAX_PUBLISH_ATTEMPTS = 5;
var BACKOFF_MS = [
  5 * 6e4,
  // after failure 1
  15 * 6e4,
  // after failure 2
  45 * 6e4,
  // after failure 3
  135 * 6e4
  // after failure 4
];
var BACKOFF_MAX_MS = 4 * 60 * 6e4;
function shouldAbandon(attempts) {
  return attempts >= MAX_PUBLISH_ATTEMPTS;
}
__name(shouldAbandon, "shouldAbandon");
function backoffMs(attempts) {
  const idx = Math.max(0, Math.trunc(attempts) - 1);
  return Math.min(BACKOFF_MS[idx] ?? BACKOFF_MS[BACKOFF_MS.length - 1], BACKOFF_MAX_MS);
}
__name(backoffMs, "backoffMs");
var MAX_ERROR_CHARS = 200;
var REDACTED = "[redacted]";
var SCRUBBERS = [
  // Telegram-shaped bot token: numeric id, colon, long opaque tail.
  [/\b\d{5,}:[A-Za-z0-9_-]{20,}\b/g, REDACTED],
  // Any URL: keep the host (genuinely useful for diagnosis, never secret), drop the
  // path and query, which are where keys hide (`?api_key=`, `/bot<token>/`, signed URLs).
  [/\b(https?:\/\/[^\s/"']+)(\/[^\s"']*)?/gi, `$1/${REDACTED}`],
  // Authorization headers, in either spelling.
  [/\b(bearer|basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi, `$1 ${REDACTED}`],
  [/\b(authorization|proxy-authorization)\s*[:=]\s*\S+/gi, `$1: ${REDACTED}`],
  // key=value / "key": "value" for anything that names itself a secret.
  [
    /\b([A-Za-z0-9_-]*(?:token|secret|password|passwd|api[_-]?key|access[_-]?key|credential|signature|auth)[A-Za-z0-9_-]*)\s*["']?\s*[:=]\s*["']?[^\s,;"'&}]+/gi,
    `$1=${REDACTED}`
  ],
  // CATCH-ALL for opaque high-entropy runs that named none of the above: 20+ chars of
  // token alphabet containing BOTH letters and digits. Deliberately last and
  // deliberately blunt — it will occasionally redact a harmless request id, which is a
  // trade we take, because the alternative failure mode is a permanent credential leak
  // into an append-only trail. Ordinary prose ("Unauthorized", "channel not found")
  // has no digits and is untouched.
  [/\b(?=[A-Za-z0-9_-]*[A-Za-z])(?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{20,}\b/g, REDACTED]
];
function scrubSecrets(text) {
  for (const [pattern, replacement] of SCRUBBERS) text = text.replace(pattern, replacement);
  return text;
}
__name(scrubSecrets, "scrubSecrets");
function sanitizeError(raw2) {
  let text = typeof raw2 === "string" ? raw2 : raw2 instanceof Error ? raw2.message : "";
  if (!text || !text.trim()) return "publish failed (no error detail)";
  text = scrubSecrets(text);
  text = text.replace(/[\u0000-\u001F\u007F]+/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return "publish failed (no error detail)";
  return text.length > MAX_ERROR_CHARS ? text.slice(0, MAX_ERROR_CHARS - 1) + "\u2026" : text;
}
__name(sanitizeError, "sanitizeError");

// src/db/posts.ts
async function insertDrafts(db, accountId, brandId, platform, goal, bodies, status = "draft") {
  const now = Date.now();
  const submittedAt = status === "pending_review" ? now : null;
  const stmts = bodies.map(
    (body) => db.prepare("INSERT INTO posts (id,account_id,brand_id,platform,goal,body,status,created_at,submitted_at,submitted_by) VALUES (?,?,?,?,?,?,?,?,?,NULL)").bind(crypto.randomUUID(), accountId, brandId, platform, goal, body, status, now, submittedAt)
  );
  await db.batch(stmts);
}
__name(insertDrafts, "insertDrafts");
async function listPosts(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM posts WHERE account_id = ? ORDER BY created_at DESC").bind(accountId).all();
  return results;
}
__name(listPosts, "listPosts");
async function getPost(db, accountId, postId) {
  return await db.prepare("SELECT * FROM posts WHERE id = ? AND account_id = ?").bind(postId, accountId).first();
}
__name(getPost, "getPost");
async function updateBody(db, accountId, postId, body) {
  await db.prepare("UPDATE posts SET body = ? WHERE id = ? AND account_id = ?").bind(body, postId, accountId).run();
}
__name(updateBody, "updateBody");
async function setImageKey(db, accountId, postId, key) {
  await db.prepare("UPDATE posts SET image_key = ? WHERE id = ? AND account_id = ?").bind(key, postId, accountId).run();
}
__name(setImageKey, "setImageKey");
async function setStatus(db, accountId, postId, status) {
  await db.prepare("UPDATE posts SET status = ? WHERE id = ? AND account_id = ?").bind(status, postId, accountId).run();
}
__name(setStatus, "setStatus");
var SUBMITTABLE_FROM = ["draft", "rejected"];
var REVIEWABLE_FROM = ["pending_review", "draft", "rejected", "approved", "ready"];
function canReview(status) {
  return REVIEWABLE_FROM.includes(status);
}
__name(canReview, "canReview");
async function submitForReview(db, accountId, postId, userId) {
  const placeholders = SUBMITTABLE_FROM.map(() => "?").join(",");
  const res = await db.prepare(
    `UPDATE posts SET status = 'pending_review', submitted_at = ?, submitted_by = ?,
       reviewed_at = NULL, reviewed_by = NULL, review_note = NULL, review_decision = NULL
     WHERE id = ? AND account_id = ? AND status IN (${placeholders})`
  ).bind(Date.now(), userId, postId, accountId, ...SUBMITTABLE_FROM).run();
  if ((res.meta.changes ?? 0) === 0) return false;
  await clearApprovals(db, accountId, postId);
  return true;
}
__name(submitForReview, "submitForReview");
async function holdForApprovals(db, accountId, postId) {
  const placeholders = REVIEWABLE_FROM.map(() => "?").join(",");
  const res = await db.prepare(
    `UPDATE posts SET status = 'pending_review'
     WHERE id = ? AND account_id = ? AND status IN (${placeholders})`
  ).bind(postId, accountId, ...REVIEWABLE_FROM).run();
  return (res.meta.changes ?? 0) > 0;
}
__name(holdForApprovals, "holdForApprovals");
async function reviewPost(db, accountId, postId, decision, userId, note) {
  const placeholders = REVIEWABLE_FROM.map(() => "?").join(",");
  const res = await db.prepare(
    `UPDATE posts SET status = ?, reviewed_at = ?, reviewed_by = ?, review_note = ?, review_decision = ?
     WHERE id = ? AND account_id = ? AND status IN (${placeholders})`
  ).bind(decision, Date.now(), userId, note ?? null, decision, postId, accountId, ...REVIEWABLE_FROM).run();
  return (res.meta.changes ?? 0) > 0;
}
__name(reviewPost, "reviewPost");
async function listPendingReview(db, accountId, brandId) {
  const sql = "SELECT * FROM posts WHERE account_id = ? AND status = 'pending_review'" + (brandId ? " AND brand_id = ?" : "") + " ORDER BY COALESCE(submitted_at, created_at) ASC, id ASC";
  const stmt = brandId ? db.prepare(sql).bind(accountId, brandId) : db.prepare(sql).bind(accountId);
  const { results } = await stmt.all();
  return results;
}
__name(listPendingReview, "listPendingReview");
var CLEAR_PUBLISH_FAILURE = "publish_attempts = 0, publish_last_error = NULL, publish_next_attempt_at = NULL, publish_failed_at = NULL";
async function schedulePost(db, accountId, postId, whenMs) {
  await db.prepare(`UPDATE posts SET scheduled_at = ?, status = 'scheduled', ${CLEAR_PUBLISH_FAILURE} WHERE id = ? AND account_id = ?`).bind(whenMs, postId, accountId).run();
}
__name(schedulePost, "schedulePost");
async function markPublished(db, accountId, postId, whenMs) {
  await db.prepare(`UPDATE posts SET published_at = ?, status = 'published', ${CLEAR_PUBLISH_FAILURE} WHERE id = ? AND account_id = ?`).bind(whenMs, postId, accountId).run();
}
__name(markPublished, "markPublished");
async function deletePost(db, accountId, postId) {
  await db.batch([
    db.prepare("DELETE FROM metrics WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    db.prepare("DELETE FROM corrections WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    db.prepare("DELETE FROM post_comments WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    // The approval casts go with the post for the same reason the thread does: a
    // signature is a statement ABOUT this post and means nothing without it.
    db.prepare("DELETE FROM post_approvals WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    db.prepare("DELETE FROM posts WHERE account_id = ? AND id = ?").bind(accountId, postId)
  ]);
}
__name(deletePost, "deletePost");
var DUE_BATCH = 200;
var DUE_PER_ACCOUNT_CAP = 50;
var DUE_SCAN_WINDOW = DUE_BATCH * 3;
async function listDuePosts(db, nowMs2) {
  const { results } = await db.prepare(
    "SELECT * FROM posts WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= ? AND (publish_next_attempt_at IS NULL OR publish_next_attempt_at <= ?) ORDER BY scheduled_at, id LIMIT ?"
  ).bind(nowMs2, nowMs2, DUE_SCAN_WINDOW).all();
  const takenPerAccount = /* @__PURE__ */ new Map();
  const batch = [];
  const overflow = [];
  for (const post of results) {
    if (batch.length >= DUE_BATCH) break;
    const taken = takenPerAccount.get(post.account_id) ?? 0;
    if (taken >= DUE_PER_ACCOUNT_CAP) {
      overflow.push(post);
      continue;
    }
    takenPerAccount.set(post.account_id, taken + 1);
    batch.push(post);
  }
  for (const post of overflow) {
    if (batch.length >= DUE_BATCH) break;
    batch.push(post);
  }
  batch.sort((a, b) => (a.scheduled_at ?? 0) - (b.scheduled_at ?? 0) || a.id.localeCompare(b.id));
  return batch;
}
__name(listDuePosts, "listDuePosts");
async function markPublishedById(db, postId, whenMs) {
  await db.prepare(`UPDATE posts SET published_at = ?, status = 'published', ${CLEAR_PUBLISH_FAILURE} WHERE id = ?`).bind(whenMs, postId).run();
}
__name(markPublishedById, "markPublishedById");
async function recordPublishFailure(db, post, rawError, nowMs2) {
  const attempts = (post.publish_attempts ?? 0) + 1;
  const error = sanitizeError(rawError);
  const abandoned = shouldAbandon(attempts);
  const nextAttemptAt = abandoned ? null : nowMs2 + backoffMs(attempts);
  const res = abandoned ? await db.prepare(
    "UPDATE posts SET status = 'failed', publish_attempts = ?, publish_last_error = ?, publish_next_attempt_at = NULL, publish_failed_at = ? WHERE id = ? AND status = 'scheduled'"
  ).bind(attempts, error, nowMs2, post.id).run() : await db.prepare(
    "UPDATE posts SET publish_attempts = ?, publish_last_error = ?, publish_next_attempt_at = ? WHERE id = ? AND status = 'scheduled'"
  ).bind(attempts, error, nextAttemptAt, post.id).run();
  return { attempts, abandoned, nextAttemptAt, error, applied: (res.meta.changes ?? 0) > 0 };
}
__name(recordPublishFailure, "recordPublishFailure");
async function retryFailedPublish(db, accountId, postId, nowMs2) {
  const res = await db.prepare(
    `UPDATE posts SET status = 'scheduled', scheduled_at = ?, ${CLEAR_PUBLISH_FAILURE}
     WHERE id = ? AND account_id = ? AND status = 'failed'`
  ).bind(nowMs2, postId, accountId).run();
  return (res.meta.changes ?? 0) > 0;
}
__name(retryFailedPublish, "retryFailedPublish");

// src/db/entity-approvals.ts
var CAMPAIGN_BUDGET = "campaign_budget";
async function recordEntityApproval(db, accountId, entityType, entityId, userId, decision, note) {
  const row = {
    id: crypto.randomUUID(),
    account_id: accountId,
    entity_type: entityType,
    entity_id: entityId,
    user_id: userId,
    decision,
    note: note ?? null,
    created_at: Date.now()
  };
  await db.prepare(
    `INSERT INTO entity_approvals (id,account_id,entity_type,entity_id,user_id,decision,note,created_at)
     VALUES (?,?,?,?,?,?,?,?)`
  ).bind(
    row.id,
    row.account_id,
    row.entity_type,
    row.entity_id,
    row.user_id,
    row.decision,
    row.note,
    row.created_at
  ).run();
  return row;
}
__name(recordEntityApproval, "recordEntityApproval");
async function listEntityApprovals(db, accountId, entityType, entityId) {
  const { results } = await db.prepare(
    `SELECT * FROM entity_approvals
     WHERE account_id = ? AND entity_type = ? AND entity_id = ?
     ORDER BY created_at ASC, rowid ASC`
  ).bind(accountId, entityType, entityId).all();
  return results;
}
__name(listEntityApprovals, "listEntityApprovals");
async function listEntityApprovalsFor(db, accountId, entityType, entityIds) {
  const out = /* @__PURE__ */ new Map();
  if (entityIds.length === 0) return out;
  const unique = [...new Set(entityIds)];
  const placeholders = unique.map(() => "?").join(",");
  const { results } = await db.prepare(
    `SELECT * FROM entity_approvals
     WHERE account_id = ? AND entity_type = ? AND entity_id IN (${placeholders})
     ORDER BY created_at ASC, rowid ASC`
  ).bind(accountId, entityType, ...unique).all();
  for (const row of results) {
    const arr = out.get(row.entity_id) ?? [];
    arr.push(row);
    out.set(row.entity_id, arr);
  }
  return out;
}
__name(listEntityApprovalsFor, "listEntityApprovalsFor");
async function clearEntityApprovals(db, accountId, entityType, entityId) {
  await db.prepare(
    "DELETE FROM entity_approvals WHERE account_id = ? AND entity_type = ? AND entity_id = ?"
  ).bind(accountId, entityType, entityId).run();
}
__name(clearEntityApprovals, "clearEntityApprovals");

// src/db/campaigns.ts
var clampCents = normalizeCents;
var orNull = /* @__PURE__ */ __name((v) => {
  if (v === null || v === void 0 || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}, "orNull");
async function createCampaign(db, accountId, input2) {
  const campaign = {
    id: crypto.randomUUID(),
    account_id: accountId,
    brand_id: input2.brand_id ?? null,
    name: input2.name,
    goal: input2.goal ?? null,
    budget_cents: clampCents(input2.budget_cents),
    starts_at: orNull(input2.starts_at),
    ends_at: orNull(input2.ends_at),
    created_at: Date.now(),
    pending_budget_cents: null,
    budget_status: null,
    budget_submitted_by: null,
    budget_submitted_at: null,
    budget_reviewed_by: null,
    budget_reviewed_at: null,
    budget_review_note: null
  };
  await db.prepare(
    "INSERT INTO campaigns (id,account_id,brand_id,name,goal,budget_cents,starts_at,ends_at,created_at) VALUES (?,?,?,?,?,?,?,?,?)"
  ).bind(
    campaign.id,
    campaign.account_id,
    campaign.brand_id,
    campaign.name,
    campaign.goal,
    campaign.budget_cents,
    campaign.starts_at,
    campaign.ends_at,
    campaign.created_at
  ).run();
  return campaign;
}
__name(createCampaign, "createCampaign");
async function listCampaigns(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM campaigns WHERE account_id = ? ORDER BY created_at DESC").bind(accountId).all();
  return results;
}
__name(listCampaigns, "listCampaigns");
async function getCampaign(db, accountId, id) {
  return await db.prepare("SELECT * FROM campaigns WHERE id = ? AND account_id = ?").bind(id, accountId).first();
}
__name(getCampaign, "getCampaign");
async function updateCampaign(db, accountId, id, fields) {
  const sets = [];
  const vals = [];
  if (typeof fields.name === "string") {
    sets.push("name = ?");
    vals.push(fields.name);
  }
  if (fields.goal !== void 0) {
    sets.push("goal = ?");
    vals.push(fields.goal ?? null);
  }
  if (fields.budget_cents !== void 0) {
    sets.push("budget_cents = ?");
    vals.push(clampCents(fields.budget_cents));
  }
  if (fields.starts_at !== void 0) {
    sets.push("starts_at = ?");
    vals.push(orNull(fields.starts_at));
  }
  if (fields.ends_at !== void 0) {
    sets.push("ends_at = ?");
    vals.push(orNull(fields.ends_at));
  }
  if (sets.length === 0) return;
  vals.push(id, accountId);
  await db.prepare(`UPDATE campaigns SET ${sets.join(", ")} WHERE id = ? AND account_id = ?`).bind(...vals).run();
}
__name(updateCampaign, "updateCampaign");
async function deleteCampaign(db, accountId, id) {
  await db.batch([
    db.prepare("UPDATE posts SET campaign_id = NULL WHERE account_id = ? AND campaign_id = ?").bind(accountId, id),
    db.prepare("DELETE FROM entity_approvals WHERE account_id = ? AND entity_type = ? AND entity_id = ?").bind(accountId, CAMPAIGN_BUDGET, id),
    db.prepare("DELETE FROM campaigns WHERE account_id = ? AND id = ?").bind(accountId, id)
  ]);
}
__name(deleteCampaign, "deleteCampaign");
async function submitBudgetForReview(db, accountId, id, amountCents, userId) {
  await clearEntityApprovals(db, accountId, CAMPAIGN_BUDGET, id);
  await db.prepare(
    `UPDATE campaigns
        SET pending_budget_cents = ?, budget_status = 'pending_review',
            budget_submitted_by = ?, budget_submitted_at = ?,
            budget_reviewed_by = NULL, budget_reviewed_at = NULL, budget_review_note = NULL
      WHERE id = ? AND account_id = ?`
  ).bind(clampCents(amountCents), userId, Date.now(), id, accountId).run();
}
__name(submitBudgetForReview, "submitBudgetForReview");
async function approveBudget(db, accountId, id, expectedCents, userId, note) {
  const res = await db.prepare(
    `UPDATE campaigns
        SET budget_cents = pending_budget_cents, pending_budget_cents = NULL,
            budget_status = 'approved', budget_reviewed_by = ?, budget_reviewed_at = ?,
            budget_review_note = ?
      WHERE id = ? AND account_id = ?
        AND budget_status = 'pending_review' AND pending_budget_cents = ?`
  ).bind(userId, Date.now(), note ?? null, id, accountId, clampCents(expectedCents)).run();
  return (res.meta?.changes ?? 0) > 0;
}
__name(approveBudget, "approveBudget");
async function rejectBudget(db, accountId, id, expectedCents, userId, note) {
  const res = await db.prepare(
    `UPDATE campaigns
        SET pending_budget_cents = NULL, budget_status = 'rejected',
            budget_reviewed_by = ?, budget_reviewed_at = ?, budget_review_note = ?
      WHERE id = ? AND account_id = ?
        AND budget_status = 'pending_review' AND pending_budget_cents = ?`
  ).bind(userId, Date.now(), note ?? null, id, accountId, clampCents(expectedCents)).run();
  return (res.meta?.changes ?? 0) > 0;
}
__name(rejectBudget, "rejectBudget");
async function listPendingBudgets(db, accountId) {
  const { results } = await db.prepare(
    `SELECT * FROM campaigns
      WHERE account_id = ? AND budget_status = 'pending_review'
      ORDER BY budget_submitted_at ASC, rowid ASC`
  ).bind(accountId).all();
  return results;
}
__name(listPendingBudgets, "listPendingBudgets");
async function assignPostToCampaign(db, accountId, postId, campaignId) {
  await db.prepare("UPDATE posts SET campaign_id = ? WHERE id = ? AND account_id = ?").bind(campaignId, postId, accountId).run();
}
__name(assignPostToCampaign, "assignPostToCampaign");
async function listPostsInCampaign(db, accountId, campaignId) {
  const { results } = await db.prepare("SELECT * FROM posts WHERE account_id = ? AND campaign_id = ? ORDER BY created_at DESC").bind(accountId, campaignId).all();
  return results;
}
__name(listPostsInCampaign, "listPostsInCampaign");

// src/db/comments.ts
var MAX_COMMENT_CHARS = 4e3;
function normalizeCommentBody(raw2) {
  if (typeof raw2 !== "string") return null;
  const trimmed = raw2.trim();
  if (!trimmed) return null;
  const points = [...trimmed];
  return points.length > MAX_COMMENT_CHARS ? points.slice(0, MAX_COMMENT_CHARS).join("") : trimmed;
}
__name(normalizeCommentBody, "normalizeCommentBody");
async function addComment(db, accountId, postId, userId, body, kind = "comment") {
  const row = {
    id: crypto.randomUUID(),
    account_id: accountId,
    post_id: postId,
    user_id: userId,
    body: normalizeCommentBody(body) ?? "",
    kind,
    created_at: Date.now()
  };
  await db.prepare(
    "INSERT INTO post_comments (id,account_id,post_id,user_id,body,kind,created_at) VALUES (?,?,?,?,?,?,?)"
  ).bind(row.id, row.account_id, row.post_id, row.user_id, row.body, row.kind, row.created_at).run();
  return row;
}
__name(addComment, "addComment");
async function listComments(db, accountId, postId) {
  const { results } = await db.prepare(
    "SELECT * FROM post_comments WHERE account_id = ? AND post_id = ? ORDER BY created_at ASC, rowid ASC"
  ).bind(accountId, postId).all();
  return results;
}
__name(listComments, "listComments");
async function getComment(db, accountId, commentId) {
  return await db.prepare("SELECT * FROM post_comments WHERE id = ? AND account_id = ?").bind(commentId, accountId).first();
}
__name(getComment, "getComment");
async function deleteComment(db, accountId, commentId) {
  const res = await db.prepare("DELETE FROM post_comments WHERE id = ? AND account_id = ?").bind(commentId, accountId).run();
  return (res.meta.changes ?? 0) > 0;
}
__name(deleteComment, "deleteComment");

// src/db/notifications.ts
var DEFAULT_LIMIT2 = 50;
var MAX_LIMIT2 = 200;
async function notify(db, entry) {
  try {
    await db.prepare(
      "INSERT INTO notifications (id,account_id,user_id,kind,entity_type,entity_id,title,body,read_at,created_at) VALUES (?,?,?,?,?,?,?,?,NULL,?)"
    ).bind(
      crypto.randomUUID(),
      entry.account_id,
      entry.user_id,
      entry.kind,
      entry.entity_type,
      entry.entity_id ?? null,
      entry.title,
      entry.body ?? null,
      Date.now()
    ).run();
  } catch {
  }
}
__name(notify, "notify");
function clampLimit(raw2) {
  const requested = Math.trunc(Number(raw2));
  return Number.isFinite(requested) && requested > 0 ? Math.min(requested, MAX_LIMIT2) : DEFAULT_LIMIT2;
}
__name(clampLimit, "clampLimit");
async function listNotifications(db, accountId, userId, opts = {}) {
  const where = ["account_id = ?", "user_id = ?"];
  if (opts.unreadOnly) where.push("read_at IS NULL");
  const { results } = await db.prepare(
    `SELECT * FROM notifications WHERE ${where.join(" AND ")} ORDER BY created_at DESC, rowid DESC LIMIT ?`
  ).bind(accountId, userId, clampLimit(opts.limit)).all();
  return results;
}
__name(listNotifications, "listNotifications");
async function markRead(db, accountId, userId, ids) {
  if (!Array.isArray(ids) || ids.length === 0) return;
  const capped = ids.slice(0, MAX_LIMIT2).map(String);
  const placeholders = capped.map(() => "?").join(",");
  await db.prepare(
    `UPDATE notifications SET read_at = ? WHERE account_id = ? AND user_id = ? AND read_at IS NULL AND id IN (${placeholders})`
  ).bind(Date.now(), accountId, userId, ...capped).run();
}
__name(markRead, "markRead");
async function markAllRead(db, accountId, userId) {
  await db.prepare(
    "UPDATE notifications SET read_at = ? WHERE account_id = ? AND user_id = ? AND read_at IS NULL"
  ).bind(Date.now(), accountId, userId).run();
}
__name(markAllRead, "markAllRead");
var DAY_MS = 864e5;
var READ_RETENTION_MS = 30 * DAY_MS;
var UNREAD_RETENTION_MS = 90 * DAY_MS;
var PRUNE_MAX_PER_RUN = 500;
async function pruneNotifications(db, nowMs2, maxRows = PRUNE_MAX_PER_RUN) {
  const res = await db.prepare(
    `DELETE FROM notifications WHERE id IN (
       SELECT id FROM notifications
        WHERE (read_at IS NOT NULL AND created_at < ?)
           OR (read_at IS NULL AND created_at < ?)
        ORDER BY created_at
        LIMIT ?
     )`
  ).bind(nowMs2 - READ_RETENTION_MS, nowMs2 - UNREAD_RETENTION_MS, maxRows).run();
  return res.meta.changes ?? 0;
}
__name(pruneNotifications, "pruneNotifications");
var DEFAULT_NOTIFY_PREFS = { approval_digest: true };
async function getNotifyPrefs(db, accountId, userId) {
  const row = await db.prepare(
    "SELECT approval_digest FROM notify_prefs WHERE account_id = ? AND user_id = ?"
  ).bind(accountId, userId).first();
  return row ? { approval_digest: row.approval_digest === 1 } : { ...DEFAULT_NOTIFY_PREFS };
}
__name(getNotifyPrefs, "getNotifyPrefs");
async function setApprovalDigestPref(db, accountId, userId, enabled) {
  await db.prepare(
    `INSERT INTO notify_prefs (account_id, user_id, approval_digest, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(account_id, user_id) DO UPDATE SET approval_digest = excluded.approval_digest, updated_at = excluded.updated_at`
  ).bind(accountId, userId, enabled ? 1 : 0, Date.now()).run();
}
__name(setApprovalDigestPref, "setApprovalDigestPref");
async function listApprovalDigestOptOuts(db, accountId) {
  const { results } = await db.prepare(
    "SELECT user_id FROM notify_prefs WHERE account_id = ? AND approval_digest = 0"
  ).bind(accountId).all();
  return new Set(results.map((r) => r.user_id));
}
__name(listApprovalDigestOptOuts, "listApprovalDigestOptOuts");
async function unreadCount(db, accountId, userId) {
  const row = await db.prepare(
    "SELECT COUNT(*) AS n FROM notifications WHERE account_id = ? AND user_id = ? AND read_at IS NULL"
  ).bind(accountId, userId).first();
  return row?.n ?? 0;
}
__name(unreadCount, "unreadCount");

// src/notify/workflow.ts
var SNIPPET_CHARS = 140;
function snippet(body) {
  if (typeof body !== "string") return null;
  const trimmed = body.trim();
  if (!trimmed) return null;
  const points = [...trimmed];
  return points.length > SNIPPET_CHARS ? points.slice(0, SNIPPET_CHARS).join("") + "\u2026" : trimmed;
}
__name(snippet, "snippet");
async function notifyDecision(env, accountId, actorUserId, post, decision, note, opts = {}) {
  try {
    const recipient = post.submitted_by ?? null;
    if (!recipient || recipient === actorUserId) return;
    const rejected = decision === "rejected";
    await notify(env.DB, {
      account_id: accountId,
      user_id: recipient,
      kind: rejected ? "post.rejected" : "post.approved",
      entity_type: "post",
      entity_id: post.id,
      title: `Your ${post.platform} post was ${decision}`,
      // The rejection note is the whole point of this notification. When there is no
      // note, fall back to a glimpse of the post so the row still identifies itself.
      body: note ?? snippet(post.body)
    });
    if (opts.email === false) return;
    const user = await findUserById(env.DB, recipient).catch(() => null);
    if (!user?.email) return;
    const appUrl = `${env.APP_ORIGIN}/app#post-${post.id}`;
    const tpl = rejected ? rejectionEmail({ platform: post.platform, note: note ?? null, appUrl }) : approvalEmail({ platform: post.platform, note: note ?? null, appUrl });
    await sendEmail(env, { to: user.email, subject: tpl.subject, html: tpl.html, text: tpl.text });
  } catch {
  }
}
__name(notifyDecision, "notifyDecision");
async function notifyComment(env, accountId, actorUserId, post, commentBody, priorCommenterIds) {
  try {
    const recipients = /* @__PURE__ */ new Set();
    if (post.submitted_by) recipients.add(post.submitted_by);
    for (const id of priorCommenterIds) if (id) recipients.add(id);
    recipients.delete(actorUserId);
    if (recipients.size === 0) return;
    const body = snippet(commentBody);
    for (const userId of recipients) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: userId,
        kind: "post.commented",
        entity_type: "post",
        entity_id: post.id,
        title: `New comment on a ${post.platform} post`,
        body
      });
    }
  } catch {
  }
}
__name(notifyComment, "notifyComment");
async function notifyApprovalNeeded(env, accountId, actorUserId, post, progress, alreadyCastUserIds = []) {
  try {
    const cast = new Set(alreadyCastUserIds.filter((id) => !!id));
    cast.add(actorUserId);
    const members = await listMembers(env.DB, accountId);
    const remaining = members.filter((m) => !cast.has(m.id) && atLeast(m.role, "approver"));
    if (remaining.length === 0) return;
    const body = snippet(post.body);
    for (const m of remaining) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: m.id,
        kind: "post.approval_needed",
        entity_type: "post",
        entity_id: post.id,
        title: `A ${post.platform} post has ${progress.have} of ${progress.need} approvals \u2014 it needs yours`,
        body
      });
    }
  } catch {
  }
}
__name(notifyApprovalNeeded, "notifyApprovalNeeded");
async function notifyPublishAbandoned(env, accountId, post, detail) {
  try {
    const recipients = /* @__PURE__ */ new Set();
    if (post.submitted_by) recipients.add(post.submitted_by);
    const members = await listMembers(env.DB, accountId).catch(() => []);
    for (const m of members) if (atLeast(m.role, "admin")) recipients.add(m.id);
    if (recipients.size === 0) return;
    for (const userId of recipients) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: userId,
        kind: "post.publish_abandoned",
        entity_type: "post",
        entity_id: post.id,
        title: `Your ${post.platform} post could not be published`,
        // `detail.error` is already sanitised by src/publish/failure.ts before it is
        // written anywhere. It is repeated here because "it failed" without "why" sends
        // the reader hunting, and the why is usually the whole fix ("Unauthorized" =
        // reconnect the channel).
        body: `Gave up after ${detail.attempts} attempts: ${detail.error}`
      });
    }
  } catch {
  }
}
__name(notifyPublishAbandoned, "notifyPublishAbandoned");
async function notifySubmitted(env, accountId, actorUserId, post) {
  try {
    const members = await listMembers(env.DB, accountId);
    const reviewers = members.filter((m) => m.id !== actorUserId && atLeast(m.role, "approver"));
    const body = snippet(post.body);
    for (const m of reviewers) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: m.id,
        kind: "post.submitted",
        entity_type: "post",
        entity_id: post.id,
        title: `A ${post.platform} post is waiting for your review`,
        body
      });
    }
  } catch {
  }
}
__name(notifySubmitted, "notifySubmitted");

// src/db/metrics.ts
async function recordMetric(db, accountId, postId, m) {
  await db.prepare(
    "INSERT INTO metrics (id,account_id,post_id,impressions,clicks,spend_cents,revenue_cents,likes,comments,shares,recorded_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)"
  ).bind(
    crypto.randomUUID(),
    accountId,
    postId,
    Math.max(0, Math.trunc(m.impressions ?? 0)),
    Math.max(0, Math.trunc(m.clicks ?? 0)),
    Math.max(0, Math.trunc(m.spend_cents ?? 0)),
    Math.max(0, Math.trunc(m.revenue_cents ?? 0)),
    Math.max(0, Math.trunc(m.likes ?? 0)),
    Math.max(0, Math.trunc(m.comments ?? 0)),
    Math.max(0, Math.trunc(m.shares ?? 0)),
    Date.now()
  ).run();
}
__name(recordMetric, "recordMetric");
async function listMetrics(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM metrics WHERE account_id = ? ORDER BY recorded_at DESC").bind(accountId).all();
  return results;
}
__name(listMetrics, "listMetrics");

// src/db/scroll.ts
async function recordScrollPush(db, accountId, postId, scrollPostId) {
  await db.prepare(
    "INSERT INTO scroll_pushes (id,account_id,post_id,scroll_post_id,created_at) VALUES (?,?,?,?,?)"
  ).bind(crypto.randomUUID(), accountId, postId, scrollPostId, Date.now()).run();
}
__name(recordScrollPush, "recordScrollPush");
async function getScrollPush(db, accountId, postId) {
  return await db.prepare(
    "SELECT * FROM scroll_pushes WHERE post_id = ? AND account_id = ? ORDER BY created_at DESC LIMIT 1"
  ).bind(postId, accountId).first();
}
__name(getScrollPush, "getScrollPush");

// src/measure/roi.ts
function summarizeByPost(metrics) {
  const byPost = /* @__PURE__ */ new Map();
  for (const m of metrics) {
    const arr = byPost.get(m.post_id) ?? [];
    arr.push(m);
    byPost.set(m.post_id, arr);
  }
  return [...byPost.entries()].map(([post_id, ms]) => ({ post_id, ...summarize(ms) }));
}
__name(summarizeByPost, "summarizeByPost");
function summarizeByGroup(metrics, keyOf) {
  const byKey = /* @__PURE__ */ new Map();
  for (const m of metrics) {
    const k = keyOf(m.post_id);
    const arr = byKey.get(k) ?? [];
    arr.push(m);
    byKey.set(k, arr);
  }
  return [...byKey.entries()].map(([key, ms]) => ({ key, ...summarize(ms) }));
}
__name(summarizeByGroup, "summarizeByGroup");
var TREND_DEFAULT_DAYS = 30;
var TREND_MAX_DAYS = 90;
var DAY_MS2 = 864e5;
function clampDays(days) {
  const n = Math.floor(Number(days));
  if (!Number.isFinite(n) || n < 1) return TREND_DEFAULT_DAYS;
  return Math.min(n, TREND_MAX_DAYS);
}
__name(clampDays, "clampDays");
function bucketByDay(metrics, opts = {}) {
  const days = clampDays(opts.days);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const todayIndex = Math.floor(now / DAY_MS2);
  const startIndex = todayIndex - (days - 1);
  const byDay = /* @__PURE__ */ new Map();
  for (const m of metrics) {
    const idx = Math.floor(m.recorded_at / DAY_MS2);
    if (idx < startIndex || idx > todayIndex) continue;
    const arr = byDay.get(idx) ?? [];
    arr.push(m);
    byDay.set(idx, arr);
  }
  const out = [];
  for (let idx = startIndex; idx <= todayIndex; idx++) {
    const rows = byDay.get(idx) ?? [];
    const dayStart = idx * DAY_MS2;
    out.push({
      day: new Date(dayStart).toISOString().slice(0, 10),
      day_start: dayStart,
      count: rows.length,
      // Compose, never re-implement: an empty day → zeros + null roi/roas/ctr.
      ...summarize(rows)
    });
  }
  return out;
}
__name(bucketByDay, "bucketByDay");
function summarize(metrics) {
  const sum = /* @__PURE__ */ __name((f) => metrics.reduce((a, m) => a + f(m), 0), "sum");
  const impressions = sum((m) => m.impressions);
  const clicks = sum((m) => m.clicks);
  const spend_cents = sum((m) => m.spend_cents);
  const revenue_cents = sum((m) => m.revenue_cents);
  const profit_cents = revenue_cents - spend_cents;
  const likes = sum((m) => m.likes);
  const comments = sum((m) => m.comments);
  const shares = sum((m) => m.shares);
  const interactions = likes + comments + shares;
  return {
    impressions,
    clicks,
    spend_cents,
    revenue_cents,
    profit_cents,
    roi_pct: spend_cents > 0 ? profit_cents / spend_cents * 100 : null,
    roas: spend_cents > 0 ? revenue_cents / spend_cents : null,
    ctr_pct: impressions > 0 ? clicks / impressions * 100 : null,
    likes,
    comments,
    shares,
    engagement_rate_pct: impressions > 0 ? interactions / impressions * 100 : null
  };
}
__name(summarize, "summarize");

// src/measure/performers.ts
function topPerformers(metrics, posts, brandId, limit = 5) {
  const byId = new Map(posts.map((p) => [p.id, p]));
  return summarizeByPost(metrics).filter((r) => byId.get(r.post_id)?.brand_id === brandId && r.revenue_cents > 0).sort((a, b) => b.revenue_cents - a.revenue_cents).slice(0, limit).map((r) => ({ body: byId.get(r.post_id)?.body ?? "", revenue_cents: r.revenue_cents, roi_pct: r.roi_pct })).filter((p) => p.body.length > 0);
}
__name(topPerformers, "topPerformers");

// src/ai/image.ts
async function generateImage(ai, model, prompt) {
  const res = await ai.run(model, { prompt });
  const b64 = res?.image;
  if (!b64) throw new Error("no image returned");
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
__name(generateImage, "generateImage");

// src/db/corrections.ts
async function recordCorrection(db, accountId, brandId, postId, before, after) {
  if (before === after) return;
  await db.prepare("INSERT INTO corrections (id,account_id,brand_id,post_id,before,after,created_at) VALUES (?,?,?,?,?,?,?)").bind(crypto.randomUUID(), accountId, brandId, postId, before, after, Date.now()).run();
}
__name(recordCorrection, "recordCorrection");
async function listCorrections(db, accountId, brandId) {
  const { results } = await db.prepare("SELECT * FROM corrections WHERE account_id = ? AND brand_id = ? ORDER BY created_at").bind(accountId, brandId).all();
  return results;
}
__name(listCorrections, "listCorrections");

// src/publish/connector.ts
async function telegramPublish(creds, text, fetchImpl = fetch) {
  try {
    const res = await fetchImpl(`https://api.telegram.org/bot${creds.botToken}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: creds.chatId, text })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return { ok: false, error: data.description ?? `telegram ${res.status}` };
    return { ok: true, externalId: `tg-${data.result?.message_id ?? "?"}` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "telegram error" };
  }
}
__name(telegramPublish, "telegramPublish");
async function publishToChannel(post, decryptedCreds, fetchImpl = fetch) {
  if (decryptedCreds && decryptedCreds.platform === "telegram") {
    return telegramPublish(decryptedCreds.creds, post.body, fetchImpl);
  }
  return { ok: true, externalId: `stub-${post.platform}-${post.id}` };
}
__name(publishToChannel, "publishToChannel");

// src/db/connections.ts
async function upsertConnection(db, accountId, platform, encryptedCreds) {
  await db.prepare(
    "INSERT INTO connections (id,account_id,platform,credentials,created_at) VALUES (?,?,?,?,?) ON CONFLICT(account_id,platform) DO UPDATE SET credentials=excluded.credentials, created_at=excluded.created_at"
  ).bind(crypto.randomUUID(), accountId, platform, encryptedCreds, Date.now()).run();
}
__name(upsertConnection, "upsertConnection");
async function getConnection(db, accountId, platform) {
  return await db.prepare("SELECT * FROM connections WHERE account_id = ? AND platform = ?").bind(accountId, platform).first();
}
__name(getConnection, "getConnection");
async function listConnections(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM connections WHERE account_id = ? ORDER BY created_at").bind(accountId).all();
  return results;
}
__name(listConnections, "listConnections");
async function deleteConnection(db, accountId, platform) {
  await db.prepare("DELETE FROM connections WHERE account_id = ? AND platform = ?").bind(accountId, platform).run();
}
__name(deleteConnection, "deleteConnection");

// src/crypto/secrets.ts
function b64ToBytes(s) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
__name(b64ToBytes, "b64ToBytes");
function bytesToB64(b) {
  return btoa(String.fromCharCode(...b));
}
__name(bytesToB64, "bytesToB64");
async function importKey(keyB64) {
  return crypto.subtle.importKey("raw", b64ToBytes(keyB64), "AES-GCM", false, ["encrypt", "decrypt"]);
}
__name(importKey, "importKey");
async function encryptSecret(plaintext, keyB64) {
  const key = await importKey(keyB64);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext)));
  const out = new Uint8Array(iv.length + ct.length);
  out.set(iv, 0);
  out.set(ct, iv.length);
  return bytesToB64(out);
}
__name(encryptSecret, "encryptSecret");
async function decryptSecret(encB64, keyB64) {
  const key = await importKey(keyB64);
  const raw2 = b64ToBytes(encB64);
  const iv = raw2.slice(0, 12);
  const ct = raw2.slice(12);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
  return new TextDecoder().decode(pt);
}
__name(decryptSecret, "decryptSecret");

// src/publish/resolve.ts
async function resolveConnection(env, accountId, platform) {
  const conn = await getConnection(env.DB, accountId, platform);
  if (!conn) return null;
  try {
    const creds = JSON.parse(await decryptSecret(conn.credentials, env.CREDENTIALS_KEY));
    return { platform, creds };
  } catch {
    return null;
  }
}
__name(resolveConnection, "resolveConnection");

// src/publish/videogen.ts
var HF_BASE = "https://platform.higgsfield.ai";
var MOTION_PROMPT = "Subtle cinematic product motion, gentle zoom and light sweep, social media promo, no text.";
var sleep = /* @__PURE__ */ __name((ms) => new Promise((r) => setTimeout(r, ms)), "sleep");
function findVideoUrl(node) {
  const urls = [];
  const walk = /* @__PURE__ */ __name((n) => {
    if (n == null) return;
    if (typeof n === "string") {
      if (/^https?:\/\//i.test(n)) urls.push(n);
      return;
    }
    if (Array.isArray(n)) {
      for (const v of n) walk(v);
      return;
    }
    if (typeof n === "object") {
      for (const v of Object.values(n)) walk(v);
    }
  }, "walk");
  walk(node);
  if (urls.length === 0) return null;
  return urls.find((u) => u.toLowerCase().includes(".mp4")) ?? urls.find((u) => u.toLowerCase().includes("video")) ?? null;
}
__name(findVideoUrl, "findVideoUrl");
async function imageToVideo(env, imageBytes, fetchImpl = fetch, opts = {}) {
  if (!env.HF_API_KEY || !env.HF_API_SECRET) return null;
  const AUTH = `Key ${env.HF_API_KEY}:${env.HF_API_SECRET}`;
  const attempts = opts.attempts ?? 8;
  const delayMs = opts.delayMs ?? 2500;
  try {
    const upRes = await fetchImpl(`${HF_BASE}/files/generate-upload-url`, {
      method: "POST",
      headers: { Authorization: AUTH, "content-type": "application/json" },
      body: JSON.stringify({ content_type: "image/jpeg" })
    });
    if (!upRes.ok) return null;
    const up = await upRes.json().catch(() => null);
    const publicUrl = up?.public_url;
    const uploadUrl = up?.upload_url;
    if (!publicUrl || !uploadUrl) return null;
    const putRes = await fetchImpl(uploadUrl, {
      method: "PUT",
      headers: { "content-type": "image/jpeg" },
      body: imageBytes
    });
    if (!putRes.ok) return null;
    const subRes = await fetchImpl(`${HF_BASE}/v1/image2video/dop`, {
      method: "POST",
      headers: { Authorization: AUTH, "content-type": "application/json" },
      body: JSON.stringify({
        params: {
          model: "dop-turbo",
          prompt: MOTION_PROMPT,
          input_images: [{ type: "image_url", image_url: publicUrl }]
        }
      })
    });
    if (!subRes.ok) return null;
    const sub = await subRes.json().catch(() => null);
    if (!sub) return null;
    const requestId = sub.request_id ?? sub.id;
    const statusUrl = sub.status_url ?? (requestId ? `${HF_BASE}/requests/${requestId}/status` : null);
    if (!statusUrl) return null;
    for (let i = 0; i < attempts; i++) {
      const stRes = await fetchImpl(statusUrl, { headers: { Authorization: AUTH } });
      if (stRes.ok) {
        const st = await stRes.json().catch(() => null);
        const state = String(st?.status ?? st?.state ?? "").toLowerCase();
        if (/(fail|error|cancel|reject)/.test(state)) return null;
        if (/(done|complet|success|succeed|finish|ready)/.test(state)) {
          const videoUrl = findVideoUrl(st);
          if (!videoUrl) return null;
          const vidRes = await fetchImpl(videoUrl);
          if (!vidRes.ok) return null;
          return new Uint8Array(await vidRes.arrayBuffer());
        }
      }
      if (i < attempts - 1) await sleep(delayMs);
    }
    return null;
  } catch {
    return null;
  }
}
__name(imageToVideo, "imageToVideo");

// src/billing/usage.ts
async function getUsage(db, accountId, period) {
  const row = await db.prepare("SELECT generations FROM usage WHERE account_id = ? AND period = ?").bind(accountId, period).first();
  return row?.generations ?? 0;
}
__name(getUsage, "getUsage");
async function incrUsage(db, accountId, period, by = 1) {
  await db.prepare(
    "INSERT INTO usage (account_id, period, generations) VALUES (?,?,?) ON CONFLICT(account_id, period) DO UPDATE SET generations = generations + ?"
  ).bind(accountId, period, by, by).run();
}
__name(incrUsage, "incrUsage");
function currentPeriod(nowMs2) {
  const d = new Date(nowMs2);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
__name(currentPeriod, "currentPeriod");

// src/routes/studio.ts
var nowMs = /* @__PURE__ */ __name(() => Date.now(), "nowMs");
var WORKFLOW_LIMIT = 600;
var WORKFLOW_WINDOW_SEC = 3600;
var workflowKey = /* @__PURE__ */ __name((accountId) => `wf:${accountId}`, "workflowKey");
var AI_RATE_LIMIT = 60;
var AI_RATE_WINDOW_SEC = 86400;
var aiRateKey = /* @__PURE__ */ __name((accountId) => `ai:${accountId}`, "aiRateKey");
var workflowLimit = rateLimit({
  limit: WORKFLOW_LIMIT,
  windowSec: WORKFLOW_WINDOW_SEC,
  keyFn: /* @__PURE__ */ __name((c) => workflowKey(c.get("accountId")), "keyFn")
});
var MAX_NOTE_CHARS = 1e3;
function normalizeNote(raw2) {
  if (typeof raw2 !== "string") return void 0;
  const trimmed = raw2.trim();
  if (!trimmed) return void 0;
  const points = [...trimmed];
  return points.length > MAX_NOTE_CHARS ? points.slice(0, MAX_NOTE_CHARS).join("") : trimmed;
}
__name(normalizeNote, "normalizeNote");
async function readJson(c) {
  const parsed = await c.req.json().catch(() => null);
  return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
}
__name(readJson, "readJson");
async function decideOnPost(env, accountId, userId, post, decision, note, notifyOpts = {}) {
  if (post.status === decision) return { outcome: "unchanged" };
  if (!canReview(post.status)) return { outcome: "illegal" };
  const policy = await getApprovalPolicy(env.DB, accountId);
  const casts = await listApprovals(env.DB, accountId, post.id);
  const verdict = evaluateCast({ policy, post, actorUserId: userId, casts, decision });
  if (!verdict.allowed) return { outcome: "blocked", reason: verdict.reason, message: verdict.message };
  if (verdict.decision === "approved" && verdict.effect === "partial") {
    await recordApproval(env.DB, accountId, post.id, userId, "approved", note ?? null);
    const after = await listApprovals(env.DB, accountId, post.id);
    const settled = approvalProgress(after, policy);
    if (settled.complete) {
      const promoted = await reviewPost(env.DB, accountId, post.id, "approved", userId, note);
      if (promoted) {
        const progress3 = {
          recorded: true,
          have: settled.have,
          need: settled.need,
          remaining: 0
        };
        await auditAsUser(env.DB, accountId, userId, {
          action: "post.approved",
          entity_type: "post",
          entity_id: post.id,
          summary: `Approved ${post.platform} post`,
          meta: {
            from: post.status,
            to: "approved",
            ...note ? { note } : {},
            approvals: settled.have,
            required: settled.need,
            raced: true
          }
        });
        await notifyDecision(env, accountId, userId, post, "approved", note, notifyOpts);
        try {
          await addComment(env.DB, accountId, post.id, userId, decisionEntryBody("approved", note), "decision");
        } catch {
        }
        return { outcome: "changed", progress: progress3 };
      }
    }
    await holdForApprovals(env.DB, accountId, post.id);
    const progress2 = {
      recorded: true,
      have: settled.have,
      need: settled.need,
      remaining: settled.remaining
    };
    await auditAsUser(env.DB, accountId, userId, {
      action: "post.approval_cast",
      entity_type: "post",
      entity_id: post.id,
      summary: `Approved ${post.platform} post (${progress2.have} of ${progress2.need}) \u2014 still needs sign-off`,
      meta: { have: progress2.have, need: progress2.need, remaining: progress2.remaining, ...note ? { note } : {} }
    });
    await notifyApprovalNeeded(env, accountId, userId, post, progress2, casts.map((c) => c.user_id));
    try {
      await addComment(env.DB, accountId, post.id, userId, partialEntryBody(progress2.have, progress2.need, note), "decision");
    } catch {
    }
    return { outcome: "partial", progress: progress2 };
  }
  const ok = await reviewPost(env.DB, accountId, post.id, decision, userId, note);
  if (!ok) return { outcome: "illegal" };
  if (decision === "approved") await recordApproval(env.DB, accountId, post.id, userId, "approved", note ?? null);
  else {
    await clearApprovals(env.DB, accountId, post.id);
    await recordApproval(env.DB, accountId, post.id, userId, "rejected", note ?? null);
  }
  const progress = verdict.decision === "approved" ? { recorded: true, have: verdict.have, need: verdict.need, remaining: verdict.remaining } : { recorded: true, have: 0, need: policy.approvals_required, remaining: policy.approvals_required };
  await auditAsUser(env.DB, accountId, userId, {
    action: decision === "approved" ? "post.approved" : "post.rejected",
    entity_type: "post",
    entity_id: post.id,
    summary: `${decision === "approved" ? "Approved" : "Rejected"} ${post.platform} post`,
    meta: {
      from: post.status,
      to: decision,
      ...note ? { note } : {},
      // How many signatures this verdict actually rested on — the question a compliance
      // reader asks first, and one the status alone cannot answer.
      ...decision === "approved" ? { approvals: progress.have, required: progress.need } : {}
    }
  });
  await notifyDecision(env, accountId, userId, post, decision, note, notifyOpts);
  try {
    await addComment(env.DB, accountId, post.id, userId, decisionEntryBody(decision, note), "decision");
  } catch {
  }
  return { outcome: "changed", progress };
}
__name(decideOnPost, "decideOnPost");
function decisionEntryBody(decision, note) {
  const verb = decision === "approved" ? "Approved" : "Rejected";
  return note ? `${verb} \u2014 ${note}` : verb;
}
__name(decisionEntryBody, "decisionEntryBody");
function partialEntryBody(have, need, note) {
  const verb = `Approved (${have} of ${need}) \u2014 awaiting further sign-off`;
  return note ? `${verb} \xB7 ${note}` : verb;
}
__name(partialEntryBody, "partialEntryBody");
var studioRoutes = new Hono2();
studioRoutes.use("*", requireAuth);
studioRoutes.post("/generate", requireRole("editor"), rateLimit({ limit: 60, windowSec: 86400, keyFn: /* @__PURE__ */ __name((c) => `ai:${c.get("accountId")}`, "keyFn") }), async (c) => {
  const accountId = c.get("accountId");
  const { platform, goal, count } = await c.req.json();
  const ALLOWED_PLATFORMS2 = ["instagram", "linkedin", "tiktok", "facebook", "x", "threads", "telegram"];
  if (!ALLOWED_PLATFORMS2.includes(String(platform))) return c.json({ error: "unsupported platform" }, 400);
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ error: "no brand \u2014 complete onboarding first" }, 400);
  const { plan } = await planLimits(c.env, accountId);
  const period = currentPeriod(Date.now());
  const used = await getUsage(c.env.DB, accountId, period);
  if (!withinLimit(used, plan.limits.generationsPerMonth))
    return c.json({ error: "monthly generation limit reached \u2014 upgrade your plan", upgrade: true }, 402);
  const facts = await listFacts(c.env.DB, accountId, brand.id);
  const brandContext = assembleBrainContext(brand.name, facts);
  const corrections = await listCorrections(c.env.DB, accountId, brand.id);
  const allPosts = await listPosts(c.env.DB, accountId);
  const approvedBodies = allPosts.filter((p) => p.brand_id === brand.id && p.status === "approved").map((p) => p.body);
  const metrics = await listMetrics(c.env.DB, accountId);
  const performers = topPerformers(metrics, allPosts, brand.id);
  const learnings = assembleLearnings(corrections, approvedBodies, performers);
  const fullContext = learnings ? `${brandContext}

${learnings}` : brandContext;
  const n = Math.min(Math.max(Number(count) || 3, 1), 10);
  try {
    const bodies = await generatePosts(
      { brandContext: fullContext, platform, goal, count: n },
      makeModelFn(c.env)
    );
    await insertDrafts(c.env.DB, accountId, brand.id, platform, goal, bodies);
    await incrUsage(c.env.DB, accountId, period, bodies.length);
    const posts = (await listPosts(c.env.DB, accountId)).slice(0, bodies.length);
    return c.json({ posts });
  } catch {
    return c.json({ error: "generation failed \u2014 please try again" }, 502);
  }
});
studioRoutes.post(
  "/posts/:id/variations",
  requireRole("editor"),
  rateLimit({ limit: 60, windowSec: 86400, keyFn: /* @__PURE__ */ __name((c) => `ai:${c.get("accountId")}`, "keyFn") }),
  async (c) => {
    const accountId = c.get("accountId");
    const id = c.req.param("id");
    const seed = await getPost(c.env.DB, accountId, id);
    if (!seed) return c.json({ error: "not found" }, 404);
    const { count } = await c.req.json().catch(() => ({}));
    const n = Math.min(Math.max(Number(count) || 3, 1), 10);
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    if (!brand) return c.json({ error: "no brand" }, 400);
    const { plan } = await planLimits(c.env, accountId);
    const period = currentPeriod(Date.now());
    const used = await getUsage(c.env.DB, accountId, period);
    if (!withinLimit(used, plan.limits.generationsPerMonth))
      return c.json({ error: "monthly generation limit reached \u2014 upgrade your plan", upgrade: true }, 402);
    const facts = await listFacts(c.env.DB, accountId, brand.id);
    const brandContext = assembleBrainContext(brand.name, facts);
    const corrections = await listCorrections(c.env.DB, accountId, brand.id);
    const allPosts = await listPosts(c.env.DB, accountId);
    const approvedBodies = allPosts.filter((p) => p.brand_id === brand.id && p.status === "approved").map((p) => p.body);
    const metrics = await listMetrics(c.env.DB, accountId);
    const performers = topPerformers(metrics, allPosts, brand.id);
    const learnings = assembleLearnings(corrections, approvedBodies, performers);
    const fullContext = learnings ? `${brandContext}

${learnings}` : brandContext;
    try {
      const bodies = await generateVariations(
        { brandContext: fullContext, platform: seed.platform, seedBody: seed.body, count: n },
        makeModelFn(c.env)
      );
      await insertDrafts(c.env.DB, accountId, brand.id, seed.platform, seed.goal, bodies);
      await incrUsage(c.env.DB, accountId, period, bodies.length);
      const posts = (await listPosts(c.env.DB, accountId)).slice(0, bodies.length);
      return c.json({ posts });
    } catch {
      return c.json({ error: "generation failed \u2014 please try again" }, 502);
    }
  }
);
studioRoutes.post(
  "/repurpose",
  requireRole("editor"),
  async (c) => {
    const accountId = c.get("accountId");
    const { source, postId, platforms } = await c.req.json().catch(() => ({}));
    const ALLOWED_PLATFORMS2 = ["instagram", "linkedin", "tiktok", "facebook", "x", "threads", "telegram"];
    let sourceText;
    if (postId != null && String(postId).length > 0) {
      const post = await getPost(c.env.DB, accountId, String(postId));
      if (!post) return c.json({ error: "not found" }, 404);
      sourceText = post.body;
    } else if (typeof source === "string" && source.trim().length > 0) {
      sourceText = source.trim();
    } else {
      return c.json({ error: "provide a source idea/post or a postId" }, 400);
    }
    if (!Array.isArray(platforms) || platforms.length === 0) return c.json({ error: "select at least one platform" }, 400);
    const valid = [...new Set(platforms.map((p) => String(p)))].filter((p) => ALLOWED_PLATFORMS2.includes(p)).slice(0, 8);
    if (valid.length === 0) return c.json({ error: "no valid platforms" }, 400);
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    if (!brand) return c.json({ error: "no brand \u2014 complete onboarding first" }, 400);
    const { plan } = await planLimits(c.env, accountId);
    const period = currentPeriod(Date.now());
    const used = await getUsage(c.env.DB, accountId, period);
    if (!withinLimit(used, plan.limits.generationsPerMonth))
      return c.json({ error: "monthly generation limit reached \u2014 upgrade your plan", upgrade: true }, 402);
    const rate = await checkRate(c.env.RL, aiRateKey(accountId), AI_RATE_LIMIT, AI_RATE_WINDOW_SEC, valid.length);
    if (!rate.ok) return rateLimited(c, rate.retryAfter);
    const facts = await listFacts(c.env.DB, accountId, brand.id);
    const brandContext = assembleBrainContext(brand.name, facts);
    const corrections = await listCorrections(c.env.DB, accountId, brand.id);
    const allPosts = await listPosts(c.env.DB, accountId);
    const approvedBodies = allPosts.filter((p) => p.brand_id === brand.id && p.status === "approved").map((p) => p.body);
    const metrics = await listMetrics(c.env.DB, accountId);
    const performers = topPerformers(metrics, allPosts, brand.id);
    const learnings = assembleLearnings(corrections, approvedBodies, performers);
    const fullContext = learnings ? `${brandContext}

${learnings}` : brandContext;
    const model = makeModelFn(c.env);
    try {
      for (const platform of valid) {
        const body = await repurpose({ brandContext: fullContext, source: sourceText, platform }, model);
        await insertDrafts(c.env.DB, accountId, brand.id, platform, "repurpose", [body]);
      }
    } catch {
      return c.json({ error: "repurpose failed \u2014 please try again" }, 502);
    }
    await incrUsage(c.env.DB, accountId, period, valid.length);
    const posts = (await listPosts(c.env.DB, accountId)).slice(0, valid.length);
    return c.json({ posts });
  }
);
studioRoutes.get("/posts", requireRole("viewer"), async (c) => {
  return c.json({ posts: await listPosts(c.env.DB, c.get("accountId")) });
});
studioRoutes.get("/activation", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  const posts = await listPosts(c.env.DB, accountId);
  const hasBrand = !!brand;
  const hasFacts = hasBrand ? (await listFacts(c.env.DB, accountId, brand.id)).length > 0 : false;
  const hasGenerated = posts.length > 0;
  const hasPublished = posts.some((p) => p.status === "published");
  const metrics = await listMetrics(c.env.DB, accountId);
  const hasResults = metrics.length > 0;
  const steps = [
    { key: "brand", label: "Add your brand", done: hasBrand },
    { key: "facts", label: "Teach it your voice", done: hasFacts },
    { key: "generate", label: "Generate posts", done: hasGenerated },
    { key: "publish", label: "Approve & publish one", done: hasPublished },
    { key: "results", label: "Record the results", done: hasResults }
  ];
  const complete = steps.filter((s) => s.done).length;
  return c.json({ steps, complete, total: steps.length });
});
studioRoutes.post("/posts/:id/submit", requireRole("editor"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  if (await submitForReview(c.env.DB, accountId, id, userId)) {
    const post2 = await getPost(c.env.DB, accountId, id);
    await auditAsUser(c.env.DB, accountId, userId, {
      action: "post.submitted",
      entity_type: "post",
      entity_id: id,
      summary: `Submitted ${post2?.platform ?? "post"} for review`,
      meta: { to: "pending_review" }
    });
    if (post2) await notifySubmitted(c.env, accountId, userId, post2);
    return c.json({ ok: true });
  }
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  return c.json({ error: `cannot submit a post in status "${post.status}"` }, 409);
});
studioRoutes.post("/posts/:id/review", requireRole("approver"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const payload = await readJson(c);
  if (!payload) return c.json({ error: "invalid JSON body" }, 400);
  const { decision, note } = payload;
  if (decision !== "approved" && decision !== "rejected")
    return c.json({ error: 'decision must be "approved" or "rejected"' }, 400);
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const clean = normalizeNote(note);
  const result = await decideOnPost(c.env, accountId, userId, post, decision, clean);
  if (result.outcome === "illegal")
    return c.json({ error: `cannot review a post in status "${post.status}"` }, 409);
  if (result.outcome === "blocked")
    return c.json({ error: result.message, reason: result.reason }, 403);
  const after = result.outcome === "partial" ? "pending_review" : decision;
  return c.json({
    ok: true,
    changed: result.outcome === "changed",
    status: result.outcome === "unchanged" ? post.status : after,
    ...result.outcome === "changed" || result.outcome === "partial" ? { approval: result.progress } : {}
  });
});
studioRoutes.post("/posts/:id/comments", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const payload = await readJson(c);
  if (!payload) return c.json({ error: "invalid JSON body" }, 400);
  const body = normalizeCommentBody(payload.body);
  if (!body) return c.json({ error: "comment body required" }, 400);
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const prior = await listComments(c.env.DB, accountId, id);
  const comment = await addComment(c.env.DB, accountId, id, userId, body);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "post.commented",
    entity_type: "post",
    entity_id: id,
    summary: `Commented on ${post.platform} post`,
    // META CARRIES NO BODY, ONLY ITS LENGTH. Two reasons, both load-bearing:
    // audit_log is append-only (migration 0018 blocks UPDATE/DELETE at the database)
    // and is deliberately RETAINED past account deletion — so a comment body copied
    // here would become permanent, unerasable free text about a named person's work,
    // outliving both the comment and the account it belonged to. A length answers
    // "was something substantive said?" without keeping the thing said.
    meta: { comment_id: comment.id, length: comment.body.length }
  });
  await notifyComment(c.env, accountId, userId, post, comment.body, prior.map((p) => p.user_id));
  return c.json({ ok: true, comment });
});
studioRoutes.get("/posts/:id/comments", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const rows = await listComments(c.env.DB, accountId, id);
  const emailById = new Map(
    rows.length === 0 ? [] : (await listMemberEmails(c.env.DB, accountId)).map((m) => [m.id, m.email])
  );
  const comments = rows.map((r) => ({
    ...r,
    author_email: r.user_id ? emailById.get(r.user_id) ?? null : null
  }));
  return c.json({ comments });
});
studioRoutes.delete("/comments/:commentId", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const commentId = c.req.param("commentId");
  const comment = await getComment(c.env.DB, accountId, commentId);
  if (!comment) return c.json({ error: "not found" }, 404);
  if (comment.user_id !== userId) {
    const user = await findUserById(c.env.DB, userId);
    if (!user || !atLeast(user.role, "admin")) return c.json({ error: "insufficient role" }, 403);
  }
  await deleteComment(c.env.DB, accountId, commentId);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "post.comment_deleted",
    entity_type: "post",
    entity_id: comment.post_id,
    summary: "Deleted a review comment",
    // Same no-body rule as post.commented above. `kind` and authorship are the
    // load-bearing facts: deleting somebody ELSE's comment, or a decision entry, is
    // what an investigator would actually be looking for.
    meta: { comment_id: comment.id, kind: comment.kind, author_user_id: comment.user_id, own: comment.user_id === userId }
  });
  return c.json({ ok: true });
});
studioRoutes.get("/queue", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const raw2 = (c.req.query("brandId") ?? "").trim();
  const brandId = raw2.length > 0 ? raw2 : void 0;
  const pending = await listPendingReview(c.env.DB, accountId, brandId);
  const allPendingBudgets = await listPendingBudgets(c.env.DB, accountId);
  const pendingBudgets = brandId ? allPendingBudgets.filter((cp) => cp.brand_id === brandId) : allPendingBudgets;
  const emailById = new Map(
    pending.length === 0 && pendingBudgets.length === 0 ? [] : (await listMemberEmails(c.env.DB, accountId)).map((m) => [m.id, m.email])
  );
  const policy = await getApprovalPolicy(c.env.DB, accountId);
  const castsByPost = await listApprovalsForPosts(c.env.DB, accountId, pending.map((p) => p.id));
  const me = c.get("userId");
  const now = Date.now();
  const items = pending.map((p) => {
    const casts = castsByPost.get(p.id) ?? [];
    const progress = approvalProgress(casts, policy);
    const verdict = evaluateCast({ policy, post: p, actorUserId: me, casts, decision: "approved" });
    return {
      ...p,
      submitted_by_email: p.submitted_by ? emailById.get(p.submitted_by) ?? null : null,
      waiting_ms: Math.max(0, now - (p.submitted_at ?? p.created_at)),
      approvals: {
        have: progress.have,
        need: progress.need,
        remaining: progress.remaining,
        // Emails, not ids: "who has already signed off" is a question about people, and
        // resolving it SERVER-side from this tenant's own member list is what stops an
        // unknown id from leaking anything. An id with no member resolves to null.
        approvers: progress.approvers.map((id) => emailById.get(id) ?? null).filter((e) => !!e)
      },
      can_approve: verdict.allowed,
      approve_blocked_reason: verdict.allowed ? null : verdict.reason
    };
  });
  const budgets = budgetQueueItems(pendingBudgets, await castsForBudgets(c.env.DB, accountId, pendingBudgets), me, policy, emailById);
  return c.json({ items, budgets });
});
function castsForBudgets(db, accountId, pending) {
  return listEntityApprovalsFor(db, accountId, CAMPAIGN_BUDGET, pending.map((cp) => cp.id));
}
__name(castsForBudgets, "castsForBudgets");
function budgetQueueItems(pending, castsByCampaign, me, policy, emailById) {
  const now = Date.now();
  return pending.map((cp) => {
    const casts = castsByCampaign.get(cp.id) ?? [];
    const progress = approvalProgress(casts, policy);
    const verdict = evaluateCast({
      policy,
      post: { submitted_by: cp.budget_submitted_by },
      actorUserId: me,
      casts,
      decision: "approved",
      entity: "budget"
    });
    return {
      id: cp.id,
      name: cp.name,
      brand_id: cp.brand_id,
      // BOTH NUMBERS, ALWAYS. "approve $50,000" is not a decision anybody should make
      // without seeing what it is replacing.
      budget_cents: cp.budget_cents,
      pending_budget_cents: cp.pending_budget_cents,
      submitted_by_email: cp.budget_submitted_by ? emailById.get(cp.budget_submitted_by) ?? null : null,
      waiting_ms: Math.max(0, now - (cp.budget_submitted_at ?? cp.created_at)),
      approvals: {
        have: progress.have,
        need: progress.need,
        remaining: progress.remaining,
        approvers: progress.approvers.map((id) => emailById.get(id) ?? null).filter((e) => !!e)
      },
      can_approve: verdict.allowed,
      approve_blocked_reason: verdict.allowed ? null : verdict.reason
    };
  });
}
__name(budgetQueueItems, "budgetQueueItems");
studioRoutes.patch("/posts/:id", requireRole("editor"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const payload = await readJson(c);
  if (!payload) return c.json({ error: "invalid JSON body" }, 400);
  const { body, status } = payload;
  const existing = await getPost(c.env.DB, accountId, id);
  if (!existing) return c.json({ error: "not found" }, 404);
  const isDecision = status === "approved" || status === "rejected";
  const willReview = isDecision && existing.status !== "published";
  if (isDecision) {
    const user = await findUserById(c.env.DB, userId);
    if (!user || !atLeast(user.role, "approver")) return c.json({ error: "insufficient role" }, 403);
  }
  if (willReview && !canReview(existing.status))
    return c.json({ error: `cannot review a post in status "${existing.status}"` }, 409);
  if (willReview && status === "approved") {
    const policy = await getApprovalPolicy(c.env.DB, accountId);
    const casts = await listApprovals(c.env.DB, accountId, id);
    const verdict = evaluateCast({ policy, post: existing, actorUserId: userId, casts, decision: "approved" });
    if (!verdict.allowed) return c.json({ error: verdict.message, reason: verdict.reason }, 403);
  }
  if (typeof body === "string" && body !== existing.body) {
    await recordCorrection(c.env.DB, accountId, existing.brand_id, id, existing.body, body);
    await updateBody(c.env.DB, accountId, id, body);
  }
  let approval;
  if (typeof status === "string" && ["draft", "approved", "rejected", "ready"].includes(status) && existing.status !== "published") {
    if (willReview) {
      const result = await decideOnPost(c.env, accountId, userId, existing, status);
      if (result.outcome === "blocked") return c.json({ error: result.message, reason: result.reason }, 403);
      if (result.outcome === "partial" || result.outcome === "changed") approval = result.progress;
    } else if (existing.status !== status) {
      await setStatus(c.env.DB, accountId, id, status);
      await auditAsUser(c.env.DB, accountId, userId, {
        action: "post.status_changed",
        entity_type: "post",
        entity_id: id,
        summary: `Status ${existing.status} \u2192 ${status}`,
        meta: { from: existing.status, to: status }
      });
    }
  }
  return c.json({ ok: true, ...approval ? { approval } : {} });
});
function deletionMeta(post) {
  return { platform: post.platform, status: post.status, brand_id: post.brand_id };
}
__name(deletionMeta, "deletionMeta");
async function forgetPostImage(env, accountId, imageKey) {
  if (!imageKey) return;
  try {
    await deleteMediaKeys(env.MEDIA, accountId, [imageKey]);
  } catch {
  }
}
__name(forgetPostImage, "forgetPostImage");
studioRoutes.delete("/posts/:id", requireRole("editor"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  await deletePost(c.env.DB, accountId, id);
  await forgetPostImage(c.env, accountId, post.image_key);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "post.deleted",
    entity_type: "post",
    entity_id: id,
    summary: `Deleted ${post.platform} post (${post.status})`,
    meta: deletionMeta(post)
  });
  return c.json({ ok: true });
});
studioRoutes.post("/posts/bulk", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const payload = await readJson(c);
  if (!payload) return c.json({ error: "invalid JSON body" }, 400);
  const { ids, action } = payload;
  if (!Array.isArray(ids) || ids.length === 0) return c.json({ error: "ids required" }, 400);
  if (typeof action !== "string" || !["approve", "reject", "delete"].includes(action))
    return c.json({ error: "bad action" }, 400);
  if (ids.length > 200) return c.json({ error: "too many" }, 400);
  if (action === "approve" || action === "reject") {
    const user = await findUserById(c.env.DB, c.get("userId"));
    if (!user || !atLeast(user.role, "approver")) return c.json({ error: "insufficient role" }, 403);
  }
  const userId = c.get("userId");
  const uniqueIds = [...new Set(ids.map(String))];
  const rate = await checkRate(c.env.RL, workflowKey(accountId), WORKFLOW_LIMIT, WORKFLOW_WINDOW_SEC, uniqueIds.length);
  if (!rate.ok) return rateLimited(c, rate.retryAfter);
  let n = 0;
  let approved = 0, partial = 0, blocked = 0;
  for (const id of uniqueIds) {
    const post = await getPost(c.env.DB, accountId, id);
    if (!post) continue;
    if (post.status === "published") continue;
    if (action === "delete") {
      await deletePost(c.env.DB, accountId, post.id);
      await forgetPostImage(c.env, accountId, post.image_key);
      await auditAsUser(c.env.DB, accountId, userId, {
        action: "post.deleted",
        entity_type: "post",
        entity_id: post.id,
        summary: `Deleted ${post.platform} post (${post.status})`,
        meta: { ...deletionMeta(post), bulk: true }
      });
      n++;
      continue;
    }
    const result = await decideOnPost(
      c.env,
      accountId,
      userId,
      post,
      action === "approve" ? "approved" : "rejected",
      void 0,
      { email: false }
    );
    if (result.outcome === "changed") {
      n++;
      if (action === "approve") approved++;
    } else if (result.outcome === "partial") partial++;
    else if (result.outcome === "blocked") blocked++;
  }
  return c.json({ ok: true, affected: n, approved, partial, blocked });
});
var NEVER_SHIPPABLE = ["rejected", "pending_review"];
function terminalRefusal(status, verb) {
  return NEVER_SHIPPABLE.includes(status) ? `a ${status} post cannot be ${verb} \u2014 resubmit it for review first` : null;
}
__name(terminalRefusal, "terminalRefusal");
studioRoutes.post("/posts/:id/schedule", requireRole("approver"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const { when } = await c.req.json();
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const refusal = terminalRefusal(post.status, "scheduled");
  if (refusal) return c.json({ error: refusal }, 409);
  const settings = await getSettings(c.env.DB, accountId);
  if (settings.social_requires_approval && !["approved", "ready"].includes(post.status)) {
    return c.json({ error: "approval required before scheduling" }, 409);
  }
  const whenMs = Number(when);
  if (!Number.isFinite(whenMs)) return c.json({ error: "invalid when" }, 400);
  if (whenMs < Date.now() - 6e4) return c.json({ error: "cannot schedule in the past" }, 400);
  await schedulePost(c.env.DB, accountId, id, whenMs);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "post.scheduled",
    entity_type: "post",
    entity_id: id,
    summary: `Scheduled ${post.platform} post for autonomous publish`,
    meta: { platform: post.platform, from: post.status, scheduled_at: whenMs }
  });
  return c.json({ ok: true });
});
studioRoutes.post("/posts/:id/publish", requireRole("approver"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const refusal = terminalRefusal(post.status, "published");
  if (refusal) return c.json({ error: refusal }, 409);
  const settings = await getSettings(c.env.DB, accountId);
  if (settings.social_requires_approval && !["approved", "ready"].includes(post.status)) {
    return c.json({ error: "approval required before publishing" }, 409);
  }
  const conn = await resolveConnection(c.env, accountId, post.platform);
  const result = await publishToChannel(post, conn);
  if (!result.ok) return c.json({ error: "publish failed", detail: result.error }, 502);
  await markPublished(c.env.DB, accountId, id, nowMs());
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "post.published",
    entity_type: "post",
    entity_id: id,
    summary: `Published to ${post.platform}`,
    meta: { platform: post.platform, from: post.status, external_id: result.externalId ?? null }
  });
  return c.json({ ok: true, externalId: result.externalId });
});
studioRoutes.post("/posts/:id/retry-publish", requireRole("approver"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  if (post.status !== "failed")
    return c.json({ error: `only a failed post can be retried \u2014 this one is ${post.status}` }, 409);
  const whenMs = nowMs();
  if (!await retryFailedPublish(c.env.DB, accountId, id, whenMs))
    return c.json({ error: "post is no longer failed" }, 409);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "post.publish_retried",
    entity_type: "post",
    entity_id: id,
    summary: `Requeued failed ${post.platform} post for autonomous publish`,
    meta: {
      platform: post.platform,
      failed_attempts: post.publish_attempts ?? 0,
      // Already sanitised when it was written (src/publish/failure.ts) — never re-derived
      // from a raw connector string here.
      last_error: post.publish_last_error ?? null,
      failed_at: post.publish_failed_at ?? null,
      scheduled_at: whenMs
    }
  });
  return c.json({ ok: true, scheduled_at: whenMs });
});
studioRoutes.post("/posts/:id/to-scroll", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const conn = await resolveConnection(c.env, accountId, "scroll");
  if (!conn) return c.json({ error: "connect Scroll first (Settings \u2192 Connected channels)", configured: false }, 400);
  if (!post.image_key) return c.json({ error: "generate an image for this post first" }, 400);
  const imgObj = await c.env.MEDIA.get(post.image_key);
  if (!imgObj) return c.json({ error: "image missing" }, 400);
  const video = await imageToVideo(c.env, await imgObj.arrayBuffer());
  if (!video) return c.json({ error: "video generation not configured \u2014 add a video generator (Higgsfield) to auto-post to Scroll", configured: false }, 503);
  const form2 = new FormData();
  form2.set("video", new Blob([video], { type: "video/mp4" }), "promo.mp4");
  form2.set("caption", post.body.slice(0, 200));
  form2.set("price", "0");
  form2.set("currency", "EGP");
  const productUrl = conn.creds.productUrl ? String(conn.creds.productUrl) : "https://pushholding.com";
  form2.set("product_url", productUrl);
  form2.set("source", "push-marketing-system");
  if (conn.creds.merchantHandle) form2.set("merchant_handle", String(conn.creds.merchantHandle));
  const _ingestUrl = String(conn.creds.ingestUrl);
  const _useBinding = c.env.SCROLL && new URL(_ingestUrl).hostname.endsWith(".workers.dev");
  const res = _useBinding ? await c.env.SCROLL.fetch(_ingestUrl, { method: "POST", headers: { "x-ingest-key": String(conn.creds.ingestKey) }, body: form2 }) : await fetch(_ingestUrl, { method: "POST", headers: { "x-ingest-key": String(conn.creds.ingestKey) }, body: form2 });
  if (!res.ok) return c.json({ error: "scroll rejected the promo", status: res.status }, 502);
  const data = await res.json().catch(() => ({}));
  if (data && data.id != null) await recordScrollPush(c.env.DB, accountId, id, String(data.id));
  return c.json({ ok: true, scroll: data });
});
studioRoutes.post("/posts/:id/sync-scroll", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const push = await getScrollPush(c.env.DB, accountId, id);
  if (!push) return c.json({ error: "this post wasn't sent to Scroll" }, 400);
  const conn = await resolveConnection(c.env, accountId, "scroll");
  if (!conn) return c.json({ error: "connect Scroll first" }, 400);
  const origin = new URL(String(conn.creds.ingestUrl)).origin;
  const _url = `${origin}/api/ingest/economics/${push.scroll_post_id}`;
  let eco;
  try {
    const useBinding = c.env.SCROLL && new URL(_url).hostname.endsWith(".workers.dev");
    const res = useBinding ? await c.env.SCROLL.fetch(_url, { headers: { "x-ingest-key": String(conn.creds.ingestKey) } }) : await fetch(_url, { headers: { "x-ingest-key": String(conn.creds.ingestKey) } });
    if (!res.ok) return c.json({ error: "could not fetch Scroll economics", status: res.status }, 502);
    eco = await res.json();
  } catch {
    return c.json({ error: "could not reach Scroll" }, 502);
  }
  await recordMetric(c.env.DB, accountId, id, {
    revenue_cents: Number(eco.revenue_cents) || 0,
    spend_cents: Number(eco.spend_cents) || 0,
    impressions: Number(eco.impressions) || 0,
    clicks: Number(eco.taps) || 0
  });
  return c.json({ ok: true, synced: { revenue_cents: eco.revenue_cents, spend_cents: eco.spend_cents, roi_pct: eco.roi_pct } });
});
studioRoutes.post("/posts/:id/image", requireRole("editor"), rateLimit({ limit: 60, windowSec: 86400, keyFn: /* @__PURE__ */ __name((c) => `img:${c.get("accountId")}`, "keyFn") }), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const prompt = `Social media photo for an ${post.platform} post. On-brand, vibrant, no text overlay. Post copy: ${post.body}`.slice(0, 900);
  let bytes;
  try {
    bytes = await generateImage(c.env.AI, c.env.WORKERS_AI_IMAGE_MODEL, prompt);
  } catch {
    return c.json({ error: "image generation failed \u2014 please try again" }, 502);
  }
  const key = `${accountId}/${id}.jpg`;
  await c.env.MEDIA.put(key, bytes, { httpMetadata: { contentType: "image/jpeg" } });
  await setImageKey(c.env.DB, accountId, id, key);
  return c.json({ ok: true, image_key: key });
});
studioRoutes.get("/calendar", requireRole("viewer"), async (c) => {
  const posts = await listPosts(c.env.DB, c.get("accountId"));
  const items = posts.filter((p) => p.scheduled_at != null || p.published_at != null).map((p) => ({
    id: p.id,
    when: p.published_at ?? p.scheduled_at,
    // published date wins if present
    status: p.status,
    platform: p.platform,
    snippet: (p.body ?? "").slice(0, 60),
    // Only the COUNT, so the grid can mark a post that is mid-backoff — still
    // `scheduled`, but already failing — instead of painting it as healthy. The error
    // text, the attempt budget and the Retry control stay on the studio row; widening
    // this payload to carry them would put a third-party error string on a surface
    // that has no room to show it.
    publish_attempts: p.publish_attempts ?? 0
  }));
  return c.json({ items });
});
studioRoutes.get("/export", requireRole("viewer"), async (c) => {
  const posts = (await listPosts(c.env.DB, c.get("accountId"))).filter((p) => p.status === "approved" || p.status === "ready");
  const esc = /* @__PURE__ */ __name((v) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  }, "esc");
  const rows = ["platform,goal,status,body", ...posts.map((p) => [p.platform, p.goal, p.status, p.body].map(esc).join(","))];
  return new Response(rows.join("\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="posts.csv"' }
  });
});

// src/routes/settings.ts
var settingsRoutes = new Hono2();
settingsRoutes.use("*", requireAuth);
settingsRoutes.get("/", async (c) => c.json(await getSettings(c.env.DB, c.get("accountId"))));
function readThreshold(raw2) {
  if (raw2 === void 0) return { ok: true, value: void 0 };
  if (typeof raw2 !== "number" || !Number.isInteger(raw2) || raw2 < 1 || raw2 > MAX_APPROVALS_REQUIRED) return { ok: false };
  return { ok: true, value: raw2 };
}
__name(readThreshold, "readThreshold");
function readBudgetThreshold(raw2) {
  if (raw2 === void 0) return { ok: true, value: void 0 };
  if (!isCentsInput(raw2)) return { ok: false };
  return { ok: true, value: raw2 };
}
__name(readBudgetThreshold, "readBudgetThreshold");
settingsRoutes.patch("/", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const payload = await c.req.json().catch(() => null);
  if (payload === null || typeof payload !== "object" || Array.isArray(payload))
    return c.json({ error: "invalid JSON body" }, 400);
  const body = payload;
  const threshold = readThreshold(body.approvals_required);
  if (!threshold.ok)
    return c.json({ error: `approvals_required must be 1 or ${MAX_APPROVALS_REQUIRED}` }, 400);
  if (body.allow_self_approve !== void 0 && typeof body.allow_self_approve !== "boolean")
    return c.json({ error: "allow_self_approve must be true or false" }, 400);
  const selfApprove = body.allow_self_approve;
  const budget = readBudgetThreshold(body.budget_approval_cents);
  if (!budget.ok)
    return c.json({ error: `budget_approval_cents must be a whole number of cents between 0 and ${MAX_BUDGET_CENTS}` }, 400);
  const before = await getSettings(c.env.DB, accountId).catch(() => null);
  const dialSent = body.social_requires_approval !== void 0;
  const to = !!body.social_requires_approval;
  if (dialSent) await setSocialApproval(c.env.DB, accountId, to);
  if (threshold.value !== void 0 || selfApprove !== void 0)
    await setApprovalPolicy(c.env.DB, accountId, { approvals_required: threshold.value, allow_self_approve: selfApprove });
  if (budget.value !== void 0) await setBudgetThreshold(c.env.DB, accountId, budget.value);
  const from = before?.social_requires_approval;
  if (dialSent && from !== to) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "settings.approval_changed",
      entity_type: "account",
      entity_id: accountId,
      summary: to ? "Turned ON the approval requirement for social posts" : "Turned OFF the approval requirement for social posts",
      meta: { from: from ?? null, to }
    });
  }
  const movedThreshold = threshold.value !== void 0 && before?.approvals_required !== threshold.value;
  const movedSelf = selfApprove !== void 0 && before?.allow_self_approve !== selfApprove;
  if (movedThreshold || movedSelf) {
    const parts = [];
    if (movedThreshold) parts.push(`sign-off now needs ${threshold.value} approval${threshold.value === 1 ? "" : "s"}`);
    if (movedSelf) parts.push(selfApprove ? "authors may approve their own posts" : "authors may no longer approve their own posts");
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "settings.approval_policy_changed",
      entity_type: "account",
      entity_id: accountId,
      summary: `Changed the approval policy \u2014 ${parts.join("; ")}`,
      meta: {
        ...movedThreshold ? { approvals_required: { from: before?.approvals_required ?? null, to: threshold.value } } : {},
        ...movedSelf ? { allow_self_approve: { from: before?.allow_self_approve ?? null, to: selfApprove } } : {}
      }
    });
  }
  const movedBudget = budget.value !== void 0 && before?.budget_approval_cents !== budget.value;
  if (movedBudget) {
    const wasOn = !!before?.budget_approval_cents;
    const nowOn = budget.value > 0;
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "settings.budget_approval_changed",
      entity_type: "account",
      entity_id: accountId,
      summary: nowOn ? `Campaign budgets above ${formatCents(budget.value)} now need approval` : "Turned OFF budget approval for campaigns",
      meta: { from: before?.budget_approval_cents ?? null, to: budget.value, was_enabled: wasOn, is_enabled: nowOn }
    });
  }
  return c.json(await getSettings(c.env.DB, accountId));
});

// src/db/audience.ts
async function recordFollowers(db, accountId, brandId, platform, followers) {
  await db.prepare("INSERT INTO audience_stats (id,account_id,brand_id,platform,followers,recorded_at) VALUES (?,?,?,?,?,?)").bind(crypto.randomUUID(), accountId, brandId, platform, Math.max(0, Math.trunc(followers)), Date.now()).run();
}
__name(recordFollowers, "recordFollowers");
async function listAudience(db, accountId, brandId) {
  const { results } = await db.prepare("SELECT * FROM audience_stats WHERE account_id = ? AND brand_id = ? ORDER BY recorded_at DESC").bind(accountId, brandId).all();
  return results;
}
__name(listAudience, "listAudience");

// src/measure/audience.ts
function audienceByPlatform(stats) {
  const byPlat = /* @__PURE__ */ new Map();
  for (const s of stats) {
    const arr = byPlat.get(s.platform) ?? [];
    arr.push(s);
    byPlat.set(s.platform, arr);
  }
  const out = [];
  for (const [platform, arr] of byPlat) {
    const sorted = [...arr].sort((a, b) => b.recorded_at - a.recorded_at);
    const latest = sorted[0];
    const prev = sorted[1];
    out.push({ platform, followers: latest.followers, change: prev ? latest.followers - prev.followers : null, recorded_at: latest.recorded_at });
  }
  return out.sort((a, b) => b.followers - a.followers);
}
__name(audienceByPlatform, "audienceByPlatform");

// src/routes/metrics.ts
var metricsRoutes = new Hono2();
metricsRoutes.use("*", requireAuth);
metricsRoutes.get("/summary", requireRole("viewer"), async (c) => {
  const metrics = await listMetrics(c.env.DB, c.get("accountId"));
  return c.json(summarize(metrics));
});
metricsRoutes.get("/by-post", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const metrics = await listMetrics(c.env.DB, accountId);
  const posts = await listPosts(c.env.DB, accountId);
  const pmap = new Map(posts.map((p) => [p.id, p]));
  const rows = summarizeByPost(metrics).map((r) => ({
    ...r,
    platform: pmap.get(r.post_id)?.platform ?? "unknown",
    snippet: (pmap.get(r.post_id)?.body ?? "").slice(0, 80)
  })).sort((a, b) => b.revenue_cents - a.revenue_cents);
  return c.json({ posts: rows });
});
metricsRoutes.get("/by-platform", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const metrics = await listMetrics(c.env.DB, accountId);
  const posts = await listPosts(c.env.DB, accountId);
  const platformOf = new Map(posts.map((p) => [p.id, p.platform]));
  const rows = summarizeByGroup(metrics, (postId) => platformOf.get(postId) ?? "unknown").sort((a, b) => b.revenue_cents - a.revenue_cents);
  return c.json({ platforms: rows });
});
metricsRoutes.get("/trend", requireRole("viewer"), async (c) => {
  const raw2 = c.req.query("days");
  let days = TREND_DEFAULT_DAYS;
  if (raw2 !== void 0) {
    const n = Number(raw2);
    if (!Number.isInteger(n) || n < 1 || n > TREND_MAX_DAYS) {
      return c.json({ error: `days must be an integer between 1 and ${TREND_MAX_DAYS}` }, 400);
    }
    days = n;
  }
  const metrics = await listMetrics(c.env.DB, c.get("accountId"));
  return c.json({ days, series: bucketByDay(metrics, { days }) });
});
metricsRoutes.post("/audience", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const { platform, followers, brandId } = await c.req.json();
  if (typeof platform !== "string" || !platform) return c.json({ error: "platform required" }, 400);
  if (!Number.isFinite(Number(followers))) return c.json({ error: "followers must be a number" }, 400);
  const brand = brandId ? await getBrandForAccount(c.env.DB, accountId, brandId) : await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ error: "no brand" }, 400);
  await recordFollowers(c.env.DB, accountId, brand.id, platform, Number(followers));
  return c.json({ ok: true });
});
metricsRoutes.get("/audience", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ platforms: [], total: 0 });
  const stats = await listAudience(c.env.DB, accountId, brand.id);
  const platforms = audienceByPlatform(stats);
  const total = platforms.reduce((a, p) => a + p.followers, 0);
  return c.json({ platforms, total });
});
metricsRoutes.post("/:postId", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const postId = c.req.param("postId");
  const post = await getPost(c.env.DB, accountId, postId);
  if (!post) return c.json({ error: "not found" }, 404);
  const body = await c.req.json();
  await recordMetric(c.env.DB, accountId, postId, body);
  return c.json({ ok: true });
});

// src/routes/team.ts
var teamRoutes = new Hono2();
teamRoutes.use("*", requireAuth);
var INVITE_TTL_SEC = 604800;
var safe = /* @__PURE__ */ __name((u) => ({ id: u.id, email: u.email, role: u.role, created_at: u.created_at }), "safe");
var isRole = /* @__PURE__ */ __name((r) => typeof r === "string" && ROLES.includes(r), "isRole");
teamRoutes.get("/", requireRole("viewer"), async (c) => {
  const members = await listMembers(c.env.DB, c.get("accountId"));
  return c.json({ members: members.map(safe) });
});
teamRoutes.post("/invite", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const { email, role } = await c.req.json();
  if (typeof email !== "string" || !email) return c.json({ error: "email required" }, 400);
  if (!isRole(role) || role === "owner") return c.json({ error: "invalid role" }, 400);
  const inviter = await findUserById(c.env.DB, c.get("userId"));
  if (!inviter || rank(role) > rank(inviter.role)) return c.json({ error: "cannot grant a role above your own" }, 403);
  const existing = await findUserByEmail(c.env.DB, email);
  if (existing && existing.account_id === accountId) return c.json({ error: "already a member" }, 409);
  if (existing) return c.json({ error: "email already in use" }, 409);
  const { plan } = await planLimits(c.env, accountId);
  const members = await listMembers(c.env.DB, accountId);
  if (!withinLimit(members.length, plan.limits.members))
    return c.json({ error: "team member limit reached \u2014 upgrade your plan", upgrade: true }, 402);
  const placeholder = await hashPassword(crypto.randomUUID());
  const member = await createMember(c.env.DB, accountId, email, placeholder, role);
  const token = crypto.randomUUID();
  await c.env.RL.put("invite:" + token, JSON.stringify({ userId: member.id, accountId }), { expirationTtl: INVITE_TTL_SEC });
  const inviteUrl = new URL(c.req.url).origin + "/join?token=" + token;
  const acct = await c.env.DB.prepare("SELECT name FROM accounts WHERE id = ?").bind(accountId).first();
  const tpl = inviteEmail({ accountName: acct?.name ?? "your team", inviteUrl, role });
  const emailRes = await sendEmail(c.env, { to: email, subject: tpl.subject, html: tpl.html, text: tpl.text });
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "user.invited",
    entity_type: "user",
    entity_id: member.id,
    summary: `Invited ${email} as ${role}`,
    meta: { email, role, emailed: emailRes.sent }
  });
  return c.json({ inviteToken: token, inviteUrl, emailed: emailRes.sent });
});
teamRoutes.patch("/:userId", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.req.param("userId");
  const { role } = await c.req.json();
  if (!isRole(role) || role === "owner") return c.json({ error: "invalid role" }, 400);
  const target = await findUserById(c.env.DB, userId);
  if (!target || target.account_id !== accountId) return c.json({ error: "not found" }, 404);
  if (target.role === "owner") return c.json({ error: "cannot change an owner's role" }, 403);
  const actor = await findUserById(c.env.DB, c.get("userId"));
  if (!actor || rank(role) > rank(actor.role)) return c.json({ error: "cannot grant a role above your own" }, 403);
  await setMemberRole(c.env.DB, accountId, userId, role);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "user.role_changed",
    entity_type: "user",
    entity_id: userId,
    summary: `Changed ${target.email}'s role from ${target.role} to ${role}`,
    meta: { from: target.role, to: role, email: target.email }
  });
  return c.json({ ok: true });
});
teamRoutes.delete("/:userId", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.req.param("userId");
  const found = await findUserById(c.env.DB, userId).catch(() => null);
  const target = found?.account_id === accountId ? found : null;
  const removed = await removeMember(c.env.DB, accountId, userId);
  if (removed) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "user.removed",
      entity_type: "user",
      entity_id: userId,
      summary: `Removed ${target?.email ?? "a member"} from the team`,
      meta: { email: target?.email ?? null, role: target?.role ?? null }
    });
  }
  return c.json({ ok: true });
});

// src/db/research.ts
async function saveReport(db, accountId, brandId, kind, title2, input2, content) {
  const id = crypto.randomUUID();
  await db.prepare("INSERT INTO research_reports (id,account_id,brand_id,kind,title,input,content,created_at) VALUES (?,?,?,?,?,?,?,?)").bind(id, accountId, brandId, kind, title2, input2, content, Date.now()).run();
  return id;
}
__name(saveReport, "saveReport");
async function listReports(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM research_reports WHERE account_id = ? ORDER BY created_at DESC").bind(accountId).all();
  return results;
}
__name(listReports, "listReports");
async function getReport(db, accountId, id) {
  return await db.prepare("SELECT * FROM research_reports WHERE id = ? AND account_id = ?").bind(id, accountId).first();
}
__name(getReport, "getReport");
async function deleteReport(db, accountId, id) {
  await db.prepare("DELETE FROM research_reports WHERE id = ? AND account_id = ?").bind(id, accountId).run();
}
__name(deleteReport, "deleteReport");
async function setShareToken(db, accountId, id, token) {
  await db.prepare("UPDATE research_reports SET share_token = ? WHERE id = ? AND account_id = ?").bind(token, id, accountId).run();
}
__name(setShareToken, "setShareToken");
async function getReportByToken(db, token) {
  if (!token) return null;
  return await db.prepare("SELECT * FROM research_reports WHERE share_token = ?").bind(token).first();
}
__name(getReportByToken, "getReportByToken");

// src/demo/seed.ts
async function seedDemo(env, accountId, userId) {
  const now = Date.now();
  const brand = await createBrand(env.DB, accountId, "Demo \u2014 Nimbus Coffee");
  await addFact(env.DB, accountId, brand.id, "voice", "warm, witty, effortless \u2014 never corporate");
  await addFact(env.DB, accountId, brand.id, "audience", "urban 22\u201335 remote workers & cafe regulars");
  await addFact(env.DB, accountId, brand.id, "offer", "single-origin subscription, cozy co-working cafe");
  await addFact(env.DB, accountId, brand.id, "dont", "never discount below 15%; no politics");
  await setActiveBrand(env.DB, accountId, brand.id);
  const igBodies = [
    "Weekend plans? Start them here \u2615 New single-origin just dropped.",
    "Your laptop + our Wi-Fi + a flat white = productive bliss."
  ];
  const liBodies = ["We roast Monday, it's on your desk Wednesday. That's the whole pitch."];
  const ttBodies = ["POV: you found the cafe that actually lets you stay all day."];
  await insertDrafts(env.DB, accountId, brand.id, "instagram", "drive weekend footfall", igBodies);
  await insertDrafts(env.DB, accountId, brand.id, "linkedin", "grow the subscription", liBodies);
  await insertDrafts(env.DB, accountId, brand.id, "tiktok", "brand awareness", ttBodies);
  const seededPosts = igBodies.length + liBodies.length + ttBodies.length;
  const posts = await listPosts(env.DB, accountId);
  let approvedCount = 0;
  let publishedCount = 0;
  const seedMetric = /* @__PURE__ */ __name(async (idx, impressions, clicks, spendC, revC, publish, likes = 0, comments = 0, shares = 0) => {
    const p = posts[idx];
    if (!p) return;
    await setStatus(env.DB, accountId, p.id, "approved");
    approvedCount++;
    if (publish) {
      await markPublished(env.DB, accountId, p.id, now);
      publishedCount++;
    }
    await recordMetric(env.DB, accountId, p.id, { impressions, clicks, spend_cents: spendC, revenue_cents: revC, likes, comments, shares });
  }, "seedMetric");
  await seedMetric(0, 8200, 410, 4e3, 26e3, true, 540, 96, 120);
  await seedMetric(1, 5400, 190, 3e3, 9e3, true, 210, 34, 41);
  await seedMetric(2, 12e3, 250, 8e3, 6e3, true, 180, 22, 15);
  await seedMetric(3, 3e3, 300, 1500, 21e3, false, 620, 140, 210);
  for (const [plat, a, b] of [["instagram", 4200, 4880], ["tiktok", 9100, 10450], ["linkedin", 1300, 1520]]) {
    await recordFollowers(env.DB, accountId, brand.id, plat, a);
    await recordFollowers(env.DB, accountId, brand.id, plat, b);
  }
  const strategy = {
    positioning_summary: "Nimbus is the neighborhood cafe that doubles as your favorite desk \u2014 cozy, unhurried, quietly excellent coffee.",
    pillars: [{ theme: "The third place", why: "Own 'work-friendly cafe' in the city" }, { theme: "Bean stories", why: "Justify premium via origin + craft" }, { theme: "Regulars & rituals", why: "Community drives retention" }],
    cadence: [{ platform: "instagram", frequency: "4\xD7/week", formats: ["reels", "carousels"] }, { platform: "tiktok", frequency: "3\xD7/week", formats: ["POV", "behind-the-bar"] }],
    angles_by_persona: [{ persona: "Remote worker", angles: ["all-day desk", "reliable wifi", "the 3pm reset"] }],
    starter_calendar: [{ week: 1, platform: "instagram", pillar: "The third place", idea: "A day at Nimbus, hour by hour", goal: "show it's the best place to work all day" }]
  };
  await saveReport(env.DB, accountId, brand.id, "strategy", "Content strategy \u2014 Nimbus Coffee", JSON.stringify({ demo: true }), JSON.stringify(strategy));
  await auditAsUser(env.DB, accountId, userId, {
    action: "demo.seeded",
    entity_type: "account",
    entity_id: accountId,
    summary: "Loaded demo data into this account (demo posts were approved/published by the seeder, not by a reviewer)",
    meta: {
      brand_id: brand.id,
      brand_name: brand.name,
      posts: seededPosts,
      approved: approvedCount,
      published: publishedCount,
      reports: 1
    }
  });
  return { brandId: brand.id };
}
__name(seedDemo, "seedDemo");

// src/export/account-export.ts
var EXPORT_ROW_CAP = 5e4;
var EXPORT_TABLE_POLICIES = {
  // Non-sensitive account content — exported in full.
  metrics: { mode: "all" },
  corrections: { mode: "all" },
  post_comments: { mode: "all" },
  post_approvals: { mode: "all" },
  entity_approvals: { mode: "all" },
  scroll_pushes: { mode: "all" },
  posts: { mode: "all" },
  campaigns: { mode: "all" },
  recurring_jobs: { mode: "all" },
  audience_stats: { mode: "all" },
  brand_facts: { mode: "all" },
  brands: { mode: "all" },
  usage: { mode: "all" },
  notifications: { mode: "all" },
  notify_prefs: { mode: "all" },
  // Tables with a credential/token/hash column — explicit allowlist, secret column dropped.
  research_reports: { mode: "columns", columns: ["id", "account_id", "brand_id", "kind", "title", "input", "content", "created_at"] },
  // excludes share_token
  connections: { mode: "columns", columns: ["id", "account_id", "platform", "created_at"] },
  // excludes credentials
  users: { mode: "columns", columns: ["id", "account_id", "email", "role", "created_at"] },
  // excludes password_hash
  settings: { mode: "columns", columns: ["account_id", "social_requires_approval", "active_brand_id", "wl_brand_name", "wl_accent", "wl_logo_key", "approvals_required", "allow_self_approve", "budget_approval_cents"] },
  // excludes dashboard_token
  // Extra (non-cascade) table — the account's own audit trail. `meta` is a JSON string, kept
  // verbatim; audit meta never carries a credential by construction (docs/DATA-RETENTION.md §2).
  audit_log: { mode: "columns", columns: ["seq", "id", "account_id", "actor_user_id", "actor_email", "actor_role", "action", "entity_type", "entity_id", "summary", "meta", "created_at"] }
};
async function assembleAccountExport(db, accountId, opts = {}) {
  const now = opts.now ?? Date.now();
  const rowCap = Math.max(1, Math.trunc(opts.rowCap ?? EXPORT_ROW_CAP));
  const account = await db.prepare(
    "SELECT id, name, created_at, plan, plan_status FROM accounts WHERE id = ?"
  ).bind(accountId).first();
  const tables = {};
  const truncated = [];
  for (const [table, policy] of Object.entries(EXPORT_TABLE_POLICIES)) {
    const cols = policy.mode === "all" ? "*" : policy.columns.join(", ");
    const { results } = await db.prepare(
      `SELECT ${cols} FROM ${table} WHERE account_id = ? ORDER BY rowid DESC LIMIT ?`
    ).bind(accountId, rowCap + 1).all();
    if (results.length > rowCap) {
      truncated.push(table);
      tables[table] = results.slice(0, rowCap);
    } else {
      tables[table] = results;
    }
  }
  return {
    format: "push-account-export",
    format_version: 1,
    account: account ?? null,
    exported_at: now,
    row_cap: rowCap,
    truncated,
    tables
  };
}
__name(assembleAccountExport, "assembleAccountExport");

// src/routes/account.ts
var accountRoutes = new Hono2();
accountRoutes.use("*", requireAuth);
accountRoutes.get("/", async (c) => {
  const user = await findUserById(c.env.DB, c.get("userId"));
  const acct = await c.env.DB.prepare("SELECT id,name FROM accounts WHERE id = ?").bind(c.get("accountId")).first();
  return c.json({ account: acct, email: user?.email, role: user?.role });
});
accountRoutes.get("/export", requireRole("owner"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const doc = await assembleAccountExport(c.env.DB, accountId, { now: Date.now() });
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "account.exported",
    entity_type: "account",
    entity_id: accountId,
    // Only counts and table names — never a row, an email or a token. This records the FACT
    // of the export, mirroring how the rest of the trail treats sensitive operations.
    summary: "Exported all account data",
    meta: { tables: Object.keys(doc.tables).length, truncated: doc.truncated, row_cap: doc.row_cap }
  });
  const date = new Date(doc.exported_at).toISOString().slice(0, 10);
  const filename = `push-export-${accountId}-${date}.json`;
  return new Response(JSON.stringify(doc, null, 2), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`
    }
  });
});
accountRoutes.post("/password", rateLimit({ limit: 10, windowSec: 900, keyFn: /* @__PURE__ */ __name((c) => "pw:" + c.get("userId"), "keyFn") }), async (c) => {
  const { oldPassword, newPassword } = await c.req.json();
  if (typeof newPassword !== "string" || newPassword.length < 6) return c.json({ error: "new password too short" }, 400);
  const user = await findUserById(c.env.DB, c.get("userId"));
  if (!user || !await verifyPassword(String(oldPassword ?? ""), user.password_hash))
    return c.json({ error: "current password is wrong" }, 403);
  await updatePassword(c.env.DB, user.id, await hashPassword(newPassword));
  await auditAsUser(c.env.DB, c.get("accountId"), user.id, {
    action: "user.password_changed",
    entity_type: "user",
    entity_id: user.id,
    summary: "Changed their password"
  });
  return c.json({ ok: true });
});
accountRoutes.post("/test-email", requireRole("admin"), async (c) => {
  const user = await findUserById(c.env.DB, c.get("userId"));
  if (!user) return c.json({ error: "no user" }, 400);
  const res = await sendEmail(c.env, { to: user.email, subject: "PUSH Marketing System \u2014 test email", html: "<p>It works. Your email is configured correctly.</p>", text: "It works." });
  return c.json(res);
});
accountRoutes.post("/seed-demo", requireRole("admin"), async (c) => {
  const { brandId } = await seedDemo(c.env, c.get("accountId"), c.get("userId"));
  return c.json({ ok: true, brandId });
});
accountRoutes.post("/dashboard-share", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  let token = await getDashboardToken(c.env.DB, accountId);
  if (!token) {
    token = crypto.randomUUID().replace(/-/g, "");
    await setDashboardToken(c.env.DB, accountId, token);
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "dashboard_share.created",
      entity_type: "account",
      entity_id: accountId,
      summary: "Created a public client-dashboard link (anyone with it can read this account's metrics)"
    });
  }
  return c.json({ token, url: new URL(c.req.url).origin + "/d/" + token });
});
accountRoutes.delete("/dashboard-share", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const existing = await getDashboardToken(c.env.DB, accountId).catch(() => null);
  await setDashboardToken(c.env.DB, accountId, null);
  if (existing) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "dashboard_share.revoked",
      entity_type: "account",
      entity_id: accountId,
      summary: "Revoked the public client-dashboard link"
    });
  }
  return c.json({ ok: true });
});
accountRoutes.delete("/", requireRole("owner"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const actor = await resolveActor(c.env.DB, userId);
  const logoKey = await getWhiteLabelLogoKey(c.env.DB, accountId);
  const sweep = await sweepAccountMedia(c.env.MEDIA, accountId);
  const logoDeleted = logoKey ? await deleteMediaKeys(c.env.MEDIA, accountId, [logoKey]) : 0;
  await deleteAccountCascade(c.env.DB, accountId);
  await recordAudit(c.env.DB, {
    account_id: accountId,
    ...actor,
    action: "account.deleted",
    entity_type: "account",
    entity_id: accountId,
    summary: "Deleted the account and all of its data",
    meta: { media_deleted: sweep.deleted + logoDeleted, media_complete: sweep.complete }
  });
  return c.json({ ok: true });
});
var whitelabelRoutes = new Hono2();
whitelabelRoutes.use("*", requireAuth);
var HEX = /^#[0-9a-fA-F]{6}$/;
whitelabelRoutes.get("/", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const s = await getSettings(c.env.DB, accountId);
  return c.json({
    account_id: accountId,
    brand_name: s.wl_brand_name ?? "",
    accent: s.wl_accent ?? "",
    has_logo: !!s.wl_logo_key
  });
});
whitelabelRoutes.post("/", requireRole("admin"), async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const fields = {};
  if ("brand_name" in body) {
    if (body.brand_name == null || String(body.brand_name).trim() === "") {
      fields.brand_name = null;
    } else {
      const name = String(body.brand_name).trim();
      if (name.length > 60) return c.json({ error: "brand name too long (max 60)" }, 400);
      fields.brand_name = name;
    }
  }
  if ("accent" in body) {
    if (body.accent == null || String(body.accent).trim() === "") {
      fields.accent = null;
    } else {
      const accent = String(body.accent).trim();
      if (!HEX.test(accent)) return c.json({ error: "accent must be a hex color like #1B2A44" }, 400);
      fields.accent = accent;
    }
  }
  const accountId = c.get("accountId");
  await setWhiteLabel(c.env.DB, accountId, fields);
  const changed = Object.keys(fields);
  if (changed.length > 0) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "whitelabel.changed",
      entity_type: "account",
      entity_id: accountId,
      summary: `Changed white-label branding (${changed.join(", ")})`,
      meta: { changed, ...fields }
    });
  }
  return c.json({ ok: true });
});
whitelabelRoutes.post("/logo", requireRole("admin"), async (c) => {
  const form2 = await c.req.formData().catch(() => null);
  const file = form2?.get("logo");
  if (!file || typeof file === "string") return c.json({ error: "provide a logo image file" }, 400);
  const type = file.type || "";
  if (!type.startsWith("image/")) return c.json({ error: "logo must be an image" }, 400);
  const buf = await file.arrayBuffer();
  if (buf.byteLength > 1024 * 1024) return c.json({ error: "logo too large (max 1MB)" }, 400);
  const accountId = c.get("accountId");
  const key = `wl/${accountId}.png`;
  const previous = await getWhiteLabelLogoKey(c.env.DB, accountId).catch(() => null);
  await c.env.MEDIA.put(key, buf, { httpMetadata: { contentType: type } });
  await setWhiteLabel(c.env.DB, accountId, { logo_key: key });
  if (previous && previous !== key) {
    await deleteMediaKeys(c.env.MEDIA, accountId, [previous]).catch(() => 0);
  }
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "whitelabel.changed",
    entity_type: "account",
    entity_id: accountId,
    summary: "Uploaded a new white-label logo",
    meta: { changed: ["logo_key"] }
  });
  return c.json({ ok: true });
});
whitelabelRoutes.delete("/logo", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const key = await getWhiteLabelLogoKey(c.env.DB, accountId).catch(() => null);
  await setWhiteLabel(c.env.DB, accountId, { logo_key: null });
  if (key) await deleteMediaKeys(c.env.MEDIA, accountId, [key]).catch(() => 0);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "whitelabel.changed",
    entity_type: "account",
    entity_id: accountId,
    summary: "Removed the white-label logo",
    meta: { changed: ["logo_key"] }
  });
  return c.json({ ok: true });
});

// src/research/competitor.ts
async function analyzeCompetitor(url, model, fetchImpl = fetch) {
  const clean = validateUrl(url);
  const res = await fetchImpl(clean, { headers: { "user-agent": "PUSH-Marketing-System-Bot/1.0" }, redirect: "manual" });
  if (res.status >= 300 && res.status < 400) throw new Error("redirects not allowed");
  if (!res.ok) throw new Error("fetch failed");
  const text = htmlToText(await res.text()).slice(0, 8e3);
  const system = `You are a competitive-strategy analyst. Analyze ONLY the provided website text \u2014 do NOT invent facts, traffic numbers, revenue, or follower counts you cannot see in the text. If something isn't evident, say so or leave it general. Output ONLY a JSON object with keys: name (string), positioning (string), offerings (string[]), strengths (string[]), weaknesses (string[]), opportunities_for_us (string[] \u2014 concrete gaps a competitor could exploit). No commentary.`;
  const user = `Competitor website text:
${text}

Return the JSON competitive analysis now.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject2(raw2);
  if (!obj) throw new Error("could not parse analysis");
  return sanitize(obj);
}
__name(analyzeCompetitor, "analyzeCompetitor");
function extractJsonObject2(text) {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}
__name(extractJsonObject2, "extractJsonObject");
function sanitize(o) {
  const str = /* @__PURE__ */ __name((v) => typeof v === "string" ? v.slice(0, 800) : "", "str");
  const arr = /* @__PURE__ */ __name((v) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 10).map((x) => x.slice(0, 300)) : [], "arr");
  return { name: str(o.name) || "Competitor", positioning: str(o.positioning), offerings: arr(o.offerings), strengths: arr(o.strengths), weaknesses: arr(o.weaknesses), opportunities_for_us: arr(o.opportunities_for_us) };
}
__name(sanitize, "sanitize");

// src/research/market.ts
async function fetchSource(url, fetchImpl = fetch) {
  const clean = validateUrl(url);
  const res = await fetchImpl(clean, { headers: { "user-agent": "PUSH-Marketing-System-Bot/1.0" }, redirect: "manual" });
  if (res.status >= 300 && res.status < 400) throw new Error("redirects not allowed");
  if (!res.ok) throw new Error("fetch failed");
  return { url: clean, text: htmlToText(await res.text()).slice(0, 4e3) };
}
__name(fetchSource, "fetchSource");
async function synthesizeMarket(topic, sources, model) {
  const numbered = sources.map((s, i) => `[Source ${i + 1}] ${s.url}
${s.text}`).join("\n\n---\n\n");
  const system = `You are a market research analyst. Use ONLY the provided sources. NEVER invent market sizes, growth rates, or statistics not present in the sources \u2014 if a number isn't in the sources, say "not stated in sources". Every figure or key claim in your output MUST cite the source it came from by its URL. Output ONLY a JSON object with keys: topic (string), overview (string), size_and_growth (string), trends (string[]), segments (string[]), opportunities (string[]), citations (array of {claim, source} where source is a source URL). No commentary.`;
  const user = `Topic: ${topic}

Sources:
${numbered}

Return the JSON market report now, citing sources for every number/claim.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject3(raw2);
  if (!obj) throw new Error("could not parse market report");
  return sanitize2(topic, obj, sources.map((s) => s.url));
}
__name(synthesizeMarket, "synthesizeMarket");
async function marketFromSources(topic, urls, model, fetchImpl = fetch) {
  const sources = [];
  for (const u of urls.slice(0, 6)) {
    try {
      sources.push(await fetchSource(u, fetchImpl));
    } catch {
    }
  }
  if (sources.length === 0) throw new Error("no readable sources");
  return synthesizeMarket(topic, sources, model);
}
__name(marketFromSources, "marketFromSources");
function extractJsonObject3(text) {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}
__name(extractJsonObject3, "extractJsonObject");
function sanitize2(topic, o, sourceUrls) {
  const str = /* @__PURE__ */ __name((v) => typeof v === "string" ? v.slice(0, 1500) : "", "str");
  const arr = /* @__PURE__ */ __name((v) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 12).map((x) => x.slice(0, 400)) : [], "arr");
  const cites = Array.isArray(o.citations) ? o.citations.filter((c) => c && typeof c.claim === "string" && typeof c.source === "string").slice(0, 20).map((c) => ({ claim: c.claim.slice(0, 400), source: c.source.slice(0, 400) })) : [];
  return {
    topic,
    overview: str(o.overview),
    size_and_growth: str(o.size_and_growth) || "not stated in sources",
    trends: arr(o.trends),
    segments: arr(o.segments),
    opportunities: arr(o.opportunities),
    citations: cites,
    sources: sourceUrls
  };
}
__name(sanitize2, "sanitize");

// src/research/personas.ts
async function generatePersonas(brandContext, notes, model) {
  const system = `You are an audience strategist. Using the brand context (and optional notes), produce 2-4 realistic buyer personas for THIS brand. Base them on the brand's stated audience/voice/offers \u2014 do not contradict them. Output ONLY a JSON object { "personas": [ { "name": string (a short persona label like "Busy Cafe Owner"), "snapshot": string (age/role/context, 1-2 sentences), "goals": string[], "pains": string[], "channels": string[] (where they spend time), "hooks": string[] (messaging angles that resonate) } ] }. No commentary.`;
  const user = `Brand context:
${brandContext}

Notes: ${notes || "(none)"}

Return the personas JSON now.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject4(raw2);
  if (!obj || !Array.isArray(obj.personas)) throw new Error("could not parse personas");
  return { personas: sanitizePersonas(obj.personas) };
}
__name(generatePersonas, "generatePersonas");
function extractJsonObject4(text) {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}
__name(extractJsonObject4, "extractJsonObject");
function sanitizePersonas(list) {
  const str = /* @__PURE__ */ __name((v) => typeof v === "string" ? v.slice(0, 500) : "", "str");
  const arr = /* @__PURE__ */ __name((v) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 8).map((x) => x.slice(0, 200)) : [], "arr");
  return list.filter((p) => p && typeof p === "object").slice(0, 4).map((p) => ({
    name: str(p.name),
    snapshot: str(p.snapshot),
    goals: arr(p.goals),
    pains: arr(p.pains),
    channels: arr(p.channels),
    hooks: arr(p.hooks)
  }));
}
__name(sanitizePersonas, "sanitizePersonas");

// src/research/benchmark.ts
async function buildBenchmark(topic, own, sources, model) {
  const numbered = sources.length ? sources.map((s, i) => `[Source ${i + 1}] ${s.url}
${s.text}`).join("\n\n---\n\n") : "(no sources provided)";
  const system = `You are a marketing analyst producing a benchmark. You are given the CLIENT'S OWN real numbers and optional industry sources. Compare the client's metrics to industry norms. CRITICAL: a "typical"/industry figure may ONLY be stated as grounded (grounded:true, with its source URL) if it appears in the provided sources. If no source supports an industry figure, either omit that row OR mark grounded:false and label the typical value clearly as "estimate \u2014 no source". Never fabricate a sourced number. Output ONLY JSON { "summary": string, "rows": [ { "metric": string, "yours": string, "typical": string, "verdict": string (e.g. "above average"/"below"/"on par"), "grounded": boolean, "source": string (url, only if grounded), "note": string } ] }. No commentary.`;
  const ownStr = JSON.stringify(own);
  const user = `Topic/industry: ${topic}
Client's own numbers: ${ownStr}
Industry sources:
${numbered}

Return the benchmark JSON now.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject5(raw2);
  if (!obj || !Array.isArray(obj.rows)) throw new Error("could not parse benchmark");
  return sanitizeBenchmark(obj);
}
__name(buildBenchmark, "buildBenchmark");
function extractJsonObject5(text) {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}
__name(extractJsonObject5, "extractJsonObject");
function sanitizeBenchmark(o) {
  const str = /* @__PURE__ */ __name((v) => typeof v === "string" ? v.slice(0, 400) : "", "str");
  const rows = (Array.isArray(o.rows) ? o.rows : []).filter((r) => r && typeof r === "object").slice(0, 15).map((r) => {
    const grounded = r.grounded === true;
    const row = {
      metric: str(r.metric),
      yours: str(r.yours),
      typical: str(r.typical),
      verdict: str(r.verdict),
      grounded
    };
    if (grounded && typeof r.source === "string" && r.source) row.source = r.source.slice(0, 400);
    if (typeof r.note === "string" && r.note) row.note = r.note.slice(0, 400);
    return row;
  });
  return { summary: str(o.summary), rows };
}
__name(sanitizeBenchmark, "sanitizeBenchmark");

// src/research/search.ts
async function webSearch(env, query, max = 5, fetchImpl = fetch) {
  if (!env.SEARCH_API_KEY) return null;
  try {
    const res = await fetchImpl("https://api.tavily.com/search", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ api_key: env.SEARCH_API_KEY, query, max_results: max, search_depth: "basic" })
    });
    if (!res.ok) return null;
    const data = await res.json();
    return (data.results ?? []).slice(0, max).map((r) => ({ url: r.url, title: r.title, snippet: r.content ?? "" }));
  } catch {
    return null;
  }
}
__name(webSearch, "webSearch");

// src/strategy/plan.ts
async function buildStrategy(brandContext, winners, notes, model) {
  const winnersBlock = winners.length ? `Posts that already performed well (make the strategy lean into what works):
${winners.map((w, i) => `- ${w}`).join("\n")}` : "(no performance data yet)";
  const system = `You are a senior content strategist. From the brand context, its winning posts, and optional notes, produce a concrete content strategy for THIS brand. Ground it in the brand's stated audience/voice/offers \u2014 do not contradict them. Output ONLY a JSON object:
{ "positioning_summary": string,
  "pillars": [ { "theme": string, "why": string } ],
  "cadence": [ { "platform": string, "frequency": string, "formats": string[] } ],
  "angles_by_persona": [ { "persona": string, "angles": string[] } ],
  "starter_calendar": [ { "week": number, "platform": string, "pillar": string, "idea": string, "goal": string } ] }
The "goal" in each calendar item is a short, ready-to-use content goal (one line) that could be handed to a post generator. No commentary.`;
  const user = `Brand context:
${brandContext}

${winnersBlock}

Notes: ${notes || "(none)"}

Return the strategy JSON now.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject6(raw2);
  if (!obj) throw new Error("could not parse strategy");
  return sanitize3(obj);
}
__name(buildStrategy, "buildStrategy");
function extractJsonObject6(text) {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}
__name(extractJsonObject6, "extractJsonObject");
function sanitize3(o) {
  const str = /* @__PURE__ */ __name((v, n) => typeof v === "string" ? v.slice(0, n) : "", "str");
  const arr = /* @__PURE__ */ __name((v, max, len) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, max).map((x) => x.slice(0, len)) : [], "arr");
  const pillars = Array.isArray(o.pillars) ? o.pillars.filter((p) => p && typeof p === "object").slice(0, 8).map((p) => ({ theme: str(p.theme, 300), why: str(p.why, 300) })) : [];
  const cadence = Array.isArray(o.cadence) ? o.cadence.filter((c) => c && typeof c === "object").slice(0, 10).map((c) => ({ platform: str(c.platform, 120), frequency: str(c.frequency, 120), formats: arr(c.formats, 6, 80) })) : [];
  const angles = Array.isArray(o.angles_by_persona) ? o.angles_by_persona.filter((a) => a && typeof a === "object").slice(0, 8).map((a) => ({ persona: str(a.persona, 120), angles: arr(a.angles, 8, 200) })) : [];
  const calendar = Array.isArray(o.starter_calendar) ? o.starter_calendar.filter((c) => c && typeof c === "object").slice(0, 16).map((c) => ({
    week: typeof c.week === "number" && isFinite(c.week) ? c.week : 0,
    platform: str(c.platform, 120),
    pillar: str(c.pillar, 120),
    idea: str(c.idea, 300),
    goal: str(c.goal, 200)
  })) : [];
  return {
    positioning_summary: str(o.positioning_summary, 1500),
    pillars,
    cadence,
    angles_by_persona: angles,
    starter_calendar: calendar
  };
}
__name(sanitize3, "sanitize");

// src/routes/research.ts
var RESEARCH_RATE_LIMIT = 40;
var RESEARCH_RATE_WINDOW_SEC = 86400;
var researchRateKey = /* @__PURE__ */ __name((accountId) => `research:${accountId}`, "researchRateKey");
var researchRoutes = new Hono2();
researchRoutes.use("*", requireAuth);
var researchLimit = rateLimit({
  limit: RESEARCH_RATE_LIMIT,
  windowSec: RESEARCH_RATE_WINDOW_SEC,
  keyFn: /* @__PURE__ */ __name((c) => researchRateKey(c.get("accountId")), "keyFn")
});
researchRoutes.post(
  "/competitor",
  requireRole("editor"),
  researchLimit,
  async (c) => {
    const accountId = c.get("accountId");
    const { url } = await c.req.json();
    if (typeof url !== "string" || !url) return c.json({ error: "url required" }, 400);
    let report;
    try {
      report = await analyzeCompetitor(url, makeModelFn(c.env));
    } catch {
      return c.json({ error: "could not analyze that URL \u2014 check it and try again" }, 502);
    }
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    const id = await saveReport(c.env.DB, accountId, brand?.id ?? null, "competitor", report.name, url, JSON.stringify(report));
    return c.json({ id, report });
  }
);
researchRoutes.post(
  "/market",
  requireRole("editor"),
  researchLimit,
  async (c) => {
    const accountId = c.get("accountId");
    const { topic, sourceUrls, search } = await c.req.json();
    if (typeof topic !== "string" || !topic) return c.json({ error: "topic required" }, 400);
    const model = makeModelFn(c.env);
    let report;
    try {
      if (Array.isArray(sourceUrls) && sourceUrls.length > 0) {
        report = await marketFromSources(topic, sourceUrls.map(String), model);
      } else if (search) {
        const hits = await webSearch(c.env, topic);
        if (!hits) return c.json({ error: "web search isn't configured \u2014 paste source URLs instead, or add a search key", configured: false }, 503);
        const sources = [];
        for (const h of hits.slice(0, 5)) {
          try {
            sources.push(await fetchSource(h.url));
          } catch {
          }
        }
        if (sources.length === 0) return c.json({ error: "could not read any search results \u2014 try providing source URLs" }, 502);
        report = await synthesizeMarket(topic, sources, model);
      } else {
        return c.json({ error: "provide sourceUrls or set search:true" }, 400);
      }
    } catch {
      return c.json({ error: "could not build the market report \u2014 check inputs and try again" }, 502);
    }
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    const id = await saveReport(c.env.DB, accountId, brand?.id ?? null, "market", topic, JSON.stringify({ topic, sourceUrls: sourceUrls ?? null, search: !!search }), JSON.stringify(report));
    return c.json({ id, report });
  }
);
researchRoutes.post(
  "/personas",
  requireRole("editor"),
  researchLimit,
  async (c) => {
    const accountId = c.get("accountId");
    const { notes } = await c.req.json().catch(() => ({}));
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    if (!brand) return c.json({ error: "add a brand first" }, 400);
    const facts = await listFacts(c.env.DB, accountId, brand.id);
    const brandContext = assembleBrainContext(brand.name, facts);
    let report;
    try {
      report = await generatePersonas(brandContext, String(notes ?? ""), makeModelFn(c.env));
    } catch {
      return c.json({ error: "could not build personas \u2014 try again" }, 502);
    }
    const id = await saveReport(c.env.DB, accountId, brand.id, "personas", `Personas \u2014 ${brand.name}`, JSON.stringify({ notes: notes ?? null }), JSON.stringify(report));
    return c.json({ id, report });
  }
);
researchRoutes.post(
  "/benchmark",
  requireRole("editor"),
  researchLimit,
  async (c) => {
    const accountId = c.get("accountId");
    const { topic, sourceUrls } = await c.req.json();
    if (typeof topic !== "string" || !topic) return c.json({ error: "topic required" }, 400);
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    const aud = brand ? await listAudience(c.env.DB, accountId, brand.id) : [];
    const perPlatform = audienceByPlatform(aud).map((p) => ({ platform: p.platform, followers: p.followers }));
    const followersTotal = perPlatform.reduce((a, p) => a + p.followers, 0);
    const roi = summarize(await listMetrics(c.env.DB, accountId));
    const own = { followersTotal, perPlatform, roiPct: roi.roi_pct, roas: roi.roas, ctrPct: roi.ctr_pct, revenueCents: roi.revenue_cents, spendCents: roi.spend_cents };
    const sources = [];
    if (Array.isArray(sourceUrls)) {
      for (const u of sourceUrls.slice(0, 6)) {
        try {
          sources.push(await fetchSource(String(u)));
        } catch {
        }
      }
    }
    let report;
    try {
      report = await buildBenchmark(topic, own, sources, makeModelFn(c.env));
    } catch {
      return c.json({ error: "could not build the benchmark \u2014 try again" }, 502);
    }
    const id = await saveReport(c.env.DB, accountId, brand?.id ?? null, "benchmark", `Benchmark \u2014 ${topic}`, JSON.stringify({ topic, sourceUrls: sourceUrls ?? null }), JSON.stringify({ ...report, own }));
    return c.json({ id, report, own });
  }
);
researchRoutes.post(
  "/strategy",
  requireRole("editor"),
  researchLimit,
  async (c) => {
    const accountId = c.get("accountId");
    const { notes } = await c.req.json().catch(() => ({}));
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    if (!brand) return c.json({ error: "add a brand first" }, 400);
    const facts = await listFacts(c.env.DB, accountId, brand.id);
    const brandContext = assembleBrainContext(brand.name, facts);
    const metrics = await listMetrics(c.env.DB, accountId);
    const posts = await listPosts(c.env.DB, accountId);
    const winners = topPerformers(metrics, posts, brand.id).map((p) => p.body).slice(0, 5);
    let report;
    try {
      report = await buildStrategy(brandContext, winners, String(notes ?? ""), makeModelFn(c.env));
    } catch {
      return c.json({ error: "could not build the strategy \u2014 try again" }, 502);
    }
    const id = await saveReport(c.env.DB, accountId, brand.id, "strategy", `Content strategy \u2014 ${brand.name}`, JSON.stringify({ notes: notes ?? null }), JSON.stringify(report));
    return c.json({ id, report });
  }
);
researchRoutes.get("/", requireRole("viewer"), async (c) => {
  const reports = await listReports(c.env.DB, c.get("accountId"));
  return c.json({ reports: reports.map((r) => ({ id: r.id, kind: r.kind, title: r.title, input: r.input, created_at: r.created_at })) });
});
researchRoutes.get("/:id", requireRole("viewer"), async (c) => {
  const r = await getReport(c.env.DB, c.get("accountId"), c.req.param("id"));
  if (!r) return c.json({ error: "not found" }, 404);
  return c.json({ id: r.id, kind: r.kind, title: r.title, input: r.input, content: JSON.parse(r.content), created_at: r.created_at });
});
researchRoutes.delete("/:id", requireRole("editor"), async (c) => {
  await deleteReport(c.env.DB, c.get("accountId"), c.req.param("id"));
  return c.json({ ok: true });
});
researchRoutes.post("/:id/share", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const r = await getReport(c.env.DB, accountId, id);
  if (!r) return c.json({ error: "not found" }, 404);
  const token = r.share_token || crypto.randomUUID().replace(/-/g, "");
  if (!r.share_token) {
    await setShareToken(c.env.DB, accountId, id, token);
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "research_share.created",
      entity_type: "research_report",
      entity_id: id,
      summary: `Created a public link for the report "${r.title}" (readable by anyone who has it)`,
      meta: { kind: r.kind }
    });
  }
  return c.json({ token, url: new URL(c.req.url).origin + "/r/" + token });
});
researchRoutes.delete("/:id/share", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const r = await getReport(c.env.DB, accountId, id);
  if (!r) return c.json({ error: "not found" }, 404);
  await setShareToken(c.env.DB, accountId, id, null);
  if (r.share_token) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "research_share.revoked",
      entity_type: "research_report",
      entity_id: id,
      summary: `Revoked the public link for the report "${r.title}"`,
      meta: { kind: r.kind }
    });
  }
  return c.json({ ok: true });
});

// src/measure/campaign.ts
function campaignRoi(campaignId, budgetCents, postIds, metrics) {
  const ids = new Set(postIds);
  const own = metrics.filter((m) => ids.has(m.post_id));
  const s = summarize(own);
  const budget = Math.max(0, Math.trunc(budgetCents));
  return {
    campaign_id: campaignId,
    postCount: postIds.length,
    revenue_cents: s.revenue_cents,
    spend_cents: s.spend_cents,
    profit_cents: s.profit_cents,
    roi_pct: s.roi_pct,
    roas: s.roas,
    budget_cents: budget,
    budget_used_pct: budget > 0 ? s.spend_cents / budget * 100 : null
  };
}
__name(campaignRoi, "campaignRoi");

// src/notify/budget.ts
var NAME_CHARS = 80;
function shortName(name) {
  const trimmed = String(name ?? "").trim();
  if (!trimmed) return "a campaign";
  const points = [...trimmed];
  return points.length > NAME_CHARS ? points.slice(0, NAME_CHARS).join("") + "\u2026" : trimmed;
}
__name(shortName, "shortName");
async function notifyBudgetSubmitted(env, accountId, actorUserId, campaign, amountCents, fromCents) {
  try {
    const members = await listMembers(env.DB, accountId);
    const reviewers = members.filter((m) => m.id !== actorUserId && atLeast(m.role, "approver"));
    for (const m of reviewers) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: m.id,
        kind: "campaign.budget_submitted",
        entity_type: "campaign",
        entity_id: campaign.id,
        title: `A ${formatCents(amountCents)} budget on "${shortName(campaign.name)}" is waiting for your review`,
        body: `Currently ${formatCents(fromCents)}. It will not take effect until it is approved.`
      });
    }
  } catch {
  }
}
__name(notifyBudgetSubmitted, "notifyBudgetSubmitted");
async function notifyBudgetApprovalNeeded(env, accountId, actorUserId, campaign, amountCents, progress, alreadyCastUserIds = []) {
  try {
    const cast = new Set(alreadyCastUserIds.filter((id) => !!id));
    cast.add(actorUserId);
    const members = await listMembers(env.DB, accountId);
    const remaining = members.filter((m) => !cast.has(m.id) && atLeast(m.role, "approver"));
    if (remaining.length === 0) return;
    for (const m of remaining) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: m.id,
        kind: "campaign.budget_approval_needed",
        entity_type: "campaign",
        entity_id: campaign.id,
        title: `A ${formatCents(amountCents)} budget on "${shortName(campaign.name)}" has ${progress.have} of ${progress.need} approvals \u2014 it needs yours`,
        body: "It will not take effect until it is fully approved."
      });
    }
  } catch {
  }
}
__name(notifyBudgetApprovalNeeded, "notifyBudgetApprovalNeeded");
async function notifyBudgetDecision(env, accountId, actorUserId, campaign, decision, amountCents, liveCents, note) {
  try {
    const recipient = campaign.budget_submitted_by ?? null;
    if (!recipient || recipient === actorUserId) return;
    const rejected = decision === "rejected";
    await notify(env.DB, {
      account_id: accountId,
      user_id: recipient,
      kind: rejected ? "campaign.budget_rejected" : "campaign.budget_approved",
      entity_type: "campaign",
      entity_id: campaign.id,
      title: `The ${formatCents(amountCents)} budget on "${shortName(campaign.name)}" was ${decision}`,
      body: note ?? (rejected ? `The budget stays at ${formatCents(liveCents)}.` : `The budget is now ${formatCents(liveCents)}.`)
    });
  } catch {
  }
}
__name(notifyBudgetDecision, "notifyBudgetDecision");

// src/routes/campaigns.ts
var campaignRoutes = new Hono2();
campaignRoutes.use("*", requireAuth);
var BUDGET_ERROR = `budget_cents must be a whole number of cents between 0 and ${MAX_BUDGET_CENTS}`;
var MAX_NOTE_CHARS2 = 1e3;
function normalizeNote2(raw2) {
  if (typeof raw2 !== "string") return void 0;
  const trimmed = raw2.trim();
  if (!trimmed) return void 0;
  const points = [...trimmed];
  return points.length > MAX_NOTE_CHARS2 ? points.slice(0, MAX_NOTE_CHARS2).join("") : trimmed;
}
__name(normalizeNote2, "normalizeNote");
async function readJson2(c) {
  const parsed = await c.req.json().catch(() => null);
  return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
}
__name(readJson2, "readJson");
function budgetShape(cp) {
  return {
    budget_cents: cp.budget_cents,
    pending_budget_cents: cp.pending_budget_cents,
    budget_status: cp.budget_status,
    budget_submitted_by: cp.budget_submitted_by,
    budget_submitted_at: cp.budget_submitted_at
  };
}
__name(budgetShape, "budgetShape");
campaignRoutes.post("/", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const body = await readJson2(c);
  if (!body) return c.json({ error: "invalid JSON body" }, 400);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return c.json({ error: "name required" }, 400);
  const hasBudget = body.budget_cents !== void 0 && body.budget_cents !== null;
  if (hasBudget && !isCentsInput(body.budget_cents)) return c.json({ error: BUDGET_ERROR }, 400);
  const requested = hasBudget ? body.budget_cents : 0;
  const threshold = await getBudgetThreshold(c.env.DB, accountId);
  const verdict = evaluateBudgetChange({ current: 0, requested, threshold });
  const parked = verdict.effect === "review";
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  const campaign = await createCampaign(c.env.DB, accountId, {
    name,
    goal: typeof body.goal === "string" ? body.goal : null,
    budget_cents: parked ? 0 : verdict.amount,
    brand_id: brand?.id ?? null,
    starts_at: body.starts_at,
    ends_at: body.ends_at
  });
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "campaign.created",
    entity_type: "campaign",
    entity_id: campaign.id,
    summary: `Created campaign "${name}"`,
    meta: { budget_cents: campaign.budget_cents, ...parked ? { pending_budget_cents: verdict.amount } : {} }
  });
  if (parked) {
    await submitBudgetForReview(c.env.DB, accountId, campaign.id, verdict.amount, userId);
    await auditBudgetSubmitted(c.env.DB, accountId, userId, campaign, 0, verdict.amount, threshold);
    await notifyBudgetSubmitted(c.env, accountId, userId, campaign, verdict.amount, 0);
  }
  const fresh = await getCampaign(c.env.DB, accountId, campaign.id) ?? campaign;
  return c.json({ campaign: fresh, budget_pending: parked });
});
campaignRoutes.get("/", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const [campaigns, posts, metrics] = await Promise.all([
    listCampaigns(c.env.DB, accountId),
    listPosts(c.env.DB, accountId),
    listMetrics(c.env.DB, accountId)
  ]);
  const rows = campaigns.map((cp) => {
    const postIds = posts.filter((p) => p.campaign_id === cp.id).map((p) => p.id);
    return { ...cp, roi: campaignRoi(cp.id, cp.budget_cents, postIds, metrics) };
  });
  return c.json({ campaigns: rows });
});
campaignRoutes.get("/:id", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const campaign = await getCampaign(c.env.DB, accountId, id);
  if (!campaign) return c.json({ error: "not found" }, 404);
  const [posts, metrics] = await Promise.all([
    listPostsInCampaign(c.env.DB, accountId, id),
    listMetrics(c.env.DB, accountId)
  ]);
  const roi = campaignRoi(id, campaign.budget_cents, posts.map((p) => p.id), metrics);
  return c.json({ campaign, posts, roi });
});
campaignRoutes.patch("/:id", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const existing = await getCampaign(c.env.DB, accountId, id);
  if (!existing) return c.json({ error: "not found" }, 404);
  const body = await readJson2(c);
  if (!body) return c.json({ error: "invalid JSON body" }, 400);
  const sendsBudget = "budget_cents" in body && body.budget_cents !== void 0 && body.budget_cents !== null;
  if (sendsBudget && !isCentsInput(body.budget_cents)) return c.json({ error: BUDGET_ERROR }, 400);
  const threshold = sendsBudget ? await getBudgetThreshold(c.env.DB, accountId) : 0;
  const verdict = sendsBudget ? evaluateBudgetChange({ current: existing.budget_cents, requested: body.budget_cents, threshold }) : null;
  let parked = verdict?.effect === "review";
  const alreadyPendingSame = verdict !== null && existing.budget_status === "pending_review" && existing.pending_budget_cents === verdict.amount;
  if (alreadyPendingSame) parked = false;
  await updateCampaign(c.env.DB, accountId, id, {
    name: typeof body.name === "string" ? body.name : void 0,
    goal: "goal" in body ? body.goal : void 0,
    // Only an "apply" verdict reaches the live column. "review" is parked below and
    // "none" is not a change.
    budget_cents: verdict?.effect === "apply" && !alreadyPendingSame ? verdict.amount : void 0,
    starts_at: "starts_at" in body ? body.starts_at : void 0,
    ends_at: "ends_at" in body ? body.ends_at : void 0
  });
  if (parked && verdict) {
    await submitBudgetForReview(c.env.DB, accountId, id, verdict.amount, userId);
    await auditBudgetSubmitted(c.env.DB, accountId, userId, existing, verdict.from, verdict.amount, threshold);
    await notifyBudgetSubmitted(c.env, accountId, userId, existing, verdict.amount, verdict.from);
  } else if (verdict?.effect === "apply" && verdict.amount !== verdict.from && !alreadyPendingSame) {
    await auditAsUser(c.env.DB, accountId, userId, {
      action: "campaign.budget_changed",
      entity_type: "campaign",
      entity_id: id,
      summary: `Budget ${formatCents(verdict.from)} \u2192 ${formatCents(verdict.amount)} on "${existing.name}"`,
      meta: { from: verdict.from, to: verdict.amount, threshold, approval_required: false }
    });
  }
  const fresh = await getCampaign(c.env.DB, accountId, id);
  return c.json({ ok: true, budget_pending: !!parked, ...fresh ? { budget: budgetShape(fresh) } : {} });
});
async function auditBudgetSubmitted(db, accountId, userId, campaign, from, to, threshold) {
  await auditAsUser(db, accountId, userId, {
    action: "campaign.budget_submitted",
    entity_type: "campaign",
    entity_id: campaign.id,
    summary: `Requested a budget of ${formatCents(to)} on "${campaign.name}" (was ${formatCents(from)})`,
    // FROM AND TO, ALWAYS. "approved a budget change" without the numbers is not an
    // audit trail anybody can act on.
    meta: { from, to, threshold }
  });
}
__name(auditBudgetSubmitted, "auditBudgetSubmitted");
campaignRoutes.delete("/:id", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const existing = await getCampaign(c.env.DB, accountId, id);
  if (!existing) return c.json({ error: "not found" }, 404);
  await deleteCampaign(c.env.DB, accountId, id);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "campaign.deleted",
    entity_type: "campaign",
    entity_id: id,
    summary: `Deleted campaign "${existing.name}"`,
    meta: {
      budget_cents: existing.budget_cents,
      pending_budget_cents: existing.pending_budget_cents,
      budget_status: existing.budget_status
    }
  });
  return c.json({ ok: true });
});
async function decideOnBudget(env, accountId, userId, campaign, decision, note) {
  const pending = campaign.pending_budget_cents ?? 0;
  const policy = await getApprovalPolicy(env.DB, accountId);
  const casts = await listEntityApprovals(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id);
  const verdict = evaluateCast({
    policy,
    post: { submitted_by: campaign.budget_submitted_by },
    actorUserId: userId,
    casts,
    decision,
    entity: "budget"
  });
  if (!verdict.allowed) return { outcome: "blocked", reason: verdict.reason, message: verdict.message };
  if (verdict.decision === "rejected") {
    const ok = await rejectBudget(env.DB, accountId, campaign.id, pending, userId, note ?? null);
    if (!ok) return { outcome: "stale" };
    await clearEntityApprovals(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id);
    await recordEntityApproval(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id, userId, "rejected", note ?? null);
    await auditAsUser(env.DB, accountId, userId, {
      action: "campaign.budget_rejected",
      entity_type: "campaign",
      entity_id: campaign.id,
      summary: `Rejected a budget of ${formatCents(pending)} on "${campaign.name}" \u2014 it stays at ${formatCents(campaign.budget_cents)}`,
      meta: { from: campaign.budget_cents, to: campaign.budget_cents, requested: pending, ...note ? { note } : {} }
    });
    await notifyBudgetDecision(env, accountId, userId, campaign, "rejected", pending, campaign.budget_cents, note);
    return {
      outcome: "changed",
      progress: { recorded: true, have: 0, need: policy.approvals_required, remaining: policy.approvals_required }
    };
  }
  if (verdict.effect === "partial") {
    await recordEntityApproval(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id, userId, "approved", note ?? null);
    const after = await listEntityApprovals(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id);
    const settled = approvalProgress(after, policy);
    if (settled.complete) {
      const applied2 = await approveBudget(env.DB, accountId, campaign.id, pending, userId, note ?? null);
      if (applied2) {
        await auditBudgetApproved(env, accountId, userId, campaign, pending, settled.have, settled.need, note, true);
        await notifyBudgetDecision(env, accountId, userId, campaign, "approved", pending, pending, note);
        return { outcome: "changed", progress: { recorded: true, have: settled.have, need: settled.need, remaining: 0 } };
      }
      return { outcome: "stale" };
    }
    const progress = {
      recorded: true,
      have: settled.have,
      need: settled.need,
      remaining: settled.remaining
    };
    await auditAsUser(env.DB, accountId, userId, {
      action: "campaign.budget_approval_cast",
      entity_type: "campaign",
      entity_id: campaign.id,
      summary: `Approved a budget of ${formatCents(pending)} on "${campaign.name}" (${progress.have} of ${progress.need}) \u2014 still needs sign-off`,
      meta: {
        from: campaign.budget_cents,
        to: pending,
        have: progress.have,
        need: progress.need,
        remaining: progress.remaining,
        ...note ? { note } : {}
      }
    });
    await notifyBudgetApprovalNeeded(
      env,
      accountId,
      userId,
      campaign,
      pending,
      progress,
      casts.map((x) => x.user_id)
    );
    return { outcome: "partial", progress };
  }
  const applied = await approveBudget(env.DB, accountId, campaign.id, pending, userId, note ?? null);
  if (!applied) return { outcome: "stale" };
  await recordEntityApproval(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id, userId, "approved", note ?? null);
  await auditBudgetApproved(env, accountId, userId, campaign, pending, verdict.have, verdict.need, note, false);
  await notifyBudgetDecision(env, accountId, userId, campaign, "approved", pending, pending, note);
  return {
    outcome: "changed",
    progress: { recorded: true, have: verdict.have, need: verdict.need, remaining: verdict.remaining }
  };
}
__name(decideOnBudget, "decideOnBudget");
async function auditBudgetApproved(env, accountId, userId, campaign, amount, have, need, note, raced) {
  await auditAsUser(env.DB, accountId, userId, {
    action: "campaign.budget_approved",
    entity_type: "campaign",
    entity_id: campaign.id,
    summary: `Approved a budget of ${formatCents(amount)} on "${campaign.name}" (was ${formatCents(campaign.budget_cents)})`,
    // HOW MANY SIGNATURES THIS RESTED ON is the question a compliance reader asks first
    // about a money decision, and one the status alone cannot answer.
    meta: {
      from: campaign.budget_cents,
      to: amount,
      approvals: have,
      required: need,
      ...note ? { note } : {},
      ...raced ? { raced: true } : {}
    }
  });
}
__name(auditBudgetApproved, "auditBudgetApproved");
campaignRoutes.post("/:id/budget-review", requireRole("approver"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const payload = await readJson2(c);
  if (!payload) return c.json({ error: "invalid JSON body" }, 400);
  const { decision, note } = payload;
  if (decision !== "approved" && decision !== "rejected")
    return c.json({ error: 'decision must be "approved" or "rejected"' }, 400);
  const campaign = await getCampaign(c.env.DB, accountId, id);
  if (!campaign) return c.json({ error: "not found" }, 404);
  if (campaign.budget_status !== "pending_review" || campaign.pending_budget_cents == null)
    return c.json({ error: "no budget change is waiting for review on this campaign" }, 409);
  const result = await decideOnBudget(c.env, accountId, userId, campaign, decision, normalizeNote2(note));
  if (result.outcome === "blocked")
    return c.json({ error: result.message, reason: result.reason }, 403);
  if (result.outcome === "stale")
    return c.json({ error: "this budget request changed while you were reviewing it \u2014 reload and try again" }, 409);
  const fresh = await getCampaign(c.env.DB, accountId, id);
  return c.json({
    ok: true,
    changed: result.outcome === "changed",
    approval: result.progress,
    ...fresh ? { budget: budgetShape(fresh) } : {}
  });
});
campaignRoutes.post("/:id/assign", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const { postId } = await c.req.json().catch(() => ({}));
  if (!postId) return c.json({ error: "postId required" }, 400);
  const campaign = await getCampaign(c.env.DB, accountId, id);
  if (!campaign) return c.json({ error: "not found" }, 404);
  const post = await getPost(c.env.DB, accountId, String(postId));
  if (!post) return c.json({ error: "not found" }, 404);
  await assignPostToCampaign(c.env.DB, accountId, post.id, id);
  return c.json({ ok: true });
});
campaignRoutes.post("/:id/unassign", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const { postId } = await c.req.json().catch(() => ({}));
  if (!postId) return c.json({ error: "postId required" }, 400);
  const campaign = await getCampaign(c.env.DB, accountId, id);
  if (!campaign) return c.json({ error: "not found" }, 404);
  const post = await getPost(c.env.DB, accountId, String(postId));
  if (!post) return c.json({ error: "not found" }, 404);
  await assignPostToCampaign(c.env.DB, accountId, post.id, null);
  return c.json({ ok: true });
});

// src/db/recurring.ts
var CADENCE_MS = { daily: 864e5, weekly: 6048e5 };
async function createJob(db, accountId, input2) {
  const job = {
    id: crypto.randomUUID(),
    account_id: accountId,
    brand_id: input2.brand_id,
    platform: input2.platform,
    goal: input2.goal,
    count: input2.count,
    cadence: input2.cadence,
    active: 1,
    next_run_at: input2.next_run_at,
    last_run_at: null,
    created_at: Date.now()
  };
  await db.prepare(
    "INSERT INTO recurring_jobs (id,account_id,brand_id,platform,goal,count,cadence,active,next_run_at,last_run_at,created_at) VALUES (?,?,?,?,?,?,?,1,?,NULL,?)"
  ).bind(
    job.id,
    job.account_id,
    job.brand_id,
    job.platform,
    job.goal,
    job.count,
    job.cadence,
    job.next_run_at,
    job.created_at
  ).run();
  return job;
}
__name(createJob, "createJob");
async function listJobs(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM recurring_jobs WHERE account_id = ? ORDER BY created_at DESC").bind(accountId).all();
  return results;
}
__name(listJobs, "listJobs");
async function getJob(db, accountId, id) {
  return await db.prepare("SELECT * FROM recurring_jobs WHERE id = ? AND account_id = ?").bind(id, accountId).first();
}
__name(getJob, "getJob");
async function deleteJob(db, accountId, id) {
  await db.prepare("DELETE FROM recurring_jobs WHERE id = ? AND account_id = ?").bind(id, accountId).run();
}
__name(deleteJob, "deleteJob");
async function setJobActive(db, accountId, id, active) {
  await db.prepare("UPDATE recurring_jobs SET active = ? WHERE id = ? AND account_id = ?").bind(active ? 1 : 0, id, accountId).run();
}
__name(setJobActive, "setJobActive");
async function listDueJobs(db, nowMs2, limit = 50) {
  const { results } = await db.prepare(
    "SELECT * FROM recurring_jobs WHERE active = 1 AND next_run_at <= ? ORDER BY next_run_at LIMIT ?"
  ).bind(nowMs2, limit).all();
  return results;
}
__name(listDueJobs, "listDueJobs");
async function markJobRan(db, id, nowMs2, nextRunAt) {
  await db.prepare("UPDATE recurring_jobs SET last_run_at = ?, next_run_at = ? WHERE id = ?").bind(nowMs2, nextRunAt, id).run();
}
__name(markJobRan, "markJobRan");

// src/routes/recurring.ts
var ALLOWED_PLATFORMS = ["instagram", "linkedin", "tiktok", "facebook", "x", "threads", "telegram"];
var ALLOWED_CADENCE = ["daily", "weekly"];
var recurringRoutes = new Hono2();
recurringRoutes.use("*", requireAuth);
recurringRoutes.post("/", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const body = await c.req.json().catch(() => ({}));
  const platform = String(body.platform ?? "");
  const cadence = String(body.cadence ?? "");
  const goal = typeof body.goal === "string" ? body.goal.trim() : "";
  if (!ALLOWED_PLATFORMS.includes(platform)) return c.json({ error: "unsupported platform" }, 400);
  if (!ALLOWED_CADENCE.includes(cadence)) return c.json({ error: "cadence must be daily or weekly" }, 400);
  if (!goal) return c.json({ error: "goal required" }, 400);
  const count = Math.min(Math.max(Math.trunc(Number(body.count) || 3), 1), 10);
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ error: "no brand \u2014 complete onboarding first" }, 400);
  const job = await createJob(c.env.DB, accountId, {
    brand_id: brand.id,
    platform,
    goal,
    count,
    cadence,
    next_run_at: Date.now() + CADENCE_MS[cadence]
  });
  return c.json({ job });
});
recurringRoutes.get("/", requireRole("viewer"), async (c) => {
  return c.json({ jobs: await listJobs(c.env.DB, c.get("accountId")) });
});
recurringRoutes.patch("/:id", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const existing = await getJob(c.env.DB, accountId, id);
  if (!existing) return c.json({ error: "not found" }, 404);
  const body = await c.req.json().catch(() => ({}));
  if (typeof body.active !== "boolean") return c.json({ error: "active must be a boolean" }, 400);
  await setJobActive(c.env.DB, accountId, id, body.active);
  return c.json({ ok: true });
});
recurringRoutes.delete("/:id", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const existing = await getJob(c.env.DB, accountId, id);
  if (!existing) return c.json({ error: "not found" }, 404);
  await deleteJob(c.env.DB, accountId, id);
  return c.json({ ok: true });
});

// node_modules/hono/dist/jsx/constants.js
var DOM_RENDERER = /* @__PURE__ */ Symbol("RENDERER");
var DOM_ERROR_HANDLER = /* @__PURE__ */ Symbol("ERROR_HANDLER");
var DOM_INTERNAL_TAG = /* @__PURE__ */ Symbol("INTERNAL");
var PERMALINK = /* @__PURE__ */ Symbol("PERMALINK");

// node_modules/hono/dist/jsx/dom/utils.js
var setInternalTagFlag = /* @__PURE__ */ __name((fn) => {
  ;
  fn[DOM_INTERNAL_TAG] = true;
  return fn;
}, "setInternalTagFlag");

// node_modules/hono/dist/jsx/dom/context.js
var createContextProviderFunction = /* @__PURE__ */ __name((values) => ({ value, children }) => {
  if (!children) {
    return void 0;
  }
  const props = {
    children: [
      {
        tag: setInternalTagFlag(() => {
          values.push(value);
        }),
        props: {}
      }
    ]
  };
  if (Array.isArray(children)) {
    props.children.push(...children.flat());
  } else {
    props.children.push(children);
  }
  props.children.push({
    tag: setInternalTagFlag(() => {
      values.pop();
    }),
    props: {}
  });
  const res = { tag: "", props, type: "" };
  res[DOM_ERROR_HANDLER] = (err) => {
    values.pop();
    throw err;
  };
  return res;
}, "createContextProviderFunction");

// node_modules/hono/dist/jsx/context.js
var globalContexts = [];
var alsProbed = false;
var asyncLocalStorage;
var fallbackStore;
var fallbackRendersInFlight = 0;
var warnedFallbackDefault = false;
var loadAsyncLocalStorage = /* @__PURE__ */ __name(() => {
  if (alsProbed) {
    return asyncLocalStorage;
  }
  alsProbed = true;
  const global = globalThis;
  let AsyncLocalStorage;
  for (const probe of [
    // Node.js >= 20.16, Deno, Bun, Cloudflare Workers (nodejs_compat). Property
    // access only, so bundlers don't statically resolve `node:async_hooks`.
    () => global.process?.getBuiltinModule?.("node:async_hooks")?.AsyncLocalStorage,
    // Node.js < 20.16 has no `process.getBuiltinModule`, but a CJS entrypoint
    // exposes the main module's `require` here.
    () => global.process?.mainModule?.require?.("node:async_hooks")?.AsyncLocalStorage
  ]) {
    try {
      AsyncLocalStorage = probe();
    } catch {
    }
    if (AsyncLocalStorage) {
      break;
    }
  }
  if (AsyncLocalStorage) {
    asyncLocalStorage = new AsyncLocalStorage();
  }
  return asyncLocalStorage;
}, "loadAsyncLocalStorage");
var getCurrentStore = /* @__PURE__ */ __name(() => {
  return loadAsyncLocalStorage()?.getStore() || fallbackStore;
}, "getCurrentStore");
var warnIfStorelessAccess = /* @__PURE__ */ __name(() => {
  if (fallbackRendersInFlight > 0 && !warnedFallbackDefault) {
    warnedFallbackDefault = true;
    console.warn(
      "hono/jsx: AsyncLocalStorage is unavailable in this runtime, so useContext() after an await in an async component falls back to the context default value during server-side rendering. To get provided values across await boundaries, use a runtime with AsyncLocalStorage (Node.js >= 20.16, Deno, Bun, or Cloudflare Workers with the nodejs_compat flag)."
    );
  }
}, "warnIfStorelessAccess");
var getContextValuesIn = /* @__PURE__ */ __name((store, context) => {
  if (!store) {
    warnIfStorelessAccess();
    return context.values;
  }
  let values = store.get(context);
  if (!values) {
    values = [context.values[0]];
    store.set(context, values);
  }
  return values;
}, "getContextValuesIn");
var readContextValueIn = /* @__PURE__ */ __name((store, context) => {
  if (!store) {
    warnIfStorelessAccess();
    return context.values.at(-1);
  }
  const values = store.get(context);
  return values?.length ? values.at(-1) : context.values[0];
}, "readContextValueIn");
var captureContextValues = /* @__PURE__ */ __name((store) => (store ? globalContexts.filter((c) => store.has(c)) : globalContexts).map((c) => [
  c,
  readContextValueIn(store, c)
]), "captureContextValues");
var resumeWithContextValues = /* @__PURE__ */ __name((callback, store, contexts) => runWithRenderContext(() => {
  const currentStore = getCurrentStore();
  const valuesPerContext = contexts.map(([context, value]) => {
    const values = getContextValuesIn(currentStore, context);
    values.push(value);
    return values;
  });
  const popContextValues = /* @__PURE__ */ __name(() => {
    valuesPerContext.forEach((values) => {
      values.pop();
    });
  }, "popContextValues");
  try {
    const result = callback();
    if (result instanceof Promise) {
      return result.finally(popContextValues);
    }
    popContextValues();
    return result;
  } catch (e) {
    popContextValues();
    throw e;
  }
}, store), "resumeWithContextValues");
var runWithRenderContext = /* @__PURE__ */ __name((callback, resumeStore) => {
  if (getCurrentStore()) {
    return callback();
  }
  const store = resumeStore ?? /* @__PURE__ */ new WeakMap();
  const storage = loadAsyncLocalStorage();
  if (storage) {
    return storage.run(store, callback);
  }
  fallbackStore = store;
  let result;
  try {
    result = callback();
  } finally {
    fallbackStore = void 0;
  }
  if (!warnedFallbackDefault && result instanceof Promise) {
    fallbackRendersInFlight++;
    result = result.finally(() => {
      fallbackRendersInFlight--;
    });
  }
  return result;
}, "runWithRenderContext");
var captureRenderContext = /* @__PURE__ */ __name(() => {
  const store = getCurrentStore();
  const contexts = captureContextValues(store);
  return (callback) => resumeWithContextValues(callback, store, contexts);
}, "captureRenderContext");
var createContext = /* @__PURE__ */ __name((defaultValue) => {
  const values = [defaultValue];
  const context = /* @__PURE__ */ __name(((props) => {
    const contextValues = getContextValuesIn(getCurrentStore(), context);
    contextValues.push(props.value);
    let string;
    try {
      string = props.children ? (Array.isArray(props.children) ? new JSXFragmentNode("", {}, props.children) : props.children).toString() : "";
    } catch (e) {
      contextValues.pop();
      throw e;
    }
    if (string instanceof Promise) {
      return string.finally(() => contextValues.pop()).then((resString) => raw(resString, resString.callbacks));
    } else {
      contextValues.pop();
      return raw(string);
    }
  }), "context");
  context.values = values;
  context.Provider = context;
  context[DOM_RENDERER] = createContextProviderFunction(values);
  globalContexts.push(context);
  return context;
}, "createContext");
var useContext = /* @__PURE__ */ __name((context) => {
  return readContextValueIn(getCurrentStore(), context);
}, "useContext");

// node_modules/hono/dist/jsx/intrinsic-element/common.js
var deDupeKeyMap = {
  title: [],
  script: ["src"],
  style: ["data-href"],
  link: ["href"],
  meta: ["name", "httpEquiv", "charset", "itemProp"]
};
var domRenderers = {};
var dataPrecedenceAttr = "data-precedence";
var isStylesheetLinkWithPrecedence = /* @__PURE__ */ __name((props) => props.rel === "stylesheet" && "precedence" in props, "isStylesheetLinkWithPrecedence");
var shouldDeDupeByKey = /* @__PURE__ */ __name((tagName, supportSort) => {
  if (tagName === "link") {
    return supportSort;
  }
  return deDupeKeyMap[tagName].length > 0;
}, "shouldDeDupeByKey");

// node_modules/hono/dist/jsx/intrinsic-element/components.js
var components_exports = {};
__export(components_exports, {
  button: () => button,
  form: () => form,
  input: () => input,
  link: () => link,
  meta: () => meta,
  script: () => script,
  style: () => style,
  title: () => title
});

// node_modules/hono/dist/jsx/children.js
var toArray = /* @__PURE__ */ __name((children) => Array.isArray(children) ? children : [children], "toArray");

// node_modules/hono/dist/jsx/intrinsic-element/components.js
var metaTagMap = /* @__PURE__ */ new WeakMap();
var insertIntoHead = /* @__PURE__ */ __name((tagName, tag, props, precedence) => ({ buffer, context }) => {
  if (!buffer) {
    return;
  }
  const map = metaTagMap.get(context) || {};
  metaTagMap.set(context, map);
  const tags = map[tagName] ||= [];
  let duped = false;
  const deDupeKeys = deDupeKeyMap[tagName];
  const deDupeByKey = shouldDeDupeByKey(tagName, precedence !== void 0);
  if (deDupeByKey) {
    LOOP: for (const [, tagProps] of tags) {
      if (tagName === "link" && !(tagProps.rel === "stylesheet" && tagProps[dataPrecedenceAttr] !== void 0)) {
        continue;
      }
      for (const key of deDupeKeys) {
        if ((tagProps?.[key] ?? null) === props?.[key]) {
          duped = true;
          break LOOP;
        }
      }
    }
  }
  if (duped) {
    buffer[0] = buffer[0].replaceAll(tag, "");
  } else if (deDupeByKey || tagName === "link") {
    tags.push([tag, props, precedence]);
  } else {
    tags.unshift([tag, props, precedence]);
  }
  if (buffer[0].indexOf("</head>") !== -1) {
    let insertTags;
    if (tagName === "link" || precedence !== void 0) {
      const precedences = [];
      insertTags = tags.map(([tag2, , tagPrecedence], index) => {
        if (tagPrecedence === void 0) {
          return [tag2, Number.MAX_SAFE_INTEGER, index];
        }
        let order = precedences.indexOf(tagPrecedence);
        if (order === -1) {
          precedences.push(tagPrecedence);
          order = precedences.length - 1;
        }
        return [tag2, order, index];
      }).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(([tag2]) => tag2);
    } else {
      insertTags = tags.map(([tag2]) => tag2);
    }
    insertTags.forEach((tag2) => {
      buffer[0] = buffer[0].replaceAll(tag2, "");
    });
    buffer[0] = buffer[0].replace(/(?=<\/head>)/, insertTags.join(""));
  }
}, "insertIntoHead");
var returnWithoutSpecialBehavior = /* @__PURE__ */ __name((tag, children, props) => raw(new JSXNode(tag, props, toArray(children ?? [])).toString()), "returnWithoutSpecialBehavior");
var documentMetadataTag = /* @__PURE__ */ __name((tag, children, props, sort) => {
  if ("itemProp" in props) {
    return returnWithoutSpecialBehavior(tag, children, props);
  }
  let { precedence, blocking, ...restProps } = props;
  precedence = sort ? precedence ?? "" : void 0;
  if (sort) {
    restProps[dataPrecedenceAttr] = precedence;
  }
  const string = new JSXNode(tag, restProps, toArray(children || [])).toString();
  if (string instanceof Promise) {
    return string.then(
      (resString) => raw(string, [
        ...resString.callbacks || [],
        insertIntoHead(tag, resString, restProps, precedence)
      ])
    );
  } else {
    return raw(string, [insertIntoHead(tag, string, restProps, precedence)]);
  }
}, "documentMetadataTag");
var title = /* @__PURE__ */ __name(({ children, ...props }) => {
  const nameSpaceContext2 = getNameSpaceContext();
  if (nameSpaceContext2) {
    const context = useContext(nameSpaceContext2);
    if (context === "svg" || context === "head") {
      return new JSXNode(
        "title",
        props,
        toArray(children ?? [])
      );
    }
  }
  return documentMetadataTag("title", children, props, false);
}, "title");
var script = /* @__PURE__ */ __name(({
  children,
  ...props
}) => {
  const nameSpaceContext2 = getNameSpaceContext();
  if (["src", "async"].some((k) => !props[k]) || nameSpaceContext2 && useContext(nameSpaceContext2) === "head") {
    return returnWithoutSpecialBehavior("script", children, props);
  }
  return documentMetadataTag("script", children, props, false);
}, "script");
var style = /* @__PURE__ */ __name(({
  children,
  ...props
}) => {
  if (!["href", "precedence"].every((k) => k in props)) {
    return returnWithoutSpecialBehavior("style", children, props);
  }
  props["data-href"] = props.href;
  delete props.href;
  return documentMetadataTag("style", children, props, true);
}, "style");
var link = /* @__PURE__ */ __name(({ children, ...props }) => {
  if (["onLoad", "onError"].some((k) => k in props) || props.rel === "stylesheet" && (!("precedence" in props) || "disabled" in props)) {
    return returnWithoutSpecialBehavior("link", children, props);
  }
  return documentMetadataTag("link", children, props, isStylesheetLinkWithPrecedence(props));
}, "link");
var meta = /* @__PURE__ */ __name(({ children, ...props }) => {
  const nameSpaceContext2 = getNameSpaceContext();
  if (nameSpaceContext2 && useContext(nameSpaceContext2) === "head") {
    return returnWithoutSpecialBehavior("meta", children, props);
  }
  return documentMetadataTag("meta", children, props, false);
}, "meta");
var newJSXNode = /* @__PURE__ */ __name((tag, { children, ...props }) => (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  new JSXNode(tag, props, toArray(children ?? []))
), "newJSXNode");
var form = /* @__PURE__ */ __name((props) => {
  if (typeof props.action === "function") {
    props.action = PERMALINK in props.action ? props.action[PERMALINK] : void 0;
  }
  return newJSXNode("form", props);
}, "form");
var formActionableElement = /* @__PURE__ */ __name((tag, props) => {
  if (typeof props.formAction === "function") {
    props.formAction = PERMALINK in props.formAction ? props.formAction[PERMALINK] : void 0;
  }
  return newJSXNode(tag, props);
}, "formActionableElement");
var input = /* @__PURE__ */ __name((props) => formActionableElement("input", props), "input");
var button = /* @__PURE__ */ __name((props) => formActionableElement("button", props), "button");

// node_modules/hono/dist/jsx/utils.js
var normalizeElementKeyMap = /* @__PURE__ */ new Map([
  ["className", "class"],
  ["htmlFor", "for"],
  ["crossOrigin", "crossorigin"],
  ["httpEquiv", "http-equiv"],
  ["itemProp", "itemprop"],
  ["fetchPriority", "fetchpriority"],
  ["noModule", "nomodule"],
  ["formAction", "formaction"]
]);
var normalizeIntrinsicElementKey = /* @__PURE__ */ __name((key) => normalizeElementKeyMap.get(key) || key, "normalizeIntrinsicElementKey");
var invalidAttributeNameCharRe = /[\s"'<>/=`\\\x00-\x1f\x7f-\x9f]/;
var validAttributeNameCache = /* @__PURE__ */ new Set();
var validAttributeNameCacheMax = 1024;
var invalidTagNameCharRe = /^[!?]|[\s"'<>/=`\\\x00-\x1f\x7f-\x9f]/;
var validTagNameCache = /* @__PURE__ */ new Set();
var validTagNameCacheMax = 256;
var cacheValidName = /* @__PURE__ */ __name((cache, max, name) => {
  if (cache.size >= max) {
    cache.clear();
  }
  cache.add(name);
}, "cacheValidName");
var isValidTagName = /* @__PURE__ */ __name((name) => {
  if (validTagNameCache.has(name)) {
    return true;
  }
  if (typeof name !== "string") {
    return false;
  }
  if (name.length === 0) {
    return true;
  }
  if (invalidTagNameCharRe.test(name)) {
    return false;
  }
  cacheValidName(validTagNameCache, validTagNameCacheMax, name);
  return true;
}, "isValidTagName");
var isValidAttributeName = /* @__PURE__ */ __name((name) => {
  if (validAttributeNameCache.has(name)) {
    return true;
  }
  const len = name.length;
  if (len === 0) {
    return false;
  }
  for (let i = 0; i < len; i++) {
    const c = name.charCodeAt(i);
    if (!(c >= 97 && c <= 122 || // a-z
    c >= 65 && c <= 90 || // A-Z
    c >= 48 && c <= 57 || // 0-9
    c === 45 || // -
    c === 95 || // _
    c === 46 || // .
    c === 58)) {
      if (!invalidAttributeNameCharRe.test(name)) {
        cacheValidName(validAttributeNameCache, validAttributeNameCacheMax, name);
        return true;
      } else {
        return false;
      }
    }
  }
  cacheValidName(validAttributeNameCache, validAttributeNameCacheMax, name);
  return true;
}, "isValidAttributeName");
var invalidStylePropertyNameCharRe = /[\s"'():;\\/\[\]{}\x00-\x1f\x7f-\x9f]/;
var validStylePropertyNameCache = /* @__PURE__ */ new Set();
var validStylePropertyNameCacheMax = 1024;
var isValidStylePropertyName = /* @__PURE__ */ __name((name) => {
  if (validStylePropertyNameCache.has(name)) {
    return true;
  }
  const len = name.length;
  if (len === 0) {
    return false;
  }
  for (let i = 0; i < len; i++) {
    const c = name.charCodeAt(i);
    if (!(c >= 97 && c <= 122 || // a-z
    c >= 65 && c <= 90 || // A-Z
    c >= 48 && c <= 57 || // 0-9
    c === 45 || // -
    c === 95)) {
      if (!invalidStylePropertyNameCharRe.test(name)) {
        cacheValidName(validStylePropertyNameCache, validStylePropertyNameCacheMax, name);
        return true;
      } else {
        return false;
      }
    }
  }
  cacheValidName(validStylePropertyNameCache, validStylePropertyNameCacheMax, name);
  return true;
}, "isValidStylePropertyName");
var unsafeStyleValueCharRe = /[;"'\\/\[\](){}]/;
var hasUnsafeStyleValue = /* @__PURE__ */ __name((value) => {
  if (!unsafeStyleValueCharRe.test(value)) {
    return false;
  }
  let quote = 0;
  const blockStack = [];
  for (let i = 0, len = value.length; i < len; i++) {
    const c = value.charCodeAt(i);
    if (c === 92) {
      if (i === len - 1) {
        return true;
      }
      i++;
    } else if (quote !== 0) {
      if (c === 10 || c === 12 || c === 13) {
        return true;
      }
      if (c === quote) {
        quote = 0;
      }
    } else if (c === 47 && value.charCodeAt(i + 1) === 42) {
      const end = value.indexOf("*/", i + 2);
      if (end === -1) {
        return true;
      }
      i = end + 1;
    } else if (c === 34 || c === 39) {
      quote = c;
    } else if (c === 40) {
      blockStack.push(41);
    } else if (c === 91) {
      blockStack.push(93);
    } else if (c === 123 || c === 125) {
      return true;
    } else if (c === 41 || c === 93) {
      if (blockStack[blockStack.length - 1] !== c) {
        return true;
      }
      blockStack.pop();
    } else if (c === 59 && blockStack.length === 0) {
      return true;
    }
  }
  return quote !== 0 || blockStack.length !== 0;
}, "hasUnsafeStyleValue");
var styleObjectForEach = /* @__PURE__ */ __name((style2, fn) => {
  for (const [k, v] of Object.entries(style2)) {
    const key = k[0] === "-" || !/[A-Z]/.test(k) ? k : k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
    if (!isValidStylePropertyName(key)) {
      continue;
    }
    if (v == null) {
      fn(key, null);
      continue;
    }
    let value;
    if (typeof v === "number") {
      value = !key.match(
        /^(?:a|border-im|column(?:-c|s)|flex(?:$|-[^b])|grid-(?:ar|[^a])|font-w|li|or|sca|st|ta|wido|z)|ty$/
      ) ? `${v}px` : `${v}`;
    } else if (typeof v === "string") {
      if (hasUnsafeStyleValue(v)) {
        continue;
      }
      value = v;
    } else {
      continue;
    }
    fn(key, value);
  }
}, "styleObjectForEach");

// node_modules/hono/dist/jsx/base.js
var nameSpaceContext = void 0;
var getNameSpaceContext = /* @__PURE__ */ __name(() => nameSpaceContext, "getNameSpaceContext");
var toSVGAttributeName = /* @__PURE__ */ __name((key) => /[A-Z]/.test(key) && // Presentation attributes are findable in style object. "clip-path", "font-size", "stroke-width", etc.
// Or other un-deprecated kebab-case attributes. "overline-position", "paint-order", "strikethrough-position", etc.
key.match(
  /^(?:al|basel|clip(?:Path|Rule)$|co|do|fill|fl|fo|gl|let|lig|i|marker[EMS]|o|pai|pointe|sh|st[or]|text[^L]|tr|u|ve|w)/
) ? key.replace(/([A-Z])/g, "-$1").toLowerCase() : key, "toSVGAttributeName");
var emptyTags = [
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
];
var booleanAttributes = [
  "allowfullscreen",
  "async",
  "autofocus",
  "autoplay",
  "checked",
  "controls",
  "default",
  "defer",
  "disabled",
  "download",
  "formnovalidate",
  "hidden",
  "inert",
  "ismap",
  "itemscope",
  "loop",
  "multiple",
  "muted",
  "nomodule",
  "novalidate",
  "open",
  "playsinline",
  "readonly",
  "required",
  "reversed",
  "selected"
];
var childrenToStringToBuffer = /* @__PURE__ */ __name((children, buffer) => {
  for (let i = 0, len = children.length; i < len; i++) {
    const child = children[i];
    if (typeof child === "string") {
      escapeToBuffer(child, buffer);
    } else if (typeof child === "boolean" || child === null || child === void 0) {
      continue;
    } else if (child instanceof JSXNode) {
      child.toStringToBuffer(buffer);
    } else if (typeof child === "number" || child.isEscaped) {
      ;
      buffer[0] += child;
    } else if (child instanceof Promise) {
      buffer.unshift("", child);
    } else {
      childrenToStringToBuffer(child, buffer);
    }
  }
}, "childrenToStringToBuffer");
var JSXNode = class {
  static {
    __name(this, "JSXNode");
  }
  tag;
  props;
  key;
  children;
  isEscaped = true;
  suspendedContext;
  constructor(tag, props, children) {
    if (typeof tag !== "function" && !isValidTagName(tag)) {
      throw new Error(`Invalid JSX tag name: ${tag}`);
    }
    this.tag = tag;
    this.props = props;
    this.children = children;
  }
  get type() {
    return this.tag;
  }
  // Added for compatibility with libraries that rely on React's internal structure
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  get ref() {
    return this.props.ref || null;
  }
  toString() {
    const render = /* @__PURE__ */ __name(() => {
      const buffer = [""];
      this.toStringToBuffer(buffer);
      return buffer.length === 1 ? "callbacks" in buffer ? resolveCallbackSync(raw(buffer[0], buffer.callbacks)).toString() : buffer[0] : stringBufferToString(buffer, buffer.callbacks);
    }, "render");
    return this.suspendedContext ? this.suspendedContext(render) : runWithRenderContext(render);
  }
  toStringToBuffer(buffer) {
    const tag = this.tag;
    const props = this.props;
    let { children } = this;
    buffer[0] += `<${tag}`;
    const normalizeKey = tag === "svg" || nameSpaceContext && useContext(nameSpaceContext) === "svg" ? (key) => toSVGAttributeName(normalizeIntrinsicElementKey(key)) : (key) => normalizeIntrinsicElementKey(key);
    for (let [key, v] of Object.entries(props)) {
      key = normalizeKey(key);
      if (!isValidAttributeName(key)) {
        continue;
      }
      if (key === "children") {
      } else if (key === "style" && typeof v === "object") {
        let styleStr = "";
        styleObjectForEach(v, (property, value) => {
          if (value != null) {
            styleStr += `${styleStr ? ";" : ""}${property}:${value}`;
          }
        });
        buffer[0] += ' style="';
        escapeToBuffer(styleStr, buffer);
        buffer[0] += '"';
      } else if (typeof v === "string") {
        buffer[0] += ` ${key}="`;
        escapeToBuffer(v, buffer);
        buffer[0] += '"';
      } else if (v === null || v === void 0) {
      } else if (typeof v === "number" || v.isEscaped) {
        buffer[0] += ` ${key}="${v}"`;
      } else if (typeof v === "boolean" && booleanAttributes.includes(key)) {
        if (v) {
          buffer[0] += ` ${key}=""`;
        }
      } else if (key === "dangerouslySetInnerHTML") {
        if (children.length > 0) {
          throw new Error("Can only set one of `children` or `props.dangerouslySetInnerHTML`.");
        }
        children = [raw(v.__html)];
      } else if (v instanceof Promise) {
        buffer[0] += ` ${key}="`;
        buffer.unshift('"', v);
      } else if (typeof v === "function") {
        if (!key.startsWith("on") && key !== "ref") {
          throw new Error(`Invalid prop '${key}' of type 'function' supplied to '${tag}'.`);
        }
      } else {
        buffer[0] += ` ${key}="`;
        escapeToBuffer(v.toString(), buffer);
        buffer[0] += '"';
      }
    }
    if (emptyTags.includes(tag) && children.length === 0) {
      buffer[0] += "/>";
      return;
    }
    buffer[0] += ">";
    childrenToStringToBuffer(children, buffer);
    buffer[0] += `</${tag}>`;
  }
};
var JSXFunctionNode = class extends JSXNode {
  static {
    __name(this, "JSXFunctionNode");
  }
  toStringToBuffer(buffer) {
    const { children } = this;
    const props = { ...this.props };
    if (children.length) {
      props.children = children.length === 1 ? children[0] : children;
    }
    const res = this.tag.call(null, props);
    if (typeof res === "boolean" || res == null) {
      return;
    } else if (res instanceof Promise) {
      if (globalContexts.length === 0) {
        buffer.unshift("", res);
      } else {
        const suspendedContext = captureRenderContext();
        buffer.unshift(
          "",
          res.then((childRes) => {
            if (childRes instanceof JSXNode) {
              childRes.suspendedContext = suspendedContext;
            }
            return childRes;
          })
        );
      }
    } else if (res instanceof JSXNode) {
      res.toStringToBuffer(buffer);
    } else if (typeof res === "number" || res.isEscaped) {
      buffer[0] += res;
      if (res.callbacks) {
        buffer.callbacks ||= [];
        buffer.callbacks.push(...res.callbacks);
      }
    } else {
      escapeToBuffer(res, buffer);
    }
  }
};
var JSXFragmentNode = class extends JSXNode {
  static {
    __name(this, "JSXFragmentNode");
  }
  toStringToBuffer(buffer) {
    childrenToStringToBuffer(this.children, buffer);
  }
};
var initDomRenderer = false;
var jsxFn = /* @__PURE__ */ __name((tag, props, children) => {
  if (!initDomRenderer) {
    for (const k in domRenderers) {
      ;
      components_exports[k][DOM_RENDERER] = domRenderers[k];
    }
    initDomRenderer = true;
  }
  if (typeof tag === "function") {
    return new JSXFunctionNode(tag, props, children);
  } else if (components_exports[tag]) {
    return new JSXFunctionNode(
      components_exports[tag],
      props,
      children
    );
  } else if (tag === "svg" || tag === "head") {
    nameSpaceContext ||= createContext("");
    return new JSXNode(tag, props, [
      new JSXFunctionNode(
        nameSpaceContext,
        {
          value: tag
        },
        children
      )
    ]);
  } else {
    return new JSXNode(tag, props, children);
  }
}, "jsxFn");
var Fragment = /* @__PURE__ */ __name(({
  children
}) => {
  return new JSXFragmentNode(
    "",
    {
      children
    },
    Array.isArray(children) ? children : children ? [children] : []
  );
}, "Fragment");

// node_modules/hono/dist/jsx/jsx-dev-runtime.js
function jsxDEV(tag, props, key) {
  let node;
  if (!props || !("children" in props)) {
    node = jsxFn(tag, props, []);
  } else {
    const children = props.children;
    node = Array.isArray(children) ? jsxFn(tag, props, children) : jsxFn(tag, props, [children]);
  }
  node.key = key;
  return node;
}
__name(jsxDEV, "jsxDEV");

// src/ui/design.tsx
var CSS_TOKENS = `:root{
--font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Segoe UI Variable Display","Segoe UI",system-ui,sans-serif;
--font-mono:ui-monospace,"SF Mono","Cascadia Mono",Menlo,Consolas,monospace;
--navy:#1B2330;
--navy-deep:#111722;
--navy-soft:#2C3646;
--accent:#E3B341;
--accent-hover:#F0C24E;
--accent-press:#C9992F;
--accent-ink:#8A6410;
--accent-on:#1A1206;
--accent-wash:rgba(227,179,65,.12);
--ok:#17794C;      --ok-wash:rgba(23,121,76,.12);
--warn:#8A5D00;    --warn-wash:rgba(227,179,65,.16);
--bad:#C0362C;     --bad-wash:rgba(192,54,44,.10);
--info:#2E63B8;    --info-wash:rgba(46,99,184,.12);
--ink:#16181D;
--ink-2:#4A505C;
--ink-3:#63697A;
--ground:#F7F6F3;
--ground-mesh:radial-gradient(1200px 720px at 50% -22%,rgba(16,18,24,.020),transparent 60%);
--glass-1:#FFFFFF;
--glass-2:#FBFAF8;
--glass-solid:#FFFFFF;
--nav-bg:rgba(247,246,243,.82);
--field-bg:#FFFFFF;
--hover-bg:rgba(16,18,24,.05);
--blur:blur(18px) saturate(140%);
--spec:inset 0 1px 0 rgba(255,255,255,.9);
--hairline:rgba(16,18,24,.10);
--hairline-strong:rgba(16,18,24,.16);
--hairline-2:rgba(16,18,24,.055);
--shadow-1:0 1px 2px rgba(16,18,24,.04),0 8px 24px -14px rgba(16,18,24,.16);
--shadow-2:0 2px 6px rgba(16,18,24,.06),0 24px 52px -22px rgba(16,18,24,.22);
--r-panel:16px; --r-card:14px; --r-inner:12px; --r-control:10px; --r-chip:8px;
--ease:cubic-bezier(.32,.72,0,1);
--dur:180ms;
--dur-fast:140ms;
}
@supports not (backdrop-filter: blur(1px)){
:root{--glass-1:var(--glass-solid);--glass-2:var(--glass-solid);--nav-bg:var(--ground);--blur:none}
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{
margin:0;font-family:var(--font);color:var(--ink);background:var(--ground);
font-size:15px;line-height:1.55;letter-spacing:0;
-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;
}
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
background:var(--ground);background-image:var(--ground-mesh)}
h1,h2,h3,h4{margin:0;text-wrap:balance;color:var(--ink)}
h1{font-size:var(--t-title-1,clamp(28px,3.8vw,40px));line-height:1.05;letter-spacing:-.03em;font-weight:680}
h2{font-size:clamp(18px,2.1vw,22px);line-height:1.2;letter-spacing:-.017em;font-weight:640}
h3{font-size:15.5px;line-height:1.3;letter-spacing:-.012em;font-weight:620}
p{margin:0 0 10px}
a{color:var(--accent-ink);text-underline-offset:3px}
small{font-size:12.5px}
code,kbd,.mono,.num,.tnum{font-family:var(--font-mono);letter-spacing:0;font-variant-numeric:tabular-nums}
code,kbd,.mono{font-size:.92em}`;
var CSS_LAYOUT = `.pm-wrap{max-width:1120px;margin:0 auto;padding:0 clamp(16px,3.2vw,32px);width:100%}
.pm-main{padding:clamp(20px,3vw,34px) 0 96px}
.pm-stack{display:grid;gap:clamp(14px,1.8vw,20px)}
.pm-stack>*{min-width:0}
.pm-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.pm-spacer{flex:1}`;
var CSS_TOOLBAR_THE_APP_S_ONE_PIECE_OF_CHROME = `.pm-nav{position:sticky;top:0;z-index:40;background:var(--nav-bg);
-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);
box-shadow:0 1px 0 var(--hairline)}
.pm-nav-inner{display:flex;align-items:center;gap:14px;
padding-top:10px;padding-bottom:10px;min-height:58px}
.pm-brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;
color:var(--ink);font-weight:640;letter-spacing:-.02em;font-size:15px;white-space:nowrap}
.pm-mark{width:26px;height:26px;border-radius:8px;background:var(--navy);color:#fff;
display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;
letter-spacing:-.02em;box-shadow:var(--spec),0 1px 2px rgba(0,0,0,.25)}
.pm-brand-sub{color:var(--ink-3);font-weight:450}
.pm-tabs{display:flex;gap:1px;align-items:center;overflow-x:auto;scrollbar-width:none;
margin-left:6px;padding:2px;flex:1;min-width:0}
.pm-tabs::-webkit-scrollbar{display:none}
.pm-tab{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;text-decoration:none;
color:var(--ink-2);font-size:13px;font-weight:510;letter-spacing:-.006em;
padding:6px 11px;border-radius:var(--r-control);
transition:background var(--dur-fast) var(--ease),color var(--dur-fast) var(--ease)}
.pm-tab:hover{background:var(--hover-bg);color:var(--ink)}
.pm-tab[aria-current="page"]{background:var(--glass-2);color:var(--ink);font-weight:590;
box-shadow:inset 0 0 0 1px var(--hairline)}
.pm-tab .count{font-family:var(--font-mono);font-size:11px;font-variant-numeric:tabular-nums;
color:var(--accent-ink)}
.pm-nav-end{display:flex;align-items:center;gap:6px;margin-left:auto}`;
var CSS_PAGE_HEADER = `.pm-head{padding:clamp(10px,2vw,22px) 0 clamp(14px,2vw,24px);max-width:64ch}
.pm-eyebrow{display:block;font-family:var(--font-mono);font-size:11px;font-weight:600;
letter-spacing:.14em;text-transform:uppercase;color:var(--ink-3);margin:0 0 12px}
.pm-title{font-size:clamp(28px,4.2vw,42px);line-height:1.03;letter-spacing:-.033em;
font-weight:680;margin:0}
.pm-lede{margin:12px 0 0;color:var(--ink-2);font-size:clamp(15px,1.5vw,17px);max-width:62ch;
line-height:1.5}`;
var CSS_SURFACES = `.pm-panel,.card{
background:var(--glass-1);
border-radius:var(--r-panel);padding:clamp(18px,2.2vw,24px);
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-1);
transition:box-shadow var(--dur) var(--ease),transform var(--dur) var(--ease)}
.card{margin:16px 0}
.pm-panel-tight{padding:15px 18px}
.pm-inset{background:var(--glass-2);border-radius:var(--r-inner);padding:14px 16px;
box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pm-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;
flex-wrap:wrap;margin-bottom:14px}
.pm-hd h2{flex:1;min-width:180px}
.pm-sub{margin:5px 0 0;color:var(--ink-3);font-size:13.5px;max-width:70ch}
.pm-rule{height:1px;background:var(--hairline);border:0;margin:16px 0}`;
var CSS_CONTROLS = `input,textarea,select,button{font:inherit;font-family:inherit;letter-spacing:inherit}
input,textarea,select{
width:100%;margin:6px 0;padding:9px 12px;border-radius:var(--r-control);
color:var(--ink);background:var(--field-bg);
border:1px solid var(--hairline-strong);box-shadow:inset 0 1px 1px rgba(16,18,24,.03);
transition:border-color var(--dur-fast) var(--ease),box-shadow var(--dur-fast) var(--ease)}
input::placeholder,textarea::placeholder{color:var(--ink-3)}
input:focus-visible,textarea:focus-visible,select:focus-visible{
outline:none;border-color:var(--accent);
box-shadow:0 0 0 3px var(--accent-wash),inset 0 1px 1px rgba(16,18,24,.03)}
input[type=checkbox],input[type=radio]{width:auto;accent-color:var(--accent)}
input[type=color]{padding:2px}
textarea{min-height:76px;resize:vertical;line-height:1.5}
label{font-weight:540;font-size:12.5px;color:var(--ink-2);letter-spacing:0}
button,.btn{
display:inline-flex;align-items:center;justify-content:center;gap:6px;
width:auto;margin:0;padding:8px 15px;border:0;cursor:pointer;text-decoration:none;
border-radius:var(--r-control);font-size:13px;font-weight:560;letter-spacing:-.006em;
background:var(--glass-1);color:var(--ink);
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline-strong),0 1px 2px rgba(16,18,24,.06);
transition:transform var(--dur-fast) var(--ease),box-shadow var(--dur-fast) var(--ease),
background var(--dur-fast) var(--ease),opacity var(--dur-fast) var(--ease)}
button:hover,.btn:hover{background:var(--glass-2);
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline-strong),0 3px 10px -3px rgba(16,18,24,.16)}
button:active,.btn:active{transform:scale(.985)}
button:focus-visible,.btn:focus-visible,a:focus-visible{
outline:2px solid var(--accent);outline-offset:2px}
button[disabled],.btn[disabled]{opacity:.42;cursor:not-allowed;transform:none}
.btn-accent{background:var(--accent);color:var(--accent-on);
box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 1px 2px rgba(0,0,0,.12)}
.btn-accent:hover{background:var(--accent-hover);
box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 4px 14px -4px var(--accent-wash)}
.btn-accent:active{background:var(--accent-press)}
.btn-solid{background:var(--navy);color:#fff;
box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 1px 2px rgba(0,0,0,.2)}
.btn-solid:hover{background:var(--navy-soft)}
.btn-danger{background:transparent;color:var(--bad);
box-shadow:inset 0 0 0 1px var(--bad-wash)}
.btn-danger:hover{background:var(--bad-wash);box-shadow:inset 0 0 0 1px var(--bad)}
.btn-quiet{background:transparent;box-shadow:none;color:var(--ink-2)}
.btn-quiet:hover{background:var(--hover-bg);box-shadow:none;color:var(--ink)}
.btn-sm{padding:5px 10px;font-size:12.5px;border-radius:var(--r-chip)}
.btn-lg{padding:12px 20px;font-size:15px;border-radius:var(--r-inner)}`;
var CSS_STATUS = `.pill{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:var(--r-chip);
font-size:11.5px;font-weight:600;letter-spacing:.01em;white-space:nowrap;
font-family:var(--font-mono);font-variant-numeric:tabular-nums;
background:var(--hover-bg);color:var(--ink-2);box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pill::before{content:"\u2022";font-size:11px;line-height:1}
.pill-ok{background:var(--ok-wash);color:var(--ok);box-shadow:inset 0 0 0 1px var(--ok-wash)}
.pill-ok::before{content:"\u2713"}
.pill-warn{background:var(--warn-wash);color:var(--warn);box-shadow:inset 0 0 0 1px var(--warn-wash)}
.pill-warn::before{content:"\u25D4"}
.pill-bad{background:var(--bad-wash);color:var(--bad);font-weight:700;box-shadow:inset 0 0 0 1px var(--bad-wash)}
.pill-bad::before{content:"\u26A0"}
.pill-accent{background:var(--accent-wash);color:var(--accent-ink);box-shadow:inset 0 0 0 1px var(--accent-wash)}
.pill-accent::before{content:"\u25C6"}`;
var CSS_DATA = `.pm-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
table.pm-tbl{width:100%;border-collapse:collapse;font-size:13.5px}
table.pm-tbl th{text-align:left;padding:8px 10px;color:var(--ink-3);
font-family:var(--font-mono);font-size:10.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;
border-bottom:1px solid var(--hairline-strong);white-space:nowrap}
table.pm-tbl td{padding:11px 10px;border-bottom:1px solid var(--hairline-2);
color:var(--ink);vertical-align:top}
table.pm-tbl tr:last-child td{border-bottom:0}
table.pm-tbl td.num,table.pm-tbl th.num{text-align:right;font-family:var(--font-mono);
font-variant-numeric:tabular-nums}
.pm-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(146px,1fr));gap:10px}
.pm-stat{background:var(--glass-2);border-radius:var(--r-inner);padding:13px 15px;
box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pm-stat .k{display:block;font-family:var(--font-mono);font-size:10.5px;font-weight:600;
letter-spacing:.06em;text-transform:uppercase;color:var(--ink-3)}
.pm-stat .v{display:block;font-family:var(--font-mono);font-size:clamp(21px,2.4vw,28px);font-weight:600;
letter-spacing:-.02em;margin-top:6px;color:var(--ink);font-variant-numeric:tabular-nums}
.pm-stat.lead .v{color:var(--accent-ink)}
.pm-stat .d{display:block;font-size:12px;color:var(--ink-3);margin-top:3px}
.pm-empty{padding:26px 18px;text-align:center;color:var(--ink-3);font-size:14px;
background:var(--glass-2);border-radius:var(--r-inner);
box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pm-empty strong{display:block;color:var(--ink);font-weight:600;font-size:15px;margin-bottom:4px;
letter-spacing:-.012em}
.pm-note{font-size:12.5px;color:var(--ink-3);margin:8px 0 0}
.pm-item{padding:13px 0;border-top:1px solid var(--hairline-2)}
.pm-item:first-child{border-top:0}
.muted{color:var(--ink-3)}
.pm-meta{font-size:12px;color:var(--ink-3);font-family:var(--font-mono);font-variant-numeric:tabular-nums;letter-spacing:0}`;
var CSS_COMPOSITION = `
/* A solid raised feature surface. This is what the .st-hero / .db-hero linear-gradient
   blocks became: depth is the same hairline + inset highlight + ambient shadow the panels
   use, never a gradient, so a "hero" is just a panel with more presence. */
.pm-feature{position:relative;background:var(--glass-1);border-radius:var(--r-panel);
padding:clamp(22px,3vw,32px);
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2)}
.pm-feature.accent-top{border-top:2px solid var(--accent)}
.pm-feature-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,.85fr);
gap:clamp(20px,3vw,40px);align-items:center}
@media (max-width:720px){.pm-feature-grid{grid-template-columns:1fr}}

/* THE LEAD FIGURE. One number dominates a proof screen: mono, tabular, huge, and the one
   place the accent ink is spent on a value rather than an action. Everything else on the
   screen is sized to defer to it. */
.pm-figure{display:flex;flex-direction:column}
.pm-figure .lbl{font-family:var(--font-mono);font-size:11px;font-weight:600;letter-spacing:.14em;
text-transform:uppercase;color:var(--ink-3)}
.pm-figure .val{font-family:var(--font-mono);font-variant-numeric:tabular-nums;
font-size:clamp(44px,6.6vw,74px);line-height:.94;letter-spacing:-.04em;font-weight:680;
color:var(--accent-ink);margin-top:10px}
.pm-figure .sub{font-size:13.5px;color:var(--ink-3);margin-top:10px;max-width:34ch}

/* A proportional value bar \u2014 money out against money in, two real figures made visible.
   The gain is the one accent; the base spend is quiet ink. Solid fills, not a gradient. */
.pm-bar{display:flex;height:13px;border-radius:var(--r-chip);overflow:hidden;
background:var(--hover-bg);box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pm-bar i{display:block;height:100%;transition:width var(--dur) var(--ease)}
.pm-bar .base{background:var(--ink-3)}
.pm-bar .gain{background:var(--accent)}
.pm-bar-key{display:flex;gap:18px;margin-top:11px;font-size:12px;color:var(--ink-3);flex-wrap:wrap}
.pm-bar-key span{display:inline-flex;align-items:center;gap:6px}
.pm-bar-key b{font-family:var(--font-mono);font-variant-numeric:tabular-nums;font-weight:600;color:var(--ink-2)}
.pm-bar-key .dot{width:9px;height:9px;border-radius:3px;flex:none}
.pm-bar-key .dot.base{background:var(--ink-3)}
.pm-bar-key .dot.gain{background:var(--accent)}
.pm-bar-key .k-gain b{color:var(--accent-ink)}

/* Approval progress as a real signal, not a sentence: one pip per required sign-off,
   filled gold as they land. The text stays (it survives greyscale and a screen reader);
   the pips make "1 of 2" legible at a glance. Gold is the needs-you state, so an
   unfinished row reads as still waiting on a person. */
.pm-prog{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}
.pm-pips{display:inline-flex;gap:4px}
.pm-pip{width:17px;height:8px;border-radius:4px;background:var(--hover-bg);
box-shadow:inset 0 0 0 1px var(--hairline-strong)}
.pm-pip.on{background:var(--accent);box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}
.pm-prog-txt{font-family:var(--font-mono);font-variant-numeric:tabular-nums;
font-size:12px;font-weight:600;color:var(--warn)}
.pm-prog-txt .who{color:var(--ink-3);font-weight:510}

/* Table emphasis, shared so every data table inherits it. The winner is marked by an
   accent RULE and wash (form first, colour second); a money-losing row shows its figures
   in the bad ink. A quiet row hover makes a long table feel like something you scan. */
table.pm-tbl tbody tr{transition:background var(--dur-fast) var(--ease)}
table.pm-tbl tbody tr:hover td{background:var(--hover-bg)}
table.pm-tbl tr.best td,table.pm-tbl tr.best:hover td{background:var(--accent-wash)}
table.pm-tbl tr.best td:first-child{box-shadow:inset 3px 0 0 var(--accent)}
table.pm-tbl tr.loss td.num{color:var(--bad)}

/* THE TREND. A hand-drawn instrument, not a dashboard-template chart: a faint hairline
   grid, the revenue line carrying a whisper-thin accent-wash area, the spend line a
   quiet ink hairline beneath it, and exactly ONE emphasised point \u2014 the latest revenue \u2014
   a small rounded-rect in the gold accent (a squircle, never a circle). Axis labels are
   mono/tabular so the trend reads as a readout. The whole thing is monochrome-plus-one
   like the rest of the system, and calm \u2014 it is proof, not decoration. */
.pm-spark{position:relative;width:100%}
.pm-spark svg{display:block;width:100%;height:auto;overflow:visible}
.pm-spark .grid{stroke:var(--hairline-2);stroke-width:1}
.pm-spark .axis{stroke:var(--hairline);stroke-width:1}
.pm-spark .rev-area{fill:var(--accent-wash);stroke:none}
.pm-spark .rev-line{fill:none;stroke:var(--accent);stroke-width:2;
stroke-linejoin:round;stroke-linecap:round}
.pm-spark .spend-line{fill:none;stroke:var(--ink-3);stroke-width:1.5;
stroke-linejoin:round;stroke-linecap:round;stroke-dasharray:3 3}
.pm-spark .tip{fill:var(--accent)}
.pm-spark text{font-family:var(--font-mono);font-variant-numeric:tabular-nums;
font-size:11px;fill:var(--ink-3)}
.pm-spark .tick{fill:var(--ink-3)}
.pm-spark-key{display:flex;gap:18px;margin-top:12px;font-size:12px;color:var(--ink-3);flex-wrap:wrap}
.pm-spark-key span{display:inline-flex;align-items:center;gap:6px}
.pm-spark-key b{font-family:var(--font-mono);font-variant-numeric:tabular-nums;font-weight:600;color:var(--ink-2)}
.pm-spark-key .dot{width:9px;height:9px;border-radius:3px;flex:none}
.pm-spark-key .dot.rev{background:var(--accent)}
.pm-spark-key .dot.spend{background:var(--ink-3)}
.pm-spark-key .k-rev b{color:var(--accent-ink)}

/* A USAGE METER \u2014 "used X of Y", one fill against a cap. Kin to .pm-bar but a
   different job: .pm-bar shows two real figures side by side (spend vs gain), this
   shows consumption of a single allowance and changes COLOUR as it fills \u2014 quiet
   accent normally, warn as it nears the cap, bad once it is spent. The state is also
   doubled in FORM (the caller adds a "near limit" / "at limit" word) so \u226580% survives
   greyscale and colour-blindness. An UNLIMITED allowance draws no bar at all \u2014 there
   is no wall to show, so rendering one would be a lie. The counts are mono/tabular,
   because a usage figure is data (numbers-are-the-brand). */
.pm-usage{display:grid;gap:13px}
.pm-usage-row .lbl{display:flex;align-items:baseline;justify-content:space-between;gap:10px;
font-size:13px;color:var(--ink-2)}
.pm-usage-row .lbl .name{display:inline-flex;align-items:center;gap:7px;min-width:0}
.pm-usage-row .lbl b{font-family:var(--font-mono);font-variant-numeric:tabular-nums;
font-weight:600;color:var(--ink);white-space:nowrap}
.pm-usage-row .lbl .inf{color:var(--ink-3);font-weight:510}
.pm-meter{display:block;height:8px;border-radius:var(--r-chip);overflow:hidden;margin-top:6px;
background:var(--hover-bg);box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pm-meter i{display:block;height:100%;background:var(--accent);border-radius:var(--r-chip);
transition:width var(--dur) var(--ease)}
.pm-meter.near i{background:var(--warn)}
.pm-meter.full i{background:var(--bad)}

/* A STATUS BANNER \u2014 a full-width notice for a state the reader must act on (a failed
   payment, a scheduled cancellation). A WASH with a hairline, never a saturated fill,
   and the state is carried by a leading GLYPH as well as the colour, so it reads in
   greyscale. warn = attention; bad = act now. */
.pm-banner{display:flex;gap:11px;align-items:flex-start;border-radius:var(--r-card);
padding:13px 15px;font-size:13.5px;line-height:1.5;color:var(--ink-2)}
.pm-banner::before{font-family:var(--font-mono);font-weight:700;line-height:1.45;flex:none}
.pm-banner b{color:var(--ink);font-weight:620}
.pm-banner.warn{background:var(--warn-wash);box-shadow:inset 0 0 0 1px var(--warn)}
.pm-banner.warn::before{content:"\u25D4";color:var(--warn)}
.pm-banner.bad{background:var(--bad-wash);box-shadow:inset 0 0 0 1px var(--bad)}
.pm-banner.bad::before{content:"\u26A0";color:var(--bad)}
`;
var CSS_DISCLOSURE = `.pm-clamp{position:relative}
.pm-clamp-body{font-size:15px;line-height:1.55;white-space:pre-wrap;word-break:break-word;
max-height:7.5em;overflow:hidden;
-webkit-mask-image:linear-gradient(180deg,#000 74%,transparent);
mask-image:linear-gradient(180deg,#000 74%,transparent);
transition:max-height var(--dur) var(--ease)}
.pm-clamp[data-expanded] .pm-clamp-body{-webkit-mask-image:none;mask-image:none}
/* A textarea is an EDITOR, not a read-only body: it keeps its own scrollbar and its
   drag handle, so the toggle moves its height rather than masking it away. */
.pm-clamp textarea[data-clamp-body]{transition:none}
.pm-clamp-btn{margin-top:7px}
.pm-clamp-btn[hidden]{display:none}
.pm-clamp-btn::after{content:"\u2304";font-size:12px;line-height:1}
.pm-clamp[data-expanded] .pm-clamp-btn::after{content:"\u2303"}`;
var CSS_SECTIONS = `.pm-sec{margin-top:clamp(24px,3.2vw,38px);scroll-margin-top:80px}
.pm-sec:first-of-type{margin-top:4px}
.pm-sec-hd{margin:0 0 10px;padding:0 4px}
.pm-sec-hd h2{font-family:var(--font-mono);font-size:11px;font-weight:600;letter-spacing:.12em;
text-transform:uppercase;color:var(--ink-3);line-height:1.3}
.pm-sec-hd p{margin:5px 0 0;font-size:13px;color:var(--ink-3);max-width:74ch}
.pm-sec>.card:first-of-type{margin-top:0}
.pm-secnav{display:flex;gap:6px;flex-wrap:wrap;margin:20px 0 0}
.pm-secnav a{display:inline-flex;align-items:center;text-decoration:none;
font-size:12.5px;font-weight:540;color:var(--ink-2);background:var(--glass-2);
border-radius:var(--r-chip);padding:5px 11px;
box-shadow:inset 0 0 0 1px var(--hairline-2);
transition:background var(--dur-fast) var(--ease),color var(--dur-fast) var(--ease)}
.pm-secnav a:hover{color:var(--ink);background:var(--hover-bg)}
.pm-secnav a.danger{color:var(--bad)}
/* The one section that must never be fired by accident: pushed away from the rest,
   ruled off, and labelled in the bad colour. */
.pm-sec-danger{margin-top:clamp(40px,5.4vw,72px);padding-top:clamp(20px,2.6vw,28px);
border-top:1px solid var(--hairline)}
.pm-sec-danger .pm-sec-hd h2{color:var(--bad)}`;
var CSS_SKELETON = `.pm-skel{animation:pm-breathe 1.9s var(--ease) infinite}
@keyframes pm-breathe{0%,100%{opacity:.6}50%{opacity:.3}}
.pm-skel-row{padding:14px 0;border-top:1px solid var(--hairline-2)}
.pm-skel-row:first-child{border-top:0}
.pm-skel-line{display:block;height:11px;border-radius:6px;background:var(--hairline);margin:0 0 9px}
.pm-skel-line:last-child{margin-bottom:0}
.pm-skel-row .pm-skel-line:nth-child(1){width:34%;height:9px}
.pm-skel-row .pm-skel-line:nth-child(2){width:100%}
.pm-skel-row .pm-skel-line:nth-child(3){width:68%}
tr.pm-skel td{padding:13px 10px;border-bottom:1px solid var(--hairline-2)}
.pm-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
clip-path:inset(50%);white-space:nowrap;border:0}`;
var CSS_A11Y = `.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
.sr-only-focusable:focus,.sr-only-focusable:focus-visible{position:fixed;width:auto;height:auto;
padding:9px 14px;margin:0;overflow:visible;clip:auto;clip-path:none;white-space:normal}
.pm-skip{top:10px;left:12px;z-index:100;background:var(--accent);color:var(--accent-on);
font-size:13px;font-weight:600;border-radius:var(--r-control);text-decoration:none;
box-shadow:var(--spec),var(--shadow-2)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`;
var CSS_MARKETING_SURFACES_KEYNOTE_BIG_TYPE_FEW_COLOURS_LOTS_OF_NOTHING = `body.wide{background:var(--ground);background-image:none}
body.wide .pm-main{padding:0}
.mk-band{padding:clamp(60px,9vw,124px) 0}
.mk-band.tint{background:var(--glass-2);box-shadow:inset 0 1px 0 var(--hairline-2),inset 0 -1px 0 var(--hairline-2)}
.mk-band.paper{background:var(--glass-1)}
.mk-band.ink{background:var(--navy-deep);color:#fff}
.mk-band.ink h2,.mk-band.ink .mk-h2{color:#fff}
.mk-band.ink .mk-lede,.mk-band.ink .mk-sub{color:#A7B0BE}
.mk-display{font-size:clamp(42px,6.8vw,76px);line-height:.98;letter-spacing:-.04em;
font-weight:700;margin:0 0 22px;text-wrap:balance}
.mk-h2{font-size:clamp(26px,3.9vw,40px);line-height:1.05;letter-spacing:-.032em;
font-weight:700;margin:0 0 14px;text-wrap:balance}
.mk-lede{font-size:clamp(16px,1.9vw,20px);color:var(--ink-2);max-width:56ch;margin:0;line-height:1.5}
.mk-sub{font-size:clamp(17px,2vw,21px);color:var(--ink-2);max-width:44ch;margin:0 0 30px;line-height:1.45}
.mk-grid-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(248px,1fr));gap:16px;margin-top:38px}
.mk-nav{position:sticky;top:0;z-index:30;background:var(--nav-bg);
-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);
box-shadow:0 1px 0 var(--hairline)}
.mk-nav .pm-wrap{display:flex;align-items:center;justify-content:space-between;gap:14px;
padding-top:13px;padding-bottom:13px}
@media (max-width:820px){
.pm-nav-inner{flex-wrap:wrap}
.pm-tabs{order:3;width:100%;margin-left:0}
}`;
var CSS_FOOTER = `.pm-foot{border-top:1px solid var(--hairline);background:var(--glass-2)}
.pm-foot .pm-wrap{padding:clamp(28px,4vw,44px) clamp(16px,3.2vw,32px)}
.pm-foot-top{display:flex;justify-content:space-between;gap:28px;flex-wrap:wrap}
.pm-foot-brand{display:flex;flex-direction:column;gap:8px;max-width:34ch}
.pm-foot-brand .b{display:inline-flex;align-items:center;gap:10px;font-weight:640;
letter-spacing:-.02em;color:var(--ink);font-size:15px}
.pm-foot-brand small{color:var(--ink-3);font-size:12.5px}
.pm-foot-nav{display:flex;gap:clamp(28px,5vw,64px);flex-wrap:wrap}
.pm-foot-col{display:grid;gap:9px;align-content:start}
.pm-foot-col .h{font-family:var(--font-mono);font-size:10.5px;font-weight:600;
letter-spacing:.09em;text-transform:uppercase;color:var(--ink-3)}
.pm-foot-col a{color:var(--ink-2);text-decoration:none;font-size:13.5px}
.pm-foot-col a:hover{color:var(--ink)}
.pm-foot-col span{color:var(--ink-2);font-size:13.5px}
.pm-foot-btm{margin-top:clamp(22px,3vw,32px);padding-top:16px;border-top:1px solid var(--hairline-2);
display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;color:var(--ink-3);font-size:12.5px}
.pm-foot.compact .pm-wrap{padding:18px clamp(16px,3.2vw,32px)}
.pm-foot.compact .pm-foot-btm{margin-top:0;padding-top:0;border-top:0;align-items:center}
.pm-foot-links{display:flex;gap:16px;flex-wrap:wrap}
.pm-foot-links a{color:var(--ink-3);text-decoration:none}
.pm-foot-links a:hover{color:var(--ink-2)}`;
var CSS_CONSENT = `.pm-consent{position:fixed;left:0;right:0;bottom:0;z-index:60;
background:var(--glass-1);box-shadow:0 -1px 0 var(--hairline),var(--shadow-2);
padding:13px clamp(16px,3.2vw,32px)}
.pm-consent[hidden]{display:none}
.pm-consent-in{max-width:1120px;margin:0 auto;display:flex;gap:16px;align-items:center;
justify-content:space-between;flex-wrap:wrap}
.pm-consent p{margin:0;font-size:12.5px;color:var(--ink-2);max-width:80ch;line-height:1.5}
.pm-consent a{color:var(--accent-ink);font-weight:600;text-decoration:none}
.pm-consent .acts{display:flex;gap:8px;align-items:center;flex-shrink:0}`;
var CSS_LEGAL = `.lg{padding:clamp(32px,5vw,64px) 0 clamp(48px,7vw,88px)}
.lg .pm-wrap{max-width:800px}
.lg-draft{display:flex;gap:13px;align-items:flex-start;background:var(--warn-wash);
border-radius:var(--r-card);padding:15px 17px;margin:22px 0 4px;
box-shadow:inset 0 0 0 1px var(--warn)}
.lg-draft svg{flex:none;width:20px;height:20px;color:var(--warn);margin-top:1px}
.lg-draft p{margin:0;font-size:13.5px;color:var(--ink-2);line-height:1.55}
.lg-draft b{color:var(--warn);font-weight:700}
.lg-meta{font-family:var(--font-mono);font-size:12px;color:var(--ink-3);margin:16px 0 0;
font-variant-numeric:tabular-nums}
.lg-doc{margin-top:32px}
.lg-doc h2{font-size:clamp(18px,2.3vw,22px);letter-spacing:-.02em;margin:36px 0 10px}
.lg-doc h2:first-child{margin-top:0}
.lg-doc h3{font-size:15.5px;margin:22px 0 8px;color:var(--ink)}
.lg-doc p,.lg-doc li{color:var(--ink-2);font-size:15px;line-height:1.62}
.lg-doc p{margin:0 0 14px}
.lg-doc ul{margin:0 0 16px;padding-left:22px;display:grid;gap:7px}
.lg-doc a{color:var(--accent-ink)}
.lg-doc table{width:100%;border-collapse:collapse;margin:0 0 16px;font-size:14px}
.lg-doc th{text-align:left;padding:8px 10px;color:var(--ink-3);font-family:var(--font-mono);
font-size:10.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;
border-bottom:1px solid var(--hairline-strong)}
.lg-doc td{padding:9px 10px;border-bottom:1px solid var(--hairline-2);color:var(--ink-2);
vertical-align:top}
.lg-ph{font-family:var(--font-mono);font-size:.86em;background:var(--accent-wash);
color:var(--accent-ink);padding:1px 6px;border-radius:var(--r-chip);white-space:nowrap;
box-shadow:inset 0 0 0 1px var(--accent-wash)}
.lg-index{display:grid;gap:12px;margin-top:30px}
.lg-index a{display:block;text-decoration:none;color:var(--ink);
background:var(--glass-1);border-radius:var(--r-card);padding:18px 20px;
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-1)}
.lg-index a strong{display:block;font-size:16px;letter-spacing:-.012em;margin-bottom:4px}
.lg-index a span{color:var(--ink-3);font-size:13.5px}`;
var CSS_MOTION_DISCIPLINE = `@media (prefers-reduced-motion: reduce){
*,*::before,*::after{animation-duration:.001ms !important;animation-iteration-count:1 !important;
transition-duration:.001ms !important;scroll-behavior:auto !important}
}`;
var DARK_VARS = `--navy:#2A3446;
--navy-deep:#0A0C10;
--navy-soft:#3A465C;
--accent:#E3B341;
--accent-hover:#F0C24E;
--accent-press:#C9992F;
--accent-ink:#E9BE55;
--accent-on:#1A1206;
--accent-wash:rgba(227,179,65,.14);
--ok:#35C08A;      --ok-wash:rgba(53,192,138,.15);
--warn:#E3B341;    --warn-wash:rgba(227,179,65,.16);
--bad:#F0645A;     --bad-wash:rgba(240,100,90,.15);
--info:#5B9CF0;    --info-wash:rgba(91,156,240,.15);
--ink:#E7E9EE;
--ink-2:#9BA1AD;
--ink-3:#6A707C;
--ground:#0C0E12;
--ground-mesh:radial-gradient(1200px 720px at 50% -22%,rgba(255,255,255,.022),transparent 60%);
--glass-1:#14171D;
--glass-2:#1B2029;
--glass-solid:#14171D;
--nav-bg:rgba(12,14,18,.78);
--field-bg:rgba(255,255,255,.03);
--hover-bg:rgba(255,255,255,.06);
--spec:inset 0 1px 0 rgba(255,255,255,.05);
--hairline:rgba(255,255,255,.08);
--hairline-strong:rgba(255,255,255,.14);
--hairline-2:rgba(255,255,255,.05);
--shadow-1:0 1px 2px rgba(0,0,0,.4),0 16px 40px -18px rgba(0,0,0,.7);
--shadow-2:0 2px 6px rgba(0,0,0,.5),0 30px 64px -22px rgba(0,0,0,.85);`;
var CSS_DARK_MODE_DESIGNED_NOT_INVERTED = `@media (prefers-color-scheme: dark){
:root:not([data-theme="light"]){
${DARK_VARS}
}
@supports not (backdrop-filter: blur(1px)){
:root:not([data-theme="light"]){--glass-1:var(--glass-solid);--glass-2:var(--glass-solid);--nav-bg:var(--ground);--blur:none}
}
}
:root[data-theme="dark"]{
${DARK_VARS}
}`;
var DESIGN_CSS = [
  CSS_TOKENS,
  CSS_LAYOUT,
  CSS_TOOLBAR_THE_APP_S_ONE_PIECE_OF_CHROME,
  CSS_PAGE_HEADER,
  CSS_SURFACES,
  CSS_CONTROLS,
  CSS_STATUS,
  CSS_DATA,
  CSS_COMPOSITION,
  CSS_DISCLOSURE,
  CSS_SECTIONS,
  CSS_SKELETON,
  CSS_A11Y,
  CSS_MARKETING_SURFACES_KEYNOTE_BIG_TYPE_FEW_COLOURS_LOTS_OF_NOTHING,
  CSS_FOOTER,
  CSS_CONSENT,
  CSS_LEGAL,
  CSS_MOTION_DISCIPLINE,
  CSS_DARK_MODE_DESIGNED_NOT_INVERTED
].join("\n");
var UI_JS = `
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
async function logout(){ await fetch('/auth/logout',{method:'POST'}); location.href='/'; }
// Toolbar counts. Painted by textContent, never innerHTML, and only where the
// toolbar actually rendered the badge \u2014 so any page carrying <TopNav> gets live
// counts without repeating the two fetches in its own script.
async function loadQueueCount(){
  var el=document.getElementById('navQueueCount'); if(!el) return;
  try{ var r=await fetch('/api/studio/queue'); if(!r.ok) return;
    var d=await r.json(); var n=(d.items&&d.items.length)||0;
    el.textContent=n?('('+n+')'):''; }catch(e){}
}
async function loadNotifCount(){
  var el=document.getElementById('navNotifCount'); if(!el) return;
  try{ var r=await fetch('/api/notifications/count'); if(!r.ok) return;
    var d=await r.json(); el.textContent=d.unread?('('+d.unread+')'):''; }catch(e){}
}
// The Audit tab is admin+. It is revealed HERE, by the module that renders the
// toolbar, rather than by each page's own loadRole() \u2014 otherwise the tab would
// appear on the studio and vanish on every other page, which is what happened when
// the toolbar moved out of AppShell. Same mechanism as everywhere else: read
// /api/account, reveal by id. The API is the real control; this only avoids
// offering a link that would 403.
async function loadNavRole(){
  var el=document.getElementById('navAudit'); if(!el) return;
  try{ var r=await fetch('/api/account'); if(!r.ok) return;
    var a=await r.json();
    el.style.display=(['admin','owner'].indexOf(a.role)>=0)?'':'none'; }catch(e){}
}
// --- Cookie consent: honest, non-modal, privacy-preserving ------------------
// The product sets exactly ONE cookie \u2014 the strictly-necessary session cookie \u2014 and wires
// no analytics or third-party trackers, so the banner (rendered by <ConsentBanner/>) simply
// asks the visitor to acknowledge that. The acknowledgement lives in localStorage: FIRST
// PARTY, never sent to any server, so honouring it needs no cookie of its own and leaves no
// trace off the device. The banner ships HIDDEN and is revealed here only when it has NOT
// been acknowledged, so a returning visitor never sees a flash and the page is never blocked.
function pmConsentInit(){
  var el=document.getElementById('pm-consent'); if(!el) return;
  var KEY='pm_consent';
  try{ if(localStorage.getItem(KEY)){ if(el.parentNode) el.parentNode.removeChild(el); return; } }catch(e){}
  el.hidden=false;
  var btn=el.querySelector('[data-consent-ack]');
  if(btn) btn.addEventListener('click',function(){
    try{ localStorage.setItem(KEY,'1'); }catch(e){}
    el.hidden=true; if(el.parentNode) el.parentNode.removeChild(el);
  });
}
document.addEventListener('DOMContentLoaded',function(){ loadQueueCount(); loadNotifCount(); loadNavRole(); pmConsentInit(); });

// --- Disclosure: read the whole body without leaving the list ---------------
//
// A REAL <button> with aria-expanded, not a div with a click handler: it is in the
// tab order, Enter and Space work, and a screen reader announces the state change
// instead of narrating a mystery.
//
// The id travels through esc() into aria-controls, and the labels are author-written
// constants \u2014 nothing here is spliced into an inline handler, which is the property
// that keeps the full escaper safe (see the note above).
function clampToggle(id,more,less){
  var m=more||'Read the full post', l=less||'Show less';
  return '<button type="button" class="btn btn-sm btn-quiet pm-clamp-btn" data-clamp-toggle'
    +' aria-expanded="false" aria-controls="'+esc(id)+'"'
    +' data-more="'+esc(m)+'" data-less="'+esc(l)+'">'+esc(m)+'</button>';
}
// Grow to the CONTENT height rather than to 'none', so the change is animatable and
// the rows beneath slide instead of teleporting. scrollHeight is read while the body
// is still clipped, which is exactly the full height we want.
function clampSet(box,open){
  var body=box.querySelector('[data-clamp-body]');
  var btn=box.querySelector('[data-clamp-toggle]');
  if(!body||!btn) return;
  if(open) box.setAttribute('data-expanded','');
  else box.removeAttribute('data-expanded');
  btn.setAttribute('aria-expanded',open?'true':'false');
  btn.textContent=open
    ?(btn.getAttribute('data-less')||'Show less')
    :(btn.getAttribute('data-more')||'Read the full post');
  if(body.tagName==='TEXTAREA') body.style.height=open?(body.scrollHeight+2)+'px':'';
  else body.style.maxHeight=open?(body.scrollHeight+'px'):'';
  // Collapsing a long body pulls everything below it upward. Keep the control the
  // reader just pressed on screen rather than dumping them somewhere else in the list.
  if(!open&&box.getBoundingClientRect().top<0) box.scrollIntoView({block:'nearest'});
}
// Hide the toggle where the body never overflowed. Called in the SAME task as the
// innerHTML write that created these rows, so the browser has not painted yet and
// there is no flash of a control that immediately disappears.
// READ every row first, THEN write. Interleaving them costs one forced reflow per
// row \u2014 a style write invalidates layout and the next measurement recomputes it \u2014 which
// on the studio's list (re-rendered on every keystroke of the search box) is the
// difference between one reflow and two hundred.
function clampSync(root){
  var boxes=(root||document).querySelectorAll('.pm-clamp'), plan=[], i, box, body, btn;
  for(i=0;i<boxes.length;i++){
    box=boxes[i];
    if(box.getAttribute('data-expanded')!==null) continue;
    body=box.querySelector('[data-clamp-body]');
    btn=box.querySelector('[data-clamp-toggle]');
    if(!body||!btn) continue;
    plan.push([btn,body.scrollHeight<=body.clientHeight+2]);
  }
  for(i=0;i<plan.length;i++) plan[i][0].hidden=plan[i][1];
}
// ONE listener for every disclosure on every page \u2014 document level, because these
// rows are rebuilt by innerHTML constantly and a listener bound to a row would die
// with it. No id is spliced into any handler; the button IS the state.
document.addEventListener('click',function(ev){
  var t=ev.target; if(!t||!t.closest) return;
  var b=t.closest('[data-clamp-toggle]'); if(!b) return;
  var box=b.closest('.pm-clamp'); if(!box) return;
  clampSet(box,box.getAttribute('data-expanded')===null);
});

// --- Loading placeholders ---------------------------------------------------
// The same shapes <Skeleton>/<SkeletonRows> render server-side, for the moments a
// list is re-fetched and has to go back to "loading" after the first paint.
// aria-hidden: a screen reader is told "loading" by the live region, not by a
// description of grey rectangles.
function skelHtml(rows){
  var n=Number(rows)||3, out='';
  for(var i=0;i<n;i++){
    out+='<div class="pm-skel-row"><span class="pm-skel-line"></span>'
      +'<span class="pm-skel-line"></span><span class="pm-skel-line"></span></div>';
  }
  return '<div class="pm-skel" aria-hidden="true">'+out+'</div>'
    +'<span class="pm-sr" role="status">Loading\u2026</span>';
}
function skelCells(cols,rows){
  var c=Number(cols)||3, n=Number(rows)||3, out='';
  for(var i=0;i<n;i++){
    out+='<tr class="pm-skel" aria-hidden="true"><td colspan="'+c+'">'
      +'<span class="pm-skel-line"></span></td></tr>';
  }
  return out;
}

// --- Sparkline / trend path ------------------------------------------------
// Build an SVG path 'd' string from a numeric series, for a hand-drawn trend line
// (no chart library \u2014 CSP + bundle). Shared so any screen can draw one.
//
// SAFE BY CONSTRUCTION: every character this returns is a COMPUTED NUMBER (fixed to
// 2dp) or an SVG path command letter \u2014 nothing from the series is ever interpolated
// as text, so a hostile value cannot reach the markup through the path. A non-finite
// or null entry is a GAP: the pen lifts (M) and resumes, so a day with no value is a
// BREAK in the line, never a plotted zero \u2014 which on an ROI series would read as a
// loss the account never took. Callers pass min/max to put several series on one
// scale (e.g. revenue vs spend sharing a 0..max money axis).
function sparkPath(values,w,h,opts){
  opts=opts||{};
  var n=values.length; if(!n) return '';
  var min=opts.min, max=opts.max, i, v;
  if(min==null||max==null){
    var lo=Infinity, hi=-Infinity;
    for(i=0;i<n;i++){ v=values[i]; if(v==null||!isFinite(v)) continue; if(v<lo)lo=v; if(v>hi)hi=v; }
    if(lo===Infinity){ lo=0; hi=1; }
    if(min==null) min=lo;
    if(max==null) max=hi;
  }
  var span=(max-min)||1, pad=Number(opts.pad)||0, innerH=h-pad*2;
  function px(idx){ return n===1 ? w/2 : (idx/(n-1))*w; }
  function py(val){ return pad + innerH - ((val-min)/span)*innerH; }
  var d='', pen=false;
  for(i=0;i<n;i++){
    v=values[i];
    if(v==null||!isFinite(v)){ pen=false; continue; }
    d+=(pen?'L':'M')+px(i).toFixed(2)+' '+py(v).toFixed(2)+' ';
    pen=true;
  }
  return d.trim();
}
// The same points closed down to the baseline, for a filled area under a line that
// has NO gaps (money series are always defined). Returns '' for an empty/degenerate
// series so a caller can drop the fill rather than draw a sliver.
function sparkArea(values,w,h,opts){
  var line=sparkPath(values,w,h,opts);
  if(!line) return '';
  var n=values.length, lastX=(n===1?w/2:w).toFixed(2), firstX=(n===1?w/2:0).toFixed(2), baseY=h.toFixed(2);
  return line+' L'+lastX+' '+baseY+' L'+firstX+' '+baseY+' Z';
}
`;
var TopNav = /* @__PURE__ */ __name(({ current }) => {
  const tab = /* @__PURE__ */ __name((href, label, id) => /* @__PURE__ */ jsxDEV("a", { class: "pm-tab", href, "aria-current": current === href ? "page" : void 0, children: [
    label,
    id ? /* @__PURE__ */ jsxDEV("span", { class: "count", id }) : null
  ] }), "tab");
  return /* @__PURE__ */ jsxDEV("nav", { class: "pm-nav", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap pm-nav-inner", children: [
    /* @__PURE__ */ jsxDEV("a", { class: "pm-brand", href: "/app", children: [
      /* @__PURE__ */ jsxDEV("span", { class: "pm-mark", children: "P" }),
      "PUSH ",
      /* @__PURE__ */ jsxDEV("span", { class: "pm-brand-sub", children: "Marketing System" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "pm-tabs", children: [
      tab("/app", "Studio"),
      tab("/queue", "Review", "navQueueCount"),
      tab("/dashboard", "ROI"),
      tab("/campaigns", "Campaigns"),
      tab("/calendar", "Calendar"),
      tab("/research", "Research"),
      tab("/team", "Team"),
      /* @__PURE__ */ jsxDEV("a", { class: "pm-tab", id: "navAudit", href: "/audit", style: "display:none", children: "Audit trail" }),
      tab("/settings", "Settings")
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "pm-nav-end", children: [
      /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-quiet", href: "/notifications", "aria-label": "Notifications", children: [
        /* @__PURE__ */ jsxDEV("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", children: [
          /* @__PURE__ */ jsxDEV("path", { d: "M18 8A6 6 0 0 0 6 8c0 7-3 8-3 8h18s-3-1-3-8" }),
          /* @__PURE__ */ jsxDEV("path", { d: "M13.7 21a2 2 0 0 1-3.4 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("span", { class: "count", id: "navNotifCount" })
      ] }),
      /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm btn-quiet", onclick: "logout()", children: "Log out" })
    ] })
  ] }) });
}, "TopNav");
var PageHead = /* @__PURE__ */ __name(({
  eyebrow,
  title: title2,
  lede,
  children
}) => /* @__PURE__ */ jsxDEV("header", { class: "pm-head", children: [
  eyebrow ? /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: eyebrow }) : null,
  /* @__PURE__ */ jsxDEV("h1", { class: "pm-title", children: title2 }),
  lede ? /* @__PURE__ */ jsxDEV("p", { class: "pm-lede", children: lede }) : null,
  children
] }), "PageHead");
var Panel = /* @__PURE__ */ __name(({ title: title2, sub, id, style: style2, class: cls, actions, children }) => /* @__PURE__ */ jsxDEV("section", { id, style: style2, class: "pm-panel" + (cls ? " " + cls : ""), children: [
  title2 ? /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: [
    /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: title2 }),
      sub ? /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: sub }) : null
    ] }),
    actions ? /* @__PURE__ */ jsxDEV("div", { class: "pm-row", children: actions }) : null
  ] }) : null,
  children
] }), "Panel");
var Section = /* @__PURE__ */ __name(({ id, title: title2, sub, danger, children }) => /* @__PURE__ */ jsxDEV("section", { id, class: "pm-sec" + (danger ? " pm-sec-danger" : ""), children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-sec-hd", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: title2 }),
    sub ? /* @__PURE__ */ jsxDEV("p", { children: sub }) : null
  ] }),
  children
] }), "Section");
var SecNav = /* @__PURE__ */ __name(({ items }) => /* @__PURE__ */ jsxDEV("nav", { class: "pm-secnav", "aria-label": "Sections", children: items.map((i) => /* @__PURE__ */ jsxDEV("a", { href: i.href, class: i.danger ? "danger" : void 0, children: i.label })) }), "SecNav");
var Skeleton = /* @__PURE__ */ __name(({ rows = 3 }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-skel", "aria-hidden": "true", children: Array.from({ length: rows }, () => /* @__PURE__ */ jsxDEV("div", { class: "pm-skel-row", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-skel-line" }),
    /* @__PURE__ */ jsxDEV("span", { class: "pm-skel-line" }),
    /* @__PURE__ */ jsxDEV("span", { class: "pm-skel-line" })
  ] })) }),
  /* @__PURE__ */ jsxDEV("span", { class: "pm-sr", role: "status", children: "Loading\u2026" })
] }), "Skeleton");
var SkeletonRows = /* @__PURE__ */ __name(({ cols, rows = 3 }) => /* @__PURE__ */ jsxDEV(Fragment, { children: Array.from({ length: rows }, () => /* @__PURE__ */ jsxDEV("tr", { class: "pm-skel", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("td", { colspan: cols, children: /* @__PURE__ */ jsxDEV("span", { class: "pm-skel-line" }) }) })) }), "SkeletonRows");

// src/ui/layout.tsx
var APP_ORIGIN = "https://push-marketing-system.primeunityholding.workers.dev";
var OG_IMAGE = `${APP_ORIGIN}/og.png`;
var Layout = /* @__PURE__ */ __name(({ title: title2, description, wide, chrome, children }) => (
  // The design system is Studio Dark: the APP is dark by default, the marketing
  // Landing/pricing (wide) are a light Keynote showcase. Pinning data-theme on <html>
  // lets each surface win over the reader's OS preference in its own direction, while
  // the tokens under :root[data-theme="…"] outrank the prefers-color-scheme block.
  /* @__PURE__ */ jsxDEV("html", { lang: "en", "data-theme": wide ? "light" : "dark", children: [
    /* @__PURE__ */ jsxDEV("head", { children: [
      /* @__PURE__ */ jsxDEV("meta", { charset: "utf-8" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "color-scheme", content: "light dark" }),
      /* @__PURE__ */ jsxDEV("link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }),
      /* @__PURE__ */ jsxDEV("link", { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" }),
      /* @__PURE__ */ jsxDEV("link", { rel: "apple-touch-icon", href: "/icon-180.png" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "theme-color", content: "#0C0E12" }),
      /* @__PURE__ */ jsxDEV("title", { children: title2 }),
      description && /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("meta", { name: "description", content: description }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:title", content: title2 }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:description", content: description }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:type", content: "website" }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:site_name", content: "PUSH Marketing System" }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:image", content: OG_IMAGE }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:image:width", content: "1200" }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:image:height", content: "630" }),
        /* @__PURE__ */ jsxDEV("meta", { name: "twitter:card", content: "summary_large_image" }),
        /* @__PURE__ */ jsxDEV("meta", { name: "twitter:title", content: title2 }),
        /* @__PURE__ */ jsxDEV("meta", { name: "twitter:description", content: description }),
        /* @__PURE__ */ jsxDEV("meta", { name: "twitter:image", content: OG_IMAGE })
      ] }),
      /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: DESIGN_CSS } }),
      /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: UI_JS } })
    ] }),
    /* @__PURE__ */ jsxDEV("body", { class: wide ? "wide" : void 0, children: [
      /* @__PURE__ */ jsxDEV("a", { class: "sr-only sr-only-focusable pm-skip", href: "#main", children: "Skip to content" }),
      chrome,
      /* @__PURE__ */ jsxDEV("main", { id: "main", class: wide ? "pm-main" : "pm-main pm-wrap", children })
    ] })
  ] })
), "Layout");

// src/ui/legal.tsx
var Ph = /* @__PURE__ */ __name(({ t }) => /* @__PURE__ */ jsxDEV("code", { class: "lg-ph", children: t }), "Ph");
var LegalNav = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("nav", { class: "mk-nav", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
  /* @__PURE__ */ jsxDEV("a", { class: "pm-brand", href: "/", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-mark", children: "P" }),
    "PUSH ",
    /* @__PURE__ */ jsxDEV("span", { class: "pm-brand-sub", children: "Marketing System" })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:4px", children: [
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-quiet", href: "/pricing", children: "Pricing" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-quiet", href: "/login", children: "Log in" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-accent", href: "/#start", children: "Start free" })
  ] })
] }) }), "LegalNav");
var DraftBanner = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { class: "lg-draft", role: "note", children: [
  /* @__PURE__ */ jsxDEV("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxDEV("path", { d: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h16.9a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" }),
    /* @__PURE__ */ jsxDEV("path", { d: "M12 9v4" }),
    /* @__PURE__ */ jsxDEV("path", { d: "M12 17h.01" })
  ] }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    /* @__PURE__ */ jsxDEV("b", { children: "DRAFT \u2014 template only. Not legal advice." }),
    " This document is scaffolding for the operator to complete with qualified counsel. Review it with a qualified lawyer in the relevant jurisdiction before relying on it or publishing it. Every value shown in square brackets is a placeholder to be replaced."
  ] })
] }), "DraftBanner");
var LegalDoc = /* @__PURE__ */ __name(({
  title: title2,
  eyebrow,
  desc,
  children
}) => /* @__PURE__ */ jsxDEV(Layout, { title: `${title2} \u2014 PUSH Marketing System`, description: desc, wide: true, chrome: /* @__PURE__ */ jsxDEV(LegalNav, {}), children: [
  /* @__PURE__ */ jsxDEV("div", { class: "lg", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: eyebrow }),
    /* @__PURE__ */ jsxDEV("h1", { class: "pm-title", children: title2 }),
    /* @__PURE__ */ jsxDEV(DraftBanner, {}),
    /* @__PURE__ */ jsxDEV("p", { class: "lg-meta", children: [
      "Effective date: ",
      /* @__PURE__ */ jsxDEV(Ph, { t: "[EFFECTIVE DATE]" }),
      " \xB7 Party: ",
      /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
      " \xB7 Status: DRAFT"
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "lg-doc", children })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Footer, {}),
  /* @__PURE__ */ jsxDEV(ConsentBanner, {})
] }), "LegalDoc");
var Footer = /* @__PURE__ */ __name(({ compact }) => compact ? /* @__PURE__ */ jsxDEV("footer", { class: "pm-foot compact", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-btm", children: [
  /* @__PURE__ */ jsxDEV("span", { children: [
    "\xA9 ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " \u2014 PUSH Marketing System."
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-links", children: [
    /* @__PURE__ */ jsxDEV("a", { href: "/terms", children: "Terms" }),
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy" }),
    /* @__PURE__ */ jsxDEV("a", { href: "/dpa", children: "DPA" }),
    /* @__PURE__ */ jsxDEV("a", { href: "/pricing", children: "Pricing" }),
    /* @__PURE__ */ jsxDEV("span", { children: /* @__PURE__ */ jsxDEV(Ph, { t: "[CONTACT EMAIL]" }) })
  ] })
] }) }) }) : /* @__PURE__ */ jsxDEV("footer", { class: "pm-foot", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-top", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-brand", children: [
      /* @__PURE__ */ jsxDEV("span", { class: "b", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "pm-mark", children: "P" }),
        "PUSH ",
        /* @__PURE__ */ jsxDEV("span", { class: "pm-brand-sub", children: "Marketing System" })
      ] }),
      /* @__PURE__ */ jsxDEV("small", { children: "Your marketing department, as software." })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-nav", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-col", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "h", children: "Product" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/pricing", children: "Pricing" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/#start", children: "Start free" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/login", children: "Log in" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-col", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "h", children: "Legal" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/terms", children: "Terms of Service" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/dpa", children: "Data Processing Addendum" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/legal", children: "All legal documents" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-col", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "h", children: "Contact" }),
        /* @__PURE__ */ jsxDEV("span", { children: /* @__PURE__ */ jsxDEV(Ph, { t: "[CONTACT EMAIL]" }) }),
        /* @__PURE__ */ jsxDEV("span", { children: /* @__PURE__ */ jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }) })
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-btm", children: [
    /* @__PURE__ */ jsxDEV("span", { children: [
      "\xA9 ",
      /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
      ". All rights reserved."
    ] }),
    /* @__PURE__ */ jsxDEV("span", { children: [
      "Operated from ",
      /* @__PURE__ */ jsxDEV(Ph, { t: "[JURISDICTION]" }),
      "."
    ] })
  ] })
] }) }), "Footer");
var ConsentBanner = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { id: "pm-consent", class: "pm-consent", role: "region", "aria-label": "Cookie notice", hidden: true, children: /* @__PURE__ */ jsxDEV("div", { class: "pm-consent-in", children: [
  /* @__PURE__ */ jsxDEV("p", { children: [
    /* @__PURE__ */ jsxDEV("b", { children: "Cookies." }),
    " We use a single strictly-necessary cookie to keep you signed in. We run no advertising cookies, no third-party tracking, and no analytics.",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Read our Privacy Policy" }),
    "."
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "acts", children: /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm btn-accent", "data-consent-ack": "", children: "Got it" }) })
] }) }), "ConsentBanner");
var LegalIndex = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(LegalDoc, { title: "Legal", eyebrow: "Legal & compliance", desc: "PUSH Marketing System \u2014 terms, privacy and data-processing documents.", children: [
  /* @__PURE__ */ jsxDEV("p", { children: [
    "These documents govern your use of the PUSH Marketing System. They are provided here as",
    " ",
    /* @__PURE__ */ jsxDEV("b", { children: "drafts" }),
    " for the operator to finalise with counsel before launch."
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "lg-index", children: [
    /* @__PURE__ */ jsxDEV("a", { href: "/terms", children: [
      /* @__PURE__ */ jsxDEV("strong", { children: "Terms of Service" }),
      /* @__PURE__ */ jsxDEV("span", { children: "The agreement to use the service \u2014 accounts, acceptable use, generated content, publishing, fees and liability." })
    ] }),
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: [
      /* @__PURE__ */ jsxDEV("strong", { children: "Privacy Policy" }),
      /* @__PURE__ */ jsxDEV("span", { children: "What personal data we collect, how we use it, who processes it, how long we keep it, and your rights." })
    ] }),
    /* @__PURE__ */ jsxDEV("a", { href: "/dpa", children: [
      /* @__PURE__ */ jsxDEV("strong", { children: "Data Processing Addendum" }),
      /* @__PURE__ */ jsxDEV("span", { children: "For customers who are data controllers \u2014 roles, security, sub-processors and data-subject requests." })
    ] })
  ] })
] }), "LegalIndex");
var Terms = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(LegalDoc, { title: "Terms of Service", eyebrow: "Legal", desc: "The terms governing your use of the PUSH Marketing System.", children: [
  /* @__PURE__ */ jsxDEV("p", { children: [
    "These Terms of Service (the ",
    /* @__PURE__ */ jsxDEV("b", { children: "Terms" }),
    ") are a legal agreement between you and",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " (",
    /* @__PURE__ */ jsxDEV("b", { children: "we" }),
    ", ",
    /* @__PURE__ */ jsxDEV("b", { children: "us" }),
    "), the operator of the PUSH Marketing System (the ",
    /* @__PURE__ */ jsxDEV("b", { children: "Service" }),
    "). By creating an account or using the Service you agree to these Terms. If you do not agree, do not use the Service."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "1. The Service" }),
  /* @__PURE__ */ jsxDEV("p", { children: "The Service is a multi-tenant, software-as-a-service marketing platform. It uses artificial-intelligence models to help you produce marketing content (text and images) for one or more brands, schedule and publish that content to channels you connect, and report on the results. The Service is provided on a subscription basis under the plan you select." }),
  /* @__PURE__ */ jsxDEV("h2", { children: "2. Accounts and eligibility" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: "You must be at least 18 years old and able to form a binding contract to use the Service." }),
    /* @__PURE__ */ jsxDEV("li", { children: "You are responsible for the accuracy of your account information and for all activity under your account and that of the members you invite." }),
    /* @__PURE__ */ jsxDEV("li", { children: "You are responsible for keeping your credentials confidential and for the roles you grant to team members." }),
    /* @__PURE__ */ jsxDEV("li", { children: "You must have the authority to bind the organisation on whose behalf you register." })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "3. Acceptable use" }),
  /* @__PURE__ */ jsxDEV("p", { children: "You agree not to use the Service to:" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: "break any applicable law or regulation, or infringe anyone's rights;" }),
    /* @__PURE__ */ jsxDEV("li", { children: "generate or publish content that is unlawful, deceptive, harassing, hateful, or that you do not have the rights to use;" }),
    /* @__PURE__ */ jsxDEV("li", { children: "impersonate any person or organisation, or misrepresent your affiliation;" }),
    /* @__PURE__ */ jsxDEV("li", { children: "attempt to breach, probe, overload, or circumvent the security or rate limits of the Service, or access another tenant's data;" }),
    /* @__PURE__ */ jsxDEV("li", { children: "violate the terms of any third-party channel you connect (for example a social platform's own rules)." })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "4. AI-generated content and ownership" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "The Service produces content using AI models. As between you and us, you own the marketing content generated for your account, and you grant us the limited licence needed to operate the Service (to store it, process it, and publish it to the channels you direct). AI-generated output can be inaccurate, non-original, or unsuitable \u2014 it may resemble output provided to other users, and it is not guaranteed to be free of third-party rights. ",
    /* @__PURE__ */ jsxDEV("b", { children: "You are responsible for reviewing generated content before it is published" }),
    ", and you should not rely on it as legal, financial, medical, or other professional advice."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "5. Publishing on your behalf and your responsibility" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "The Service can publish content to the channels you connect, either after your approval or automatically, according to the approval settings you choose. If you enable automatic publishing you are authorising the Service to post to those channels without a further manual step. ",
    /* @__PURE__ */ jsxDEV("b", { children: "You remain solely responsible for everything published from your account" }),
    ", including automatically published content, and for ensuring you hold the rights and permissions required for it. You can change the approval settings or disconnect a channel at any time."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "6. Fees, billing and refunds" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      "Paid plans are billed in advance for the subscription period shown at checkout. Current plans and limits are described on the ",
      /* @__PURE__ */ jsxDEV("a", { href: "/pricing", children: "pricing page" }),
      "."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: "Payments, where enabled, are processed by our third-party payment processor; we do not store full card details." }),
    /* @__PURE__ */ jsxDEV("li", { children: "Unless required by law or stated otherwise at purchase, fees are non-refundable and are exclusive of applicable taxes, which you are responsible for." }),
    /* @__PURE__ */ jsxDEV("li", { children: "We may change plans and prices on reasonable notice; changes take effect at your next renewal." }),
    /* @__PURE__ */ jsxDEV("li", { children: "Usage of AI generation, publishing and other metered features may be subject to the limits of your plan." })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "7. Disclaimers and limitation of liability" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "The Service is provided ",
    /* @__PURE__ */ jsxDEV("b", { children: '"as is"' }),
    " and ",
    /* @__PURE__ */ jsxDEV("b", { children: '"as available"' }),
    ", without warranties of any kind to the fullest extent permitted by law, including any implied warranties of merchantability, fitness for a particular purpose, and non-infringement. We do not warrant that the Service will be uninterrupted, error-free, or that generated content will meet your requirements."
  ] }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "To the fullest extent permitted by law, we will not be liable for any indirect, incidental, special, consequential, or exemplary damages, or for lost profits, revenue, goodwill, or data. Our total liability arising out of or relating to the Service is limited to the amount you paid us for the Service in the ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[LIABILITY CAP PERIOD]" }),
    " preceding the event giving rise to the claim. Some jurisdictions do not allow certain limitations, so some of the above may not apply to you."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "8. Termination" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "You may stop using the Service and delete your account at any time. We may suspend or terminate your access if you materially breach these Terms or use the Service in a way that risks harm to us, other customers, or third parties. On termination your right to use the Service ends; deletion of your data is governed by our",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
    " and, where applicable, our",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/dpa", children: "Data Processing Addendum" }),
    ". Certain records (including an append-only audit trail) may be retained as described there."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "9. Governing law" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "These Terms are governed by the laws of ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[JURISDICTION]" }),
    ", without regard to its conflict-of-laws rules, and the courts of ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[JURISDICTION]" }),
    " have exclusive jurisdiction over any dispute, subject to any mandatory consumer-protection rights you have where you live."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "10. Changes to these Terms" }),
  /* @__PURE__ */ jsxDEV("p", { children: "We may update these Terms from time to time. If we make a material change we will take reasonable steps to notify you (for example, in-app or by email). Your continued use of the Service after a change takes effect means you accept the updated Terms." }),
  /* @__PURE__ */ jsxDEV("h2", { children: "11. Contact" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "Questions about these Terms: ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    ", ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }),
    ",",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[CONTACT EMAIL]" }),
    "."
  ] })
] }), "Terms");
var Privacy = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(LegalDoc, { title: "Privacy Policy", eyebrow: "Legal", desc: "What personal data the PUSH Marketing System collects, how it is used, and your rights.", children: [
  /* @__PURE__ */ jsxDEV("p", { children: [
    "This Privacy Policy explains how ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " (",
    /* @__PURE__ */ jsxDEV("b", { children: "we" }),
    ", ",
    /* @__PURE__ */ jsxDEV("b", { children: "us" }),
    ") handles personal data in the PUSH Marketing System (the ",
    /* @__PURE__ */ jsxDEV("b", { children: "Service" }),
    "). It is written to be accurate to what the Service actually does. Where we act as a processor of personal data on your behalf, our ",
    /* @__PURE__ */ jsxDEV("a", { href: "/dpa", children: "Data Processing Addendum" }),
    " also applies."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "1. What we collect" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Account data" }),
      " \u2014 your email address, a hashed password, your account and team members' roles, and account/billing plan status."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Brand data" }),
      " \u2014 the brand information you provide or that is learned from a website URL you submit (voice, audience, offers, facts)."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Content" }),
      " \u2014 the marketing posts, images, campaigns and research you create or generate in the Service."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Metrics" }),
      " \u2014 performance figures (spend, revenue, followers, engagement) you enter or import to measure ROI."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Connected-platform credentials" }),
      " \u2014 access tokens for the channels you connect, stored ",
      /* @__PURE__ */ jsxDEV("b", { children: "encrypted" }),
      "; we record that a connection exists, not its secrets, in our logs."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Operational data" }),
      " \u2014 an append-only audit trail of actions taken in your account, session records, notifications, rate-limit counters, and sanitised error telemetry."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "2. How we use it" }),
  /* @__PURE__ */ jsxDEV("p", { children: "We use this data to provide and operate the Service: to authenticate you, generate and publish content at your direction, calculate your ROI, send the notifications and digests you are entitled to, enforce plan limits, secure the platform, and support you. We do not sell your personal data, and we do not use it for third-party advertising." }),
  /* @__PURE__ */ jsxDEV("h2", { children: "3. Sub-processors" }),
  /* @__PURE__ */ jsxDEV("p", { children: "We rely on a small number of third parties to run the Service:" }),
  /* @__PURE__ */ jsxDEV("table", { children: [
    /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
      /* @__PURE__ */ jsxDEV("th", { children: "Sub-processor" }),
      /* @__PURE__ */ jsxDEV("th", { children: "Purpose" })
    ] }) }),
    /* @__PURE__ */ jsxDEV("tbody", { children: [
      /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("td", { children: /* @__PURE__ */ jsxDEV("b", { children: "Cloudflare" }) }),
        /* @__PURE__ */ jsxDEV("td", { children: "Hosting, application runtime, database, object storage and key-value storage." })
      ] }),
      /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("td", { children: /* @__PURE__ */ jsxDEV("b", { children: "Stripe" }) }),
        /* @__PURE__ */ jsxDEV("td", { children: "Payment processing for paid plans (used only where billing is enabled)." })
      ] }),
      /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("td", { children: /* @__PURE__ */ jsxDEV("b", { children: "Resend" }) }),
        /* @__PURE__ */ jsxDEV("td", { children: "Transactional and digest email delivery (used only where email is enabled)." })
      ] }),
      /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("td", { children: [
          /* @__PURE__ */ jsxDEV("b", { children: "AI model provider" }),
          " (",
          /* @__PURE__ */ jsxDEV(Ph, { t: "[AI PROVIDER]" }),
          ")"
        ] }),
        /* @__PURE__ */ jsxDEV("td", { children: "Generating marketing text and images from your prompts and brand data." })
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "Stripe, Resend and the AI provider are engaged only when the corresponding feature is configured \u2014 without them the Service degrades gracefully rather than sharing your data with them. The current list of sub-processors is maintained by ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    "."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "4. How long we keep it" }),
  /* @__PURE__ */ jsxDEV("p", { children: "Our retention posture reflects how the system is actually built:" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Audit trail" }),
      " \u2014 the audit log is ",
      /* @__PURE__ */ jsxDEV("b", { children: "append-only" }),
      " and retained indefinitely, because a compliance trail that the audited party can erase is not a trail. It records who did what, and may contain the email addresses of members involved in an action. See the note on erasure below."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Notifications" }),
      " \u2014 pruned automatically: read notifications after 30 days, unread after 90 days."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Generated media" }),
      " \u2014 deleted when the owning post, brand or account is deleted, with a weekly reconciliation sweep that removes orphaned files (never anything uploaded in the previous 24 hours)."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Account data and content" }),
      " \u2014 retained while your account is active and destroyed when you delete your account (see your rights below)."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Error telemetry" }),
      " \u2014 a small, ring-buffered set of the most recent sanitised errors, held only for operations and never containing credentials."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "5. Your rights" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Access and portability" }),
      " \u2014 an account owner can export the account's data as a single JSON file from the Service (a machine-readable copy of what we store), excluding secrets such as password hashes and connection credentials."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Erasure" }),
      " \u2014 you can delete your account, which destroys your account data, content and media. Because the audit trail is append-only, personal data inside it (such as an email address) is removed only through a manual, controlled procedure; contact us at ",
      /* @__PURE__ */ jsxDEV(Ph, { t: "[DPO CONTACT]" }),
      " to request this."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Rectification" }),
      " \u2014 you can correct account and brand information in the Service."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Objection and complaints" }),
      " \u2014 you may object to certain processing and, depending on where you live (for example under the EU/UK GDPR or the Saudi PDPL), lodge a complaint with your data-protection authority."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "6. International transfers" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "The Service runs on globally distributed infrastructure, so your data may be processed in countries other than your own. Where personal data is transferred across borders we rely on the safeguards required by applicable law (for example standard contractual clauses or an adequacy decision). Details of the transfer mechanism are maintained by",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " for ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[JURISDICTION]" }),
    "."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "7. Cookies" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "The Service uses a ",
    /* @__PURE__ */ jsxDEV("b", { children: "single strictly-necessary cookie" }),
    " \u2014 the session cookie that keeps you signed in. It sets no advertising cookies and runs no third-party tracking or analytics. A first-party record of your cookie acknowledgement may be stored in your browser's local storage so we do not show the notice repeatedly."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "8. Contact" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "Data-protection contact: ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[DPO CONTACT]" }),
    ". Controller: ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    ",",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }),
    ", ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[CONTACT EMAIL]" }),
    "."
  ] })
] }), "Privacy");
var Dpa = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(LegalDoc, { title: "Data Processing Addendum", eyebrow: "Legal", desc: "The data-processing terms between PUSH Marketing System and customers who are data controllers.", children: [
  /* @__PURE__ */ jsxDEV("p", { children: [
    "This Data Processing Addendum (the ",
    /* @__PURE__ */ jsxDEV("b", { children: "DPA" }),
    ") forms part of the agreement between",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " and a customer (",
    /* @__PURE__ */ jsxDEV("b", { children: "you" }),
    ") for the PUSH Marketing System, and applies where we process personal data on your behalf. It is a ",
    /* @__PURE__ */ jsxDEV("b", { children: "draft stub" }),
    " to be completed with counsel before it is offered to customers."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "1. Roles: controller and processor" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "For the personal data you upload or generate in the Service (including your brand's contacts and any personal data within your content), ",
    /* @__PURE__ */ jsxDEV("b", { children: "you are the data controller" }),
    " ",
    "and ",
    /* @__PURE__ */ jsxDEV("b", { children: "we are the data processor" }),
    ", processing that data only on your documented instructions \u2014 which the configured features of the Service constitute. For a limited set of data we determine ourselves (such as your account administrators' identities and our security and billing records), we act as an independent controller under our",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
    "."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "2. Scope and nature of processing" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Subject matter" }),
      " \u2014 provision of the Service."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Duration" }),
      " \u2014 for the term of your subscription and any retention period set out below."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Nature and purpose" }),
      " \u2014 storing, generating, scheduling and publishing marketing content, and reporting on results, at your direction."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Categories of data subject" }),
      " \u2014 your team members and any individuals referenced in the content or brand data you provide."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Types of personal data" }),
      " \u2014 as described in the Privacy Policy (account data, brand data, content, metrics, connection credentials)."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "3. Security measures" }),
  /* @__PURE__ */ jsxDEV("p", { children: "We maintain technical and organisational measures appropriate to the risk, including:" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Tenant isolation" }),
      " \u2014 every account's data is scoped to that account, and access is enforced on each request so one tenant cannot reach another's data or media."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Encryption of connection credentials" }),
      " \u2014 third-party channel tokens are stored encrypted; secrets are excluded from logs and exports."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Append-only audit trail" }),
      " \u2014 an immutable, database-enforced record of security-relevant actions."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Least-privilege roles" }),
      " \u2014 team access is governed by roles, and sensitive actions (data export, account deletion) are owner-gated."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Sanitised error handling" }),
      " \u2014 errors are scrubbed of credentials before storage, and stack traces are never returned to callers."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "4. Sub-processors" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "You authorise us to engage the sub-processors listed in the",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
    " (Cloudflare, and \u2014 where enabled \u2014 Stripe, Resend and the AI model provider). We will impose data-protection obligations on each sub-processor no less protective than this DPA, remain responsible for their performance, and give you notice of any intended change so you can object."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "5. Data-subject requests" }),
  /* @__PURE__ */ jsxDEV("p", { children: "Taking into account the nature of the processing, we will assist you in responding to requests from data subjects to exercise their rights (access, rectification, erasure, portability, restriction and objection), including through the Service's data-export and account-deletion features, and \u2014 for personal data held in the append-only audit trail \u2014 through the controlled manual procedure referenced in our Privacy Policy." }),
  /* @__PURE__ */ jsxDEV("h2", { children: "6. Personal-data breach" }),
  /* @__PURE__ */ jsxDEV("p", { children: "We will notify you without undue delay after becoming aware of a personal-data breach affecting your data, and provide the information reasonably available to help you meet your own notification obligations." }),
  /* @__PURE__ */ jsxDEV("h2", { children: "7. Return and deletion" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "On termination, and at your choice, we will delete or return the personal data we process on your behalf, subject to the retention of the append-only audit trail and any retention required by law, as described in our Privacy Policy and",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/terms", children: "Terms of Service" }),
    "."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "8. Governing law and contact" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "This DPA is governed by the laws of ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[JURISDICTION]" }),
    ". Data-protection contact:",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[DPO CONTACT]" }),
    " \xB7 ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    ", ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }),
    ",",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[CONTACT EMAIL]" }),
    "."
  ] })
] }), "Dpa");

// src/ui/pages.tsx
var MarketingNav = /* @__PURE__ */ __name(({ home }) => /* @__PURE__ */ jsxDEV("nav", { class: "mk-nav", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
  /* @__PURE__ */ jsxDEV("a", { class: "pm-brand", href: home || "#top", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-mark", children: "P" }),
    "PUSH ",
    /* @__PURE__ */ jsxDEV("span", { class: "pm-brand-sub", children: "Marketing System" })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:4px", children: [
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-quiet", href: "/pricing", children: "Pricing" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-quiet", href: home ? "/app" : "#start", onclick: home ? void 0 : "showLogin()", children: "Log in" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-accent", href: home ? "/#start" : "#start", children: "Start free" })
  ] })
] }) }), "MarketingNav");
var Landing = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "PUSH Marketing System \u2014 your marketing department, as software", description: "Fire the agency. PUSH runs your marketing end-to-end \u2014 writes, designs, publishes, and proves the ROI in one system that learns your brand.", wide: true, chrome: /* @__PURE__ */ jsxDEV(MarketingNav, {}), children: [
  /* @__PURE__ */ jsxDEV("div", { class: "lp", children: [
    /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
        .lp-hero .pm-wrap{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(32px,5vw,68px);align-items:center}
        .lp-kick{margin:30px 0 0;font-size:14px;color:var(--ink-3);max-width:44ch}
        /* The proof card. A SOLID raised surface in the instrument language \u2014 depth from
           a hairline, an inset highlight and an ambient shadow, never a backdrop blur. */
        .lp-visual{background:var(--glass-1);
            border-radius:var(--r-panel);padding:clamp(22px,2.6vw,30px);
            box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2);border-top:2px solid var(--accent)}
        .lp-bars{display:flex;align-items:flex-end;gap:10px;height:132px;margin:18px 0 20px}
        .lp-bars i{flex:1;border-radius:7px 7px 4px 4px;background:var(--hover-bg);box-shadow:inset 0 0 0 1px var(--hairline-2)}
        .lp-bars i.hi{background:var(--accent);box-shadow:0 6px 18px -6px rgba(227,179,65,.55)}
        .lp-flow{display:flex;align-items:baseline;gap:9px;font-size:17px;font-weight:600;
            letter-spacing:-.018em;margin:0 0 6px}
        .lp-flow .arw{color:var(--accent-ink)}
        .lp-roi{font-size:clamp(34px,4.6vw,46px);font-weight:700;letter-spacing:-.035em;line-height:1;
            font-variant-numeric:tabular-nums}
        .lp-roi span{font-size:15px;font-weight:600;letter-spacing:.02em;color:var(--accent-ink);margin-left:6px}
        .lp-statement{font-size:clamp(19px,2.5vw,25px);color:var(--ink-2);max-width:50ch;margin:0;line-height:1.4}
        .lp-statement strong{color:var(--ink);font-weight:640}
        .lp-step{padding:24px 22px}
        .lp-num{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;
            border-radius:10px;background:var(--navy);color:#fff;font-weight:660;font-size:13px;
            margin-bottom:15px;box-shadow:var(--spec),0 3px 9px -3px rgba(16,24,40,.6)}
        .lp-step h3{margin:0 0 6px}
        .lp-step p{margin:0;font-size:14px;color:var(--ink-2)}
        .lp-pillar{padding:28px 26px}
        .lp-pillar .ico{width:26px;height:26px;color:var(--accent-ink);margin-bottom:18px;display:block}
        .lp-pillar h3{margin:0 0 8px;font-size:18px;letter-spacing:-.02em}
        .lp-pillar p{margin:0;font-size:14.5px;color:var(--ink-2)}
        /* Comparison. A table, drawn as a table, with only the PUSH column tinted \u2014
           one place to look. */
        .lp-cmp{border-radius:var(--r-panel);overflow:hidden;background:var(--glass-1);
            box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-1);margin-top:38px}
        .lp-cmp .row{display:grid;grid-template-columns:1.05fr 1fr 1fr;border-top:1px solid var(--hairline-2)}
        .lp-cmp .row:first-child{border-top:0}
        .lp-cmp .cell{padding:15px 20px;font-size:14.5px;color:var(--ink-2)}
        .lp-cmp .head{font-size:10.5px;font-weight:640;letter-spacing:.075em;text-transform:uppercase;color:var(--ink-3)}
        .lp-cmp .lbl{font-weight:600;color:var(--ink)}
        .lp-cmp .ps{background:var(--accent-wash);color:var(--ink);font-weight:560}
        .lp-cmp .head.ps{color:var(--accent-ink)}
        .lp-start-band .pm-wrap{display:grid;grid-template-columns:1.02fr .98fr;gap:clamp(28px,5vw,64px);align-items:center}
        .lp-checks{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:11px}
        .lp-checks li{display:flex;gap:11px;align-items:flex-start;color:var(--ink-2);font-size:15px}
        .lp-checks svg{flex:none;width:18px;height:18px;color:var(--accent-ink);margin-top:2px}
        .lp-start{background:var(--glass-1);
            border-radius:var(--r-panel);padding:clamp(24px,3vw,34px);
            box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2);
            width:100%;max-width:440px;margin-left:auto}
        .lp-start .submit{width:100%;margin-top:14px}
        .lp-toggle{margin:16px 0 0;text-align:center;font-size:13.5px;color:var(--ink-3)}
        .lp-toggle a{color:var(--accent-ink);font-weight:600;cursor:pointer;text-decoration:none}
        @media (max-width:860px){
          .lp-hero .pm-wrap{grid-template-columns:1fr}
          .lp-visual{order:2}
          .lp-start-band .pm-wrap{grid-template-columns:1fr}
          .lp-start{margin:0 auto}
          .lp-cmp .cell{padding:12px 14px;font-size:13.5px}
        }
      ` } }),
    /* @__PURE__ */ jsxDEV("section", { id: "top", class: "mk-band tint lp-hero", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Your marketing department \u2014 as software" }),
        /* @__PURE__ */ jsxDEV("h1", { class: "mk-display", children: [
          "Fire the agency.",
          /* @__PURE__ */ jsxDEV("br", {}),
          "Install the department."
        ] }),
        /* @__PURE__ */ jsxDEV("p", { class: "mk-sub", children: "PUSH writes it, designs it, and publishes it \u2014 then measures what it made, in money. The only marketing that proves it worked." }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:10px", children: [
          /* @__PURE__ */ jsxDEV("a", { class: "btn btn-lg btn-accent", href: "#start", children: "Start free" }),
          /* @__PURE__ */ jsxDEV("a", { class: "btn btn-lg", href: "#how", children: "See how it works" })
        ] }),
        /* @__PURE__ */ jsxDEV("p", { class: "lp-kick", children: "Teach it your brand once. Run every brand you own from one login." })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "lp-visual", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", style: "margin-bottom:4px", children: "Live ROI" }),
        /* @__PURE__ */ jsxDEV("h3", { children: "Return on this month's spend" }),
        /* @__PURE__ */ jsxDEV("div", { class: "lp-bars", children: [
          /* @__PURE__ */ jsxDEV("i", { style: "height:38%" }),
          /* @__PURE__ */ jsxDEV("i", { style: "height:56%" }),
          /* @__PURE__ */ jsxDEV("i", { style: "height:47%" }),
          /* @__PURE__ */ jsxDEV("i", { style: "height:72%" }),
          /* @__PURE__ */ jsxDEV("i", { class: "hi", style: "height:100%" }),
          /* @__PURE__ */ jsxDEV("i", { style: "height:64%" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-inset", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "pm-meta", style: "margin-bottom:8px", children: "EXAMPLE CAMPAIGN" }),
          /* @__PURE__ */ jsxDEV("div", { class: "lp-flow", children: [
            "Spent $40 ",
            /* @__PURE__ */ jsxDEV("span", { class: "arw", children: "\u2192" }),
            " Made $220"
          ] }),
          /* @__PURE__ */ jsxDEV("div", { class: "lp-roi", children: [
            "450%",
            /* @__PURE__ */ jsxDEV("span", { children: "ROI" })
          ] })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", style: "max-width:19ch", children: "You're paying either way \u2014 and flying blind." }),
      /* @__PURE__ */ jsxDEV("p", { class: "lp-statement", children: [
        "Agencies are expensive and can't ",
        /* @__PURE__ */ jsxDEV("strong", { children: "prove" }),
        " a single dollar came back. Tools are generic and still leave the work to you. PUSH does the work ",
        /* @__PURE__ */ jsxDEV("strong", { children: "and" }),
        " shows you the money."
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { id: "how", class: "mk-band tint", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", children: "How it works" }),
      /* @__PURE__ */ jsxDEV("p", { class: "mk-lede", children: "From website URL to published, measured campaigns \u2014 in four moves." }),
      /* @__PURE__ */ jsxDEV("div", { class: "mk-grid-3", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-step", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "lp-num", children: "1" }),
          /* @__PURE__ */ jsxDEV("h3", { children: "Teach your brand" }),
          /* @__PURE__ */ jsxDEV("p", { children: "Paste your website URL and it learns your voice, audience and offer in seconds \u2014 or tell it yourself." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-step", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "lp-num", children: "2" }),
          /* @__PURE__ */ jsxDEV("h3", { children: "It makes the work" }),
          /* @__PURE__ */ jsxDEV("p", { children: "On-brand copy and AI images, ready to run. No brief, no back-and-forth, no waiting on a designer." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-step", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "lp-num", children: "3" }),
          /* @__PURE__ */ jsxDEV("h3", { children: "Publish or schedule" }),
          /* @__PURE__ */ jsxDEV("p", { children: "Auto-publish across your channels, or keep the approval dial on you. You choose how much rope it gets." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-step", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "lp-num", children: "4" }),
          /* @__PURE__ */ jsxDEV("h3", { children: "See the ROI" }),
          /* @__PURE__ */ jsxDEV("p", { children: "Live returns in money, not likes. And it learns from every winner, so next quarter is sharper." })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", children: "What you're installing" }),
      /* @__PURE__ */ jsxDEV("p", { class: "mk-lede", children: "Not another tool. A department that runs, proves, and compounds." }),
      /* @__PURE__ */ jsxDEV("div", { class: "mk-grid-3", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-pillar", children: [
          /* @__PURE__ */ jsxDEV("svg", { class: "ico", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.7", "stroke-linecap": "round", "stroke-linejoin": "round", children: /* @__PURE__ */ jsxDEV("path", { d: "M4 5h16M4 12h16M4 19h10" }) }),
          /* @__PURE__ */ jsxDEV("h3", { children: "Runs it all" }),
          /* @__PURE__ */ jsxDEV("p", { children: "Teach your brand once, then it writes, designs, schedules and publishes \u2014 the whole department, on tap." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-pillar", children: [
          /* @__PURE__ */ jsxDEV("svg", { class: "ico", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.7", "stroke-linecap": "round", "stroke-linejoin": "round", children: /* @__PURE__ */ jsxDEV("path", { d: "M4 20V10M10 20V4M16 20v-7M22 20H2" }) }),
          /* @__PURE__ */ jsxDEV("h3", { children: "Proves the return" }),
          /* @__PURE__ */ jsxDEV("p", { children: "A live ROI and ROAS dashboard in real money. Every dollar spent is traceable to what it made." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-pillar", children: [
          /* @__PURE__ */ jsxDEV("svg", { class: "ico", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.7", "stroke-linecap": "round", "stroke-linejoin": "round", children: [
            /* @__PURE__ */ jsxDEV("path", { d: "M12 3a9 9 0 1 0 9 9" }),
            /* @__PURE__ */ jsxDEV("path", { d: "M21 4v5h-5" }),
            /* @__PURE__ */ jsxDEV("path", { d: "M14.6 12a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0" })
          ] }),
          /* @__PURE__ */ jsxDEV("h3", { children: "Gets smarter every quarter" }),
          /* @__PURE__ */ jsxDEV("p", { children: "A Brand Brain that learns from your edits and your winners. It compounds \u2014 and nobody can copy your brain." })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band ink", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", style: "display:flex;gap:44px;align-items:center;flex-wrap:wrap", children: [
      /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:280px", children: [
        /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", children: "In money, not vanity metrics." }),
        /* @__PURE__ */ jsxDEV("p", { class: "mk-lede", children: "No impressions theatre. PUSH ties spend to revenue and shows you the number that actually matters." })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { style: "min-width:250px;background:rgba(255,255,255,.06);border-radius:var(--r-inner);padding:20px 22px;box-shadow:inset 0 1px 0 rgba(255,255,255,.14)", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-meta", style: "margin-bottom:8px;color:#8F9CB3", children: "EXAMPLE CAMPAIGN" }),
        /* @__PURE__ */ jsxDEV("div", { class: "lp-flow", style: "color:#fff", children: [
          "Spent $40 ",
          /* @__PURE__ */ jsxDEV("span", { class: "arw", style: "color:var(--accent)", children: "\u2192" }),
          " Made $220"
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "lp-roi", style: "color:#fff", children: [
          "450%",
          /* @__PURE__ */ jsxDEV("span", { style: "color:var(--accent)", children: "ROI" })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band tint", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", children: "Why not an agency" }),
      /* @__PURE__ */ jsxDEV("div", { class: "lp-cmp", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell head", children: "\xA0" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell head", children: "Agency" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell head ps", children: "PUSH" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell lbl", children: "Cost" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell", children: "Retainer every month" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell ps", children: "A fraction, no headcount" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell lbl", children: "Proof of ROI" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell", children: "Slides and vibes" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell ps", children: "Live ROI in real money" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell lbl", children: "Speed" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell", children: "Days per round" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell ps", children: "Minutes, on demand" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell lbl", children: "Lock-in" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell", children: "Leaves with your knowledge" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell ps", children: "The brain stays yours" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell lbl", children: "Learns over time" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell", children: "Starts over each brief" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell ps", children: "Compounds every quarter" })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { id: "start", class: "mk-band paper lp-start-band", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", children: "Install your department today." }),
        /* @__PURE__ */ jsxDEV("p", { class: "mk-lede", children: "Two minutes to set up. Free to start. It proves itself before you pay for anything." }),
        /* @__PURE__ */ jsxDEV("ul", { class: "lp-checks", children: [
          /* @__PURE__ */ jsxDEV("li", { children: [
            /* @__PURE__ */ jsxDEV("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round", children: /* @__PURE__ */ jsxDEV("path", { d: "M20 6 9 17l-5-5" }) }),
            "Learns your brand from your website"
          ] }),
          /* @__PURE__ */ jsxDEV("li", { children: [
            /* @__PURE__ */ jsxDEV("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round", children: /* @__PURE__ */ jsxDEV("path", { d: "M20 6 9 17l-5-5" }) }),
            "Writes, designs, and publishes on-brand"
          ] }),
          /* @__PURE__ */ jsxDEV("li", { children: [
            /* @__PURE__ */ jsxDEV("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round", children: /* @__PURE__ */ jsxDEV("path", { d: "M20 6 9 17l-5-5" }) }),
            "Shows live ROI in real money"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "lp-start", children: [
        /* @__PURE__ */ jsxDEV("div", { id: "signupBox", children: [
          /* @__PURE__ */ jsxDEV("h2", { children: "Start free" }),
          /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:18px", children: "Install your marketing department in two minutes." }),
          /* @__PURE__ */ jsxDEV("form", { method: "post", action: "/auth/signup", onsubmit: "return toJson(this)", children: [
            /* @__PURE__ */ jsxDEV("label", { for: "su-company", children: "Company name" }),
            /* @__PURE__ */ jsxDEV("input", { id: "su-company", name: "accountName", required: true }),
            /* @__PURE__ */ jsxDEV("label", { for: "su-email", children: "Email" }),
            /* @__PURE__ */ jsxDEV("input", { id: "su-email", type: "email", name: "email", required: true }),
            /* @__PURE__ */ jsxDEV("label", { for: "su-password", children: "Password" }),
            /* @__PURE__ */ jsxDEV("input", { id: "su-password", type: "password", name: "password", required: true, minlength: 6 }),
            /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent submit", children: "Create account" })
          ] }),
          /* @__PURE__ */ jsxDEV("p", { class: "lp-toggle", style: "margin-top:10px;color:var(--ink-3)", children: [
            "By creating an account you agree to the ",
            /* @__PURE__ */ jsxDEV("a", { href: "/terms", children: "Terms" }),
            " and ",
            /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
            "."
          ] }),
          /* @__PURE__ */ jsxDEV("p", { class: "lp-toggle", children: [
            "Already have an account? ",
            /* @__PURE__ */ jsxDEV("a", { onclick: "toggleAuth()", children: "Log in" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { id: "loginBox", style: "display:none", children: [
          /* @__PURE__ */ jsxDEV("h2", { children: "Welcome back" }),
          /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:18px", children: "Log in to your marketing department." }),
          /* @__PURE__ */ jsxDEV("form", { method: "post", action: "/auth/login", onsubmit: "return toJson(this)", children: [
            /* @__PURE__ */ jsxDEV("label", { for: "li-email", children: "Email" }),
            /* @__PURE__ */ jsxDEV("input", { id: "li-email", type: "email", name: "email", required: true }),
            /* @__PURE__ */ jsxDEV("label", { for: "li-password", children: "Password" }),
            /* @__PURE__ */ jsxDEV("input", { id: "li-password", type: "password", name: "password", required: true }),
            /* @__PURE__ */ jsxDEV("p", { style: "margin:6px 0 0;text-align:right", children: /* @__PURE__ */ jsxDEV("a", { href: "/forgot", style: "color:var(--accent-ink);font-weight:600;font-size:13px", children: "Forgot your password?" }) }),
            /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent submit", children: "Log in" })
          ] }),
          /* @__PURE__ */ jsxDEV("p", { class: "lp-toggle", children: [
            "New here? ",
            /* @__PURE__ */ jsxDEV("a", { onclick: "toggleAuth()", children: "Create an account" })
          ] })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV(Footer, {})
  ] }),
  /* @__PURE__ */ jsxDEV(ConsentBanner, {}),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      async function toJson(f){ event.preventDefault();
        const d=Object.fromEntries(new FormData(f).entries());
        const r=await fetch(f.action,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
        if(r.ok) location.href='/app'; else alert((await r.json()).error||'error'); return false; }
      function toggleAuth(){ var s=document.getElementById('signupBox'), l=document.getElementById('loginBox');
        var showLogin=(l.style.display==='none'); l.style.display=showLogin?'block':'none'; s.style.display=showLogin?'none':'block'; }
      function showLogin(){ var s=document.getElementById('signupBox'), l=document.getElementById('loginBox');
        l.style.display='block'; s.style.display='none'; }
    ` } })
] }), "Landing");
var Pricing = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Pricing \u2014 PUSH Marketing System", description: "Simple plans for solo brands to full agencies. Start free.", wide: true, chrome: /* @__PURE__ */ jsxDEV(MarketingNav, { home: "/" }), children: [
  /* @__PURE__ */ jsxDEV("div", { class: "lp", children: [
    /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
        .lp-price-hero{text-align:center}
        .lp-price-hero .pm-eyebrow{margin-bottom:14px}
        .lp-price-hero h1{max-width:19ch;margin:0 auto}
        .lp-price-hero p{margin:16px auto 0}
        .lp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:46px;align-items:stretch}
        /* The plan card. The popular one earns its emphasis from ELEVATION and a
           tinted ground, not a coloured outline \u2014 depth is the material's job. */
        .lp-plan{background:var(--glass-1);
            border-radius:var(--r-panel);padding:30px 26px;display:flex;flex-direction:column;
            box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-1);position:relative;
            transition:transform var(--dur) var(--ease),box-shadow var(--dur) var(--ease)}
        .lp-plan:hover{transform:translateY(-2px);box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2)}
        /* The popular plan earns its emphasis from ELEVATION and an accent top rule, not a
           gradient wash \u2014 the same way every feature surface signals itself. */
        .lp-plan.pop{border-top:2px solid var(--accent);
            box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2)}
        .lp-plan .pop-tag{position:absolute;top:14px;right:16px;background:var(--accent);color:var(--accent-on);
            font-weight:620;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;
            padding:4px 9px;border-radius:var(--r-chip);white-space:nowrap;
            box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
        .lp-plan .pname{font-size:13px;font-weight:640;color:var(--ink-3);letter-spacing:.06em;
            text-transform:uppercase;margin:0}
        .lp-plan .pprice{font-size:clamp(30px,3.4vw,38px);font-weight:700;letter-spacing:-.035em;
            margin:12px 0 22px;line-height:1;font-variant-numeric:tabular-nums}
        .lp-plan ul{list-style:none;padding:0;margin:0 0 24px;display:grid;gap:10px;flex:1}
        .lp-plan li{display:flex;gap:10px;align-items:flex-start;color:var(--ink-2);font-size:14.5px}
        .lp-plan li svg{flex:none;width:17px;height:17px;color:var(--accent-ink);margin-top:3px}
        .lp-plan .cta{margin-top:auto;width:100%}
        .lp-trust{text-align:center}
        .lp-trust p{margin:0 auto 10px;color:var(--ink-2);max-width:56ch}
        @media (max-width:860px){ .lp-grid{grid-template-columns:1fr} }
      ` } }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band tint lp-price-hero", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Pricing" }),
      /* @__PURE__ */ jsxDEV("h1", { class: "mk-h2", children: "Simple pricing. Start free, upgrade when it pays for itself." }),
      /* @__PURE__ */ jsxDEV("p", { class: "mk-lede", style: "max-width:52ch", children: "Solo brand or full agency \u2014 same engine, higher limits as you grow. No card to start." })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band", style: "padding-top:0", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: /* @__PURE__ */ jsxDEV("div", { id: "planGrid", class: "lp-grid", "aria-live": "polite", children: /* @__PURE__ */ jsxDEV("noscript", { children: [
      "Enable JavaScript to see live plans, or start free at ",
      /* @__PURE__ */ jsxDEV("a", { href: "/#start", children: "the signup page" }),
      "."
    ] }) }) }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band paper lp-trust", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", style: "max-width:24ch;margin-left:auto;margin-right:auto", children: "No lock-in. Cancel anytime. Your data stays yours." }),
      /* @__PURE__ */ jsxDEV("p", { children: "All plans run on the same engine \u2014 higher tiers just lift the limits." }),
      /* @__PURE__ */ jsxDEV("p", { children: "Start free and upgrade in-app from Settings whenever a plan pays for itself." })
    ] }) }),
    /* @__PURE__ */ jsxDEV(Footer, {})
  ] }),
  /* @__PURE__ */ jsxDEV(ConsentBanner, {}),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      (function(){
        var POP = { starter: 1, pro: 1 };
        function lim(n){ return n === -1 ? 'Unlimited' : String(n); }
        function feature(label){
          return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>' + label + '</li>';
        }
        function card(p){
          var L = p.limits || {};
          var brands = L.brands === -1 ? 'Unlimited brands' : esc(lim(L.brands)) + ' brand' + (L.brands === 1 ? '' : 's');
          var members = esc(lim(L.members)) + ' team member' + (L.members === 1 ? '' : 's');
          var conns = L.connections === -1 ? 'Unlimited channels' : esc(lim(L.connections)) + ' channel' + (L.connections === 1 ? '' : 's');
          var gens = esc(lim(L.generationsPerMonth)) + ' generations/mo';
          var pop = POP[p.key];
          var isFree = p.key === 'free';
          var ctaLabel = isFree ? 'Start free' : 'Start free, upgrade in-app';
          var ctaClass = (pop || isFree) ? 'btn-accent' : '';
          return '<div class="lp-plan' + (pop ? ' pop' : '') + '">' +
            (pop ? '<span class="pop-tag">Most popular</span>' : '') +
            '<p class="pname">' + esc(p.name) + '</p>' +
            '<div class="pprice">' + esc(p.priceLabel) + '</div>' +
            '<ul>' + feature(brands) + feature(gens) + feature(members) + feature(conns) + '</ul>' +
            '<a class="btn btn-lg cta ' + ctaClass + '" href="/#start">' + ctaLabel + '</a>' +
          '</div>';
        }
        var grid = document.getElementById('planGrid');
        fetch('/api/plans').then(function(r){ return r.json(); }).then(function(d){
          var plans = (d && d.plans) || [];
          grid.innerHTML = plans.map(card).join('');
        }).catch(function(){
          grid.innerHTML = '<p class="pm-empty" style="grid-column:1/-1">Couldn\\'t load plans. <a href="/#start">Start free</a> and pick a plan in-app.</p>';
        });
      })();
    ` } })
] }), "Pricing");
var AppShell = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Studio \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/app" }), children: [
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      /* Studio composition. Two columns on a real screen: the WORK on the left,
         the brand CONTEXT on a rail to the right. The review list spans both,
         because it is the thing this page is actually for. */
      .st-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(272px,.85fr);
        gap:clamp(14px,1.8vw,20px);align-items:start}
      .st-rail{display:grid;gap:clamp(14px,1.8vw,20px);position:sticky;top:76px}
      @media (max-width:960px){.st-grid{grid-template-columns:1fr}.st-rail{position:static}}
      /* First-run welcome: a solid raised feature surface, not a gradient. The accent
         top rule and the accent primary button are the only colour \u2014 a designed first
         moment, in the same instrument language as everything else. */
      .st-hero{position:relative;background:var(--glass-1);border-top:2px solid var(--accent);
        border-radius:var(--r-panel);padding:clamp(24px,3.2vw,36px);
        box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2)}
      .st-hero h2{font-size:clamp(23px,3vw,30px);letter-spacing:-.028em;margin:0 0 8px}
      .st-hero p{color:var(--ink-2);margin:0 0 22px;max-width:46ch}
      .st-hero a{color:var(--accent-ink);font-weight:600;cursor:pointer;text-decoration:none;font-size:13.5px}
      .st-chip{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:560;
        padding:6px 11px;border-radius:var(--r-chip);background:var(--glass-2);color:var(--ink-2);
        box-shadow:inset 0 0 0 1px var(--hairline-2)}
      .st-chip.done{color:var(--ok);background:var(--ok-wash)}
      /* A step chip is a deep-link into the studio: it stays a chip, but reads as
         pressable and takes you to where that step gets done. */
      button.st-chip{border:0;cursor:pointer;font-family:inherit;
        transition:background var(--dur-fast) var(--ease),color var(--dur-fast) var(--ease)}
      button.st-chip:hover{color:var(--ink);background:var(--hover-bg)}
      button.st-chip.done:hover{color:var(--ok);background:var(--ok-wash)}
      /* One post. The body is the hero of the row; everything else is quiet until
         it needs not to be. */
      .st-post{padding:16px 0;border-top:1px solid var(--hairline-2)}
      .st-post:first-child{border-top:0}
      .st-post textarea{min-height:74px;margin:8px 0}
      .st-post-hd{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
      .st-acts{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}
      .st-fail{border-radius:var(--r-inner);padding:10px 13px;margin:8px 0;
        background:var(--bad-wash);box-shadow:inset 0 0 0 1px rgba(179,38,30,.18)}
      .st-cmt{border-left:2px solid var(--hairline);padding:3px 0 3px 11px;margin:7px 0}
      .st-cmt.decision{border-left-color:var(--accent)}
      .st-fact{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 0;
        border-top:1px solid var(--hairline-2)}
      .st-fact:first-child{border-top:0}
      .st-kind{min-width:74px;font-size:11px;font-weight:640;letter-spacing:.06em;
        text-transform:uppercase;color:var(--ink-3)}
    ` } }),
  /* @__PURE__ */ jsxDEV(PageHead, { eyebrow: "Studio", title: "Make the work", lede: "Teach the brand once, then generate, review and ship. Everything this account has made lives below.", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "margin-top:18px", children: [
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-accent", href: "#genCard", children: "Generate posts" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn", href: "/queue", children: "Review queue" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-quiet", href: "/dashboard", children: "See the ROI" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-quiet", href: "#recurringCard", children: "Recurring" })
  ] }) }),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
    /* @__PURE__ */ jsxDEV("div", { id: "firstRunHero", class: "st-hero", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", style: "color:var(--accent-ink)", children: "Start here \xB7 first run" }),
      /* @__PURE__ */ jsxDEV("h2", { children: "Set up your brand in 30 seconds" }),
      /* @__PURE__ */ jsxDEV("p", { children: "Paste your website \u2014 we'll draft your brand, voice and audience for you." }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "max-width:520px;gap:8px", children: [
        /* @__PURE__ */ jsxDEV("input", { id: "heroImportUrl", placeholder: "https://yourbrand.com", style: "flex:1;min-width:210px;margin:0" }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-accent", id: "heroImportBtn", onclick: "importSite(true)", children: "Read my site" })
      ] }),
      /* @__PURE__ */ jsxDEV("p", { id: "heroImportNote", "aria-live": "polite", style: "font-size:12.5px;color:var(--ink-3);margin:10px 0 0;min-height:1em" }),
      /* @__PURE__ */ jsxDEV("p", { class: "pm-row", style: "margin:16px 0 0;gap:20px", children: [
        /* @__PURE__ */ jsxDEV("a", { onclick: "scrollToTeach()", children: "or set it up manually \u2193" }),
        /* @__PURE__ */ jsxDEV("a", { id: "heroDemoBtn", onclick: "seedDemo(this)", style: "color:var(--ink-3)", children: "or load demo data \u2192" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("section", { id: "activationChecklist", class: "pm-panel pm-panel-tight", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "margin-bottom:11px", children: [
        /* @__PURE__ */ jsxDEV("strong", { id: "actTitle", style: "font-size:13.5px;letter-spacing:-.01em", children: "Getting started" }),
        /* @__PURE__ */ jsxDEV("span", { class: "pm-spacer" }),
        /* @__PURE__ */ jsxDEV("span", { id: "actCount", class: "pm-meta", children: "0 of 5 done" }),
        /* @__PURE__ */ jsxDEV("a", { "data-act-dismiss": true, class: "pm-meta", style: "cursor:pointer;color:var(--ink-3);margin-left:12px", children: "Dismiss" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { id: "actPips", class: "pm-pips", style: "margin-bottom:12px" }),
      /* @__PURE__ */ jsxDEV("div", { id: "actSteps", class: "pm-row", style: "gap:7px" }),
      /* @__PURE__ */ jsxDEV("p", { id: "actNext", class: "pm-note", style: "margin:12px 0 0" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "st-grid", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
        /* @__PURE__ */ jsxDEV(Panel, { id: "teachCard", title: "Teach your brand", sub: "Import it from your site, or write it yourself. Everything the generator says starts here.", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "pm-inset", style: "margin-bottom:16px", children: [
            /* @__PURE__ */ jsxDEV("label", { children: "Import from your website" }),
            /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:8px", children: [
              /* @__PURE__ */ jsxDEV("input", { id: "importUrl", placeholder: "https://yourbrand.com", style: "flex:1;min-width:190px;margin:0" }),
              /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", id: "importBtn", onclick: "importSite()", children: "Read my site" })
            ] }),
            /* @__PURE__ */ jsxDEV("p", { id: "importNote", class: "pm-note", "aria-live": "polite" })
          ] }),
          /* @__PURE__ */ jsxDEV("form", { onsubmit: "return saveBrand(this)", children: [
            /* @__PURE__ */ jsxDEV("label", { for: "f_name", children: "Brand name" }),
            /* @__PURE__ */ jsxDEV("input", { id: "f_name", name: "name", required: true }),
            /* @__PURE__ */ jsxDEV("label", { for: "f_voice", children: "Voice" }),
            /* @__PURE__ */ jsxDEV("input", { id: "f_voice", name: "voice", placeholder: "warm, playful, no jargon" }),
            /* @__PURE__ */ jsxDEV("label", { for: "f_audience", children: "Audience" }),
            /* @__PURE__ */ jsxDEV("input", { id: "f_audience", name: "audience", placeholder: "Cairo cafe-goers 20-35" }),
            /* @__PURE__ */ jsxDEV("label", { for: "f_dont", children: "A rule it must never break (DONT)" }),
            /* @__PURE__ */ jsxDEV("input", { id: "f_dont", name: "dont", placeholder: "never discount below 10%" }),
            /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "margin-top:14px", children: [
              /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-solid", children: "Save brand" }),
              /* @__PURE__ */ jsxDEV("small", { id: "brandLoaded", class: "pill pill-ok", style: "display:none", children: "Brand loaded" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV(
          Panel,
          {
            id: "genCard",
            title: "Generate posts",
            sub: "On-brand drafts, in a batch, in seconds.",
            actions: /* @__PURE__ */ jsxDEV("small", { id: "genHint", class: "pill pill-accent", style: "display:none", children: "Generate your first batch" }),
            children: /* @__PURE__ */ jsxDEV("form", { onsubmit: "return gen(this)", children: [
              /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:12px", children: [
                /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:150px", children: [
                  /* @__PURE__ */ jsxDEV("label", { children: "Platform" }),
                  /* @__PURE__ */ jsxDEV("select", { name: "platform", children: [
                    /* @__PURE__ */ jsxDEV("option", { children: "instagram" }),
                    /* @__PURE__ */ jsxDEV("option", { children: "linkedin" }),
                    /* @__PURE__ */ jsxDEV("option", { children: "tiktok" })
                  ] })
                ] }),
                /* @__PURE__ */ jsxDEV("div", { style: "flex:2;min-width:200px", children: [
                  /* @__PURE__ */ jsxDEV("label", { children: "Goal" }),
                  /* @__PURE__ */ jsxDEV("input", { name: "goal", placeholder: "drive foot traffic this weekend" })
                ] }),
                /* @__PURE__ */ jsxDEV("div", { style: "width:104px", children: [
                  /* @__PURE__ */ jsxDEV("label", { children: "How many" }),
                  /* @__PURE__ */ jsxDEV("input", { type: "number", name: "count", value: "3", min: "1", max: "10" })
                ] })
              ] }),
              /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-accent", id: "genBtn", style: "margin-top:14px", children: "Generate" })
            ] })
          }
        ),
        /* @__PURE__ */ jsxDEV(Panel, { id: "repurposeCard", title: "Repurpose", sub: "One idea \u2192 a tailored post for every channel.", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Paste an idea or post to repurpose" }),
          /* @__PURE__ */ jsxDEV("textarea", { id: "rpSource", placeholder: "e.g. Weekend sale on all coffee beans" }),
          /* @__PURE__ */ jsxDEV("label", { style: "display:block;margin-top:10px", children: "Repurpose to" }),
          /* @__PURE__ */ jsxDEV("div", { id: "rpPlatforms", class: "pm-row", style: "gap:14px;margin:8px 0 14px", children: [
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "instagram", checked: true }),
              "instagram"
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "linkedin", checked: true }),
              "linkedin"
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "tiktok" }),
              "tiktok"
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "facebook" }),
              "facebook"
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "x" }),
              "x"
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "threads" }),
              "threads"
            ] })
          ] }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", id: "rpBtn", onclick: "repurpose()", children: "Repurpose to selected" })
        ] }),
        /* @__PURE__ */ jsxDEV(Panel, { id: "recurringCard", title: "Recurring content", sub: "Set it once \u2014 it drafts on a schedule and the drafts wait in your review list.", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px;margin-bottom:14px", children: [
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Platform" }),
              /* @__PURE__ */ jsxDEV("select", { id: "recPlatform", style: "width:auto;margin:0", children: [
                /* @__PURE__ */ jsxDEV("option", { value: "instagram", children: "instagram" }),
                /* @__PURE__ */ jsxDEV("option", { value: "linkedin", children: "linkedin" }),
                /* @__PURE__ */ jsxDEV("option", { value: "tiktok", children: "tiktok" }),
                /* @__PURE__ */ jsxDEV("option", { value: "facebook", children: "facebook" }),
                /* @__PURE__ */ jsxDEV("option", { value: "x", children: "x" }),
                /* @__PURE__ */ jsxDEV("option", { value: "threads", children: "threads" }),
                /* @__PURE__ */ jsxDEV("option", { value: "telegram", children: "telegram" })
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:170px", children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Goal" }),
              /* @__PURE__ */ jsxDEV("input", { id: "recGoal", placeholder: "weekly promo", style: "margin:0" })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "How many" }),
              /* @__PURE__ */ jsxDEV("input", { type: "number", id: "recCount", value: "3", min: "1", max: "10", style: "width:76px;margin:0" })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Cadence" }),
              /* @__PURE__ */ jsxDEV("select", { id: "recCadence", style: "width:auto;margin:0", children: [
                /* @__PURE__ */ jsxDEV("option", { value: "weekly", children: "weekly" }),
                /* @__PURE__ */ jsxDEV("option", { value: "daily", children: "daily" })
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", id: "recBtn", onclick: "addRecurring()", children: "Schedule" })
          ] }),
          /* @__PURE__ */ jsxDEV("div", { id: "recurringList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "st-rail", children: [
        /* @__PURE__ */ jsxDEV(Panel, { title: "Brand", sub: "Switch the brand everything on this page is about.", children: [
          /* @__PURE__ */ jsxDEV("h3", { id: "activeBrandName", style: "font-size:20px;letter-spacing:-.024em;margin:2px 0 12px", children: "\u2014" }),
          /* @__PURE__ */ jsxDEV("div", { class: "pm-row", children: [
            /* @__PURE__ */ jsxDEV("select", { id: "brandSwitcher", onchange: "switchBrand(this)", style: "flex:1;min-width:150px;margin:0" }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", onclick: "newBrand()", children: "\uFF0B New brand" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV(Panel, { title: "Brand Brain", sub: "Everything your marketing knows about this brand.", children: [
          /* @__PURE__ */ jsxDEV("div", { id: "facts", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) }),
          /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
          /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:8px", children: [
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Kind" }),
              /* @__PURE__ */ jsxDEV("select", { id: "factKind", style: "width:auto;margin:0", children: [
                /* @__PURE__ */ jsxDEV("option", { value: "voice", children: "voice" }),
                /* @__PURE__ */ jsxDEV("option", { value: "audience", children: "audience" }),
                /* @__PURE__ */ jsxDEV("option", { value: "offer", children: "offer" }),
                /* @__PURE__ */ jsxDEV("option", { value: "do", children: "do" }),
                /* @__PURE__ */ jsxDEV("option", { value: "dont", children: "dont" }),
                /* @__PURE__ */ jsxDEV("option", { value: "sample", children: "sample" })
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:140px", children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Content" }),
              /* @__PURE__ */ jsxDEV("input", { id: "factContent", placeholder: "add something to the brain", style: "margin:0" })
            ] }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", onclick: "addFact()", children: "Add" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV(Panel, { title: "Autonomy", sub: "How much rope the system gets before something goes out.", children: [
          /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:10px;font-size:14px;color:var(--ink)", children: [
            /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "approvalToggle", onchange: "saveApproval(this)" }),
            "Require my approval before posts go out"
          ] }),
          /* @__PURE__ */ jsxDEV("div", { id: "policyBox", style: "display:none", children: [
            /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
            /* @__PURE__ */ jsxDEV("label", { children: "How many approvals a post needs" }),
            /* @__PURE__ */ jsxDEV("select", { id: "approvalsRequired", onchange: "savePolicy()", style: "margin:6px 0 12px", children: [
              /* @__PURE__ */ jsxDEV("option", { value: "1", children: "1 \u2014 one approver signs off" }),
              /* @__PURE__ */ jsxDEV("option", { value: "2", children: "2 \u2014 two different people must sign off" })
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:10px;font-size:14px;color:var(--ink)", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "allowSelfApprove", onchange: "savePolicy()" }),
              "Let people approve their own posts"
            ] }),
            /* @__PURE__ */ jsxDEV("p", { class: "pm-note", children: "Turn this off and whoever submitted a post cannot be the one who approves it." })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV(
      Panel,
      {
        title: "Review & export",
        sub: "Everything this brand has made. Filter it, act on it, take it with you.",
        actions: /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm", href: "/api/studio/export", children: "Export approved as CSV" }),
        children: [
          /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px;margin-bottom:12px", children: [
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Status" }),
              /* @__PURE__ */ jsxDEV("select", { id: "fltStatus", onchange: "render()", style: "width:auto;margin:0", children: [
                /* @__PURE__ */ jsxDEV("option", { value: "all", children: "all statuses" }),
                /* @__PURE__ */ jsxDEV("option", { value: "draft", children: "draft" }),
                /* @__PURE__ */ jsxDEV("option", { value: "pending_review", children: "pending_review" }),
                /* @__PURE__ */ jsxDEV("option", { value: "approved", children: "approved" }),
                /* @__PURE__ */ jsxDEV("option", { value: "rejected", children: "rejected" }),
                /* @__PURE__ */ jsxDEV("option", { value: "ready", children: "ready" }),
                /* @__PURE__ */ jsxDEV("option", { value: "scheduled", children: "scheduled" }),
                /* @__PURE__ */ jsxDEV("option", { value: "published", children: "published" }),
                /* @__PURE__ */ jsxDEV("option", { value: "failed", children: "failed" })
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Platform" }),
              /* @__PURE__ */ jsxDEV("select", { id: "fltPlatform", onchange: "render()", style: "width:auto;margin:0", children: [
                /* @__PURE__ */ jsxDEV("option", { value: "all", children: "all platforms" }),
                /* @__PURE__ */ jsxDEV("option", { value: "instagram", children: "instagram" }),
                /* @__PURE__ */ jsxDEV("option", { value: "linkedin", children: "linkedin" }),
                /* @__PURE__ */ jsxDEV("option", { value: "tiktok", children: "tiktok" }),
                /* @__PURE__ */ jsxDEV("option", { value: "facebook", children: "facebook" }),
                /* @__PURE__ */ jsxDEV("option", { value: "x", children: "x" }),
                /* @__PURE__ */ jsxDEV("option", { value: "threads", children: "threads" })
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:160px", children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Search" }),
              /* @__PURE__ */ jsxDEV("input", { id: "fltSearch", placeholder: "search post text", oninput: "render()", style: "margin:0" })
            ] })
          ] }),
          /* @__PURE__ */ jsxDEV("div", { id: "bulkBar", class: "pm-inset", style: "display:none;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px", children: [
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:7px;color:var(--ink)", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "selectAll", onchange: "toggleAll(this)" }),
              "Select all (filtered)"
            ] }),
            /* @__PURE__ */ jsxDEV("span", { id: "selCount", class: "pm-meta" }),
            /* @__PURE__ */ jsxDEV("span", { class: "pm-spacer" }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", id: "bulkApprove", onclick: "bulk('approve')", style: "display:none", children: "Approve selected" }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", id: "bulkReject", onclick: "bulk('reject')", style: "display:none", children: "Reject selected" }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm btn-danger", onclick: "bulk('delete')", children: "Delete selected" })
          ] }),
          /* @__PURE__ */ jsxDEV("div", { id: "posts", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) })
        ]
      }
    )
  ] }),
  /* @__PURE__ */ jsxDEV(Footer, { compact: true }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper (& < > " ') from src/ui/design.tsx, injected
      // once in <head>. Rows here are drawn client-side, so it is the whole defence.
      var activeBrandId=null;
      async function loadBrands(){
        const [lr,ar]=await Promise.all([fetch('/api/brand/list'),fetch('/api/brand')]);
        if(!lr.ok||!ar.ok) return;
        const {brands}=await lr.json(); const {brand}=await ar.json();
        activeBrandId=brand?brand.id:null;
        document.getElementById('activeBrandName').textContent=brand?brand.name:'No brand yet';
        const sel=document.getElementById('brandSwitcher');
        sel.innerHTML=(brands||[]).map(b=>
          '<option value="'+esc(b.id)+'"'+(activeBrandId===b.id?' selected':'')+'>'+esc(b.name)+'</option>').join('');
      }
      async function switchBrand(el){
        const brandId=el.value; if(!brandId) return;
        await fetch('/api/brand/active',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({brandId})});
        location.reload();
      }
      async function newBrand(){
        const name=window.prompt('New brand name'); if(!name) return;
        const r=await fetch('/api/brand',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        location.reload();
      }
      async function loadFacts(){
        // A placeholder that never resolves is its own kind of lie, so a failed read
        // replaces it with a sentence rather than leaving the skeleton breathing.
        const r=await fetch('/api/brand');
        if(!r.ok){ document.getElementById('facts').innerHTML='<p class="pm-note">Could not load the brain \u2014 refresh to try again.</p>'; return; }
        const {brand,facts}=await r.json(); activeBrandId=brand?brand.id:activeBrandId;
        // data-* + the delegated listener below, never an id spliced into an inline
        // onclick: there the value passes through TWO decoders (HTML attribute parser,
        // then JS parser), so an escaped quote decodes back into a real one.
        document.getElementById('facts').innerHTML=(facts||[]).map(f=>
          '<div class="st-fact">'
          +'<span class="st-kind">'+esc(f.kind)+'</span>'
          +'<input id="fc_'+esc(f.id)+'" style="flex:1;min-width:140px;margin:0" value="'+esc(f.content)+'">'
          +'<button type="button" class="btn btn-sm" data-fact-act="save" data-fact-id="'+esc(f.id)+'">Save</button>'
          +'<button type="button" class="btn btn-sm btn-danger" data-fact-act="del" data-fact-id="'+esc(f.id)+'">Delete</button>'
          +'</div>').join('') || '<p class="pm-note">No facts yet \u2014 add one below.</p>';
      }
      document.getElementById('facts').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-fact-act]'):null;
        if(!b) return;
        if(b.dataset.factAct==='save') saveFact(b.dataset.factId);
        else deleteFact(b.dataset.factId);
      });
      async function saveFact(id){
        const content=document.getElementById('fc_'+id).value;
        await fetch('/api/brand/facts/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({content})});
        await loadFacts();
      }
      async function deleteFact(id){
        await fetch('/api/brand/facts/'+id,{method:'DELETE'});
        await loadFacts();
      }
      async function addFact(){
        if(!activeBrandId){alert('Create a brand first');return;}
        const kind=document.getElementById('factKind').value;
        const content=document.getElementById('factContent').value;
        if(!content) return;
        const r=await fetch('/api/brand/'+activeBrandId+'/facts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,content})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        document.getElementById('factContent').value='';
        await loadFacts();
      }
      async function saveBrand(f){ event.preventDefault();
        const d=Object.fromEntries(new FormData(f).entries());
        d.donts=d.dont?[d.dont]:[]; delete d.dont;
        const r=await fetch('/api/brand',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
        alert(r.ok?'Brand saved':'error'); return false; }
      function scrollToTeach(){ var el=document.getElementById('teachCard'); if(el) el.scrollIntoView({behavior:'smooth'}); }
      async function seedDemo(el){
        if(el){ el.style.pointerEvents='none'; el.textContent='Loading demo\u2026'; }
        try{
          const r=await fetch('/api/account/seed-demo',{method:'POST'});
          if(!r.ok){ const j=await r.json().catch(function(){return {};}); alert(j.error||'Could not load demo data'); if(el){ el.style.pointerEvents=''; el.textContent='or load demo data \u2192'; } return; }
          location.reload();
        }catch(e){ alert('Could not load demo data'); if(el){ el.style.pointerEvents=''; el.textContent='or load demo data \u2192'; } }
      }
      async function importSite(fromHero){
        var urlEl=fromHero?document.getElementById('heroImportUrl'):document.getElementById('importUrl');
        var btn=fromHero?document.getElementById('heroImportBtn'):document.getElementById('importBtn');
        var note=fromHero?document.getElementById('heroImportNote'):document.getElementById('importNote');
        const url=urlEl.value.trim();
        if(!url){alert('Paste your website URL first');return;}
        const label=btn.textContent;
        btn.disabled=true; btn.textContent='Reading\u2026'; note.textContent='Reading your site \u2014 this can take 10-20s\u2026';
        try{
          const r=await fetch('/api/brand/import',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url})});
          const j=await r.json();
          if(!r.ok){note.textContent=''; alert(j.error||'Could not read that site'); return;}
          const p=j.proposal||{};
          if(p.name) document.getElementById('f_name').value=p.name;
          if(p.voice) document.getElementById('f_voice').value=p.voice;
          if(p.audience) document.getElementById('f_audience').value=p.audience;
          if(p.donts&&p.donts.length){ const dont=document.querySelector('[name="dont"]'); if(dont) dont.value=p.donts.join('; '); }
          note.textContent='Draft from your site \u2014 review & edit, then Save brand.';
          if(fromHero){ scrollToTeach(); document.getElementById('importNote').textContent='Draft from your site \u2014 review & edit, then Save brand.'; }
        }catch(e){ note.textContent=''; alert('Could not read that site'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      // Each activation step deep-links to where it actually gets done. The map is a
      // CLIENT constant keyed by the step's stable key \u2014 never a value spliced from the
      // API \u2014 so a target can never carry injected markup.
      var ACT_TARGET={brand:'#teachCard',facts:'#teachCard',generate:'#genCard',publish:'/queue',results:'/dashboard'};
      // Guided once, not nagged forever: a dismissal is remembered per browser so a
      // power user who closed the checklist doesn't see it every visit.
      function actDismissed(){ try{ return localStorage.getItem('pushOnboardDone')==='1'; }catch(e){ return false; } }
      async function loadActivation(){
        try{
          const r=await fetch('/api/studio/activation'); if(!r.ok) return;
          const {steps,complete,total}=await r.json();
          // FIRST-RUN vs RETURNING. The big import hero exists to do one thing \u2014 learn a
          // brand from a URL \u2014 so it yields the moment a brand exists; a returning user
          // with a brand lands straight in the working studio.
          var brandDone=(steps.find(function(s){return s.key==='brand';})||{}).done;
          document.getElementById('firstRunHero').style.display=brandDone?'none':'block';
          // The checklist retires once the account is activated (every step done) OR the
          // user dismissed it \u2014 otherwise it keeps carrying them to the next step.
          var wrap=document.getElementById('activationChecklist');
          var allDone=(complete>=total);
          wrap.style.display=(allDone||actDismissed())?'none':'block';
          document.getElementById('actCount').textContent=complete+' of '+total+' done';
          document.getElementById('actPips').innerHTML=steps.map(function(s){
            return '<span class="pm-pip'+(s.done?' on':'')+'"></span>';
          }).join('');
          // State in FORM as well as colour: the glyph changes, not just the hue, so
          // "done" survives greyscale and colour-blindness. Each chip is a button that
          // deep-links via data-act-go (delegated below), never an inline handler with a
          // spliced value.
          document.getElementById('actSteps').innerHTML=steps.map(function(s){
            var tgt=ACT_TARGET[s.key]||'#teachCard';
            return '<button type="button" class="st-chip'+(s.done?' done':'')+'" data-act-go="'+esc(tgt)+'">'
              +(s.done?'\u2713':'\u25CB')+esc(s.label)+'</button>';
          }).join('');
          // The single next thing to do, foregrounded and deep-linked. This is what keeps
          // a taught-but-not-yet-generated account pointed at "Generate posts".
          var next=steps.find(function(s){return !s.done;});
          var nudge=document.getElementById('actNext');
          if(next){
            var ntgt=ACT_TARGET[next.key]||'#teachCard';
            nudge.innerHTML='<strong style="color:var(--ink-2);font-weight:600">Next</strong> \u2192 '
              +'<a data-act-go="'+esc(ntgt)+'" style="color:var(--accent-ink);font-weight:600;cursor:pointer">'
              +esc(next.label)+'</a>';
          } else { nudge.textContent=''; }
        }catch(e){}
      }
      // One delegated listener for the whole checklist: dismiss, or follow a step's
      // deep-link (in-page scroll for a #target, navigation otherwise).
      document.getElementById('activationChecklist').addEventListener('click',function(ev){
        var t=ev.target&&ev.target.closest?ev.target.closest('[data-act-go],[data-act-dismiss]'):null;
        if(!t) return;
        if(t.hasAttribute('data-act-dismiss')){
          try{ localStorage.setItem('pushOnboardDone','1'); }catch(e){}
          document.getElementById('activationChecklist').style.display='none';
          return;
        }
        var go=t.getAttribute('data-act-go'); if(!go) return;
        if(go.charAt(0)==='#'){ var el=document.querySelector(go); if(el) el.scrollIntoView({behavior:'smooth'}); }
        else location.href=go;
      });
      async function prefillBrand(){ const r=await fetch('/api/brand'); if(!r.ok) return;
        const {brand,facts}=await r.json(); if(!brand) return;
        document.getElementById('f_name').value=brand.name||'';
        const first=(k)=>{const m=(facts||[]).find(x=>x.kind===k);return m?m.content:'';};
        document.getElementById('f_voice').value=first('voice');
        document.getElementById('f_audience').value=first('audience');
        document.getElementById('brandLoaded').style.display='inline'; }
      async function loadApproval(){ const r=await fetch('/api/settings'); if(!r.ok) return;
        const s=await r.json(); document.getElementById('approvalToggle').checked=!!s.social_requires_approval;
        // Defaults are today's behaviour (1 / allowed), so an account that never opens
        // this sees exactly what it always saw.
        document.getElementById('approvalsRequired').value=String(s.approvals_required||1);
        document.getElementById('allowSelfApprove').checked=s.allow_self_approve!==false; }
      async function saveApproval(el){ await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({social_requires_approval:el.checked})}); }
      // The threshold is sent as a NUMBER: the route validates strictly against {1,2}
      // and refuses a string, because coercing a value that means nothing is how a 0
      // ("no signatures required") reaches a shipping control.
      async function savePolicy(){
        var payload={
          approvals_required:Number(document.getElementById('approvalsRequired').value),
          allow_self_approve:document.getElementById('allowSelfApprove').checked
        };
        const r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok){ alert((await r.json().catch(function(){return {};})).error||'could not save the approval policy'); await loadApproval(); }
      }
      async function gen(f){ event.preventDefault();
        const btn=document.getElementById('genBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Generating\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries()); d.count=Number(d.count);
          const r=await fetch('/api/studio/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          if(!r.ok){alert((await r.json()).error);return false;} await load(); return false;
        } finally { btn.disabled=false; btn.textContent=label; } }
      var __posts=[];
      // Has the posts fetch actually ANSWERED? An empty list and an unanswered fetch
      // look identical in __posts, and they mean opposite things to the reader.
      var __postsLoaded=false;
      // Review decisions (approve/reject, single and bulk) need approver+. Default to
      // false so the controls are never flashed to someone who cannot use them; the
      // API is the real gate either way \u2014 this only stops offering a guaranteed 403.
      var __canReview=false;
      // Submitting for review is an authoring action the API gates at editor+.
      var __canEdit=false;
      // Who I am, for "is this comment mine?". Compared by EMAIL because that is what
      // the comments API returns as the author (resolved server-side from this
      // tenant's own member list). Offering a Delete the API would 403 is the only
      // thing this affects \u2014 the route re-checks authorship on every call.
      var __meEmail='';
      var __isAdmin=false;
      async function loadRole(){
        try{
          const r=await fetch('/api/account'); if(!r.ok) return;
          const a=await r.json();
          __canReview=['approver','admin','owner'].indexOf(a.role)>=0;
          __canEdit=['editor','approver','admin','owner'].indexOf(a.role)>=0;
          __isAdmin=['admin','owner'].indexOf(a.role)>=0;
          __meEmail=a.email||'';
          document.getElementById('bulkApprove').style.display=__canReview?'':'none';
          document.getElementById('bulkReject').style.display=__canReview?'':'none';
          // The Audit tab lives in the shared toolbar now, so its admin+ reveal lives
          // with it (loadNavRole in src/ui/design.tsx) \u2014 one owner, and it behaves the
          // same on every page that renders the toolbar rather than only on this one.
          // The approval POLICY is an admin+ setting (the API enforces it); revealed
          // the same way every other role-gated control on this page is.
          var pb=document.getElementById('policyBox');
          if(pb) pb.style.display=__isAdmin?'block':'none';
          render();
        }catch(e){}
      }
      // reviewer/submitter ids -> emails, so provenance reads "Approved by ameer@\u2026"
      // rather than a raw uuid. Viewer+ can read the member list, and a 403/absent
      // member simply leaves the id unresolved rather than breaking the row.
      // Prototype-free: a lookup keyed by an id must never resolve to Object.prototype
      // members ("constructor", "toString") for an id that simply is not in the map.
      var __emailById=Object.create(null);
      async function loadMemberEmails(){
        try{
          const r=await fetch('/api/team'); if(!r.ok) return;
          const {members}=await r.json();
          (members||[]).forEach(function(m){ __emailById[m.id]=m.email; });
          render();
        }catch(e){}
      }
      function whenLabel(ms){
        if(!ms) return '';
        try{ return new Date(ms).toLocaleString(undefined,{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }
        catch(e){ return ''; }
      }
      // One compact line, only when the post actually carries a RECORDED VERDICT.
      //
      // The verb comes from review_decision (migration 0021), NEVER from the current
      // status. Inferring it from status was wrong the moment the post moved on: a
      // resubmitted post rendered its REJECTION note as approval commentary
      // ("Approved by alice@\u2026 \xB7 off brand, too salesy") to the very person deciding
      // whether to re-review it, and a rejected\u2192ready post showed no provenance at
      // all despite carrying a reviewer, a timestamp and a note.
      //
      // NULL renders NOTHING. It is a legitimate value on every never-reviewed post
      // and on every row written before 0021, and it means exactly "no recorded
      // decision" \u2014 guessing a verdict for it would reintroduce the bug the column
      // exists to kill. Note the guard is on the DECISION, not on reviewed_at.
      function provenance(p){
        if(p.review_decision!=='approved'&&p.review_decision!=='rejected') return '';
        var who=__emailById[p.reviewed_by]||'a reviewer';
        var verb=(p.review_decision==='rejected')?'Rejected by ':'Approved by ';
        return '<div class="pm-meta" style="margin-top:5px">'
          +verb+esc(who)+' \xB7 '+esc(whenLabel(p.reviewed_at))
          +(p.review_note?' \xB7 '+esc(p.review_note):'')+'</div>';
      }
      // --- Publish failure ---------------------------------------------------
      // The cron half of this already works: a failing post backs off and, after five
      // consecutive failures, moves to the terminal \`failed\` status instead of squatting
      // on one of the cron's 200 slots forever. That fix is only worth anything if a
      // HUMAN finds out \u2014 the causes (revoked bot token, deleted channel, disconnected
      // connector) are permanent by construction and only a person repairs them.
      //
      // MUST MATCH MAX_PUBLISH_ATTEMPTS (src/publish/failure.ts). Written as a literal
      // rather than interpolated, because this <script> is author-written with no server
      // data spliced into it and that is the property that makes it safe. A UI test
      // asserts the two agree, so raising the budget without touching the UI fails there.
      var __maxAttempts=5;
      // A post the publisher GAVE UP on.
      //
      // The error text is the point: "Forbidden: bot was kicked from the channel chat"
      // tells the reader exactly what to go and fix, so it is shown in full rather than
      // hidden behind a detail toggle. Calm treatment on purpose \u2014 an accent rule and a
      // label, not a red alarm. This is a page a marketing manager reads daily, and a
      // problem state that shouts is one they learn to scroll past.
      //
      // ESCAPED, INCLUDING INTO THE title ATTRIBUTE. \`publish_last_error\` originates in a
      // THIRD-PARTY API response, so it is attacker-influenceable text: a compromised or
      // hostile channel can answer with markup. sanitizeError() redacts CREDENTIALS at
      // the write choke point \u2014 it is not an HTML sanitiser, and these rows are drawn
      // client-side where Hono's JSX auto-escaping never runs. esc() is the whole
      // defence, and in an attribute it is a bare QUOTE, not a tag, that breaks out.
      function failureHtml(p){
        if(p.status!=='failed') return '';
        // A failed post with no recorded reason (a pre-0027 row, or a connector that
        // returned nothing) must still say something \u2014 a blank reads as missing data.
        var err=p.publish_last_error||'no error detail was recorded';
        var n=Number(p.publish_attempts)||0;
        // Calm treatment on purpose \u2014 a tinted inset and a weighted label, not a red
        // alarm. The accent rail is the signal gold: a failed-but-retryable post is the
        // "needs you" state, which is exactly what the one accent is spent on.
        return '<div class="st-fail" style="border-left:3px solid var(--accent)">'
          +'<div style="font-size:11.5px;font-weight:660;letter-spacing:.02em;color:var(--bad)">PUBLISHING FAILED'
            +(n?' \xB7 gave up after '+n+' of '+__maxAttempts+' attempts':'')
            +(p.publish_failed_at?' \xB7 '+esc(whenLabel(p.publish_failed_at)):'')
          +'</div>'
          +'<div title="'+esc(err)+'" style="font-size:13px;margin-top:4px;word-break:break-word">'
            +esc(err)+'</div>'
          +'</div>';
      }
      // A post PART-WAY through the backoff ladder is still \`scheduled\`, so without this
      // it renders identically to one publishing normally \u2014 which is exactly the
      // invisibility that let the original outage run. It has already failed at least
      // once; say so, and say when it will try again.
      function backoffHtml(p){
        if(p.status!=='scheduled') return '';
        var n=Number(p.publish_attempts)||0;
        if(n<1) return '';
        return '<div style="font-size:12px;color:var(--warn);margin-top:5px">'
          +'\u21BB Retrying \u2014 attempt '+(n+1)+' of '+__maxAttempts
          +(p.publish_next_attempt_at?' \xB7 next try '+esc(whenLabel(p.publish_next_attempt_at)):'')
          +(p.publish_last_error?' \xB7 '+esc(p.publish_last_error):'')
          +'</div>';
      }
      // Status as a PILL, and the pill carries its state in form (glyph + weight) as
      // well as colour, so it survives greyscale. \`failed\` is the one status on this
      // page that needs an ACTION from the reader, so it is the only loud one.
      function statusLabel(p){
        var tone=p.status==='failed'?'pill-bad'
          :(p.status==='published'||p.status==='approved'?'pill-ok'
          :(p.status==='pending_review'||p.status==='scheduled'?'pill-warn':''));
        return '<span class="pill '+tone+'">'+esc(p.status)+'</span>';
      }
      // Retry is approver+ \u2014 the SAME gate /schedule and /publish use, because the effect
      // is the same: it re-arms autonomous publication to a real channel. Revealed by the
      // shared __canReview read, so there is exactly one role mechanism on this page. The
      // server is the real control; this only avoids offering a guaranteed 403.
      //
      // data-* + the delegated listener below, never an id spliced into an inline
      // onclick: an escaped id there passes through TWO decoders (HTML attribute parser,
      // then JS parser), so &#39; decodes back into a real quote and breaks out.
      function retryButton(p){
        if(!__canReview||p.status!=='failed') return '';
        return '<button type="button" class="btn btn-sm retryPub" data-post-id="'+esc(p.id)+'">\u21BB Retry publish</button>';
      }
      // Success puts the post back in \`scheduled\` (retryFailedPublish resets the attempt
      // budget and re-stamps scheduled_at), so a reload is what repaints the row honestly
      // \u2014 including its now-cleared error.
      //
      // 403 and 409 both carry the ACTUAL reason ("only a failed post can be retried \u2014
      // this one is published", "insufficient role"); showing a generic failure instead
      // would throw away the one sentence that tells the user what happened.
      // The try/catch deliberately wraps ONLY the request. Putting load() inside it too
      // would report "could not retry" for a retry that actually landed and merely hit a
      // hiccup refreshing the list \u2014 telling someone their fix failed when it worked is
      // worse than telling them nothing.
      async function retryPublish(id,btn){
        if(btn) btn.disabled=true;
        try{
          try{
            const r=await fetch('/api/studio/posts/'+encodeURIComponent(id)+'/retry-publish',{method:'POST'});
            const j=await r.json().catch(function(){return {};});
            if(!r.ok) alert(j.error||('could not retry this post ('+r.status+')'));
          }catch(e){ alert('could not reach the server to retry this post'); }
          await load();
        } finally { if(btn) btn.disabled=false; }
      }
      // --- Review rounds (comment thread) ------------------------------------
      // Threads are loaded LAZILY, on first open. Fetching one per post on every
      // studio load would be an N+1 against a list that is usually skimmed, not read.
      // Prototype-free maps: an unknown post id must resolve to nothing, not to
      // Object.prototype.constructor.
      var __threads=Object.create(null);
      var __threadOpen=Object.create(null);
      function threadHtml(postId){
        var rows=__threads[postId];
        // Same placeholder shape as every other list on the product, so 'still
        // loading' looks like one thing wherever the reader meets it.
        if(!rows) return skelHtml(2);
        var body=rows.map(function(c){
          var decision=(c.kind==='decision');
          // A decision is a different KIND of event from a remark, so it reads
          // differently: accented rule, the verdict in the label. Everything else
          // stays plain \u2014 this is a page a marketing manager reads daily.
          var who=c.author_email?esc(c.author_email):'the system';
          var mine=(!!c.author_email&&c.author_email===__meEmail);
          return '<div class="st-cmt'+(decision?' decision':'')+'">'
            +'<div class="pm-meta">'
              +(decision?'<b style="color:var(--accent-ink)">decision</b> \xB7 ':'')
              +who+' \xB7 '+esc(relTime(c.created_at))
              +((mine||__isAdmin)?' \xB7 <button type="button" class="btn btn-sm btn-quiet cmtDel" data-comment-id="'+esc(c.id)+'" data-post-id="'+esc(c.post_id)+'" style="color:var(--bad);padding:0 2px">delete</button>':'')
            +'</div>'
            +'<div style="white-space:pre-wrap;margin-top:3px;font-size:14px">'+esc(c.body)+'</div>'
            +'</div>';
        }).join('') || '<div class="pm-note">No comments yet \u2014 start the conversation.</div>';
        return body+(__canEdit
          ? '<div style="display:flex;gap:6px;margin-top:8px">'
            +'<input class="cmtInput" data-post-id="'+esc(postId)+'" placeholder="Add a comment\u2026" style="flex:1;margin:0">'
            +'<button type="button" class="btn btn-sm cmtSend" data-post-id="'+esc(postId)+'">Comment</button>'
            +'</div>'
          : '');
      }
      // Coarse on purpose: "2h ago" is what a reader of a thread needs, not a clock.
      function relTime(ms){
        var diff=Date.now()-(Number(ms)||0);
        if(diff<60000) return 'just now';
        var mins=Math.floor(diff/60000); if(mins<60) return mins+'m ago';
        var hrs=Math.floor(mins/60); if(hrs<24) return hrs+'h ago';
        return Math.floor(hrs/24)+'d ago';
      }
      function paintThread(postId){
        var box=document.getElementById('cmt_'+postId);
        if(box) box.innerHTML=threadHtml(postId);
      }
      async function loadThread(postId){
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments');
          if(!r.ok) return;
          const {comments}=await r.json();
          __threads[postId]=comments||[];
        }catch(e){ __threads[postId]=[]; }
        paintThread(postId);
      }
      async function sendComment(postId,input){
        var body=(input.value||'').trim();
        if(!body) return;
        input.disabled=true;
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments',
            {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({body:body})});
          if(!r.ok){alert((await r.json().catch(function(){return {};})).error||'error');return;}
          input.value='';
          await loadThread(postId);
        } finally { input.disabled=false; }
      }
      async function removeComment(commentId,postId){
        if(!confirm('Delete this comment?')) return;
        const r=await fetch('/api/studio/comments/'+encodeURIComponent(commentId),{method:'DELETE'});
        if(!r.ok){alert((await r.json().catch(function(){return {};})).error||'error');return;}
        await loadThread(postId);
      }
      // ONE delegated listener for the whole list, not inline onclick handlers with
      // ids spliced in. An inline handler puts the id through TWO decoders \u2014 the HTML
      // attribute parser runs before the JS parser, so an esc()'d quote (&#39;)
      // decodes back into a real quote and breaks out of the JS string literal. A
      // data-* attribute is a single context and dataset returns it already decoded.
      // (Same reasoning as the notifications bell.)
      document.getElementById('posts').addEventListener('click',function(ev){
        var t=ev.target; if(!t||!t.closest) return;
        var toggle=t.closest('.cmtToggle');
        if(toggle&&toggle.dataset.postId){
          var pid=toggle.dataset.postId;
          __threadOpen[pid]=!__threadOpen[pid];
          var box=document.getElementById('cmt_'+pid);
          if(box) box.style.display=__threadOpen[pid]?'block':'none';
          if(__threadOpen[pid]&&!__threads[pid]){ paintThread(pid); loadThread(pid); }
          return;
        }
        var send=t.closest('.cmtSend');
        if(send&&send.dataset.postId){
          var box2=document.getElementById('cmt_'+send.dataset.postId);
          var input=box2?box2.querySelector('.cmtInput'):null;
          if(input) sendComment(send.dataset.postId,input);
          return;
        }
        var del=t.closest('.cmtDel');
        if(del&&del.dataset.commentId){ removeComment(del.dataset.commentId,del.dataset.postId||''); return; }
        // Retry publish rides the SAME delegated listener, for the same reason: the id
        // travels in a data-* attribute and dataset hands it back already decoded.
        var rp=t.closest('.retryPub');
        if(rp&&rp.dataset.postId) retryPublish(rp.dataset.postId,rp);
      });
      // Enter sends, so a reply does not need a mouse.
      document.getElementById('posts').addEventListener('keydown',function(ev){
        if(ev.key!=='Enter') return;
        var t=ev.target; if(!t||!t.classList||!t.classList.contains('cmtInput')) return;
        ev.preventDefault();
        if(t.dataset.postId) sendComment(t.dataset.postId,t);
      });
      async function submitForReview(id){
        const r=await fetch('/api/studio/posts/'+id+'/submit',{method:'POST'});
        if(!r.ok){alert((await r.json().catch(function(){return {};})).error||'error');return;}
        await load(); }
      function filtered(){
        var st=document.getElementById('fltStatus').value;
        var pf=document.getElementById('fltPlatform').value;
        var q=(document.getElementById('fltSearch').value||'').toLowerCase();
        return __posts.filter(function(p){
          if(st!=='all' && p.status!==st) return false;
          if(pf!=='all' && p.platform!==pf) return false;
          if(q && String(p.body||'').toLowerCase().indexOf(q)===-1) return false;
          return true;
        });
      }
      function render(){
        var list=filtered();
        document.getElementById('bulkBar').style.display=__posts.length?'flex':'none';
        document.getElementById('selectAll').checked=false;
        // EVERY control on this row now carries its id in a data-* attribute read by
        // the one delegated listener below. An id spliced into an inline onclick passes
        // through TWO decoders (HTML attribute parser, then JS parser), so an escaped
        // quote decodes back into a real one \u2014 the trap that kept two pages on a
        // deliberately weaker escaper until this refactor.
        document.getElementById('posts').innerHTML=list.map(p=>
          // id= is what makes a notification's /app#post-<id> deep link land on the
          // right post. Escaped: it goes into a quoted attribute.
          '<article id="post-'+esc(p.id)+'" class="st-post">'
          +'<div class="st-post-hd">'
            +'<input type="checkbox" class="selbox" value="'+esc(p.id)+'" onchange="updateSel()" aria-label="select post">'
            +'<span class="pill">'+esc(p.platform)+'</span>'+statusLabel(p)
          +'</div>'+provenance(p)
          // The editor is clipped to ~3 lines too, and a writer editing a long post
          // was scrolling inside a 74px box. Same disclosure, same button, same
          // listener \u2014 but a textarea keeps its own scrollbar and its drag handle, so
          // the toggle moves its HEIGHT rather than masking the overflow away.
          +'<div class="pm-clamp">'
            +'<textarea data-clamp-body id="b_'+esc(p.id)+'">'+esc(p.body)+'</textarea>'
            +clampToggle('b_'+p.id,'Expand the editor','Collapse the editor')
          +'</div>'
          // Why it failed, or that it is mid-backoff. Exactly one of these can render
          // (they key off different statuses), and both are silent for a healthy post.
          +failureHtml(p)+backoffHtml(p)
          +(p.image_key?'<img src="/media/'+encodeURIComponent(p.image_key)+'" alt="Generated image for this post" style="max-width:100%;border-radius:var(--r-inner);margin:8px 0">':'')
          +'<div class="st-acts">'
          // Approve AND Reject are both review decisions the API gates at approver+.
          // Showing either to an editor would only hand them a 403.
          +(__canReview
            ? '<button type="button" class="btn btn-sm" data-act="approve" data-id="'+esc(p.id)+'">Approve</button>'
              +'<button type="button" class="btn btn-sm btn-danger" data-act="reject" data-id="'+esc(p.id)+'">Reject</button>'
            : '')
          // Only a draft or a rejected post can legally be submitted (the API
          // 409s on anything else), so the control appears only where it works.
          +(__canEdit && (p.status==='draft'||p.status==='rejected')
            ? '<button type="button" class="btn btn-sm" data-act="submit" data-id="'+esc(p.id)+'">Submit for review</button>'
            : '')
          // The way back out of the terminal state, for the person who just read the
          // error above and fixed its cause. Approver+, failed posts only.
          +retryButton(p)
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="vary3" data-id="'+esc(p.id)+'">Variations \xD73</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="vary1" data-id="'+esc(p.id)+'">Regenerate</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="repurpose" data-id="'+esc(p.id)+'">\u2194 Repurpose</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="publish" data-id="'+esc(p.id)+'">Publish now</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="image" data-id="'+esc(p.id)+'">Make image</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="scroll" data-id="'+esc(p.id)+'">Send to Scroll</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="syncscroll" data-id="'+esc(p.id)+'">\u21BA Sync Scroll sales</button>'
          // Review rounds. Collapsed by default so the list stays skimmable.
          +'<button type="button" class="btn btn-sm btn-quiet cmtToggle" data-post-id="'+esc(p.id)+'">Comments</button>'
          +'<span class="pm-spacer"></span>'
          +'<input type="datetime-local" id="sch_'+esc(p.id)+'" style="width:auto;margin:0">'
          +'<button type="button" class="btn btn-sm" data-act="schedule" data-id="'+esc(p.id)+'">Schedule</button>'
          +'<button type="button" class="btn btn-sm btn-danger" data-act="delete" data-id="'+esc(p.id)+'">Delete</button>'
          +'</div>'
          // Re-render keeps an already-open thread open (and its loaded rows), so a
          // reply does not collapse the conversation you are having.
          +'<div id="cmt_'+esc(p.id)+'" style="'+(__threadOpen[p.id]?'':'display:none')+'">'
            +(__threadOpen[p.id]?threadHtml(p.id):'')+'</div>'
          +'</article>').join('') || (!__postsLoaded
            // render() runs BEFORE load() answers (loadRole and loadMemberEmails both
            // call it), so without this gate the page claimed "Nothing made yet" to an
            // account full of posts, for as long as the fetch took. A skeleton says
            // "still loading"; only the gate can say "there is nothing".
            ? skelHtml(3)
            : (__posts.length
              ? '<div class="pm-empty"><strong>No posts match your filters</strong>Widen the status or platform filter, or clear the search.</div>'
              : '<div class="pm-empty"><strong>Nothing made yet</strong>Fill in a goal above and hit Generate \u2014 you will have a batch of on-brand drafts in seconds.</div>'));
        clampSync(document.getElementById('posts'));
        updateSel();
        focusHash();
      }
      // ONE delegated listener for every row action, so no id ever travels through an
      // inline handler. dataset hands the value back already decoded \u2014 a single context.
      var __ACTS={
        approve:function(id){ save(id,'approved'); },
        reject:function(id){ save(id,'rejected'); },
        submit:submitForReview,
        vary3:function(id){ variations(id,3); },
        vary1:function(id){ variations(id,1); },
        repurpose:repurposePost,
        publish:publishNow,
        image:makeImage,
        scroll:toScroll,
        syncscroll:syncScroll,
        schedule:scheduleAt,
        'delete':delPost
      };
      document.getElementById('posts').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-act]'):null;
        if(!b||!b.dataset.id) return;
        // Prototype-free lookup: an unknown action must resolve to nothing, never to
        // Object.prototype.constructor.
        var fn=Object.prototype.hasOwnProperty.call(__ACTS,b.dataset.act)?__ACTS[b.dataset.act]:null;
        if(fn) fn(b.dataset.id);
      });
      // Posts render AFTER the page loads, so the browser's native #hash scroll has
      // already given up by the time the target exists. Re-run it once rows are in.
      // Uses getElementById, not a CSS selector, so an id containing selector
      // metacharacters can never be interpreted as a query.
      var __hashDone=false;
      function focusHash(){
        if(__hashDone) return;
        var h=(location.hash||'').replace(/^#/,'');
        if(!h||h.indexOf('post-')!==0) return;
        var el=document.getElementById(h);
        if(!el) return;
        __hashDone=true;
        el.scrollIntoView({behavior:'smooth',block:'center'});
        el.style.outline='2px solid var(--accent)';
        el.style.borderRadius='var(--r-inner)';
      }
      function updateSel(){
        var boxes=Array.prototype.slice.call(document.querySelectorAll('.selbox'));
        var n=boxes.filter(function(b){return b.checked;}).length;
        document.getElementById('selCount').textContent=n?(n+' selected'):'';
      }
      function toggleAll(el){
        document.querySelectorAll('.selbox').forEach(function(b){ b.checked=el.checked; });
        updateSel();
      }
      function selectedIds(){
        return Array.prototype.slice.call(document.querySelectorAll('.selbox'))
          .filter(function(b){return b.checked;}).map(function(b){return b.value;});
      }
      async function bulk(action){
        var ids=selectedIds();
        if(!ids.length){alert('Select at least one post');return;}
        if(action==='delete' && !confirm('Delete '+ids.length+' post(s)? This cannot be undone.')) return;
        var r=await fetch('/api/studio/posts/bulk',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids,action})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        await load();
      }
      async function delPost(id){
        if(!confirm('Delete this post? This cannot be undone.')) return;
        var r=await fetch('/api/studio/posts/'+id,{method:'DELETE'});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        await load();
      }
      async function load(){ const r=await fetch('/api/studio/posts'); const {posts}=await r.json();
        __posts=posts||[]; __postsLoaded=true; render();
        var hint=document.getElementById('genHint'); if(hint) hint.style.display=__posts.length?'none':'inline';
        loadActivation(); }
      async function save(id,status){ const body=document.getElementById('b_'+id).value;
        await fetch('/api/studio/posts/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({body,status})});
        // An approve/reject writes a decision entry INTO the thread, so the cached
        // copy is now one entry stale. Drop it (and refetch if the reader has the
        // thread open) rather than showing a decision that silently isn't there.
        delete __threads[id];
        await load();
        if(__threadOpen[id]) await loadThread(id); }
      async function variations(id,count){
        const r=await fetch('/api/studio/posts/'+id+'/variations',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({count})});
        if(!r.ok){alert((await r.json()).error||'error');return;} await load(); }
      async function repurpose(){
        var source=(document.getElementById('rpSource').value||'').trim();
        if(!source){alert('Paste an idea or post to repurpose first');return;}
        var platforms=Array.prototype.slice.call(document.querySelectorAll('#rpPlatforms input:checked')).map(function(b){return b.value;});
        if(!platforms.length){alert('Pick at least one platform');return;}
        var btn=document.getElementById('rpBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Repurposing\u2026 (10-20s)';
        try{
          var r=await fetch('/api/studio/repurpose',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({source,platforms})});
          if(!r.ok){alert((await r.json()).error||'error');return;}
          document.getElementById('rpSource').value=''; await load();
        } finally { btn.disabled=false; btn.textContent=label; } }
      async function repurposePost(id){
        var input=window.prompt('Repurpose this post to which platforms? (comma-separated)','instagram,linkedin,x');
        if(!input) return;
        var platforms=input.split(',').map(function(s){return s.trim().toLowerCase();}).filter(Boolean);
        if(!platforms.length) return;
        var r=await fetch('/api/studio/repurpose',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({postId:id,platforms})});
        if(!r.ok){alert((await r.json()).error||'error');return;} await load(); }
      async function makeImage(id){
        const r=await fetch('/api/studio/posts/'+id+'/image',{method:'POST',headers:{'content-type':'application/json'}});
        if(!r.ok){alert((await r.json()).error||'error');return;} await load(); }
      async function publishNow(id){
        const r=await fetch('/api/studio/posts/'+id+'/publish',{method:'POST',headers:{'content-type':'application/json'}});
        if(!r.ok){alert((await r.json()).error||'error');return;} await load(); }
      async function toScroll(id){
        const r=await fetch('/api/studio/posts/'+id+'/to-scroll',{method:'POST',headers:{'content-type':'application/json'}});
        const j=await r.json().catch(function(){return {};});
        if(r.ok){ alert('Sent to Scroll (pending review)'); await load(); return; }
        alert(j.error||'Could not send to Scroll'); }
      async function syncScroll(id){
        const r=await fetch('/api/studio/posts/'+id+'/sync-scroll',{method:'POST',headers:{'content-type':'application/json'}});
        const j=await r.json().catch(function(){return {};});
        if(r.ok){ var rev=((Number(j.synced&&j.synced.revenue_cents)||0)/100).toFixed(2);
          alert('Synced: $'+rev+' revenue from Scroll \u2014 see the ROI board'); await load(); return; }
        alert(j.error||'Could not sync Scroll sales'); }
      async function scheduleAt(id){
        const val=document.getElementById('sch_'+id).value;
        if(!val){alert('pick a date & time');return;}
        const when=new Date(val).getTime();
        const r=await fetch('/api/studio/posts/'+id+'/schedule',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({when})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        await load(); }
      async function loadRecurring(){
        try{
          const r=await fetch('/api/recurring');
          if(!r.ok){ document.getElementById('recurringList').innerHTML='<p class="pm-note">Could not load your schedules \u2014 refresh to try again.</p>'; return; }
          const {jobs}=await r.json();
          document.getElementById('recurringList').innerHTML=(jobs||[]).map(function(j){
            var when=j.next_run_at?new Date(j.next_run_at).toLocaleString():'\u2014';
            var paused=!j.active;
            return '<div class="pm-item" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
              +'<span style="flex:1;min-width:200px">'
              +'<strong>'+esc(j.platform)+'</strong> \xB7 '+esc(j.goal)
              +' \xB7 <span class="muted">'+esc(String(j.count))+' every '+esc(j.cadence)+'</span>'
              +'<br><span class="pm-meta">'+(paused?'Paused':'Next run: '+esc(when))+'</span>'
              +'</span>'
              +'<button type="button" class="btn btn-sm" data-rec-act="'+(paused?'resume':'pause')+'" data-rec-id="'+esc(j.id)+'">'+(paused?'Resume':'Pause')+'</button>'
              +'<button type="button" class="btn btn-sm btn-danger" data-rec-act="del" data-rec-id="'+esc(j.id)+'">Delete</button>'
              +'</div>';
          }).join('') || '<div class="pm-empty"><strong>No recurring content yet</strong>Schedule one above and it will draft on its own.</div>';
        }catch(e){}
      }
      document.getElementById('recurringList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-rec-act]'):null;
        if(!b) return;
        if(b.dataset.recAct==='del') deleteRecurring(b.dataset.recId);
        else toggleRecurring(b.dataset.recId,b.dataset.recAct==='resume');
      });
      async function addRecurring(){
        var platform=document.getElementById('recPlatform').value;
        var goal=(document.getElementById('recGoal').value||'').trim();
        var count=Number(document.getElementById('recCount').value)||3;
        var cadence=document.getElementById('recCadence').value;
        if(!goal){alert('Add a goal first');return;}
        var r=await fetch('/api/recurring',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({platform,goal,count,cadence})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        document.getElementById('recGoal').value='';
        await loadRecurring();
      }
      async function toggleRecurring(id,active){
        var r=await fetch('/api/recurring/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({active:active})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        await loadRecurring();
      }
      async function deleteRecurring(id){
        if(!confirm('Delete this recurring schedule?')) return;
        var r=await fetch('/api/recurring/'+id,{method:'DELETE'});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        await loadRecurring();
      }
      // Deep link from the Content Strategy calendar: /app?goal=...&platform=...
      // Prefill (never auto-submit) so the user reviews then clicks Generate.
      function prefillGen(){
        try{
          var q=new URLSearchParams(location.search);
          var goal=q.get('goal'); var platform=q.get('platform');
          if(goal){ var gi=document.querySelector('#genCard [name=goal]'); if(gi) gi.value=goal; }
          if(platform){
            var ps=document.querySelector('#genCard [name=platform]');
            if(ps){ var opts=Array.prototype.slice.call(ps.options);
              if(opts.some(function(o){return o.value===platform;})) ps.value=platform; }
          }
          if(goal||platform){ var gc=document.getElementById('genCard'); if(gc) gc.scrollIntoView({behavior:'smooth'}); }
        }catch(e){}
      }
      // The toolbar's pending/unread badges are painted by the shared design module
      // (loadQueueCount / loadNotifCount), so they work on every page that renders the
      // toolbar rather than only here.
      loadBrands(); loadFacts(); prefillBrand(); loadApproval(); loadRole(); loadMemberEmails(); load(); loadActivation(); prefillGen(); loadRecurring();
    ` } })
] }), "AppShell");
var Dashboard = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "ROI Dashboard \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/dashboard" }), children: [
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      /* The bottom line is the screen: one figure \u2014 ROI \u2014 dominates, on a solid raised
         feature surface (no gradient), with a proportional bar that proves money-in beat
         money-out and a considered grid of supporting figures deferring to it. This is
         the screen that has to make a buyer believe the number. */
      .db-hero .db-lead{padding-right:clamp(0px,2vw,24px)}
      .db-hero .db-support{border-left:1px solid var(--hairline)}
      @media (max-width:720px){.db-hero .db-support{border-left:0;border-top:1px solid var(--hairline);padding-top:20px}}
      .db-support .pm-stats{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}
      .rrow{padding:14px 0;border-top:1px solid var(--hairline-2)}
      .rrow:first-child{border-top:0}
      .rrow .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;align-items:end;margin-top:8px}
      .rrow input{margin:2px 0}
    ` } }),
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Measurement",
      title: "What the marketing made",
      lede: "Money in, money out, per post and per channel. Everything here is a number you recorded or a number a channel reported \u2014 nothing is modelled."
    }
  ),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
    /* @__PURE__ */ jsxDEV("div", { id: "roiNudge", class: "pm-panel", style: "display:none", children: /* @__PURE__ */ jsxDEV("p", { style: "margin:0", children: "No results recorded yet \u2014 publish a post, then record how it did. That's how the system proves ROI." }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "pm-feature accent-top db-hero", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-feature-grid", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "db-lead", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-figure", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "lbl", children: "Return on spend" }),
          /* @__PURE__ */ jsxDEV("span", { class: "val", id: "k_roi", children: "\u2014" }),
          /* @__PURE__ */ jsxDEV("span", { class: "sub", id: "roiSub", children: "What every dollar of marketing spend brought back." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-bar", style: "margin-top:20px", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsxDEV("i", { class: "base", id: "barSpend", style: "width:0" }),
          /* @__PURE__ */ jsxDEV("i", { class: "gain", id: "barGain", style: "width:0" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-bar-key", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k-spend", children: [
            /* @__PURE__ */ jsxDEV("span", { class: "dot base" }),
            "Spend ",
            /* @__PURE__ */ jsxDEV("b", { id: "k_spend", children: "\u2014" })
          ] }),
          /* @__PURE__ */ jsxDEV("span", { class: "k-gain", children: [
            /* @__PURE__ */ jsxDEV("span", { class: "dot gain" }),
            "Revenue ",
            /* @__PURE__ */ jsxDEV("b", { id: "k_revenue", children: "\u2014" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "db-support", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-stats", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Profit" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "k_profit", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "ROAS" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "k_roas", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Interactions" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "k_interactions", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Engagement" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "k_engagement", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Published" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "k_published", children: "\u2014" })
        ] })
      ] }) })
    ] }) }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "Revenue vs spend over time", sub: "Every day in the last 30, money in against money out. The gold line is revenue; the dotted line is spend. Widening gold is widening profit \u2014 and it is drawn only from what you recorded.", children: /* @__PURE__ */ jsxDEV("div", { id: "trendBox", class: "pm-spark", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) }) }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "Per-post performance", sub: "Which posts actually made money. Sorted by revenue \u2014 the best is marked, and anything that lost money is called out.", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-scroll", children: /* @__PURE__ */ jsxDEV("table", { class: "pm-tbl", children: [
      /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { children: "Post" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Platform" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "Spend" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "Revenue" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "ROI %" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "ROAS" }),
        /* @__PURE__ */ jsxDEV("th", {})
      ] }) }),
      /* @__PURE__ */ jsxDEV("tbody", { id: "byPostBody", children: /* @__PURE__ */ jsxDEV(SkeletonRows, { cols: 7, rows: 3 }) })
    ] }) }) }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "By platform", sub: "Which channels return the most, in money.", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-scroll", children: /* @__PURE__ */ jsxDEV("table", { class: "pm-tbl", children: [
      /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { children: "Platform" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "Spend" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "Revenue" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "ROI %" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "ROAS" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("tbody", { id: "byPlatformBody", children: /* @__PURE__ */ jsxDEV(SkeletonRows, { cols: 5, rows: 3 }) })
    ] }) }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: [
        /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: [
          /* @__PURE__ */ jsxDEV("h2", { id: "audienceTitle", children: "Audience" }),
          /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Enter your follower counts to track growth. When you connect a platform, this fills in automatically." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", style: "min-width:150px", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Total followers" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "audTotal", children: "\u2014" })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { id: "audienceList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) }),
      /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:8px", children: [
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Platform" }),
          /* @__PURE__ */ jsxDEV("select", { id: "audPlatform", style: "width:auto;margin:0", children: [
            /* @__PURE__ */ jsxDEV("option", { value: "instagram", children: "instagram" }),
            /* @__PURE__ */ jsxDEV("option", { value: "linkedin", children: "linkedin" }),
            /* @__PURE__ */ jsxDEV("option", { value: "tiktok", children: "tiktok" }),
            /* @__PURE__ */ jsxDEV("option", { value: "facebook", children: "facebook" }),
            /* @__PURE__ */ jsxDEV("option", { value: "x", children: "x" }),
            /* @__PURE__ */ jsxDEV("option", { value: "threads", children: "threads" }),
            /* @__PURE__ */ jsxDEV("option", { value: "telegram", children: "telegram" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Followers" }),
          /* @__PURE__ */ jsxDEV("input", { type: "number", min: "0", id: "audFollowers", style: "margin:0" })
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", onclick: "recordFollowers()", children: "Save" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "Record results per post", sub: "Enter the numbers each post brought in. (Auto-pulled from platform insights later.)", children: /* @__PURE__ */ jsxDEV("div", { id: "postList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) }) })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      const money = c => '$'+(c/100).toFixed(2);
      const numOr0 = v => { const n=Number(v); return Number.isFinite(n)?n:0; };
      async function loadSummary(){
        const r=await fetch('/api/metrics/summary'); if(!r.ok) return; const s=await r.json();
        document.getElementById('k_revenue').textContent=money(s.revenue_cents);
        document.getElementById('k_spend').textContent=money(s.spend_cents);
        document.getElementById('k_profit').textContent=money(s.profit_cents);
        document.getElementById('k_roi').textContent=s.roi_pct==null?'\u2014':s.roi_pct.toFixed(2)+'%';
        document.getElementById('k_roas').textContent=s.roas==null?'\u2014':s.roas.toFixed(2)+'x';
        document.getElementById('k_interactions').textContent=((s.likes||0)+(s.comments||0)+(s.shares||0)).toLocaleString();
        document.getElementById('k_engagement').textContent=s.engagement_rate_pct==null?'\u2014':s.engagement_rate_pct.toFixed(2)+'%';
        // The proof, in form: how much of the revenue bar is spend (quiet ink) vs the
        // gain above it (the one accent). denom is the longer of the two, so an
        // over-spend shows the bar filled with spend and no gain \u2014 honest, not flattering.
        var rev=numOr0(s.revenue_cents), spd=numOr0(s.spend_cents);
        var denom=Math.max(rev,spd,1);
        var spendW=Math.max(0,Math.min(100,spd/denom*100));
        var gainW=rev>spd?Math.max(0,Math.min(100,(rev-spd)/denom*100)):0;
        document.getElementById('barSpend').style.width=spendW+'%';
        document.getElementById('barGain').style.width=gainW+'%';
        var sub=document.getElementById('roiSub');
        if(sub) sub.textContent=spd>0
          ? 'Measured on '+money(s.spend_cents)+' of tracked spend.'
          : 'What every dollar of marketing spend brought back.';
      }
      async function loadPosts(){
        // A placeholder that never resolves is its own kind of lie: replace it.
        const r=await fetch('/api/studio/posts');
        if(!r.ok){ document.getElementById('postList').innerHTML='<p class="pm-note">Could not load your posts \u2014 refresh to try again.</p>'; return; }
        const {posts}=await r.json();
        const published=posts.filter(p=>p.status==='published').length;
        document.getElementById('k_published').textContent=String(published);
        // Ids travel in data-*, read by the one delegated listener below \u2014 never
        // spliced into an inline onclick, where a value is decoded twice.
        document.getElementById('postList').innerHTML=posts.map(p=>
          '<div class="rrow">'
          +'<div class="pm-row" style="gap:8px"><span class="pill">'+esc(p.platform)+'</span>'
            +'<span class="pill">'+esc(p.status)+'</span></div>'
          +'<div style="margin-top:6px">'+esc((p.body||'').slice(0,120))+'</div>'
          +'<div class="grid">'
          +'<div><label>Impressions</label><input type="number" min="0" id="imp_'+esc(p.id)+'"></div>'
          +'<div><label>Clicks</label><input type="number" min="0" id="clk_'+esc(p.id)+'"></div>'
          +'<div><label>Spend $</label><input type="number" min="0" step="0.01" id="spd_'+esc(p.id)+'"></div>'
          +'<div><label>Revenue $</label><input type="number" min="0" step="0.01" id="rev_'+esc(p.id)+'"></div>'
          +'<div><label>Likes</label><input type="number" min="0" id="lik_'+esc(p.id)+'"></div>'
          +'<div><label>Comments</label><input type="number" min="0" id="cmt_'+esc(p.id)+'"></div>'
          +'<div><label>Shares</label><input type="number" min="0" id="shr_'+esc(p.id)+'"></div>'
          +'<div><button type="button" class="btn" data-record-id="'+esc(p.id)+'">Record</button></div>'
          +'</div></div>').join('')
          || '<div class="pm-empty"><strong>Nothing to measure yet</strong>Generate and publish something in the Studio, then record how it did.</div>';
      }
      document.getElementById('postList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-record-id]'):null;
        if(b) record(b.dataset.recordId);
      });
      async function record(id){
        const body={
          impressions:numOr0(document.getElementById('imp_'+id).value),
          clicks:numOr0(document.getElementById('clk_'+id).value),
          spend_cents:Math.round(numOr0(document.getElementById('spd_'+id).value)*100),
          revenue_cents:Math.round(numOr0(document.getElementById('rev_'+id).value)*100),
          likes:numOr0(document.getElementById('lik_'+id).value),
          comments:numOr0(document.getElementById('cmt_'+id).value),
          shares:numOr0(document.getElementById('shr_'+id).value),
        };
        const r=await fetch('/api/metrics/'+id,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        ['imp_','clk_','spd_','rev_','lik_','cmt_','shr_'].forEach(k=>document.getElementById(k+id).value='');
        await loadSummary();
      }
      // esc(): the shared FULL escaper. This page used to carry a '<'-only copy;
      // nothing here feeds it into an inline handler, so the upgrade is safe.
      var pct = v => v==null?'\u2014':v.toFixed(2)+'%';
      var roasFmt = v => v==null?'\u2014':v.toFixed(2)+'x';
      async function loadByPost(){
        const body=document.getElementById('byPostBody');
        const r=await fetch('/api/metrics/by-post');
        if(!r.ok){ body.innerHTML='<tr><td colspan="7" class="muted">Could not load per-post results.</td></tr>'; return; }
        const {posts}=await r.json();
        var nudge=document.getElementById('roiNudge'); if(nudge) nudge.style.display=posts.length?'none':'block';
        if(!posts.length){ body.innerHTML='<tr><td colspan="7" class="muted">No results recorded yet \u2014 publish a post, then record how it did. That\\'s how the system proves ROI.</td></tr>'; return; }
        body.innerHTML=posts.map((p,i)=>{
          const loss=p.revenue_cents<p.spend_cents;
          const cls=(i===0?'best':'')+(loss?' loss':'');
          return '<tr class="'+cls.trim()+'">'
            +'<td>'+esc(p.snippet)+(i===0?' <span class="pill pill-accent">best</span>':'')
              +(loss?' <span class="pill pill-bad">lost money</span>':'')+'</td>'
            +'<td><span class="pill">'+esc(p.platform)+'</span></td>'
            +'<td class="num">'+money(p.spend_cents)+'</td>'
            +'<td class="num">'+money(p.revenue_cents)+'</td>'
            +'<td class="num">'+pct(p.roi_pct)+'</td>'
            +'<td class="num">'+roasFmt(p.roas)+'</td>'
            +'<td><button type="button" class="btn btn-sm" data-more-id="'+esc(p.post_id)+'">Make more like this</button></td>'
          +'</tr>';
        }).join('');
      }
      document.getElementById('byPostBody').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-more-id]'):null;
        if(b) makeMore(b.dataset.moreId);
      });
      async function makeMore(id){
        const r=await fetch('/api/studio/posts/'+id+'/variations',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({count:3})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        if(confirm('3 new drafts created from your winner. Open Studio to review them?')) location.href='/app';
      }
      async function loadByPlatform(){
        const body=document.getElementById('byPlatformBody');
        const r=await fetch('/api/metrics/by-platform');
        if(!r.ok){ body.innerHTML='<tr><td colspan="5" class="muted">Could not load per-platform results.</td></tr>'; return; }
        const {platforms}=await r.json();
        if(!platforms.length){ body.innerHTML='<tr><td colspan="5" class="muted">No results recorded yet.</td></tr>'; return; }
        body.innerHTML=platforms.map(p=>
          '<tr><td><span class="pill">'+esc(p.key)+'</span></td>'
          +'<td class="num">'+money(p.spend_cents)+'</td>'
          +'<td class="num">'+money(p.revenue_cents)+'</td>'
          +'<td class="num">'+pct(p.roi_pct)+'</td>'
          +'<td class="num">'+roasFmt(p.roas)+'</td></tr>'
        ).join('');
      }
      // The trend, hand-drawn from the same series roi.ts buckets. sparkPath/sparkArea
      // and esc() are the shared helpers from src/ui/design.tsx. The SVG is built from
      // COMPUTED NUMBERS (path coordinates, the endpoint rect) \u2014 nothing user-controlled
      // reaches the markup through a path \u2014 and the only text nodes (money + day labels)
      // go through esc(). I plot revenue vs spend, not ROI, on purpose: revenue and spend
      // are always-defined raw money, whereas ROI is undefined on a no-spend day, so this
      // line never has to lie about a gap (the null a no-spend day carries).
      function dayShort(s){ return String(s==null?'':s).slice(5); }
      async function loadTrend(){
        var box=document.getElementById('trendBox');
        var r=await fetch('/api/metrics/trend?days=30');
        if(!r.ok){ box.innerHTML='<p class="pm-note">Could not load the trend \u2014 refresh to try again.</p>'; return; }
        var d=await r.json(); var series=(d&&d.series)||[];
        // A new account has a full window of empty days \u2014 a designed empty state, not a
        // flat line pinned to the axis (which would read as "we made nothing", a claim
        // the account never made).
        var hasData=series.some(function(p){ return numOr0(p.revenue_cents)>0||numOr0(p.spend_cents)>0; });
        if(!hasData){
          box.innerHTML='<div class="pm-empty"><strong>No trend yet</strong>Record results on your published posts and your revenue against spend draws here, day by day.</div>';
          return;
        }
        var n=series.length, last=series[n-1], i;
        var rev=series.map(function(p){ return numOr0(p.revenue_cents)/100; });
        var spd=series.map(function(p){ return numOr0(p.spend_cents)/100; });
        var max=0; for(i=0;i<n;i++){ if(rev[i]>max)max=rev[i]; if(spd[i]>max)max=spd[i]; } if(max<=0)max=1;
        var W=720, H=160, padTop=14, plotH=H-padTop-28;
        var opts={min:0,max:max};
        var revLine=sparkPath(rev,W,plotH,opts), revArea=sparkArea(rev,W,plotH,opts), spendLine=sparkPath(spd,W,plotH,opts);
        var grid=''; [0,0.5,1].forEach(function(f){ var y=(plotH*f).toFixed(2);
          grid+='<line class="'+(f===1?'axis':'grid')+'" x1="0" y1="'+y+'" x2="'+W+'" y2="'+y+'"/>'; });
        // the ONE emphasised point \u2014 the latest revenue \u2014 a small gold rounded-rect
        // (a squircle; the house rule bans circles), sitting at the right edge.
        var ex=W, ey=padTop+plotH-(rev[n-1]/max)*plotH;
        var g='<g transform="translate(0,'+padTop+')">'+grid
          +'<path class="rev-area" d="'+revArea+'"></path>'
          +'<path class="spend-line" d="'+spendLine+'"></path>'
          +'<path class="rev-line" d="'+revLine+'"></path></g>';
        var svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Revenue against spend over the last '+n+' days">'
          +g
          +'<rect class="tip" x="'+(ex-3.5).toFixed(2)+'" y="'+(ey-3.5).toFixed(2)+'" width="7" height="7" rx="2.5"></rect>'
          +'<text class="tick" x="2" y="'+(padTop-4)+'">'+esc(money(max*100))+'</text>'
          +'<text class="tick" x="0" y="'+(H-8)+'">'+esc(dayShort(series[0].day))+'</text>'
          +'<text class="tick" x="'+W+'" y="'+(H-8)+'" text-anchor="end">'+esc(dayShort(last.day))+'</text>'
          +'</svg>';
        var key='<div class="pm-spark-key">'
          +'<span class="k-rev"><span class="dot rev"></span>Revenue <b>'+money(numOr0(last.revenue_cents))+'</b></span>'
          +'<span class="k-spend"><span class="dot spend"></span>Spend <b>'+money(numOr0(last.spend_cents))+'</b></span>'
          +'<span class="pm-spacer"></span>'
          +'<span>'+esc(series[0].day)+' \u2192 '+esc(last.day)+'</span></div>';
        box.innerHTML=svg+key;
      }
      const _record=record;
      record=async function(id){ await _record(id); await loadByPost(); await loadByPlatform(); await loadTrend(); };
      var fmtN = n => Number(n||0).toLocaleString('en-US');
      async function loadAudienceBrand(){
        try{ const r=await fetch('/api/brand'); if(!r.ok) return; const {brand}=await r.json();
          if(brand&&brand.name) document.getElementById('audienceTitle').textContent='Audience \u2014 '+brand.name; }catch(e){}
      }
      async function loadAudience(){
        const list=document.getElementById('audienceList');
        const r=await fetch('/api/metrics/audience');
        if(!r.ok){ list.innerHTML='<p class="pm-note">Could not load audience numbers \u2014 refresh to try again.</p>'; return; }
        const {platforms,total}=await r.json();
        document.getElementById('audTotal').textContent=fmtN(total);
        if(!platforms||!platforms.length){
          list.innerHTML='<div class="pm-empty"><strong>No audience data yet</strong>Record your follower counts to start tracking growth.</div>';
          return;
        }
        // Direction is carried by the ARROW as well as the colour, so the trend still
        // reads in greyscale.
        list.innerHTML=platforms.map(function(p){
          var chg;
          if(p.change==null){ chg='<span class="muted">\u2014</span>'; }
          else if(p.change>0){ chg='<span style="color:var(--ok)">\u25B2 +'+fmtN(p.change)+' since last</span>'; }
          else if(p.change<0){ chg='<span style="color:var(--bad)">\u25BC '+fmtN(p.change)+' since last</span>'; }
          else { chg='<span class="muted">no change since last</span>'; }
          return '<div class="pm-item" style="display:flex;gap:12px;align-items:baseline;flex-wrap:wrap">'
            +'<span class="pill" style="min-width:86px">'+esc(p.platform)+'</span>'
            +'<strong style="min-width:78px;font-variant-numeric:tabular-nums">'+fmtN(p.followers)+'</strong>'
            +'<small>'+chg+'</small></div>';
        }).join('');
      }
      async function recordFollowers(){
        var platform=document.getElementById('audPlatform').value;
        var followers=numOr0(document.getElementById('audFollowers').value);
        var r=await fetch('/api/metrics/audience',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({platform,followers})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        document.getElementById('audFollowers').value='';
        await loadAudience();
      }
      loadSummary(); loadPosts(); loadByPost(); loadByPlatform(); loadTrend(); loadAudienceBrand(); loadAudience();
    ` } })
] }), "Dashboard");
var Calendar = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Content Calendar \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/calendar" }), children: [
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      .legend-dot{display:inline-block;width:10px;height:10px;border-radius:4px}
      .cal-legend{display:flex;gap:16px;align-items:center;font-size:12.5px;color:var(--ink-3);flex-wrap:wrap}
      .cal-legend span span{margin-right:6px}
      .cal-dow{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;margin-bottom:8px}
      .cal-dow div{font-size:10.5px;font-weight:640;color:var(--ink-3);text-transform:uppercase;
        letter-spacing:.075em;text-align:center}
      .cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}
      .cal-cell{background:var(--glass-2);border-radius:var(--r-inner);padding:8px;min-height:98px;
        display:flex;flex-direction:column;gap:5px;box-shadow:inset 0 0 0 1px var(--hairline-2)}
      .cal-cell.blank{background:transparent;box-shadow:none}
      .cal-cell.today{box-shadow:inset 0 0 0 2px var(--accent)}
      .cal-daynum{font-size:11px;font-weight:640;color:var(--ink-3);font-variant-numeric:tabular-nums}
      .cal-chip{border-radius:var(--r-chip);padding:4px 7px;font-size:11px;line-height:1.25;color:#fff;
        overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.22)}
      .cal-chip .cp{font-weight:660;text-transform:capitalize}
      .cal-chip.scheduled{background:#E0A03C}
      .cal-chip.published{background:#2E9E5B}
      .cal-chip.failed{background:#C05A2A}
      .cal-chip.retrying{outline:2px dashed #C05A2A;outline-offset:-2px}
      .cal-chip-link{text-decoration:none;display:block}
      .cal-month{margin:0;min-width:186px;text-align:center;font-variant-numeric:tabular-nums}
    ` } }),
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Calendar",
      title: "What goes out, and when",
      lede: "Every scheduled and published post on one month grid. A post the publisher gave up on is marked, and links straight to the fix."
    }
  ),
  /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", style: "align-items:center", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:8px", children: [
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", id: "prevMonth", "aria-label": "Previous month", children: "\u2039" }),
        /* @__PURE__ */ jsxDEV("h2", { id: "monthLabel", class: "cal-month", children: "\u2014" }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", id: "nextMonth", "aria-label": "Next month", children: "\u203A" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "cal-legend", children: [
        /* @__PURE__ */ jsxDEV("span", { children: [
          /* @__PURE__ */ jsxDEV("span", { class: "legend-dot", style: "background:#E0A03C" }),
          "scheduled"
        ] }),
        /* @__PURE__ */ jsxDEV("span", { children: [
          /* @__PURE__ */ jsxDEV("span", { class: "legend-dot", style: "background:#2E9E5B" }),
          "published"
        ] }),
        /* @__PURE__ */ jsxDEV("span", { children: [
          /* @__PURE__ */ jsxDEV("span", { class: "legend-dot", style: "background:#C05A2A" }),
          "failed"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "cal-dow", children: [
      /* @__PURE__ */ jsxDEV("div", { children: "Sun" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Mon" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Tue" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Wed" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Thu" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Fri" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Sat" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "calGrid", class: "cal-grid" }),
    /* @__PURE__ */ jsxDEV("p", { id: "calEmpty", class: "pm-note", style: "display:none", children: [
      "Nothing scheduled this month. ",
      /* @__PURE__ */ jsxDEV("a", { href: "/app", children: "Go to Studio" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc() is the shared FULL escaper (& < > " ') from the design module, injected
      // once in <head>. It has to be the full one here: \`it.snippet\` goes into a
      // title="" ATTRIBUTE below, and in an attribute it is a bare QUOTE, not a tag,
      // that breaks out. A body of \`" onmouseover="alert(1)\` rendered as
      // <div ... title="" onmouseover="alert(1)"> \u2014 a real handler on a real element.
      // Post bodies are user-written AND model-generated, so quotes are the norm.
      //
      // Escaping ' is safe here because nothing on this page splices esc() output into
      // an inline onclick/JS string (the two handlers are assigned in JS, not written
      // into markup), which is the condition every page now satisfies.
      // One chip. Extracted from render()'s map so its behaviour can be asserted directly.
      //
      // A post the publisher GAVE UP on keeps its scheduled_at, so the endpoint still
      // returns it and it still lands on this grid \u2014 and it used to paint as a healthy
      // amber "scheduled" chip. That is the same invisibility that let the original
      // publish outage run, just on a different surface, so \`failed\` gets its own colour,
      // its own marker, and a way to the fix.
      //
      // The chip is 11px: it says WHICH state, not WHY. The error text, the attempt
      // budget and the Retry button all live on the studio row, which is why a failed
      // chip is a link to it rather than an attempt to explain itself here.
      function chipHtml(it){
        var st = it.status==='published' ? 'published'
               : (it.status==='failed' ? 'failed' : 'scheduled');
        var n = Number(it.publish_attempts)||0;
        // Still \`scheduled\`, but it has already failed at least once \u2014 mid-backoff.
        // Without a marker it is indistinguishable from a post publishing normally,
        // which is exactly the confusion that made the original bug invisible. A failed
        // post never gets this: it has stopped trying.
        var retrying = st==='scheduled' && n>0;
        var mark = st==='failed' ? '\u26A0 ' : (retrying ? '\u21BB ' : '');
        var title = st==='failed'
          ? 'Publishing failed \u2014 open in Studio to see why and retry: '+it.snippet
          : (retrying
              ? 'Retrying \u2014 '+n+(n===1?' attempt has':' attempts have')+' failed so far: '+it.snippet
              : it.snippet);
        var chip = '<div class="cal-chip '+st+(retrying?' retrying':'')+'" title="'+esc(title)+'">'
          +'<span class="cp">'+mark+esc(it.platform)+'</span> '+esc(it.snippet)+'</div>';
        return st==='failed'
          ? '<a class="cal-chip-link" href="/app#post-'+esc(it.id)+'">'+chip+'</a>'
          : chip;
      }
      var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
      var view=new Date(); view.setDate(1);
      var itemsByDay={};
      function render(){
        var y=view.getFullYear(), m=view.getMonth();
        document.getElementById('monthLabel').textContent=MONTHS[m]+' '+y;
        var firstDow=new Date(y,m,1).getDay();
        var daysIn=new Date(y,m+1,0).getDate();
        var today=new Date();
        var grid=document.getElementById('calGrid');
        var html='';
        for(var b=0;b<firstDow;b++) html+='<div class="cal-cell blank"></div>';
        var monthCount=0;
        for(var d=1;d<=daysIn;d++){
          var key=new Date(y,m,d).toDateString();
          var dayItems=itemsByDay[key]||[];
          monthCount+=dayItems.length;
          var isToday=(today.getFullYear()===y&&today.getMonth()===m&&today.getDate()===d);
          html+='<div class="cal-cell'+(isToday?' today':'')+'">'
            +'<span class="cal-daynum">'+d+'</span>'
            +dayItems.map(chipHtml).join('')
            +'</div>';
        }
        grid.innerHTML=html;
        document.getElementById('calEmpty').style.display=monthCount?'none':'block';
      }
      async function loadItems(){
        try{
          var r=await fetch('/api/studio/calendar');
          if(!r.ok) return;
          var data=await r.json();
          itemsByDay={};
          (data.items||[]).forEach(function(it){
            if(it.when==null) return;
            var key=new Date(it.when).toDateString();
            (itemsByDay[key]=itemsByDay[key]||[]).push(it);
          });
        }catch(e){}
        render();
      }
      document.getElementById('prevMonth').onclick=function(){ view.setMonth(view.getMonth()-1); render(); };
      document.getElementById('nextMonth').onclick=function(){ view.setMonth(view.getMonth()+1); render(); };
      render(); loadItems();
    ` } })
] }), "Calendar");
var Team = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Team \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/team" }), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Team",
      title: "Who can do what",
      lede: "Everyone with access to this account, and the role that decides what the API will let them do."
    }
  ),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
    /* @__PURE__ */ jsxDEV(Panel, { title: "Members", sub: "viewer = read only \xB7 editor = create & edit \xB7 approver = approve & publish \xB7 admin = manage team", children: /* @__PURE__ */ jsxDEV("div", { id: "members", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) }) }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "Invite a teammate", sub: "Create an invite link and send it to your teammate.", children: [
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return invite(this)", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px", children: [
        /* @__PURE__ */ jsxDEV("div", { style: "flex:2;min-width:200px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Email" }),
          /* @__PURE__ */ jsxDEV("input", { type: "email", name: "email", required: true, style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { style: "min-width:140px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Role" }),
          /* @__PURE__ */ jsxDEV("select", { name: "role", style: "margin:2px 0", children: [
            /* @__PURE__ */ jsxDEV("option", { value: "viewer", children: "viewer" }),
            /* @__PURE__ */ jsxDEV("option", { value: "editor", children: "editor" }),
            /* @__PURE__ */ jsxDEV("option", { value: "approver", children: "approver" }),
            /* @__PURE__ */ jsxDEV("option", { value: "admin", children: "admin" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-solid", id: "inviteBtn", children: "Create invite" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("div", { id: "inviteResult", style: "display:none", children: [
        /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
        /* @__PURE__ */ jsxDEV("label", { children: "Invite link" }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:8px", children: [
          /* @__PURE__ */ jsxDEV("input", { id: "inviteLink", readonly: true, class: "mono", style: "flex:1;min-width:200px;margin:0" }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", onclick: "copyInvite()", children: "Copy" })
        ] }),
        /* @__PURE__ */ jsxDEV("p", { class: "pm-note", children: "Send this link to your teammate \u2014 it works once, expires in 7 days." })
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper. No value is spliced into an inline handler
      // any more (see the delegated listener below), so the upgrade is safe.
      var ROLES=['viewer','editor','approver','admin'];
      async function loadMembers(){
        const r=await fetch('/api/team');
        if(!r.ok){ document.getElementById('members').innerHTML='<p class="pm-note">Could not load the team \u2014 refresh to try again.</p>'; return; }
        const {members}=await r.json();
        document.getElementById('members').innerHTML=(members||[]).map(function(m){
          var isOwner=m.role==='owner';
          var roleCell=isOwner
            ? '<span class="pill pill-accent">owner</span>'
            : '<select class="mRole" data-member-id="'+esc(m.id)+'" style="width:auto;margin:0">'
              + ROLES.map(function(rl){return '<option value="'+rl+'"'+(m.role===rl?' selected':'')+'>'+rl+'</option>';}).join('')
              + '</select>';
          var removeBtn=isOwner?'':'<button type="button" class="btn btn-sm btn-danger mRemove" data-member-id="'+esc(m.id)+'">Remove</button>';
          return '<div class="pm-item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px;font-weight:560">'+esc(m.email)+'</span>'
            +roleCell+removeBtn+'</div>';
        }).join('') || '<div class="pm-empty"><strong>No members yet</strong>Invite someone below.</div>';
      }
      // data-* + delegation rather than ids inside inline handlers \u2014 one decoding
      // context, and the same pattern every other page here uses.
      var __memberBox=document.getElementById('members');
      __memberBox.addEventListener('change',function(ev){
        var s=ev.target&&ev.target.closest?ev.target.closest('.mRole'):null;
        if(s) changeRole(s.dataset.memberId,s.value);
      });
      __memberBox.addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.mRemove'):null;
        if(b) removeMember(b.dataset.memberId);
      });
      async function changeRole(id,role){
        const r=await fetch('/api/team/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({role})});
        if(!r.ok){alert((await r.json()).error||'error');}
        await loadMembers();
      }
      async function removeMember(id){
        if(!confirm('Remove this member?')) return;
        const r=await fetch('/api/team/'+id,{method:'DELETE'});
        if(!r.ok){alert((await r.json()).error||'error');}
        await loadMembers();
      }
      async function invite(f){ event.preventDefault();
        const btn=document.getElementById('inviteBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Creating\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/team/invite',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(!r.ok){alert(j.error||'error');return false;}
          const full=location.origin+j.inviteUrl;
          document.getElementById('inviteLink').value=full;
          document.getElementById('inviteResult').style.display='block';
          f.reset();
          await loadMembers();
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      function copyInvite(){
        const el=document.getElementById('inviteLink'); el.select();
        if(navigator.clipboard){ navigator.clipboard.writeText(el.value); } else { document.execCommand('copy'); }
      }
      loadMembers();
    ` } })
] }), "Team");
var Settings = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Settings \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/settings" }), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Settings",
      title: "How this account behaves",
      lede: "Sign-in, plan, approval policy, branding and connected channels. Admin-only controls stay hidden until the API says you are one.",
      children: /* @__PURE__ */ jsxDEV(SecNav, { items: [
        { href: "#s-account", label: "Account" },
        { href: "#s-approvals", label: "Approvals" },
        { href: "#s-notifications", label: "Notifications" },
        { href: "#s-channels", label: "Channels" },
        { href: "#s-brands", label: "Brands" },
        { href: "#s-billing", label: "Plan & billing" },
        { href: "#s-clients", label: "Client-facing" },
        { href: "#s-danger", label: "Danger zone", danger: true }
      ] })
    }
  ),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-account", title: "Account & sign-in", sub: "Who you are on this account, and the password you get in with.", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Account" }),
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Your account and sign-in." }),
      /* @__PURE__ */ jsxDEV("div", { id: "acctInfo", class: "pm-stats", style: "margin-top:14px", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Account" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "a_name", style: "font-size:17px", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Email" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "a_email", style: "font-size:17px", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Your role" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "a_role", style: "font-size:17px", children: "\u2014" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Change password" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Enter your current password, then a new one (at least 6 characters)." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return changePw(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Current password" }),
        /* @__PURE__ */ jsxDEV("input", { type: "password", name: "oldPassword", required: true }),
        /* @__PURE__ */ jsxDEV("label", { children: "New password" }),
        /* @__PURE__ */ jsxDEV("input", { type: "password", name: "newPassword", required: true, minlength: 6 }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", id: "pwBtn", children: "Update password" })
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-approvals", title: "Approval policy & autonomy", sub: "What has to be signed off before it goes out, and how much money can move without a second pair of eyes. Admins and owners only.", children: [
    /* @__PURE__ */ jsxDEV("div", { id: "approvalCard", class: "card", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Approval policy" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Who has to sign off before a post can go out." }),
      /* @__PURE__ */ jsxDEV("label", { style: "font-size:13px;color:var(--ink-3)", children: "Approvals required" }),
      /* @__PURE__ */ jsxDEV("select", { id: "s_approvalsRequired", onchange: "saveApprovalPolicy()", style: "width:auto;margin:0 0 12px", children: [
        /* @__PURE__ */ jsxDEV("option", { value: "1", children: "1 \u2014 one approver signs off" }),
        /* @__PURE__ */ jsxDEV("option", { value: "2", children: "2 \u2014 two different people must sign off" })
      ] }),
      /* @__PURE__ */ jsxDEV("label", { style: "display:flex;align-items:center;gap:10px;font-weight:600;margin:0", children: [
        /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "s_allowSelfApprove", onchange: "saveApprovalPolicy()", style: "width:auto;margin:0" }),
        "Let people approve their own posts"
      ] }),
      /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:6px 0 0", children: "Turn this off and whoever submitted a post cannot be the one who approves it. Rejecting your own post is always allowed." }),
      /* @__PURE__ */ jsxDEV("p", { id: "s_policyMsg", style: "font-size:12px;color:var(--accent-ink);margin:8px 0 0" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "budgetCard", class: "card", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Budget approval" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Campaign budgets above this amount need sign-off before they take effect. Until then the campaign keeps its current budget \u2014 the requested amount is never spent against." }),
      /* @__PURE__ */ jsxDEV("label", { style: "font-size:13px;color:var(--ink-3)", children: "Require approval above" }),
      /* @__PURE__ */ jsxDEV("div", { style: "display:flex;gap:8px;align-items:center;flex-wrap:wrap", children: [
        /* @__PURE__ */ jsxDEV("span", { style: "font-size:18px;color:var(--ink-3)", children: "$" }),
        /* @__PURE__ */ jsxDEV(
          "input",
          {
            id: "s_budgetThreshold",
            type: "number",
            min: "0",
            step: "0.01",
            placeholder: "0.00",
            onchange: "saveBudgetThreshold()",
            style: "max-width:180px;margin:0"
          }
        )
      ] }),
      /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:6px 0 0", children: [
        "Leave at ",
        /* @__PURE__ */ jsxDEV("strong", { children: "0" }),
        " to let anyone with edit access set any budget \u2014 this is the default and matches how the product has always behaved. Decreases never need approval."
      ] }),
      /* @__PURE__ */ jsxDEV("p", { id: "s_budgetMsg", style: "font-size:12px;color:var(--accent-ink);margin:8px 0 0" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-notifications", title: "Notifications", sub: "Yours alone. Nobody else on the account can change these for you.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Notifications" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "These settings are yours alone \u2014 nobody else can change them for you." }),
    /* @__PURE__ */ jsxDEV("label", { style: "display:flex;align-items:center;gap:10px;font-weight:600;margin:0", children: [
      /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "n_approvalDigest", onchange: "saveNotifyPrefs()", style: "width:auto;margin:0" }),
      "Email me a daily summary when posts are waiting for my review"
    ] }),
    /* @__PURE__ */ jsxDEV("p", { id: "n_prefMsg", style: "font-size:12px;color:var(--accent-ink);margin:8px 0 0" })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-clients", title: "What your clients see", sub: "The read-only link you hand a client, and the brand it wears. Admins and owners only.", children: [
    /* @__PURE__ */ jsxDEV("div", { id: "dashShareCard", class: "card", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Client dashboard" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Share a live, read-only link to your results \u2014 ROI, followers, per-platform, and top posts. Anyone with this link sees your live numbers, read-only. No login needed." }),
      /* @__PURE__ */ jsxDEV("div", { id: "dashNoLink", children: /* @__PURE__ */ jsxDEV("button", { type: "button", id: "dashShareBtn", onclick: "createDashLink(this)", children: "Share a live link" }) }),
      /* @__PURE__ */ jsxDEV("div", { id: "dashHasLink", style: "display:none", children: [
        /* @__PURE__ */ jsxDEV("label", { style: "font-size:13px;color:var(--ink-3)", children: "Live link" }),
        /* @__PURE__ */ jsxDEV("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center", children: [
          /* @__PURE__ */ jsxDEV("input", { id: "dashUrl", readonly: true, onclick: "this.select()", style: "flex:1;min-width:240px;font-family:monospace;font-size:13px" }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", onclick: "copyDashLink()", children: "Copy" }),
          /* @__PURE__ */ jsxDEV("a", { id: "dashOpen", href: "#", target: "_blank", rel: "noopener", children: /* @__PURE__ */ jsxDEV("button", { type: "button", children: "Open" }) }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", onclick: "revokeDashLink()", style: "background:var(--bad)", children: "Revoke" })
        ] }),
        /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:8px 0 0", children: "Revoking disables the link immediately." })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "wlCard", class: "card", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "White-label (your brand)" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Your clients will see this brand on shared dashboards & reports instead of PUSH. Leave the name blank to keep the default PUSH branding." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return saveWhiteLabel(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Brand name" }),
        /* @__PURE__ */ jsxDEV("input", { name: "brand_name", id: "wl_name", maxlength: 60, placeholder: "e.g. Acme Agency" }),
        /* @__PURE__ */ jsxDEV("label", { children: "Accent color" }),
        /* @__PURE__ */ jsxDEV("div", { style: "display:flex;gap:8px;align-items:center;flex-wrap:wrap", children: [
          /* @__PURE__ */ jsxDEV("input", { type: "color", id: "wl_accent_picker", value: "var(--ink)", onchange: "document.getElementById('wl_accent').value=this.value", style: "width:52px;height:38px;padding:2px" }),
          /* @__PURE__ */ jsxDEV("input", { name: "accent", id: "wl_accent", placeholder: "var(--ink)", style: "max-width:140px;font-family:monospace", oninput: "if(/^#[0-9a-fA-F]{6}$/.test(this.value)) document.getElementById('wl_accent_picker').value=this.value" })
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", id: "wlBtn", style: "margin-top:12px", children: "Save branding" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { style: "border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px", children: [
        /* @__PURE__ */ jsxDEV("h3", { style: "margin:0 0 4px", children: "Logo" }),
        /* @__PURE__ */ jsxDEV("p", { style: "margin:0 0 10px;font-size:13px;color:var(--ink-3)", children: "Shown on your clients' shared pages. Image up to 1MB." }),
        /* @__PURE__ */ jsxDEV("div", { id: "wl_logo_current", style: "display:none;margin-bottom:10px", children: [
          /* @__PURE__ */ jsxDEV("img", { id: "wl_logo_img", alt: "Current logo", style: "max-height:44px;max-width:200px;background:#f4f2ee;border-radius:8px;padding:4px" }),
          " ",
          /* @__PURE__ */ jsxDEV("button", { type: "button", onclick: "removeWlLogo()", style: "background:var(--bad);vertical-align:middle", children: "Remove" })
        ] }),
        /* @__PURE__ */ jsxDEV("form", { onsubmit: "return uploadWlLogo(this)", children: [
          /* @__PURE__ */ jsxDEV("input", { type: "file", name: "logo", accept: "image/*", required: true }),
          /* @__PURE__ */ jsxDEV("button", { type: "submit", id: "wlLogoBtn", children: "Upload logo" })
        ] })
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-channels", title: "Connected channels", sub: "Where this account can actually publish. Until something is connected, publishing writes a placeholder instead of a post.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Connected channels" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Connect a channel to publish for real. Once connected, publishing a Telegram post sends it for real. Other platforms are coming (they need each platform's API approval)." }),
    /* @__PURE__ */ jsxDEV("div", { id: "connList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) }),
    /* @__PURE__ */ jsxDEV("div", { style: "border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px", children: [
      /* @__PURE__ */ jsxDEV("h3", { style: "margin:0 0 4px", children: "Connect Telegram" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin:0 0 10px;font-size:13px;color:var(--ink-3)", children: "Create a bot with @BotFather, add it to your channel as admin, and use the channel @username or numeric chat id." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return connectTelegram(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Bot token" }),
        /* @__PURE__ */ jsxDEV("input", { name: "botToken", required: true, placeholder: "123456:ABC-DEF..." }),
        /* @__PURE__ */ jsxDEV("label", { children: "Channel / chat id" }),
        /* @__PURE__ */ jsxDEV("input", { name: "chatId", required: true, placeholder: "@mychannel or -1001234567890" }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", id: "tgBtn", children: "Connect" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { style: "border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px", children: [
      /* @__PURE__ */ jsxDEV("h3", { style: "margin:0 0 4px", children: "Connect Scroll" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin:0 0 10px;font-size:13px;color:var(--ink-3)", children: "Push promos into your Scroll shopping feed (pending review). Needs a video generator to be configured before it can auto-post." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return connectScroll(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Ingest URL" }),
        /* @__PURE__ */ jsxDEV("input", { name: "ingestUrl", required: true, placeholder: "https://scroll-feed.example.com/api/ingest" }),
        /* @__PURE__ */ jsxDEV("label", { children: "Ingest key" }),
        /* @__PURE__ */ jsxDEV("input", { name: "ingestKey", required: true, placeholder: "your Scroll ingest key" }),
        /* @__PURE__ */ jsxDEV("label", { children: "Merchant handle (optional)" }),
        /* @__PURE__ */ jsxDEV("input", { name: "merchantHandle", placeholder: "@yourbrand" }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", id: "scrBtn", children: "Connect" })
      ] })
    ] })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-brands", title: "Brands", sub: "Every brand this account runs, and the sample data you can explore the product with.", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Your brands" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Deleting a brand also removes its posts and their recorded results. This cannot be undone." }),
      /* @__PURE__ */ jsxDEV("div", { id: "brandList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "demoCard", class: "card", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Explore with demo data" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Adds a sample brand + posts + results so you can explore the product. Great for a quick tour or a demo." }),
      /* @__PURE__ */ jsxDEV("button", { type: "button", id: "demoBtn", onclick: "seedDemo(this)", children: "Load demo data" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-billing", title: "Plan & billing", sub: "What you are on, what you have used this month, and what the next tier lifts.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Plan & billing" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Your subscription and monthly usage." }),
    /* @__PURE__ */ jsxDEV("div", { id: "billingBanner" }),
    /* @__PURE__ */ jsxDEV("div", { id: "billingBox", style: "display:grid;gap:14px", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("span", { style: "color:var(--ink-3)", children: "Current plan:" }),
        " ",
        /* @__PURE__ */ jsxDEV("strong", { id: "b_plan", children: "\u2014" }),
        " ",
        /* @__PURE__ */ jsxDEV("span", { id: "b_status", class: "pill", style: "display:none" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { id: "usageMeters", class: "pm-usage", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "billingActions", class: "pm-row", style: "margin-top:14px", children: [
      /* @__PURE__ */ jsxDEV("button", { type: "button", id: "manageBtn", onclick: "openPortal()", style: "display:none", children: "Manage subscription" }),
      /* @__PURE__ */ jsxDEV("span", { id: "billingNote", class: "pm-note", style: "display:none", children: "Billing isn't enabled on this workspace yet." })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "upgradeWrap", style: "display:none;margin-top:4px", children: [
      /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
      /* @__PURE__ */ jsxDEV("h3", { style: "margin:0 0 4px", children: "Upgrade" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin:0 0 10px;font-size:13px;color:var(--ink-3)", children: "Move to a higher tier \u2014 you'll go to secure checkout." }),
      /* @__PURE__ */ jsxDEV("div", { id: "planCards", style: "display:grid;gap:10px", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) })
    ] })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-danger", title: "Danger zone", sub: "Permanent, immediate, and not undoable. Owners only.", danger: true, children: /* @__PURE__ */ jsxDEV("div", { id: "dangerZone", class: "card", style: "display:none;box-shadow:var(--spec),inset 0 0 0 1px var(--bad);background:var(--bad-wash)", children: [
    /* @__PURE__ */ jsxDEV("h2", { style: "color:var(--bad)", children: "Delete this account" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:6px;color:var(--ink-2)", children: "Deleting your account permanently removes every brand, post, result, and teammate. This cannot be undone." }),
    /* @__PURE__ */ jsxDEV("p", { style: "font-size:14px;color:var(--ink-2)", children: [
      "To confirm, type your account name ",
      /* @__PURE__ */ jsxDEV("strong", { id: "dz_name", children: "\u2014" }),
      " below."
    ] }),
    /* @__PURE__ */ jsxDEV("input", { id: "dzConfirm", placeholder: "account name", style: "max-width:320px", oninput: "dzGate()" }),
    /* @__PURE__ */ jsxDEV("div", { children: /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-danger", id: "dzBtn", onclick: "deleteAccount()", disabled: true, children: "Delete account permanently" }) })
  ] }) }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // THE ESCAPER TRAP, AND HOW IT WAS CLOSED.
      //
      // This page deliberately shipped a '<'-only escaper, because its output was
      // spliced into inline onclick JS strings \u2014 deleteBrand('\u2026'), disconnect('\u2026'),
      // startCheckout('\u2026'). There a value passes through TWO decoders: the HTML
      // attribute parser turns &#39; back into a real ' BEFORE the JS parser sees it,
      // so a "stronger" escaper would have re-opened the hole it looked like it closed.
      //
      // Every one of those handlers is now a data-* attribute read by a delegated
      // listener \u2014 a single decoding context, and dataset hands the value back already
      // decoded. That is what makes it safe for this page to use the shared FULL
      // escaper (& < > " ') from the design module, which it now does.
      var accountName='';
      async function loadAccount(){
        const r=await fetch('/api/account'); if(!r.ok){ location.href='/'; return; }
        const a=await r.json();
        accountName=(a.account&&a.account.name)||'';
        document.getElementById('a_name').textContent=accountName||'\u2014';
        document.getElementById('a_email').textContent=a.email||'\u2014';
        document.getElementById('a_role').textContent=a.role||'\u2014';
        // The billing section's Upgrade/Manage controls reveal off this same role read \u2014
        // the ONE /api/account mechanism, not a second one. applyBillingGate is idempotent
        // and also called by loadBilling, so whichever lands second does the reveal.
        __billingRole=a.role||'';
        applyBillingGate();
        if(a.role==='owner'){
          document.getElementById('dangerZone').style.display='block';
          document.getElementById('dz_name').textContent=accountName;
          // The account name is known now, so re-evaluate the delete gate (it stays
          // disabled \u2014 this only makes the comparison possible at all).
          dzGate();
        }
        if(a.role==='admin'||a.role==='owner'){
          document.getElementById('demoCard').style.display='block';
          document.getElementById('dashShareCard').style.display='block';
          document.getElementById('wlCard').style.display='block';
          document.getElementById('approvalCard').style.display='block';
          document.getElementById('budgetCard').style.display='block';
          loadWhiteLabel();
          loadApprovalPolicy();
          loadBudgetThreshold();
        }
      }
      // Approval policy: read the account's current values, then write only these two
      // fields. The PATCH deliberately omits social_requires_approval \u2014 the route only
      // writes the keys it is sent, so saving the policy cannot disturb the dial.
      async function loadApprovalPolicy(){
        try{
          const r=await fetch('/api/settings'); if(!r.ok) return;
          const s=await r.json();
          document.getElementById('s_approvalsRequired').value=String(s.approvals_required||1);
          document.getElementById('s_allowSelfApprove').checked=s.allow_self_approve!==false;
        }catch(e){}
      }
      async function saveApprovalPolicy(){
        var msg=document.getElementById('s_policyMsg');
        var payload={
          approvals_required:Number(document.getElementById('s_approvalsRequired').value),
          allow_self_approve:document.getElementById('s_allowSelfApprove').checked
        };
        const r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok){
          msg.textContent=(await r.json().catch(function(){return {};})).error||'could not save the approval policy';
          await loadApprovalPolicy();
          return;
        }
        msg.textContent='Saved.';
      }
      // BUDGET APPROVAL THRESHOLD. Dollars in the box, CENTS on the wire \u2014 the
      // conversion happens here and only here, and it rounds rather than truncates so
      // typing 10.005 cannot silently become a cent less than the admin meant.
      async function loadBudgetThreshold(){
        try{
          const r=await fetch('/api/settings'); if(!r.ok) return;
          const s=await r.json();
          var cents=Number(s.budget_approval_cents)||0;
          document.getElementById('s_budgetThreshold').value=cents?(cents/100).toFixed(2):'0';
        }catch(e){}
      }
      async function saveBudgetThreshold(){
        var msg=document.getElementById('s_budgetMsg');
        var raw=document.getElementById('s_budgetThreshold').value;
        var dollars=Number(raw);
        // Refuse locally what the API would refuse anyway, so the admin gets the reason
        // next to the field rather than a generic failure. The API is the real gate.
        if(raw===''||!isFinite(dollars)||dollars<0){
          msg.textContent='Enter a whole amount of 0 or more.';
          await loadBudgetThreshold();
          return;
        }
        var cents=Math.round(dollars*100);
        const r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({budget_approval_cents:cents})});
        if(!r.ok){
          msg.textContent=(await r.json().catch(function(){return {};})).error||'could not save the budget threshold';
          await loadBudgetThreshold();
          return;
        }
        msg.textContent=cents>0?'Saved \u2014 budgets above $'+(cents/100).toFixed(2)+' now need approval.':'Saved \u2014 budget approval is off.';
        await loadBudgetThreshold();
      }
      // NOTIFICATION PREFERENCES. Every role, always visible: this is about one person's
      // inbox, and the endpoint only ever reads the SESSION user, so there is no id here
      // to tamper with.
      async function loadNotifyPrefs(){
        try{
          const r=await fetch('/api/notifications/prefs'); if(!r.ok) return;
          const p=await r.json();
          // Absent means opted IN \u2014 the same default the server applies.
          document.getElementById('n_approvalDigest').checked=p.approval_digest!==false;
        }catch(e){}
      }
      async function saveNotifyPrefs(){
        var msg=document.getElementById('n_prefMsg');
        var on=document.getElementById('n_approvalDigest').checked;
        const r=await fetch('/api/notifications/prefs',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({approval_digest:on})});
        if(!r.ok){
          msg.textContent=(await r.json().catch(function(){return {};})).error||'could not save your notification preference';
          await loadNotifyPrefs();
          return;
        }
        msg.textContent=on?'Saved \u2014 you will get the daily summary.':'Saved \u2014 daily summary turned off.';
      }
      async function loadWhiteLabel(){
        const r=await fetch('/api/whitelabel'); if(!r.ok) return;
        const d=await r.json();
        document.getElementById('wl_name').value=d.brand_name||'';
        if(d.accent){ document.getElementById('wl_accent').value=d.accent; if(/^#[0-9a-fA-F]{6}$/.test(d.accent)) document.getElementById('wl_accent_picker').value=d.accent; }
        var cur=document.getElementById('wl_logo_current');
        if(d.has_logo){ document.getElementById('wl_logo_img').src='/wl-logo/'+d.account_id+'?t='+Date.now(); }
        cur.style.display=d.has_logo?'block':'none';
      }
      async function saveWhiteLabel(f){ event.preventDefault();
        const btn=document.getElementById('wlBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Saving\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/whitelabel',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({brand_name:d.brand_name||'',accent:d.accent||''})});
          const j=await r.json().catch(function(){return {};});
          if(r.ok){ alert('Branding saved. Your clients will see it on shared dashboards & reports.'); } else { alert(j.error||'Could not save branding'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function uploadWlLogo(f){ event.preventDefault();
        const btn=document.getElementById('wlLogoBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Uploading\u2026';
        try{
          const r=await fetch('/api/whitelabel/logo',{method:'POST',body:new FormData(f)});
          const j=await r.json().catch(function(){return {};});
          if(r.ok){ f.reset(); await loadWhiteLabel(); } else { alert(j.error||'Could not upload logo'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function removeWlLogo(){
        if(!confirm('Remove your logo?')) return;
        const r=await fetch('/api/whitelabel/logo',{method:'DELETE'});
        if(!r.ok){ alert((await r.json().catch(()=>({}))).error||'Could not remove logo'); return; }
        await loadWhiteLabel();
      }
      function showDashLink(url){
        document.getElementById('dashNoLink').style.display='none';
        document.getElementById('dashHasLink').style.display='block';
        document.getElementById('dashUrl').value=url;
        document.getElementById('dashOpen').href=url;
      }
      async function createDashLink(btn){
        if(btn){ btn.disabled=true; btn.textContent='Creating\u2026'; }
        try{
          const r=await fetch('/api/account/dashboard-share',{method:'POST'});
          if(!r.ok){ const j=await r.json().catch(function(){return {};}); alert(j.error||'Could not create link'); return; }
          const j=await r.json();
          showDashLink(j.url);
        } finally { if(btn){ btn.disabled=false; btn.textContent='Share a live link'; } }
      }
      function copyDashLink(){
        var inp=document.getElementById('dashUrl'); inp.select();
        if(navigator.clipboard){ navigator.clipboard.writeText(inp.value); } else { document.execCommand('copy'); }
      }
      async function revokeDashLink(){
        if(!confirm('Revoke this live link? Anyone using it will lose access immediately.')) return;
        const r=await fetch('/api/account/dashboard-share',{method:'DELETE'});
        if(!r.ok){ alert((await r.json().catch(()=>({}))).error||'Could not revoke'); return; }
        document.getElementById('dashHasLink').style.display='none';
        document.getElementById('dashNoLink').style.display='block';
        document.getElementById('dashUrl').value='';
      }
      async function seedDemo(btn){
        if(btn){ btn.disabled=true; btn.textContent='Loading demo\u2026'; }
        try{
          const r=await fetch('/api/account/seed-demo',{method:'POST'});
          if(!r.ok){ const j=await r.json().catch(function(){return {};}); alert(j.error||'Could not load demo data'); if(btn){ btn.disabled=false; btn.textContent='Load demo data'; } return; }
          location.href='/app';
        }catch(e){ alert('Could not load demo data'); if(btn){ btn.disabled=false; btn.textContent='Load demo data'; } }
      }
      // -1 means unlimited on every limit. A named declaration (not an arrow) so the UI
      // test can extract and execute the SHIPPED renderer.
      function fmtLimit(n){ return n===-1?'unlimited':String(n); }
      // ONE usage meter: used against a cap. -1 draws no bar (there is no wall to show),
      // just "\u221E unlimited". A bounded limit draws a proportional bar that turns warn at
      // \u226580% and bad once spent, and the state is doubled in FORM (a "near limit" / "at
      // limit" word) so it survives greyscale. used/cap/pct are COMPUTED NUMBERS and the
      // label is an author constant \u2014 nothing user-controlled reaches this markup, but the
      // label is escaped anyway on principle.
      function meterRow(label,used,limit){
        used=Number(used)||0;
        if(limit===-1){
          return '<div class="pm-usage-row"><div class="lbl">'
            +'<span class="name">'+esc(label)+'</span>'
            +'<b>'+used+' <span class="inf">/ \u221E unlimited</span></b></div></div>';
        }
        var cap=Math.max(Number(limit)||0,0);
        var pct=cap<=0?100:Math.min(100,Math.round((used/cap)*100));
        var state=pct>=100?'full':(pct>=80?'near':'');
        var tag=pct>=100?' <span class="pill pill-bad">at limit</span>'
             :(pct>=80?' <span class="pill pill-warn">near limit</span>':'');
        return '<div class="pm-usage-row"><div class="lbl">'
          +'<span class="name">'+esc(label)+tag+'</span>'
          +'<b>'+used+' / '+cap+'</b></div>'
          +'<div class="pm-meter'+(state?' '+state:'')+'"><i style="width:'+pct+'%"></i></div></div>';
      }
      // One plan card. Named + returns a string so the UI test can run it against a
      // hostile plan name; every dynamic value is esc()'d and the plan key rides a
      // data-* attribute read by the delegated listener below \u2014 never an inline onclick,
      // where an escaped quote decodes back to a real one (the escaper trap up top).
      function planCardHtml(p,currentKey){
        var current=p.key===currentKey;
        var lim=p.limits||{};
        var meta=fmtLimit(lim.brands)+' brands \xB7 '+fmtLimit(lim.generationsPerMonth)+' generations/mo \xB7 '+fmtLimit(lim.members)+' members \xB7 '+fmtLimit(lim.connections)+' channels';
        var btn=current
          ? '<span class="pill pill-ok">Current plan</span>'
          : (p.key==='free' ? '' : '<button type="button" class="btn btn-accent planUp" data-plan="'+esc(p.key)+'">Upgrade to '+esc(p.name)+'</button>');
        return '<div class="pm-inset'+(current?' current':'')+'" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap'
          +(current?';box-shadow:var(--spec),inset 0 0 0 1px var(--accent)':'')+'">'
          +'<div style="flex:1;min-width:200px"><strong>'+esc(p.name)+'</strong> <span class="muted">'+esc(p.priceLabel)+'</span>'
          +'<div class="pm-meta" style="margin-top:3px">'+esc(meta)+'</div></div>'
          +btn+'</div>';
      }
      // Status treatment: a small pill by the plan name always, plus a full banner for
      // the two states that need action. Copy is author-written; state is a known enum
      // from the server, escaped anyway. Access is a function of PLAN not status, so both
      // past_due and canceling still show the paid plan \u2014 the banner just names the risk.
      function renderBillingStatus(d){
        var st=(d&&d.status)||'active';
        var pill=document.getElementById('b_status');
        if(st==='active'){ pill.style.display='none'; pill.textContent=''; pill.className='pill'; }
        else { pill.style.display=''; pill.textContent=st.replace('_',' ');
          pill.className='pill '+(st==='past_due'?'pill-bad':(st==='canceling'?'pill-warn':'')); }
        var el=document.getElementById('billingBanner');
        if(st==='past_due'){
          el.innerHTML='<div class="pm-banner bad" style="margin-bottom:14px"><div>'
            +'<b>Your last payment failed.</b> Update your card to avoid losing your plan.</div></div>';
        } else if(st==='canceling'){
          el.innerHTML='<div class="pm-banner warn" style="margin-bottom:14px"><div>'
            +'<b>Your plan ends on the next billing date.</b> You will move to Free unless you resume it.</div></div>';
        } else { el.innerHTML=''; }
      }
      // Upgrade/Manage are admin-only and mirror the API's own gate. Billing state and the
      // role each arrive from their own fetch, in either order, so this is idempotent and
      // called by BOTH \u2014 it only acts once __billing is in hand.
      var __billing=null, __billingRole=null;
      function applyBillingGate(){
        if(!__billing) return;
        var d=__billing;
        var isAdmin=(__billingRole==='admin'||__billingRole==='owner');
        var manage=document.getElementById('manageBtn');
        var note=document.getElementById('billingNote');
        var upWrap=document.getElementById('upgradeWrap');
        if(!d.configured){
          // Plan + usage still work; the buttons would not, so replace them with a note.
          upWrap.style.display='none';
          manage.style.display='none';
          note.style.display=isAdmin?'':'none';
          return;
        }
        note.style.display='none';
        upWrap.style.display=isAdmin?'':'none';
        if(isAdmin) document.getElementById('planCards').innerHTML=(d.plans||[]).map(function(p){ return planCardHtml(p,d.plan); }).join('');
        // Manage needs an existing subscription \u2014 otherwise the portal 400s with subscribe:true.
        manage.style.display=(isAdmin&&d.hasSubscription)?'':'none';
      }
      async function loadBilling(){
        const r=await fetch('/api/billing/status');
        if(!r.ok){ document.getElementById('usageMeters').innerHTML='<p class="pm-note">Could not load your plan \u2014 refresh to try again.</p>'; return; }
        const d=await r.json();
        __billing=d;
        document.getElementById('b_plan').textContent=d.planName||d.plan||'Free';
        renderBillingStatus(d);
        var lim=d.limits||{}, use=d.usage||{};
        document.getElementById('usageMeters').innerHTML=[
          meterRow('Generations this month',use.generations,lim.generationsPerMonth),
          meterRow('Brands',use.brands,lim.brands),
          meterRow('Team members',use.members,lim.members),
          meterRow('Connected channels',use.connections,lim.connections)
        ].join('');
        applyBillingGate();
      }
      // data-* + delegation. See the escaper note at the top of this script: an id inside
      // an inline onclick is decoded twice, which is exactly what kept this page on a
      // weaker escaper before.
      document.getElementById('planCards').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.planUp'):null;
        if(b) startCheckout(b.dataset.plan);
      });
      async function startCheckout(plan){
        const r=await fetch('/api/billing/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({plan:plan})});
        if(r.ok){ const j=await r.json(); if(j.url){ location.href=j.url; return; } }
        if(r.status===503){ alert("Billing isn't turned on yet."); return; }
        alert((await r.json().catch(()=>({}))).error||'Could not start checkout');
      }
      // Manage subscription -> Stripe's own portal. A 400 { subscribe:true } means the
      // account never checked out, so there is nothing to manage yet \u2014 point them at
      // Upgrade instead of dead-ending on an error.
      async function openPortal(){
        const r=await fetch('/api/billing/portal',{method:'POST'});
        if(r.ok){ const j=await r.json(); if(j.url){ location.href=j.url; return; } }
        if(r.status===503){ alert("Billing isn't turned on yet."); return; }
        if(r.status===400){
          const j=await r.json().catch(()=>({}));
          if(j.subscribe){
            alert('You are not subscribed yet \u2014 pick a plan below to upgrade.');
            var up=document.getElementById('upgradeWrap');
            if(up&&up.style.display!=='none') up.scrollIntoView({behavior:'smooth'});
            return;
          }
        }
        alert((await r.json().catch(()=>({}))).error||'Could not open the billing portal');
      }
      async function loadBrands(){
        const r=await fetch('/api/brand/list');
        if(!r.ok){ document.getElementById('brandList').innerHTML='<p class="pm-note">Could not load your brands \u2014 refresh to try again.</p>'; return; }
        const {brands}=await r.json();
        // The NAME travels in a data-* attribute too, rather than being escaped for
        // HTML and then re-escaped for a JS string literal \u2014 the double-escaping dance
        // that used to live here and was one typo away from being an XSS.
        document.getElementById('brandList').innerHTML=(brands||[]).map(function(b){
          return '<div class="pm-item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px;font-weight:560">'+esc(b.name)+'</span>'
            +'<button type="button" class="btn btn-sm btn-danger brandDel" data-brand-id="'+esc(b.id)+'" data-brand-name="'+esc(b.name)+'">Delete</button>'
            +'</div>';
        }).join('') || '<div class="pm-empty"><strong>No brands yet</strong>Create one in the Studio.</div>';
      }
      document.getElementById('brandList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.brandDel'):null;
        if(b) deleteBrand(b.dataset.brandId,b.dataset.brandName||'');
      });
      async function changePw(f){ event.preventDefault();
        const btn=document.getElementById('pwBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Updating\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/account/password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ alert('Password updated'); f.reset(); } else { alert(j.error||'Could not update password'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function deleteBrand(id,name){
        if(!confirm('Delete "'+name+'"? This removes its posts and results. This cannot be undone.')) return;
        const r=await fetch('/api/brand/'+id,{method:'DELETE'});
        if(!r.ok){ alert((await r.json()).error||'Could not delete brand'); return; }
        await loadBrands();
      }
      async function loadConnections(){
        const r=await fetch('/api/connections');
        if(!r.ok){ document.getElementById('connList').innerHTML='<p class="pm-note">Could not load your channels \u2014 refresh to try again.</p>'; return; }
        const d=await r.json();
        const conns=d.connections||[];
        document.getElementById('connList').innerHTML=conns.length? conns.map(function(x){
          return '<div class="pm-item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px;font-weight:560">'+esc(x.platform)
              +' <span class="pill pill-ok">connected</span></span>'
            +'<button type="button" class="btn btn-sm btn-danger connDel" data-platform="'+esc(x.platform)+'">Disconnect</button>'
            +'</div>';
        }).join('') : '<div class="pm-empty"><strong>No channels connected yet</strong>Connect one below to publish for real.</div>';
      }
      document.getElementById('connList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.connDel'):null;
        if(b) disconnect(b.dataset.platform);
      });
      async function connectTelegram(f){ event.preventDefault();
        const btn=document.getElementById('tgBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Connecting\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/connections/telegram',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ alert('Telegram connected'); f.reset(); await loadConnections(); } else { alert(j.error||'Could not connect'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function connectScroll(f){ event.preventDefault();
        const btn=document.getElementById('scrBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Connecting\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          if(!d.merchantHandle) delete d.merchantHandle;
          const r=await fetch('/api/connections/scroll',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ alert('Scroll connected'); f.reset(); await loadConnections(); } else { alert(j.error||'Could not connect'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function disconnect(platform){
        if(!confirm('Disconnect '+platform+'? Publishing to it will fall back to the placeholder.')) return;
        const r=await fetch('/api/connections/'+encodeURIComponent(platform),{method:'DELETE'});
        if(!r.ok){ alert((await r.json()).error||'Could not disconnect'); return; }
        await loadConnections();
      }
      // THE DANGER GATE. The button is born disabled and only arms once the typed name
      // matches the account's exactly \u2014 one more thing that has to be true before an
      // unrecoverable action is even clickable. It does not replace the confirm() or
      // the server's check below; all three still run.
      function dzGate(){
        var btn=document.getElementById('dzBtn'); if(!btn) return;
        var typed=(document.getElementById('dzConfirm').value||'').trim();
        btn.disabled=!(accountName&&typed===accountName);
      }
      async function deleteAccount(){
        const typed=document.getElementById('dzConfirm').value.trim();
        if(typed!==accountName){ alert('Type your account name exactly to confirm.'); return; }
        if(!confirm('Permanently delete this account and ALL its data? This cannot be undone.')) return;
        const btn=document.getElementById('dzBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Deleting\u2026';
        const r=await fetch('/api/account',{method:'DELETE'});
        if(r.ok){ location.href='/'; return; }
        btn.textContent=label; dzGate();
        alert((await r.json()).error||'Could not delete account');
      }
      loadAccount(); loadBilling(); loadBrands(); loadConnections(); loadNotifyPrefs();
    ` } })
] }), "Settings");
var Join = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Join your team \u2014 PUSH Marketing System", children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-panel", style: "max-width:420px;margin:clamp(40px,9vh,96px) auto", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Invitation" }),
    /* @__PURE__ */ jsxDEV("h2", { children: "Set your password to join" }),
    /* @__PURE__ */ jsxDEV("div", { id: "joinForm", children: [
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:16px", children: "Choose a password to accept your invite." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return accept(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { for: "join-password", children: "Password" }),
        /* @__PURE__ */ jsxDEV("input", { id: "join-password", type: "password", name: "password", required: true, minlength: 6, placeholder: "at least 6 characters" }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent", id: "joinBtn", style: "width:100%;margin-top:12px", children: "Join" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "joinInvalid", class: "pm-note", style: "display:none", children: "Invalid or missing invite link." })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      var token=new URLSearchParams(location.search).get('token');
      if(!token){
        document.getElementById('joinForm').style.display='none';
        document.getElementById('joinInvalid').style.display='block';
      }
      async function accept(f){ event.preventDefault();
        const btn=document.getElementById('joinBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Joining\u2026';
        try{
          const password=new FormData(f).get('password');
          const r=await fetch('/auth/accept-invite',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token,password})});
          if(r.ok){ location.href='/app'; return false; }
          alert((await r.json()).error||'Could not accept invite');
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
    ` } })
] }), "Join");
var Login = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Log in \u2014 PUSH Marketing System", children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-panel", style: "max-width:420px;margin:clamp(40px,9vh,96px) auto", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Welcome back" }),
    /* @__PURE__ */ jsxDEV("h2", { children: "Log in to your marketing department" }),
    /* @__PURE__ */ jsxDEV("form", { method: "post", action: "/auth/login", onsubmit: "return doLogin(this)", children: [
      /* @__PURE__ */ jsxDEV("label", { for: "login-email", children: "Email" }),
      /* @__PURE__ */ jsxDEV("input", { id: "login-email", type: "email", name: "email", required: true, placeholder: "you@company.com" }),
      /* @__PURE__ */ jsxDEV("label", { for: "login-password", children: "Password" }),
      /* @__PURE__ */ jsxDEV("input", { id: "login-password", type: "password", name: "password", required: true }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin:8px 0 0", children: /* @__PURE__ */ jsxDEV("a", { href: "/forgot", style: "color:var(--accent-ink);font-weight:600;font-size:13px", children: "Forgot your password?" }) }),
      /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent", id: "loginBtn", style: "width:100%;margin-top:14px", children: "Log in" })
    ] }),
    /* @__PURE__ */ jsxDEV("p", { id: "loginErr", class: "pm-note", "aria-live": "polite", style: "color:var(--bad);display:none;margin-top:10px" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin:16px 0 0;text-align:center;font-size:13.5px;color:var(--ink-3)", children: [
      "New here? ",
      /* @__PURE__ */ jsxDEV("a", { href: "/#start", style: "color:var(--accent-ink);font-weight:600", children: "Create an account" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      async function doLogin(f){ event.preventDefault();
        var err=document.getElementById('loginErr'); err.style.display='none'; err.textContent='';
        var btn=document.getElementById('loginBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Logging in\u2026';
        try{
          var d=Object.fromEntries(new FormData(f).entries());
          var r=await fetch('/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          if(r.ok){ location.href='/app'; return false; }
          var j={}; try{ j=await r.json(); }catch(e){}
          // The error message lands via textContent, never innerHTML \u2014 the server-supplied
          // string is data, and this page draws it as text.
          err.textContent=(j&&j.error)?j.error:'Could not log in.'; err.style.display='block';
        }catch(e){ err.textContent='Could not reach the server. Try again.'; err.style.display='block'; }
        finally{ btn.disabled=false; btn.textContent=label; }
        return false; }
    ` } })
] }), "Login");
var Forgot = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Reset your password \u2014 PUSH Marketing System", children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-panel", style: "max-width:420px;margin:clamp(40px,9vh,96px) auto", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Password reset" }),
    /* @__PURE__ */ jsxDEV("h2", { children: "Forgot your password?" }),
    /* @__PURE__ */ jsxDEV("div", { id: "fpForm", children: [
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:16px", children: "Enter your email and we'll send you a link to set a new one." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return requestReset(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { for: "fp-email", children: "Email" }),
        /* @__PURE__ */ jsxDEV("input", { id: "fp-email", type: "email", name: "email", required: true, placeholder: "you@company.com" }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent", id: "fpBtn", style: "width:100%;margin-top:12px", children: "Send reset link" })
      ] }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin:16px 0 0;text-align:center;font-size:13.5px;color:var(--ink-3)", children: [
        "Remembered it? ",
        /* @__PURE__ */ jsxDEV("a", { href: "/login", style: "color:var(--accent-ink);font-weight:600", children: "Log in" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "fpDone", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:16px", children: "If that email has an account, we've sent a reset link \u2014 check your inbox. The link expires shortly, so use it soon." }),
      /* @__PURE__ */ jsxDEV("a", { class: "btn btn-lg", href: "/login", style: "width:100%", children: "Back to log in" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      async function requestReset(f){ event.preventDefault();
        var btn=document.getElementById('fpBtn'); btn.disabled=true; btn.textContent='Sending\u2026';
        var email=new FormData(f).get('email');
        try{
          await fetch('/auth/forgot-password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:email})});
        }catch(e){}
        // ALWAYS the same confirmation, shown once the request completes. We NEVER read the
        // response to learn whether the address has an account here \u2014 the API answers the
        // same either way on purpose, and branching the message would rebuild the exact
        // enumeration oracle the endpoint was built to deny.
        document.getElementById('fpForm').style.display='none';
        document.getElementById('fpDone').style.display='block';
        return false; }
    ` } })
] }), "Forgot");
var Reset = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Set a new password \u2014 PUSH Marketing System", children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-panel", style: "max-width:420px;margin:clamp(40px,9vh,96px) auto", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Password reset" }),
    /* @__PURE__ */ jsxDEV("h2", { children: "Set a new password" }),
    /* @__PURE__ */ jsxDEV("div", { id: "rsForm", children: [
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:16px", children: "Choose a new password for your account." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return submitReset(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { for: "rs-password", children: "New password" }),
        /* @__PURE__ */ jsxDEV("input", { id: "rs-password", type: "password", name: "password", required: true, minlength: 6, placeholder: "at least 6 characters" }),
        /* @__PURE__ */ jsxDEV("label", { for: "rs-confirm", children: "Confirm password" }),
        /* @__PURE__ */ jsxDEV("input", { id: "rs-confirm", type: "password", name: "confirm", required: true, minlength: 6, placeholder: "re-enter it" }),
        /* @__PURE__ */ jsxDEV("p", { id: "rsErr", class: "pm-note", "aria-live": "polite", style: "color:var(--bad);display:none;margin-top:8px" }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent", id: "rsBtn", style: "width:100%;margin-top:12px", children: "Set new password" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "rsDone", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:16px", children: "Your password is changed, and every other session was signed out. Log in with your new password." }),
      /* @__PURE__ */ jsxDEV("a", { class: "btn btn-lg btn-accent", href: "/login", style: "width:100%", children: "Go to log in" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "rsInvalid", class: "pm-note", style: "display:none", children: [
      "This reset link is invalid or missing. ",
      /* @__PURE__ */ jsxDEV("a", { href: "/forgot", style: "color:var(--accent-ink);font-weight:600", children: "Request a new one" }),
      "."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // The token is read from the URL and kept in a closure variable \u2014 it never touches
      // the markup. A missing token is a dead page, so say so instead of posting nothing.
      var token=new URLSearchParams(location.search).get('token');
      if(!token){
        document.getElementById('rsForm').style.display='none';
        document.getElementById('rsInvalid').style.display='block';
      }
      async function submitReset(f){ event.preventDefault();
        var err=document.getElementById('rsErr'); err.style.display='none'; err.textContent='';
        var fd=new FormData(f); var password=fd.get('password'), confirm=fd.get('confirm');
        // Client-side courtesy checks that mirror signup's rule (MIN_PASSWORD_LENGTH=6);
        // the server is the real gate and re-checks both.
        if(String(password).length<6){ err.textContent='Password must be at least 6 characters.'; err.style.display='block'; return false; }
        if(password!==confirm){ err.textContent='Those passwords do not match.'; err.style.display='block'; return false; }
        var btn=document.getElementById('rsBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Saving\u2026';
        try{
          var r=await fetch('/auth/reset-password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:token,password:password})});
          if(r.ok){
            document.getElementById('rsForm').style.display='none';
            document.getElementById('rsDone').style.display='block';
            return false;
          }
          var j={}; try{ j=await r.json(); }catch(e){}
          // Show the API's ACTUAL reason via textContent \u2014 an expired link tells them to
          // request a new one; a password-rule message tells them to pick a stronger one.
          err.textContent=(j&&j.error)?j.error:'Could not reset your password. Request a new link.';
          err.style.display='block';
        }catch(e){ err.textContent='Could not reach the server. Try again.'; err.style.display='block'; }
        finally{ btn.disabled=false; btn.textContent=label; }
        return false; }
    ` } })
] }), "Reset");
var Research = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Research \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/research" }), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Research",
      title: "Know before you write",
      lede: "Market reports, competitor teardowns, personas, benchmarks and a content strategy \u2014 every one grounded in a real source or in your own numbers.",
      children: /* @__PURE__ */ jsxDEV(SecNav, { items: [
        { href: "#r-market", label: "The market" },
        { href: "#r-buyer", label: "The buyer" },
        { href: "#r-plan", label: "The plan" },
        { href: "#r-library", label: "Saved reports" }
      ] })
    }
  ),
  /* @__PURE__ */ jsxDEV(Section, { id: "r-market", title: "Understand the market", sub: "Where you are playing, who else is on the pitch, and how your own numbers compare. Every figure here is traced to a source you gave it.", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Market Report" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Give it a topic plus your own source links, and it writes a cited market report. Every figure is pulled from a real source and cited \u2014 nothing is invented." }),
      /* @__PURE__ */ jsxDEV("input", { id: "mktTopic", placeholder: "Topic \u2014 e.g. Cooking sprays in Saudi Arabia", style: "width:100%;margin:0 0 8px" }),
      /* @__PURE__ */ jsxDEV("textarea", { id: "mktUrls", placeholder: "Source URLs \u2014 one per line (reports, articles, data pages)", rows: 4, style: "width:100%;margin:0 0 8px" }),
      /* @__PURE__ */ jsxDEV("label", { style: "display:flex;gap:8px;align-items:center;font-size:14px;color:var(--ink-2);margin:0 0 8px", children: [
        /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "mktSearch", style: "margin:0;width:auto" }),
        " No links handy? Search the web instead"
      ] }),
      /* @__PURE__ */ jsxDEV("button", { type: "button", id: "mktBtn", onclick: "buildMarket()", children: "Build market report" }),
      /* @__PURE__ */ jsxDEV("p", { id: "mktNote", style: "font-size:12px;color:var(--ink-3);margin:8px 0 0;min-height:1em" }),
      /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:10px 0 0", children: "Grounded & cited: every number links back to the source it came from. That's the credibility." }),
      /* @__PURE__ */ jsxDEV("div", { id: "marketReport" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Competitor Insights" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Point it at a competitor's website. It reads the real page and produces a grounded teardown." }),
      /* @__PURE__ */ jsxDEV("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center", children: [
        /* @__PURE__ */ jsxDEV("input", { id: "compUrl", placeholder: "https://competitor.com", style: "flex:1;min-width:220px;margin:0" }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", id: "compBtn", onclick: "analyze()", children: "Analyze competitor" })
      ] }),
      /* @__PURE__ */ jsxDEV("p", { id: "compNote", style: "font-size:12px;color:var(--ink-3);margin:8px 0 0;min-height:1em" }),
      /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:10px 0 0", children: "Analysis is based on the competitor's public website \u2014 grounded, not guessed." }),
      /* @__PURE__ */ jsxDEV("div", { id: "compReport" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Benchmarks" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Your REAL numbers (followers, ROI, ROAS, CTR from your own data) against industry norms." }),
      /* @__PURE__ */ jsxDEV("input", { id: "bmTopic", placeholder: "Industry / topic \u2014 e.g. Cooking sprays in Saudi Arabia", style: "width:100%;margin:0 0 8px" }),
      /* @__PURE__ */ jsxDEV("textarea", { id: "bmUrls", placeholder: "Industry source URLs \u2014 one per line (benchmark reports, articles with real figures)", rows: 3, style: "width:100%;margin:0 0 8px" }),
      /* @__PURE__ */ jsxDEV("button", { type: "button", id: "bmBtn", onclick: "buildBenchmark()", children: "Benchmark me" }),
      /* @__PURE__ */ jsxDEV("p", { id: "bmNote", style: "font-size:12px;color:var(--ink-3);margin:8px 0 0;min-height:1em" }),
      /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--bad);margin:10px 0 0", children: [
        /* @__PURE__ */ jsxDEV("strong", { children: "Add industry source URLs for grounded benchmarks;" }),
        ' without sources, "typical" values are rough estimates, clearly flagged.'
      ] }),
      /* @__PURE__ */ jsxDEV("div", { id: "benchmarkReport" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV(Section, { id: "r-buyer", title: "Understand the buyer", sub: "Who you are writing for. Built from this brand's own Brain rather than from a generic template.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Audience Personas" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Turns your brand's own Brain (audience, voice, offers) into 2-4 realistic buyer personas. Grounded in what you've told us about this brand \u2014 not generic guesses." }),
    /* @__PURE__ */ jsxDEV("textarea", { id: "perNotes", placeholder: "Optional notes \u2014 anything to steer the personas (e.g. focus on B2B caf\xE9 owners, or a new product line)", rows: 3, style: "width:100%;margin:0 0 8px" }),
    /* @__PURE__ */ jsxDEV("button", { type: "button", id: "perBtn", onclick: "buildPersonas()", children: "Generate personas" }),
    /* @__PURE__ */ jsxDEV("p", { id: "perNote", style: "font-size:12px;color:var(--ink-3);margin:8px 0 0;min-height:1em" }),
    /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:10px 0 0", children: "Uses your active brand's Brain \u2014 set it up under Brand for sharper personas." }),
    /* @__PURE__ */ jsxDEV("div", { id: "personasReport" })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Section, { id: "r-plan", title: "Turn it into a plan", sub: "The strategist above the generator: everything above, resolved into pillars, cadence and a calendar you can generate straight from.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Content Strategy" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "The strategist above the generator. Turns your brand's Brain and its top ROI performers into a plan \u2014 positioning, content pillars, cadence, angles, and a starter calendar you can generate from." }),
    /* @__PURE__ */ jsxDEV("textarea", { id: "stratNotes", placeholder: "Optional notes / goals \u2014 anything to steer the strategy (e.g. push weekend brunch, launch a new product line)", rows: 3, style: "width:100%;margin:0 0 8px" }),
    /* @__PURE__ */ jsxDEV("button", { type: "button", id: "stratBtn", onclick: "buildStrategy()", children: "Build my strategy" }),
    /* @__PURE__ */ jsxDEV("p", { id: "stratNote", style: "font-size:12px;color:var(--ink-3);margin:8px 0 0;min-height:1em" }),
    /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:10px 0 0", children: "Grounded in your active brand's Brain and its real ROI winners \u2014 every calendar idea feeds straight into the post generator." }),
    /* @__PURE__ */ jsxDEV("div", { id: "strategyReport" })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Section, { id: "r-library", title: "Saved reports", sub: "Everything this account has already run. Open one, share it as a read-only link, or delete it.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Saved reports" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Every teardown you've run." }),
    /* @__PURE__ */ jsxDEV("div", { id: "reportList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) })
  ] }) }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // THE ESCAPER TRAP, AND HOW IT WAS CLOSED \u2014 the same story as Settings.
      //
      // This page shipped a '<'-only escaper because esc(d.url) and report ids were
      // spliced into inline onclick JS strings (copyShare('\u2026'), viewReport('\u2026')),
      // where a value is decoded TWICE \u2014 the HTML attribute parser turns &#39; back
      // into a real quote before the JS parser ever sees it. Every one of those is now
      // a data-* attribute read by a delegated listener, so this page can and does use
      // the shared FULL escaper (& < > " ') from the design module.
      function list(title,items){
        if(!items||!items.length) return '';
        return '<div style="flex:1;min-width:200px"><h3 style="margin:0 0 7px;font-size:14px">'+esc(title)+'</h3>'
          +'<ul style="margin:0;padding-left:18px;color:var(--ink-2);font-size:14px;line-height:1.55">'
          +items.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div>';
      }
      function renderReport(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +'<h3 style="margin:0 0 4px;font-size:18px">'+esc(rep.name||'Competitor')+'</h3>'
          +(rep.positioning?'<p style="margin:0 0 12px;color:var(--ink-2)">'+esc(rep.positioning)+'</p>':'')
          +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
          +list('Offerings',rep.offerings)
          +list('Strengths',rep.strengths)
          +list('Weaknesses',rep.weaknesses)
          +list('Opportunities for us',rep.opportunities_for_us)
          +'</div></div>';
      }
      function renderMarket(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        var cites='';
        if(rep.citations&&rep.citations.length){
          cites='<div style="margin-top:14px"><h3 style="margin:0 0 6px;font-size:15px">Sources &amp; citations</h3>'
            +'<ul style="margin:0;padding-left:18px;color:var(--ink-2);font-size:13px;line-height:1.6">'
            +rep.citations.map(function(c){
                var host=c.source; try{host=new URL(c.source).hostname;}catch(e){}
                return '<li>'+esc(c.claim)+' \u2014 <a href="'+encodeURI(c.source)+'" target="_blank" rel="noopener" style="color:var(--accent-ink)">'+esc(host)+'</a></li>';
              }).join('')+'</ul></div>';
        } else if(rep.sources&&rep.sources.length){
          cites='<div style="margin-top:14px"><h3 style="margin:0 0 6px;font-size:15px">Sources</h3>'
            +'<ul style="margin:0;padding-left:18px;color:var(--ink-2);font-size:13px;line-height:1.6">'
            +rep.sources.map(function(s){ var host=s; try{host=new URL(s).hostname;}catch(e){} return '<li><a href="'+encodeURI(s)+'" target="_blank" rel="noopener" style="color:var(--accent-ink)">'+esc(host)+'</a></li>'; }).join('')+'</ul></div>';
        }
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +'<h3 style="margin:0 0 4px;font-size:18px">'+esc(rep.topic||'Market report')+'</h3>'
          +(rep.overview?'<p style="margin:0 0 12px;color:var(--ink-2)">'+esc(rep.overview)+'</p>':'')
          +'<div style="background:var(--glass-2);border-radius:var(--r-inner);padding:12px 14px;margin:0 0 14px">'
          +'<div style="font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink-3)">Size &amp; growth</div>'
          +'<div style="font-size:16px;color:var(--ink);font-weight:600;margin-top:2px">'+esc(rep.size_and_growth||'not stated in sources')+'</div></div>'
          +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
          +list('Trends',rep.trends)
          +list('Segments',rep.segments)
          +list('Opportunities',rep.opportunities)
          +'</div>'+cites+'</div>';
      }
      function renderPersonas(rep){
        if(!rep||!rep.personas||!rep.personas.length){ return '<p style="color:var(--ink-3)">No personas to show.</p>'; }
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +rep.personas.map(function(p){
            return '<div style="background:var(--glass-2);border-radius:var(--r-inner);padding:14px 16px;margin:0 0 12px">'
              +'<h3 style="margin:0 0 4px;font-size:17px">'+esc(p.name||'Persona')+'</h3>'
              +(p.snapshot?'<p style="margin:0 0 10px;color:var(--ink-2);font-size:14px">'+esc(p.snapshot)+'</p>':'')
              +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
              +list('Goals',p.goals)+list('Pains',p.pains)+list('Channels',p.channels)+list('Hooks',p.hooks)
              +'</div></div>';
          }).join('')+'</div>';
      }
      function renderBenchmark(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        var rows=(rep.rows||[]).map(function(r){
          var typ;
          if(r.grounded&&r.source){
            var host=r.source; try{host=new URL(r.source).hostname;}catch(e){}
            typ=esc(r.typical)+' <a href="'+encodeURI(r.source)+'" target="_blank" rel="noopener" style="color:var(--accent-ink);font-size:12px">('+esc(host)+')</a>';
          } else {
            typ=esc(r.typical)+' <span style="font-size:11px;font-weight:600;color:var(--warn);background:var(--warn-wash);border-radius:8px;padding:1px 7px;margin-left:4px">estimate \u2014 no source</span>';
          }
          return '<tr style="border-top:1px solid var(--hairline-2)">'
            +'<td style="padding:8px 10px;color:var(--ink);font-weight:600">'+esc(r.metric)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(r.yours)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+typ+(r.note?'<div style="font-size:11px;color:var(--ink-3);margin-top:2px">'+esc(r.note)+'</div>':'')+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(r.verdict)+'</td></tr>';
        }).join('');
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +(rep.summary?'<p style="margin:0 0 12px;color:var(--ink-2)">'+esc(rep.summary)+'</p>':'')
          +'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px">'
          +'<thead><tr style="text-align:left;color:var(--ink-3);font-size:12px;text-transform:uppercase;letter-spacing:.04em">'
          +'<th style="padding:6px 10px">Metric</th><th style="padding:6px 10px">You</th><th style="padding:6px 10px">Typical</th><th style="padding:6px 10px">Verdict</th></tr></thead>'
          +'<tbody>'+(rows||'<tr><td colspan="4" style="padding:8px 10px;color:var(--ink-3)">No rows.</td></tr>')+'</tbody></table></div>'
          +'<p style="font-size:12px;color:var(--ink-3);margin:10px 0 0">"Typical" figures are only marked grounded when they come from a source you provided; everything else is flagged as an estimate.</p></div>';
      }
      function renderStrategy(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        var pillars=(rep.pillars||[]).map(function(p){
          return '<div style="background:var(--glass-2);border-radius:var(--r-inner);padding:12px 14px;margin:0 0 8px">'
            +'<div style="color:var(--ink);font-weight:600;font-size:15px">'+esc(p.theme)+'</div>'
            +(p.why?'<div style="color:var(--ink-2);font-size:13px;margin-top:2px">'+esc(p.why)+'</div>':'')+'</div>';
        }).join('');
        var cadence=(rep.cadence||[]).map(function(c){
          return '<div style="border-top:1px solid var(--hairline-2);padding:8px 0">'
            +'<strong style="color:var(--ink)">'+esc(c.platform)+'</strong> \xB7 '+esc(c.frequency)
            +((c.formats&&c.formats.length)?'<div style="color:var(--ink-3);font-size:13px;margin-top:2px">'+c.formats.map(esc).join(' \xB7 ')+'</div>':'')+'</div>';
        }).join('');
        var angles=(rep.angles_by_persona||[]).map(function(a){
          return '<div style="flex:1;min-width:200px">'+list(a.persona||'Persona',a.angles)+'</div>';
        }).join('');
        var calRows=(rep.starter_calendar||[]).map(function(it){
          var href='/app?goal='+encodeURIComponent(it.goal||it.idea||'')+'&platform='+encodeURIComponent(it.platform||'');
          return '<tr style="border-top:1px solid var(--hairline-2)">'
            +'<td style="padding:8px 10px;color:var(--ink);font-weight:600">'+esc(it.week)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(it.platform)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(it.pillar)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(it.idea)+'</td>'
            +'<td style="padding:8px 10px"><a href="'+encodeURI(href)+'" style="color:var(--bad);font-weight:600;white-space:nowrap">\u2192 Generate</a></td></tr>';
        }).join('');
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +(rep.positioning_summary?'<div style="background:var(--ink);color:#fff;border-radius:12px;padding:14px 16px;margin:0 0 14px"><div style="font-size:12px;text-transform:uppercase;letter-spacing:.05em;opacity:.7">Positioning</div><div style="font-size:15px;margin-top:4px">'+esc(rep.positioning_summary)+'</div></div>':'')
          +(pillars?'<h3 style="margin:0 0 8px;font-size:15px">Content pillars</h3>'+pillars:'')
          +(cadence?'<h3 style="margin:14px 0 4px;font-size:15px">Cadence</h3>'+cadence:'')
          +(angles?'<h3 style="margin:14px 0 8px;font-size:15px">Angles by persona</h3><div style="display:flex;gap:18px;flex-wrap:wrap">'+angles+'</div>':'')
          +(calRows?'<h3 style="margin:16px 0 8px;font-size:15px">Starter calendar</h3>'
            +'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px">'
            +'<thead><tr style="text-align:left;color:var(--ink-3);font-size:12px;text-transform:uppercase;letter-spacing:.04em">'
            +'<th style="padding:6px 10px">Week</th><th style="padding:6px 10px">Platform</th><th style="padding:6px 10px">Pillar</th><th style="padding:6px 10px">Idea</th><th style="padding:6px 10px"></th></tr></thead>'
            +'<tbody>'+calRows+'</tbody></table></div>'
            +'<p style="font-size:12px;color:var(--ink-3);margin:8px 0 0">Each "\u2192 Generate" opens the Studio with the goal and platform prefilled \u2014 review, then hit Generate.</p>':'')
          +'</div>';
      }
      async function buildStrategy(){
        var notes=(document.getElementById('stratNotes').value||'').trim();
        var btn=document.getElementById('stratBtn'); var note=document.getElementById('stratNote');
        var label=btn.textContent; btn.disabled=true; btn.textContent='Building\u2026'; note.textContent='Building your strategy\u2026 (20-40s)';
        try{
          var r=await fetch('/api/research/strategy',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({notes:notes})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; alert(j.error||'Could not build the strategy'); return; }
          note.textContent='Strategy grounded in your brand Brain and its ROI winners.';
          document.getElementById('strategyReport').innerHTML=renderStrategy(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; alert('Could not build the strategy'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function buildPersonas(){
        var notes=(document.getElementById('perNotes').value||'').trim();
        var btn=document.getElementById('perBtn'); var note=document.getElementById('perNote');
        var label=btn.textContent; btn.disabled=true; btn.textContent='Building\u2026'; note.textContent='Building personas\u2026 (15-30s)';
        try{
          var r=await fetch('/api/research/personas',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({notes:notes})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; alert(j.error||'Could not build personas'); return; }
          note.textContent='Personas grounded in your brand Brain.';
          document.getElementById('personasReport').innerHTML=renderPersonas(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; alert('Could not build personas'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function buildBenchmark(){
        var topic=(document.getElementById('bmTopic').value||'').trim();
        var urls=(document.getElementById('bmUrls').value||'').split('\\n').map(function(s){return s.trim();}).filter(Boolean);
        var btn=document.getElementById('bmBtn'); var note=document.getElementById('bmNote');
        if(!topic){ alert('Enter an industry/topic first'); return; }
        var label=btn.textContent; btn.disabled=true; btn.textContent='Benchmarking\u2026'; note.textContent='Benchmarking\u2026 (15-30s)';
        try{
          var r=await fetch('/api/research/benchmark',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({topic:topic,sourceUrls:urls})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; alert(j.error||'Could not build the benchmark'); return; }
          note.textContent=urls.length?'Your numbers vs sourced industry figures.':'Your numbers vs industry estimates \u2014 add source URLs to ground them.';
          document.getElementById('benchmarkReport').innerHTML=renderBenchmark(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; alert('Could not build the benchmark'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function buildMarket(){
        var topic=(document.getElementById('mktTopic').value||'').trim();
        var urls=(document.getElementById('mktUrls').value||'').split('\\n').map(function(s){return s.trim();}).filter(Boolean);
        var useSearch=document.getElementById('mktSearch').checked;
        var btn=document.getElementById('mktBtn'); var note=document.getElementById('mktNote');
        if(!topic){ alert('Enter a topic first'); return; }
        if(!urls.length&&!useSearch){ alert('Paste at least one source URL, or tick "Search the web instead".'); return; }
        var body=urls.length?{topic:topic,sourceUrls:urls}:{topic:topic,search:true};
        var label=btn.textContent; btn.disabled=true; btn.textContent='Researching\u2026'; note.textContent='Researching\u2026 (20-40s)';
        try{
          var r=await fetch('/api/research/market',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
          var j=await r.json();
          if(!r.ok){
            note.textContent='';
            if(r.status===503&&j.configured===false){ alert("Web search isn't turned on yet \u2014 paste source URLs, or add a search key."); }
            else{ alert(j.error||'Could not build the market report'); }
            return;
          }
          note.textContent='Cited market report \u2014 every figure links to its source.';
          document.getElementById('marketReport').innerHTML=renderMarket(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; alert('Could not build the market report'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function analyze(){
        var urlEl=document.getElementById('compUrl');
        var btn=document.getElementById('compBtn');
        var note=document.getElementById('compNote');
        var url=urlEl.value.trim();
        if(!url){ alert('Paste a competitor URL first'); return; }
        var label=btn.textContent;
        btn.disabled=true; btn.textContent='Reading\u2026'; note.textContent='Reading their site\u2026 (10-20s)';
        try{
          var r=await fetch('/api/research/competitor',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url:url})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; alert(j.error||'Could not analyze that URL'); return; }
          note.textContent='Grounded teardown from their live site.';
          document.getElementById('compReport').innerHTML=renderReport(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; alert('Could not analyze that URL'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function loadReports(){
        var r=await fetch('/api/research');
        if(!r.ok){ document.getElementById('reportList').innerHTML='<p class="pm-note">Could not load your reports \u2014 refresh to try again.</p>'; return; }
        var d=await r.json(); var reports=d.reports||[];
        document.getElementById('reportList').innerHTML=reports.length? reports.map(function(x){
          var when=new Date(x.created_at).toLocaleDateString();
          var KINDS={market:'Market',personas:'Personas',benchmark:'Benchmark',strategy:'Strategy',competitor:'Competitor'};
          // Prototype-free: an unknown kind must fall back to a label, never resolve to
          // Object.prototype.constructor.
          var label=Object.prototype.hasOwnProperty.call(KINDS,x.kind)?KINDS[x.kind]:'Competitor';
          return '<div class="pm-item">'
            +'<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px"><span class="pill pill-accent">'+esc(label)+'</span> '
            +'<strong>'+esc(x.title)+'</strong>'
            +'<span class="pm-meta"> \xB7 '+esc(when)+'</span></span>'
            +'<button type="button" class="btn btn-sm" data-rep-act="view" data-rep-id="'+esc(x.id)+'">View</button>'
            +'<button type="button" class="btn btn-sm" data-rep-act="share" data-rep-id="'+esc(x.id)+'">Share</button>'
            +'<button type="button" class="btn btn-sm btn-danger" data-rep-act="del" data-rep-id="'+esc(x.id)+'">Delete</button>'
            +'</div>'
            +'<div id="share_'+esc(x.id)+'" class="pm-inset" style="display:none;margin-top:10px"></div>'
            +'</div>';
        }).join('') : '<div class="pm-empty"><strong>No reports yet</strong>Build a market report or analyze a competitor above.</div>';
      }
      // ONE delegated listener for the whole list. See the escaper note at the top:
      // an id inside an inline onclick is decoded twice, which is what kept this page
      // on a weaker escaper until the handlers moved to data-*.
      document.getElementById('reportList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-rep-act]'):null;
        if(!b) return;
        var id=b.dataset.repId;
        if(b.dataset.repAct==='view') viewReport(id);
        else if(b.dataset.repAct==='share') shareReport(id);
        else delReport(id);
        return;
      });
      async function shareReport(id){
        var box=document.getElementById('share_'+id);
        var r=await fetch('/api/research/'+id+'/share',{method:'POST',headers:{'content-type':'application/json'}});
        if(!r.ok){ alert((await r.json()).error||'Could not create a share link'); return; }
        var d=await r.json();
        box.style.display='block';
        // The URL goes into value="" (escaped) and into the anchor's href (encodeURI).
        // It is NOT re-escaped into a JS string for the Copy button \u2014 that button reads
        // it back out of the input next to it, which is a single context.
        box.innerHTML='<div class="pm-meta" style="margin-bottom:7px">Anyone with this link can view this report.</div>'
          +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
          +'<input readonly class="mono shareUrl" value="'+esc(d.url)+'" onclick="this.select()" style="flex:1;min-width:220px;margin:0" />'
          +'<button type="button" class="btn btn-sm" data-share-act="copy" data-rep-id="'+esc(id)+'">Copy</button>'
          +'<a class="btn btn-sm" href="'+encodeURI(d.url)+'" target="_blank" rel="noopener">Open</a>'
          +'<button type="button" class="btn btn-sm btn-danger" data-share-act="revoke" data-rep-id="'+esc(id)+'">Revoke</button>'
          +'</div>';
        var b=box.querySelector('[data-share-act="copy"]');
        if(b) b.addEventListener('click',function(){ copyShare(id); });
        var rv=box.querySelector('[data-share-act="revoke"]');
        if(rv) rv.addEventListener('click',function(){ revokeShare(id); });
      }
      function copyShare(id){
        var box=document.getElementById('share_'+id);
        var inp=box&&box.querySelector('.shareUrl'); if(!inp) return;
        inp.select();
        try{ navigator.clipboard.writeText(inp.value); }catch(e){}
      }
      async function revokeShare(id){
        var r=await fetch('/api/research/'+id+'/share',{method:'DELETE'});
        if(!r.ok){ alert((await r.json()).error||'Could not revoke'); return; }
        var box=document.getElementById('share_'+id); if(box){ box.style.display='none'; box.innerHTML=''; }
      }
      async function viewReport(id){
        var r=await fetch('/api/research/'+id); if(!r.ok){ alert('Could not load report'); return; }
        var d=await r.json();
        if(d.kind==='market'){
          var m=document.getElementById('marketReport');
          m.innerHTML=renderMarket(d.content); m.scrollIntoView({behavior:'smooth'});
        } else if(d.kind==='personas'){
          var pe=document.getElementById('personasReport');
          pe.innerHTML=renderPersonas(d.content); pe.scrollIntoView({behavior:'smooth'});
        } else if(d.kind==='benchmark'){
          var be=document.getElementById('benchmarkReport');
          be.innerHTML=renderBenchmark(d.content); be.scrollIntoView({behavior:'smooth'});
        } else if(d.kind==='strategy'){
          var se=document.getElementById('strategyReport');
          se.innerHTML=renderStrategy(d.content); se.scrollIntoView({behavior:'smooth'});
        } else {
          var cel=document.getElementById('compReport');
          cel.innerHTML=renderReport(d.content); cel.scrollIntoView({behavior:'smooth'});
        }
      }
      async function delReport(id){
        if(!confirm('Delete this report? This cannot be undone.')) return;
        var r=await fetch('/api/research/'+id,{method:'DELETE'});
        if(!r.ok){ alert((await r.json()).error||'Could not delete'); return; }
        await loadReports();
      }
      loadReports();
    ` } })
] }), "Research");
var Campaigns = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Campaigns \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/campaigns" }), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Campaigns",
      title: "Money, grouped",
      lede: "Group posts into a campaign and watch its budget, goal and ROI in one place \u2014 including any budget change still waiting for sign-off."
    }
  ),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
    /* @__PURE__ */ jsxDEV(Panel, { title: "New campaign", sub: "Group posts into a campaign and track its budget, goal and ROI in one place.", children: /* @__PURE__ */ jsxDEV("form", { onsubmit: "return createCampaign(this)", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px", children: [
        /* @__PURE__ */ jsxDEV("div", { style: "flex:2;min-width:200px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Name" }),
          /* @__PURE__ */ jsxDEV("input", { name: "name", required: true, placeholder: "e.g. Ramadan Launch", style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { style: "flex:2;min-width:180px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Goal" }),
          /* @__PURE__ */ jsxDEV("input", { name: "goal", placeholder: "e.g. awareness, sales", style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:120px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Budget ($)" }),
          /* @__PURE__ */ jsxDEV("input", { name: "budget", type: "number", min: "0", step: "0.01", placeholder: "0.00", style: "margin:2px 0" })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px;margin-top:10px", children: [
        /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:150px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Starts" }),
          /* @__PURE__ */ jsxDEV("input", { name: "starts", type: "date", style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:150px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Ends" }),
          /* @__PURE__ */ jsxDEV("input", { name: "ends", type: "date", style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-solid", id: "createBtn", children: "Create campaign" })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "Your campaigns", children: /* @__PURE__ */ jsxDEV("div", { id: "campList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) }) }),
    /* @__PURE__ */ jsxDEV(Panel, { id: "detailCard", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", style: "align-items:center", children: [
        /* @__PURE__ */ jsxDEV("h2", { id: "d_name", style: "flex:1;min-width:180px", children: "\u2014" }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm btn-quiet", onclick: "closeDetail()", children: "Close" })
      ] }),
      /* @__PURE__ */ jsxDEV("p", { id: "d_meta", class: "pm-meta", style: "margin:0 0 14px" }),
      /* @__PURE__ */ jsxDEV("div", { id: "d_kpis", class: "pm-stats", style: "margin-bottom:14px" }),
      /* @__PURE__ */ jsxDEV("div", { id: "d_budgetwrap", style: "margin-bottom:16px" }),
      /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:8px", children: [
        /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:200px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Assign a post" }),
          /* @__PURE__ */ jsxDEV("select", { id: "assignSelect", style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", onclick: "assignPost()", children: "Assign" })
      ] }),
      /* @__PURE__ */ jsxDEV("h3", { style: "margin:18px 0 6px", children: "Posts in this campaign" }),
      /* @__PURE__ */ jsxDEV("div", { id: "d_posts" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      .cmp-card{border-top:1px solid var(--hairline-2);padding:16px 0;display:flex;gap:14px;
        justify-content:space-between;align-items:center;flex-wrap:wrap}
      .cmp-card:first-child{border-top:none}
      .cmp-name{font-weight:640;font-size:16px;letter-spacing:-.018em}
      .cmp-sub{font-size:12px;color:var(--ink-3);margin-top:3px}
      .cmp-stats{display:flex;gap:18px;flex-wrap:wrap;align-items:center}
      .cmp-stat small{display:block;font-size:10.5px;color:var(--ink-3);text-transform:uppercase;
        letter-spacing:.075em;font-weight:640}
      .cmp-stat strong{font-size:16px;font-variant-numeric:tabular-nums}
      .cmp-stat strong.loss{color:var(--bad)}
      /* Budget bar. Rounded ends, never a capsule \u2014 the house rule is no circles. */
      .bbar{background:var(--glass-2);border-radius:var(--r-chip);height:10px;overflow:hidden;
        min-width:140px;box-shadow:inset 0 0 0 1px var(--hairline-2)}
      .bbar > i{display:block;height:100%;background:var(--accent);border-radius:var(--r-chip)}
      .bbar > i.over{background:var(--bad)}
      .prow{border-top:1px solid var(--hairline-2);padding:11px 0;display:flex;gap:10px;
        justify-content:space-between;align-items:flex-start}
    ` } }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper. Campaign names land in a quoted ATTRIBUTE
      // (the budget bar's title) as well as in text, where '<'-only is not escaping.
      var money=c=>'$'+((Number(c)||0)/100).toFixed(2);
      var toCents=v=>{var n=Number(v);return Number.isFinite(n)?Math.max(0,Math.round(n*100)):0;};
      var toMs=v=>{if(!v)return null;var t=Date.parse(v);return Number.isFinite(t)?t:null;};
      var openId=null;

      async function createCampaign(f){ event.preventDefault();
        var btn=document.getElementById('createBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Creating\u2026';
        try{
          var fd=new FormData(f);
          var payload={ name:(fd.get('name')||'').trim(), goal:(fd.get('goal')||'')||null,
            budget_cents:toCents(fd.get('budget')), starts_at:toMs(fd.get('starts')), ends_at:toMs(fd.get('ends')) };
          var r=await fetch('/api/campaigns',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
          var jd=await r.json();
          if(!r.ok){ alert(jd.error||'Could not create'); return false; }
          if(jd.budget_pending) alert('Campaign created. The budget you entered needs approval before it takes effect \u2014 it is waiting in the review queue.');
          f.reset(); await loadCampaigns();
        } finally { btn.disabled=false; btn.textContent=label; }
        return false;
      }

      // WHAT THE REQUESTER NEEDS TO KNOW: the number they typed is NOT the number being
      // spent against yet. Without this the campaign simply shows its old budget and the
      // edit looks like it silently failed.
      function pendingBudgetHtml(cp){
        if(cp.budget_status!=='pending_review'||cp.pending_budget_cents==null) return '';
        return '<div style="font-size:12px;color:var(--accent-ink);font-weight:600;margin-top:6px">'
          +esc('\u23F3 '+money(cp.pending_budget_cents)+' awaiting approval \u2014 the budget is still '+money(cp.budget_cents))
          +'</div>';
      }
      function budgetBar(roi){
        var pct=roi.budget_used_pct;
        var w=pct==null?0:Math.min(100,pct);
        var over=pct!=null&&pct>100;
        var lbl=pct==null?'No budget set':(money(roi.spend_cents)+' of '+money(roi.budget_cents)+' ('+pct.toFixed(0)+'%)');
        return '<div class="bbar" title="'+esc(lbl)+'"><i class="'+(over?'over':'')+'" style="width:'+w+'%"></i></div>'
          +'<div class="cmp-sub">'+esc(lbl)+'</div>';
      }

      async function loadCampaigns(){
        var r=await fetch('/api/campaigns'); if(!r.ok){ document.getElementById('campList').innerHTML='<p style="color:var(--accent-ink)">Could not load.</p>'; return; }
        var d=await r.json();
        var list=d.campaigns||[];
        if(!list.length){ document.getElementById('campList').innerHTML='<div class="pm-empty"><strong>No campaigns yet</strong>Create your first one above.</div>'; return; }
        document.getElementById('campList').innerHTML=list.map(function(cp){
          var roi=cp.roi;
          var roiTxt=roi.roi_pct==null?'\u2014':roi.roi_pct.toFixed(0)+'%';
          var roiCls=(roi.profit_cents<0)?' loss':'';
          return '<div class="cmp-card">'
            +'<div style="flex:1;min-width:200px"><div class="cmp-name">'+esc(cp.name)+'</div>'
              +'<div class="cmp-sub">'+(cp.goal?esc(cp.goal)+' \xB7 ':'')+roi.postCount+' post'+(roi.postCount===1?'':'s')+'</div>'
              +pendingBudgetHtml(cp)
              +'<div style="margin-top:8px;max-width:280px">'+budgetBar(roi)+'</div></div>'
            +'<div class="cmp-stats">'
              +'<div class="cmp-stat"><small>Revenue</small><strong>'+money(roi.revenue_cents)+'</strong></div>'
              +'<div class="cmp-stat"><small>Spend</small><strong>'+money(roi.spend_cents)+'</strong></div>'
              +'<div class="cmp-stat"><small>ROI</small><strong class="'+(roiCls.trim())+'">'+roiTxt+'</strong></div>'
              +'<button type="button" class="btn btn-sm" data-cmp-act="open" data-cmp-id="'+esc(cp.id)+'">View</button>'
              +'<button type="button" class="btn btn-sm btn-danger" data-cmp-act="del" data-cmp-id="'+esc(cp.id)+'">Delete</button>'
            +'</div></div>';
        }).join('');
        if(openId) openDetail(openId);
      }
      // data-* + delegation, never an id spliced into an inline handler.
      document.getElementById('campList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-cmp-act]'):null;
        if(!b) return;
        if(b.dataset.cmpAct==='open') openDetail(b.dataset.cmpId); else delCampaign(b.dataset.cmpId);
      });
      document.getElementById('d_posts').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-unassign-id]'):null;
        if(b) unassignPost(b.dataset.unassignId);
      });

      async function delCampaign(id){
        if(!confirm('Delete this campaign? Its posts are kept and simply unassigned.')) return;
        var r=await fetch('/api/campaigns/'+id,{method:'DELETE'});
        if(!r.ok){ alert((await r.json()).error||'Could not delete'); return; }
        if(openId===id) closeDetail();
        await loadCampaigns();
      }

      function closeDetail(){ openId=null; document.getElementById('detailCard').style.display='none'; }

      async function openDetail(id){
        openId=id;
        var r=await fetch('/api/campaigns/'+id);
        if(!r.ok){ closeDetail(); return; }
        var d=await r.json();
        var cp=d.campaign, roi=d.roi;
        document.getElementById('detailCard').style.display='block';
        document.getElementById('d_name').textContent=cp.name;
        var meta=[];
        if(cp.goal) meta.push('Goal: '+cp.goal);
        if(cp.starts_at) meta.push('From '+new Date(cp.starts_at).toLocaleDateString());
        if(cp.ends_at) meta.push('to '+new Date(cp.ends_at).toLocaleDateString());
        document.getElementById('d_meta').textContent=meta.join(' \xB7 ');
        var roiTxt=roi.roi_pct==null?'\u2014':roi.roi_pct.toFixed(1)+'%';
        var roasTxt=roi.roas==null?'\u2014':roi.roas.toFixed(2)+'x';
        document.getElementById('d_kpis').innerHTML=
           '<div class="pm-stat lead"><span class="k">ROI</span><strong class="v">'+roiTxt+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Revenue</span><strong class="v">'+money(roi.revenue_cents)+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Spend</span><strong class="v">'+money(roi.spend_cents)+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Profit</span><strong class="v"'+(roi.profit_cents<0?' style="color:var(--bad)"':'')+'>'+money(roi.profit_cents)+'</strong></div>'
          +'<div class="pm-stat"><span class="k">ROAS</span><strong class="v">'+roasTxt+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Posts</span><strong class="v">'+esc(String(roi.postCount))+'</strong></div>';
        document.getElementById('d_budgetwrap').innerHTML='<label style="font-size:12px">Budget utilization</label>'+budgetBar(roi)+pendingBudgetHtml(cp);
        // posts in campaign
        var posts=d.posts||[];
        // The body used to be chopped at 80 characters with nothing to say it had been
        // \u2014 the same defect as the queue's fade, just silent. Full body, collapsed, with
        // the shared disclosure under it.
        document.getElementById('d_posts').innerHTML=posts.length?posts.map(function(p){
          return '<div class="prow"><div style="flex:1;min-width:180px">'
            +'<span class="pill">'+esc(p.platform)+'</span>'
            +'<div class="pm-clamp" style="margin-top:6px">'
              +'<div class="pm-clamp-body" data-clamp-body id="cpb_'+esc(p.id)+'">'+esc(p.body||'')+'</div>'
              +clampToggle('cpb_'+p.id)
            +'</div></div>'
            +'<button type="button" class="btn btn-sm" data-unassign-id="'+esc(p.id)+'">Remove</button></div>';
        }).join(''):'<div class="pm-empty"><strong>No posts yet</strong>Assign one above.</div>';
        clampSync(document.getElementById('d_posts'));
        // unassigned posts for the dropdown
        var pr=await fetch('/api/studio/posts'); var all=(pr.ok?(await pr.json()).posts:[])||[];
        var free=all.filter(function(p){ return p.campaign_id==null; });
        var sel=document.getElementById('assignSelect');
        sel.innerHTML=free.length?free.map(function(p){
          return '<option value="'+esc(p.id)+'">['+esc(p.platform)+'] '+esc((p.body||'').slice(0,60))+'</option>';
        }).join(''):'<option value="">No unassigned posts</option>';
        document.getElementById('detailCard').scrollIntoView({behavior:'smooth'});
      }

      async function assignPost(){
        if(!openId) return;
        var postId=document.getElementById('assignSelect').value;
        if(!postId){ alert('No post to assign.'); return; }
        var r=await fetch('/api/campaigns/'+openId+'/assign',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({postId:postId})});
        if(!r.ok){ alert((await r.json()).error||'Could not assign'); return; }
        await loadCampaigns();
      }
      async function unassignPost(postId){
        if(!openId) return;
        var r=await fetch('/api/campaigns/'+openId+'/unassign',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({postId:postId})});
        if(!r.ok){ alert((await r.json()).error||'Could not remove'); return; }
        await loadCampaigns();
      }
      loadCampaigns();
    ` } })
] }), "Campaigns");
var Queue = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Review queue \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/queue" }), children: [
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      /* THE FLAGSHIP: a review inbox a professional lives in. One decision per row.
         The post body is the hero \u2014 it gets the reading size and the room; the metadata
         that helps you decide sits in one quiet line above it, and the verdict lands
         last, where the eye finishes. A hairline separates rows; a whisper of hover tells
         you which one you are on. */
      .q-row{padding:20px 4px 22px;border-top:1px solid var(--hairline-2);
        margin:0 -4px;border-radius:var(--r-inner);
        transition:background var(--dur-fast) var(--ease)}
      .q-row:first-child{border-top:0}
      .q-row:hover{background:var(--hover-bg)}
      .q-meta{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:11px}
      .q-meta .who{margin-left:auto;font-family:var(--font-mono);font-variant-numeric:tabular-nums;
        font-size:11.5px;color:var(--ink-3);letter-spacing:0}
      /* The body reads like something you are meant to READ before you judge it \u2014 a notch
         larger than the base clamp, with the disclosure button as a real affordance. See
         CSS_DISCLOSURE in src/ui/design.tsx. */
      .q-row .pm-clamp-body{font-size:15.5px;line-height:1.58;color:var(--ink)}
      .q-verdict{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:14px}
      .q-verdict input{flex:1;min-width:190px;margin:0}
      /* Approve is the one primary action of a row, so it carries the accent \u2014 the
         reviewer's eye goes straight to the thing to click. Class stays "qDecide" (a test
         pins it verbatim); the look is applied here by the data-decision attribute so the
         accent lands only on approve, never on the danger Reject beside it. */
      .q-verdict .qDecide[data-decision="approved"],
      .q-verdict .bDecide[data-decision="approved"]{
        background:var(--accent);color:var(--accent-on);
        box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 1px 2px rgba(0,0,0,.12)}
      .q-verdict .qDecide[data-decision="approved"]:hover:not([disabled]),
      .q-verdict .bDecide[data-decision="approved"]:hover:not([disabled]){
        background:var(--accent-hover);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 4px 14px -4px var(--accent-wash)}
      /* A budget request is money, not a post \u2014 same inbox, its own reading. The struck
         old figure and the accent new figure read the DIRECTION of the change without
         arithmetic, and a left rule marks the row as a different KIND of thing. */
      .q-budget{padding-left:15px;box-shadow:inset 3px 0 0 var(--accent-wash)}
      .q-money{display:flex;align-items:baseline;gap:11px;margin:10px 0;
        font-family:var(--font-mono);font-variant-numeric:tabular-nums}
      .q-money .was{font-size:15px;color:var(--ink-3);text-decoration:line-through}
      .q-money .arw{color:var(--ink-3);font-size:15px}
      .q-money .now{font-size:26px;font-weight:680;color:var(--accent-ink);letter-spacing:-.025em}
      .st-cmt{border-left:2px solid var(--hairline);padding:3px 0 3px 11px;margin:7px 0}
      .st-cmt.decision{border-left-color:var(--accent)}
    ` } }),
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Review queue",
      title: "What is waiting on you",
      lede: "Longest-waiting first \u2014 whatever is holding someone up sits at the top. Posts and money, in one inbox."
    }
  ),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
    /* @__PURE__ */ jsxDEV(
      Panel,
      {
        title: "Waiting for review",
        sub: "Nothing here is live yet. Approve it and it moves on; reject it and the writer gets your note.",
        actions: /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV("span", { id: "qCount", class: "pill pill-accent", style: "display:none" }),
          /* @__PURE__ */ jsxDEV("select", { id: "qBrand", onchange: "loadQueue()", style: "width:auto;margin:0", "aria-label": "Filter by brand", children: /* @__PURE__ */ jsxDEV("option", { value: "", children: "all brands" }) })
        ] }),
        children: [
          /* @__PURE__ */ jsxDEV("div", { id: "queueList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) }),
          /* @__PURE__ */ jsxDEV("p", { id: "qReadOnly", class: "pm-note", style: "display:none", children: "You have read-only access \u2014 an approver decides on these." })
        ]
      }
    ),
    /* @__PURE__ */ jsxDEV(
      Panel,
      {
        id: "budgetCard",
        style: "display:none",
        title: "Budget approvals",
        sub: "Campaign budgets waiting for sign-off. The new amount is not being spent against until it is approved.",
        actions: /* @__PURE__ */ jsxDEV("span", { id: "bCount", class: "pm-meta" }),
        children: /* @__PURE__ */ jsxDEV("div", { id: "budgetList" })
      }
    )
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper from src/ui/design.tsx. Every id here travels
      // in a data-* attribute, never an inline handler \u2014 that is what makes it safe.
      var __canReview=false;
      var __canEdit=false;
      // Prototype-free (see the studio's map): an unknown brand id must resolve to
      // nothing, not to Object.prototype.constructor.
      var __brands=Object.create(null);
      var __threads=Object.create(null);
      var __threadOpen=Object.create(null);
      var __items=[];
      // The empty state is a real statement ("nothing is waiting"), so it must not
      // be shown before the first fetch has actually answered.
      var __loaded=false;
      // Humanised wait, coarse on purpose: the useful signal is "hours" vs "days",
      // not the exact minute.
      function waitingLabel(ms){
        var mins=Math.floor((Number(ms)||0)/60000);
        if(mins<1) return 'waiting under a minute';
        if(mins<60) return 'waiting '+mins+'m';
        var hrs=Math.floor(mins/60);
        if(hrs<24) return 'waiting '+hrs+'h';
        return 'waiting '+Math.floor(hrs/24)+'d';
      }
      function brandName(id){ return __brands[id]||'this brand'; }
      // WHO PUT THIS HERE. Cron/recurring posts land in pending_review with
      // submitted_by NULL \u2014 nobody submitted them, the system did \u2014 and the API
      // correctly returns submitted_by_email: null for them. Rendering that as a
      // blank ("Submitted by  \xB7 waiting 3h") reads like missing data; claiming
      // "someone on your team" is worse, because it is false and it sends a reviewer
      // looking for a person who does not exist. Say what actually happened.
      function submitterLabel(it){
        if(it.submitted_by_email) return 'Submitted by '+it.submitted_by_email;
        return 'Generated automatically';
      }
      // --- Multi-step approval progress --------------------------------------
      // The SERVER decides all of this (/api/studio/queue returns approvals,
      // can_approve and approve_blocked_reason, computed by the same pure policy module
      // the decision funnel uses). Nothing here is a control \u2014 a disabled button is a
      // courtesy, and the API 403s regardless of what this page draws.
      function blockedTitle(reason){
        if(reason==='self_approval') return 'You submitted this post \u2014 someone else must approve it';
        if(reason==='already_approved') return 'You have already approved this \u2014 it needs a different approver';
        return 'You cannot approve this post';
      }
      // The disabled attribute + its explanation, as one attribute string. A function
      // because it lands INSIDE a tag, where esc() on the title is the only thing
      // between a policy reason and an attribute-escape break.
      function blockAttr(it){
        if(it.can_approve!==false) return '';
        return ' disabled title="'+esc(blockedTitle(it.approve_blocked_reason))+'"';
      }
      function approvalHtml(it){
        var a=it.approvals;
        // A single-approval account is the default and says nothing extra: this line
        // would just be "0 of 1" noise on every row in the product.
        if(!a||!(a.need>1)) return '';
        var who=(a.approvers||[]).length
          ? ' \xB7 signed off by '+(a.approvers||[]).map(function(e){ return esc(e); }).join(', ')
          : '';
        var need=a.remaining>0 ? ' \xB7 needs '+a.remaining+' more' : ' \xB7 ready';
        // The signal in FORM, not just words: one pip per required sign-off, filled gold
        // as they land. The mono text stays for greyscale and for a screen reader.
        var pips='';
        for(var i=0;i<a.need;i++){ pips+='<span class="pm-pip'+(i<a.have?' on':'')+'"></span>'; }
        return '<div class="pm-prog"><span class="pm-pips">'+pips+'</span>'
          +'<span class="pm-prog-txt">'+esc(a.have+' of '+a.need+' approvals')+esc(need)
          +'<span class="who">'+who+'</span></span></div>';
      }
      var __meEmail='';
      var __isAdmin=false;
      async function loadRole(){
        try{
          const r=await fetch('/api/account'); if(!r.ok) return;
          const a=await r.json();
          __canReview=['approver','admin','owner'].indexOf(a.role)>=0;
          __isAdmin=['admin','owner'].indexOf(a.role)>=0;
          // editor+ may comment \u2014 a writer must be able to answer feedback on their
          // own work. Viewers stay read-only, exactly as the API enforces.
          __canEdit=['editor','approver','admin','owner'].indexOf(a.role)>=0;
          __meEmail=a.email||'';
          document.getElementById('qReadOnly').style.display=__canReview?'none':'block';
          renderQueue();
          renderBudgets();
        }catch(e){}
      }
      async function loadBrandList(){
        try{
          const r=await fetch('/api/brand/list'); if(!r.ok) return;
          const {brands}=await r.json();
          (brands||[]).forEach(function(b){ __brands[b.id]=b.name; });
          document.getElementById('qBrand').innerHTML='<option value="">all brands</option>'
            +(brands||[]).map(function(b){ return '<option value="'+esc(b.id)+'">'+esc(b.name)+'</option>'; }).join('');
          renderQueue();
        }catch(e){}
      }
      async function loadQueue(){
        try{
          var brandId=document.getElementById('qBrand').value;
          var url='/api/studio/queue'+(brandId?('?brandId='+encodeURIComponent(brandId)):'');
          const r=await fetch(url); if(!r.ok) return;
          const d=await r.json();
          __items=d.items||[];
          // An older server that does not send a budgets array must render an empty
          // money section, never a crash \u2014 the || [] is what makes this page survive a
          // rollback of the API. (No backticks in here: this whole script is a JS
          // template literal, and one would end it.)
          __budgets=d.budgets||[];
          __loaded=true;
          renderQueue();
          renderBudgets();
        }catch(e){}
      }
      // --- Budget approvals ---------------------------------------------------
      // Same rules as the post rows above: every value esc()'d (campaign names and
      // submitter emails are user-controlled and land in text AND quoted-attribute
      // positions), and the verdict buttons use data-* + delegation rather than an id
      // inside an inline onclick, which would be decoded twice.
      var __budgets=[];
      // Cents \u2192 money, formatted CLIENT-side so the page never has to trust a
      // pre-formatted string from the API. Integer cents in, "$1,234.56" out.
      function bmoney(c){
        var n=Number(c);
        if(!isFinite(n)) n=0;
        return '$'+(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
      }
      function budgetApprovalHtml(b){
        var a=b.approvals;
        if(!a||!(a.need>1)) return '';
        var who=(a.approvers||[]).length
          ? ' \xB7 signed off by '+(a.approvers||[]).map(function(e){ return esc(e); }).join(', ')
          : '';
        var need=a.remaining>0?(' \xB7 needs '+a.remaining+' more'):' \xB7 ready';
        var pips='';
        for(var i=0;i<a.need;i++){ pips+='<span class="pm-pip'+(i<a.have?' on':'')+'"></span>'; }
        return '<div class="pm-prog"><span class="pm-pips">'+pips+'</span>'
          +'<span class="pm-prog-txt">'+esc(a.have+' of '+a.need+' approvals')+esc(need)
          +'<span class="who">'+who+'</span></span></div>';
      }
      function renderBudgets(){
        var card=document.getElementById('budgetCard');
        card.style.display=__budgets.length?'block':'none';
        document.getElementById('bCount').textContent=__budgets.length?(__budgets.length+' waiting'):'';
        document.getElementById('budgetList').innerHTML=__budgets.map(function(b){
          // BOTH NUMBERS, ALWAYS. "approve $50,000" is not a decision anybody should
          // make without seeing what it replaces. The old figure is struck through so
          // the DIRECTION of the change reads without doing arithmetic.
          var from=bmoney(b.budget_cents), to=bmoney(b.pending_budget_cents);
          var who=b.submitted_by_email?('Requested by '+b.submitted_by_email):'Requested automatically';
          return '<div class="q-row q-budget">'
            +'<div class="q-meta"><span class="pill pill-accent">budget</span>'
              +'<strong>'+esc(b.name)+'</strong>'
              +'<span class="who">'+esc(waitingLabel(b.waiting_ms))+'</span></div>'
            +'<div class="q-money"><span class="was">'+esc(from)+'</span>'
              +'<span class="arw">\u2192</span><span class="now">'+esc(to)+'</span></div>'
            +'<div class="pm-meta">'+esc(who)+'</div>'
            +budgetApprovalHtml(b)
            +(__canReview
              ? '<div class="q-verdict">'
                +'<input class="bnote" data-campaign-id="'+esc(b.id)+'" placeholder="note (optional) \u2014 the requester will be notified with this note">'
                +'<button type="button" class="bDecide" data-campaign-id="'+esc(b.id)+'" data-decision="approved"'+budgetBlockAttr(b)+'>Approve budget</button>'
                +'<button type="button" class="btn-danger bDecide" data-campaign-id="'+esc(b.id)+'" data-decision="rejected">Reject</button>'
                +'</div>'
              : '')
            +'</div>';
        }).join('');
      }
      function budgetBlockAttr(b){
        if(b.can_approve!==false) return '';
        var r=b.approve_blocked_reason;
        var t=r==='self_approval'?'You requested this budget \u2014 someone else must approve it'
          :(r==='already_approved'?'You have already approved this \u2014 it needs a different approver'
          :'You cannot approve this budget');
        return ' disabled title="'+esc(t)+'"';
      }
      document.getElementById('budgetList').addEventListener('click',function(ev){
        var t=ev.target; if(!t||!t.closest) return;
        var dec=t.closest('.bDecide');
        if(!dec||!dec.dataset.campaignId||dec.disabled) return;
        // The note is read from the SAME ROW via the DOM, never by building a selector
        // out of an id \u2014 an id in a selector string is one more place a value has to be
        // escaped correctly, and the element is right here.
        var row=dec.parentElement?dec.parentElement.querySelector('.bnote'):null;
        decideBudget(dec.dataset.campaignId,dec.dataset.decision,row);
      });
      async function decideBudget(id,decision,noteEl){
        var note=noteEl?(noteEl.value||'').trim():'';
        var payload={decision:decision};
        if(note) payload.note=note;
        const r=await fetch('/api/campaigns/'+encodeURIComponent(id)+'/budget-review',
          {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok){ alert((await r.json().catch(function(){return {};})).error||'error'); await loadQueue(); return; }
        var out=await r.json().catch(function(){return {};});
        // A PARTIAL approval leaves the money exactly where it was, so without saying so
        // the click looks like it did nothing.
        if(out&&out.approval&&out.changed===false&&out.approval.remaining>0){
          alert('Approval recorded \u2014 '+out.approval.have+' of '+out.approval.need
            +'. This budget still needs '+out.approval.remaining+' more before it takes effect.');
        }
        await loadQueue();
      }
      function renderQueue(){
        var qc=document.getElementById('qCount');
        qc.textContent=__items.length?(__items.length+' waiting on you'):'';
        qc.style.display=__items.length?'inline-flex':'none';
        document.getElementById('queueList').innerHTML=__items.map(function(it){
          return '<div class="q-row">'
            +'<div class="q-meta"><span class="pill">'+esc(it.platform)+'</span>'
              +'<span class="muted">'+esc(brandName(it.brand_id))+'</span>'
              +'<span class="who">'+esc(waitingLabel(it.waiting_ms))+'</span></div>'
            // THE BODY, READABLE. It stays collapsed by default \u2014 the queue's whole
            // value is scanning many items at once \u2014 but the clip is now an
            // affordance, not a wall: clampToggle() emits a real <button> carrying
            // aria-expanded and aria-controls, and the one document-level listener in
            // the design module grows the body in place. The id is the SAME one on
            // both elements, so the control and the region it controls agree.
            +'<div class="pm-clamp">'
              +'<div class="pm-clamp-body" data-clamp-body id="qb_'+esc(it.id)+'">'+esc(it.body)+'</div>'
              +clampToggle('qb_'+it.id)
            +'</div>'
            +'<div class="pm-meta" style="margin-top:9px">'+esc(submitterLabel(it))+'</div>'
            // The note placeholder below used to claim the note was delivered to the
            // submitter when no notification system existed and nothing was sent
            // anywhere. It genuinely is delivered now, so the copy states what actually
            // happens \u2014 and it holds for approvals too, not just rejections.
            // MULTI-STEP APPROVAL: how far this post has got, and who has already put
            // their name to it. Rendered for every reader, not just approvers \u2014 "this
            // is one signature short" is exactly what a writer wants to know too.
            +approvalHtml(it)
            // The verdict buttons use data-* + delegation, never an id interpolated
            // into an inline handler: an escaped value inside onclick is decoded TWICE
            // (HTML parser, then JS parser), which is how an escaper that looks right
            // stops being one. Approve is disabled when the server says this user
            // cannot cast \u2014 a courtesy only; the API 403s either way.
            +(__canReview
              ? '<div class="q-verdict">'
                +'<input id="qnote_'+esc(it.id)+'" placeholder="note (optional) \u2014 the submitter will be notified with this note">'
                +'<button type="button" class="qDecide" data-post-id="'+esc(it.id)+'" data-decision="approved"'+blockAttr(it)+'>Approve</button>'
                +'<button type="button" class="btn-danger qDecide" data-post-id="'+esc(it.id)+'" data-decision="rejected">Reject</button>'
                +'</div>'
              : '')
            // Review rounds: the conversation that produced (or is producing) the
            // decision, right where the decision gets made.
            +'<div style="margin-top:8px">'
              +'<button type="button" class="btn btn-sm btn-quiet cmtToggle" data-post-id="'+esc(it.id)+'">Comments</button>'
              +'<div id="cmt_'+esc(it.id)+'" style="'+(__threadOpen[it.id]?'':'display:none')+'">'
              +(__threadOpen[it.id]?threadHtml(it.id):'')+'</div>'
            +'</div>'
            +'</div>';
        }).join('') || (__loaded
          ? '<div class="pm-empty"><strong>Nothing waiting for review</strong>You are all caught up.</div>'
          // NOT the empty state. "You are all caught up" is a claim about the server's
          // answer, and before the first fetch lands there is no answer to report \u2014 so
          // the placeholder that reserved the layout goes back in its place.
          : skelHtml(3));
        // Hide the disclosure on rows that never overflowed. Same task as the write
        // above, so this lands before paint and nothing flickers.
        clampSync(document.getElementById('queueList'));
      }
      // --- Review rounds (comment thread) ------------------------------------
      // Same shape as the studio's, and the same rules: lazy load on first open,
      // decisions rendered distinctly from remarks, esc() on every value, and
      // data-* + delegation instead of ids inside inline handlers.
      function relTime(ms){
        var diff=Date.now()-(Number(ms)||0);
        if(diff<60000) return 'just now';
        var mins=Math.floor(diff/60000); if(mins<60) return mins+'m ago';
        var hrs=Math.floor(mins/60); if(hrs<24) return hrs+'h ago';
        return Math.floor(hrs/24)+'d ago';
      }
      function threadHtml(postId){
        var rows=__threads[postId];
        // Same placeholder shape as every other list on the product, so 'still
        // loading' looks like one thing wherever the reader meets it.
        if(!rows) return skelHtml(2);
        var body=rows.map(function(c){
          var decision=(c.kind==='decision');
          var who=c.author_email?esc(c.author_email):'the system';
          var mine=(!!c.author_email&&c.author_email===__meEmail);
          return '<div class="st-cmt'+(decision?' decision':'')+'">'
            +'<div class="pm-meta">'
              +(decision?'<b style="color:var(--accent-ink)">decision</b> \xB7 ':'')
              +who+' \xB7 '+esc(relTime(c.created_at))
              +((mine||__isAdmin)?' \xB7 <button type="button" class="btn btn-sm btn-quiet cmtDel" data-comment-id="'+esc(c.id)+'" data-post-id="'+esc(c.post_id)+'" style="color:var(--bad);padding:0 2px">delete</button>':'')
            +'</div>'
            +'<div style="white-space:pre-wrap;margin-top:3px;font-size:14px">'+esc(c.body)+'</div>'
            +'</div>';
        }).join('') || '<div class="pm-note">No comments yet \u2014 ask for what you need changed.</div>';
        return body+(__canEdit
          ? '<div style="display:flex;gap:6px;margin-top:8px">'
            +'<input class="cmtInput" data-post-id="'+esc(postId)+'" placeholder="Add a comment\u2026" style="flex:1;margin:0">'
            +'<button type="button" class="btn btn-sm cmtSend" data-post-id="'+esc(postId)+'">Comment</button>'
            +'</div>'
          : '');
      }
      function paintThread(postId){
        var box=document.getElementById('cmt_'+postId);
        if(box) box.innerHTML=threadHtml(postId);
      }
      async function loadThread(postId){
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments');
          if(!r.ok) return;
          const {comments}=await r.json();
          __threads[postId]=comments||[];
        }catch(e){ __threads[postId]=[]; }
        paintThread(postId);
      }
      async function sendComment(postId,input){
        var body=(input.value||'').trim();
        if(!body) return;
        input.disabled=true;
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments',
            {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({body:body})});
          if(!r.ok){alert((await r.json().catch(function(){return {};})).error||'error');return;}
          input.value='';
          await loadThread(postId);
        } finally { input.disabled=false; }
      }
      async function removeComment(commentId,postId){
        if(!confirm('Delete this comment?')) return;
        const r=await fetch('/api/studio/comments/'+encodeURIComponent(commentId),{method:'DELETE'});
        if(!r.ok){alert((await r.json().catch(function(){return {};})).error||'error');return;}
        await loadThread(postId);
      }
      document.getElementById('queueList').addEventListener('click',function(ev){
        var t=ev.target; if(!t||!t.closest) return;
        var dec=t.closest('.qDecide');
        if(dec&&dec.dataset.postId&&!dec.disabled){ decide(dec.dataset.postId,dec.dataset.decision); return; }
        var toggle=t.closest('.cmtToggle');
        if(toggle&&toggle.dataset.postId){
          var pid=toggle.dataset.postId;
          __threadOpen[pid]=!__threadOpen[pid];
          var box=document.getElementById('cmt_'+pid);
          if(box) box.style.display=__threadOpen[pid]?'block':'none';
          if(__threadOpen[pid]&&!__threads[pid]){ paintThread(pid); loadThread(pid); }
          return;
        }
        var send=t.closest('.cmtSend');
        if(send&&send.dataset.postId){
          var box2=document.getElementById('cmt_'+send.dataset.postId);
          var input=box2?box2.querySelector('.cmtInput'):null;
          if(input) sendComment(send.dataset.postId,input);
          return;
        }
        var del=t.closest('.cmtDel');
        if(del&&del.dataset.commentId) removeComment(del.dataset.commentId,del.dataset.postId||'');
      });
      document.getElementById('queueList').addEventListener('keydown',function(ev){
        if(ev.key!=='Enter') return;
        var t=ev.target; if(!t||!t.classList||!t.classList.contains('cmtInput')) return;
        ev.preventDefault();
        if(t.dataset.postId) sendComment(t.dataset.postId,t);
      });
      async function decide(id,decision){
        var noteEl=document.getElementById('qnote_'+id);
        var note=noteEl?(noteEl.value||'').trim():'';
        var payload={decision:decision};
        if(note) payload.note=note;
        const r=await fetch('/api/studio/posts/'+encodeURIComponent(id)+'/review',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok){ alert((await r.json().catch(function(){return {};})).error||'error'); return; }
        // A PARTIAL approval leaves the post exactly where it was, so without saying so
        // the click looks like it did nothing. The server's own sentence is used rather
        // than one composed here, so the page cannot describe the state differently.
        var out=await r.json().catch(function(){return {};});
        if(out&&out.approval&&out.changed===false&&out.approval.remaining>0){
          alert('Approval recorded \u2014 '+out.approval.have+' of '+out.approval.need
            +'. This post still needs '+out.approval.remaining+' more before it can go out.');
        }
        // The decision just wrote an entry into this post's thread; the cached copy
        // is stale. The post normally leaves the queue on decision, but not always
        // (an approve\u2192reject correction keeps it visible), so drop the cache rather
        // than rely on it disappearing.
        delete __threads[id];
        await loadQueue();
      }
      loadRole(); loadBrandList(); loadQueue();
    ` } })
] }), "Queue");
var Notifications = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Notifications \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, {}), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Notifications",
      title: "What's happened",
      lede: "Decisions on your posts, and anything waiting on you. These are yours alone \u2014 nobody else sees them."
    }
  ),
  /* @__PURE__ */ jsxDEV(
    Panel,
    {
      title: "Your notifications",
      sub: "Newest first. Every one links straight to the thing it is about.",
      actions: /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("span", { id: "nCount", class: "pm-meta" }),
        /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:7px;font-size:13px;color:var(--ink)", children: [
          /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "nUnreadOnly", onchange: "loadNotifs()" }),
          "Unread only"
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", onclick: "markAll()", children: "Mark all read" })
      ] }),
      children: /* @__PURE__ */ jsxDEV("div", { id: "notifList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) })
    }
  ),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper \u2014 the whole defence for these client-drawn rows.
      var __notifs=[];
      // The empty state is a real statement ("nothing here"), so it must not be shown
      // before the first fetch has actually answered.
      var __nLoaded=false;
      function whenLabel(ms){
        try{ return new Date(Number(ms)).toLocaleString(undefined,{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }
        catch(e){ return ''; }
      }
      // Where a notification points. A post decision deep-links to the post itself;
      // a submission points at the queue, which is where it gets actioned.
      function linkFor(n){
        if(n.entity_type!=='post'||!n.entity_id) return '/app';
        return n.kind==='post.submitted' ? '/queue' : '/app#post-'+encodeURIComponent(n.entity_id);
      }
      async function loadNotifs(){
        try{
          var unread=document.getElementById('nUnreadOnly').checked;
          const r=await fetch('/api/notifications'+(unread?'?unreadOnly=1':'')); if(!r.ok) return;
          const j=await r.json();
          __notifs=j.notifications||[];
          __nLoaded=true;
          render();
        }catch(e){}
      }
      function render(){
        var unread=__notifs.filter(function(n){ return !n.read_at; }).length;
        document.getElementById('nCount').textContent=unread?('\xB7 '+unread+' unread'):'';
        document.getElementById('notifList').innerHTML=__notifs.map(function(n){
          // esc() on EVERY interpolated value, including the ones going into href="\u2026"
          // and the onclick id \u2014 a bare quote, not a tag, is what breaks an attribute.
          return '<div class="pm-item" style="'+(n.read_at?'opacity:.58':'')+'">'
            +'<div class="pm-meta">'+esc(whenLabel(n.created_at))+' \xB7 '+esc(n.kind)+'</div>'
            +'<div style="font-weight:600;margin:5px 0 2px">'
              +(n.read_at?'':'<span class="pill pill-accent" style="margin-right:7px">new</span>')
              +esc(n.title)+'</div>'
            +(n.body?'<div class="muted" style="white-space:pre-wrap;margin:0 0 8px;font-size:14px">'+esc(n.body)+'</div>':'')
            +'<a class="btn btn-sm" href="'+esc(linkFor(n))+'">View \u2192</a>'
            +(n.read_at?'':' <button type="button" class="btn btn-sm btn-quiet nmark" data-id="'+esc(n.id)+'">Mark read</button>')
            +'</div>';
        }).join('') || (__nLoaded
          ? '<div class="pm-empty"><strong>Nothing yet</strong>Decisions on your posts will show up here.</div>'
          // Still loading is not the same statement as "nothing yet", and the gate is
          // the only thing that can tell them apart.
          : skelHtml(3));
      }
      // Delegated, NOT an inline onclick with the id spliced into it. An inline
      // handler would put the id through TWO decoders \u2014 the HTML attribute parser
      // runs before the JS parser, so an esc()'d quote (&#39;) would be decoded back
      // into a real quote and break out of the JS string literal. A data-* attribute
      // is a single context, and dataset hands the value back already decoded.
      document.getElementById('notifList').addEventListener('click',function(ev){
        var btn=ev.target.closest?ev.target.closest('.nmark'):null;
        if(btn&&btn.dataset.id) markOne(btn.dataset.id);
      });
      async function markOne(id){
        await fetch('/api/notifications/read',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids:[id]})});
        await loadNotifs();
      }
      async function markAll(){
        await fetch('/api/notifications/read',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({all:true})});
        await loadNotifs();
      }
      loadNotifs();
    ` } })
] }), "Notifications");
var Audit = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Audit trail \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/audit" }), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Audit trail",
      title: "Who did what",
      lede: "Every change to this account, newest first. Admins and owners only \u2014 the API refuses everyone else."
    }
  ),
  /* @__PURE__ */ jsxDEV("div", { id: "auditDenied", class: "pm-panel", style: "display:none", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Admins only" }),
    /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "The trail names who did what across the whole account, so it is limited to admins and owners." })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { id: "auditBody", class: "pm-panel", style: "display:none", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px;margin-bottom:14px", children: [
      /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:170px", children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Action" }),
        /* @__PURE__ */ jsxDEV("input", { id: "fltAction", placeholder: "e.g. post.approved", oninput: "queueTrail()", style: "margin:0" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Entity" }),
        /* @__PURE__ */ jsxDEV("select", { id: "fltEntityType", onchange: "loadTrail()", style: "width:auto;margin:0", children: [
          /* @__PURE__ */ jsxDEV("option", { value: "", children: "all entities" }),
          /* @__PURE__ */ jsxDEV("option", { value: "post", children: "post" }),
          /* @__PURE__ */ jsxDEV("option", { value: "brand", children: "brand" }),
          /* @__PURE__ */ jsxDEV("option", { value: "member", children: "member" }),
          /* @__PURE__ */ jsxDEV("option", { value: "account", children: "account" }),
          /* @__PURE__ */ jsxDEV("option", { value: "connection", children: "connection" }),
          /* @__PURE__ */ jsxDEV("option", { value: "billing", children: "billing" })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Actor" }),
        /* @__PURE__ */ jsxDEV("select", { id: "fltActor", onchange: "loadTrail()", style: "width:auto;margin:0", children: [
          /* @__PURE__ */ jsxDEV("option", { value: "", children: "anyone" }),
          /* @__PURE__ */ jsxDEV("option", { value: "human", children: "people" }),
          /* @__PURE__ */ jsxDEV("option", { value: "system", children: "system" })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Since" }),
        /* @__PURE__ */ jsxDEV("select", { id: "fltSince", onchange: "loadTrail()", style: "width:auto;margin:0", children: [
          /* @__PURE__ */ jsxDEV("option", { value: "0", children: "any time" }),
          /* @__PURE__ */ jsxDEV("option", { value: "1", children: "last 24 hours" }),
          /* @__PURE__ */ jsxDEV("option", { value: "7", children: "last 7 days" }),
          /* @__PURE__ */ jsxDEV("option", { value: "30", children: "last 30 days" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "pm-scroll", children: /* @__PURE__ */ jsxDEV("table", { class: "pm-tbl atbl", children: [
      /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { children: "When" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Who" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Action" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Entity" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Summary" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("tbody", { id: "auditRows", children: /* @__PURE__ */ jsxDEV(SkeletonRows, { cols: 5, rows: 4 }) })
    ] }) }),
    /* @__PURE__ */ jsxDEV("p", { class: "pm-note", children: "Showing the most recent 200 entries that match these filters." })
  ] }),
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      table.atbl td:first-child,table.atbl td:nth-child(3){font-family:var(--font-mono);font-size:12.5px}
      .sysbadge{display:inline-block;background:var(--glass-2);color:var(--ink-2);
        border-radius:var(--r-chip);font-size:11px;padding:2px 8px;font-weight:620;
        font-family:var(--font-mono);box-shadow:inset 0 0 0 1px var(--hairline-2)}
    ` } }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper. Summaries and actions are user-influenced.
      var __isAdmin=false;
      function whenLabel(ms){
        try{ return new Date(Number(ms)).toLocaleString(undefined,{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }
        catch(e){ return ''; }
      }
      // A cron/automated entry has no actor_user_id. Say "system" rather than
      // leaving the column blank, which would read as missing data.
      function actorCell(e){
        if(!e.actor_user_id) return '<span class="sysbadge">system</span>';
        return esc(e.actor_email||'unknown')+' <span style="color:var(--ink-3)">\xB7 '+esc(e.actor_role||'\u2014')+'</span>';
      }
      async function loadRole(){
        try{
          const r=await fetch('/api/account'); if(!r.ok) return;
          const a=await r.json();
          __isAdmin=['admin','owner'].indexOf(a.role)>=0;
          document.getElementById('auditBody').style.display=__isAdmin?'block':'none';
          document.getElementById('auditDenied').style.display=__isAdmin?'none':'block';
          if(__isAdmin) await loadTrail();
        }catch(e){}
      }
      // The action box filters as you type, so debounce it \u2014 one request per pause,
      // not one per keystroke.
      var __trailTimer=null;
      function queueTrail(){
        if(__trailTimer) clearTimeout(__trailTimer);
        __trailTimer=setTimeout(loadTrail,250);
      }
      async function loadTrail(){
        if(!__isAdmin) return;
        var q=new URLSearchParams();
        q.set('limit','200');
        var action=(document.getElementById('fltAction').value||'').trim();
        if(action) q.set('action',action);
        var et=document.getElementById('fltEntityType').value; if(et) q.set('entityType',et);
        var actor=document.getElementById('fltActor').value; if(actor) q.set('actor',actor);
        var days=Number(document.getElementById('fltSince').value)||0;
        if(days) q.set('since',String(Date.now()-days*86400000));
        const r=await fetch('/api/audit?'+q.toString());
        if(!r.ok){ document.getElementById('auditRows').innerHTML='<tr><td colspan="5" class="muted">Could not load the trail \u2014 refresh to try again.</td></tr>'; return; }
        const {entries}=await r.json();
        document.getElementById('auditRows').innerHTML=(entries||[]).map(function(e){
          return '<tr>'
            +'<td style="white-space:nowrap">'+esc(whenLabel(e.created_at))+'</td>'
            +'<td>'+actorCell(e)+'</td>'
            +'<td style="white-space:nowrap">'+esc(e.action)+'</td>'
            +'<td>'+esc(e.entity_type)+'</td>'
            +'<td>'+esc(e.summary||'')+'</td>'
            +'</tr>';
        }).join('') || '<tr><td colspan="5" style="color:var(--ink-3)">Nothing recorded yet for these filters.</td></tr>';
      }
      loadRole();
    ` } })
] }), "Audit");

// src/ui/brand-accent.ts
var DEFAULT_BRAND_HEX = "#1b2a44";
var LIGHT_BG = [237, 235, 231];
var DARK_BG = [30, 41, 60];
var AA = 4.55;
var HEX6 = /^#[0-9a-fA-F]{6}$/;
function normalizeBrandHex(input2) {
  return input2 && HEX6.test(input2) ? input2.toLowerCase() : DEFAULT_BRAND_HEX;
}
__name(normalizeBrandHex, "normalizeBrandHex");
function toRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}
__name(toRgb, "toRgb");
function clamp255(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}
__name(clamp255, "clamp255");
function toHex(rgb) {
  return "#" + rgb.map((c) => clamp255(c).toString(16).padStart(2, "0")).join("");
}
__name(toHex, "toHex");
function toLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
__name(toLinear, "toLinear");
function luminance(rgb) {
  return 0.2126 * toLinear(rgb[0]) + 0.7152 * toLinear(rgb[1]) + 0.0722 * toLinear(rgb[2]);
}
__name(luminance, "luminance");
function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}
__name(contrastRatio, "contrastRatio");
function rgbToHsl(rgb) {
  const r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h, s, l];
}
__name(rgbToHsl, "rgbToHsl");
function hue2rgb(p, q, t) {
  let x = t;
  if (x < 0) x += 1;
  if (x > 1) x -= 1;
  if (x < 1 / 6) return p + (q - p) * 6 * x;
  if (x < 1 / 2) return q;
  if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
  return p;
}
__name(hue2rgb, "hue2rgb");
function hslToRgb(h, s, l) {
  if (s === 0) {
    const v = clamp255(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    clamp255(hue2rgb(p, q, h + 1 / 3) * 255),
    clamp255(hue2rgb(p, q, h) * 255),
    clamp255(hue2rgb(p, q, h - 1 / 3) * 255)
  ];
}
__name(hslToRgb, "hslToRgb");
function inkFor(base, bg, target, direction) {
  if (contrastRatio(base, bg) >= target) return toHex(base);
  const [h, s] = rgbToHsl(base);
  let l = rgbToHsl(base)[2];
  for (let i = 0; i < 100; i++) {
    l = Math.max(0, Math.min(1, l + direction * 0.01));
    const sat = Math.min(1, s * (1 + i * 4e-3));
    const candidate = hslToRgb(h, sat, l);
    if (contrastRatio(candidate, bg) >= target) return toHex(candidate);
    if (l <= 0 || l >= 1) break;
  }
  return toHex(hslToRgb(h, s, direction < 0 ? 0.08 : 0.94));
}
__name(inkFor, "inkFor");
function brandPalette(input2) {
  const hex = normalizeBrandHex(input2);
  const rgb = toRgb(hex);
  const [h, s, l] = rgbToHsl(rgb);
  const white = [255, 255, 255];
  const deep = [14, 23, 38];
  return {
    hex,
    rgb,
    press: toHex(hslToRgb(h, s, Math.max(0, l - 0.08))),
    inkLight: inkFor(rgb, LIGHT_BG, AA, -1),
    inkDark: inkFor(rgb, DARK_BG, AA, 1),
    // White unless dark ink actually reads better. The 3.0 floor keeps white on the
    // house terracotta (3.2:1 — the shipped app look) while flipping a lemon-yellow
    // brand to dark ink instead of a white-on-yellow smear.
    onBrand: contrastRatio(white, rgb) >= 3 || contrastRatio(white, rgb) >= contrastRatio(deep, rgb) ? "#ffffff" : "#0e1726",
    isDefault: hex === DEFAULT_BRAND_HEX
  };
}
__name(brandPalette, "brandPalette");
function brandVars(p) {
  return `--brand:${p.hex};--brand-press:${p.press};--brand-ink-l:${p.inkLight};--brand-ink-d:${p.inkDark};--brand-rgb:${p.rgb[0]},${p.rgb[1]},${p.rgb[2]};--on-brand:${p.onBrand}`;
}
__name(brandVars, "brandVars");
var BRAND_CSS = `:root{
--brand-ink:var(--brand-ink-l);
--brand-wash:rgba(var(--brand-rgb),.10);
--brand-line:rgba(var(--brand-rgb),.30);
--brand-glow:rgba(var(--brand-rgb),.45);
}
@media (prefers-color-scheme:dark){:root{
--brand-ink:var(--brand-ink-d);
--brand-wash:rgba(var(--brand-rgb),.18);
--brand-line:rgba(var(--brand-rgb),.42);
}}
html[data-branded]{
--accent:var(--brand);
--accent-press:var(--brand-press);
--accent-ink:var(--brand-ink);
--accent-wash:var(--brand-wash);
--navy:var(--brand);
--ground-mesh:
radial-gradient(1200px 620px at 12% -8%,rgba(var(--brand-rgb),.13),transparent 62%),
radial-gradient(1000px 560px at 92% 4%,rgba(27,42,68,.10),transparent 60%),
linear-gradient(178deg,#F4F2EF 0%,#EAE7E2 100%);
}
@media (prefers-color-scheme:dark){html[data-branded]{
--navy:var(--brand-press);
--ground-mesh:
radial-gradient(1100px 600px at 8% -10%,rgba(var(--brand-rgb),.17),transparent 60%),
radial-gradient(1000px 560px at 96% 2%,rgba(58,86,140,.22),transparent 62%),
linear-gradient(178deg,#101827 0%,#080D18 100%);
}}
html[data-branded] .btn-accent{color:var(--on-brand);
box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 6px 18px -6px var(--brand-glow)}
html[data-branded] .btn-accent:hover{color:var(--on-brand)}`;

// src/ui/report.tsx
function hostOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
__name(hostOf, "hostOf");
var Section2 = /* @__PURE__ */ __name(({ title: title2, children }) => /* @__PURE__ */ jsxDEV("section", { class: "sec", children: [
  /* @__PURE__ */ jsxDEV("h2", { children: title2 }),
  children
] }), "Section");
var Bullets = /* @__PURE__ */ __name(({ items }) => {
  const arr = Array.isArray(items) ? items.filter((x) => x != null && String(x) !== "") : [];
  if (!arr.length) return null;
  return /* @__PURE__ */ jsxDEV("ul", { children: arr.map((x) => /* @__PURE__ */ jsxDEV("li", { children: String(x) })) });
}, "Bullets");
var SourceList = /* @__PURE__ */ __name(({ sources }) => {
  const arr = Array.isArray(sources) ? sources.map(String).filter(Boolean) : [];
  if (!arr.length) return null;
  return /* @__PURE__ */ jsxDEV("ul", { class: "src", children: arr.map((s) => /* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV("a", { href: s, target: "_blank", rel: "noopener nofollow", children: hostOf(s) }) })) });
}, "SourceList");
var CompetitorBody = /* @__PURE__ */ __name(({ d }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  d.positioning ? /* @__PURE__ */ jsxDEV("p", { class: "lede", children: String(d.positioning) }) : null,
  Array.isArray(d.offerings) && d.offerings.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Offerings", children: /* @__PURE__ */ jsxDEV(Bullets, { items: d.offerings }) }) : null,
  Array.isArray(d.strengths) && d.strengths.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Strengths", children: /* @__PURE__ */ jsxDEV(Bullets, { items: d.strengths }) }) : null,
  Array.isArray(d.weaknesses) && d.weaknesses.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Weaknesses", children: /* @__PURE__ */ jsxDEV(Bullets, { items: d.weaknesses }) }) : null,
  Array.isArray(d.opportunities_for_us) && d.opportunities_for_us.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Opportunities for us", children: /* @__PURE__ */ jsxDEV(Bullets, { items: d.opportunities_for_us }) }) : null
] }), "CompetitorBody");
var MarketBody = /* @__PURE__ */ __name(({ d }) => {
  const citations = Array.isArray(d.citations) ? d.citations : [];
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    d.overview ? /* @__PURE__ */ jsxDEV("p", { class: "lede", children: String(d.overview) }) : null,
    d.size_and_growth ? /* @__PURE__ */ jsxDEV("div", { class: "stat", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "stat-label", children: "Size & growth" }),
      /* @__PURE__ */ jsxDEV("div", { class: "stat-value", children: String(d.size_and_growth) })
    ] }) : null,
    Array.isArray(d.trends) && d.trends.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Trends", children: /* @__PURE__ */ jsxDEV(Bullets, { items: d.trends }) }) : null,
    Array.isArray(d.segments) && d.segments.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Segments", children: /* @__PURE__ */ jsxDEV(Bullets, { items: d.segments }) }) : null,
    Array.isArray(d.opportunities) && d.opportunities.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Opportunities", children: /* @__PURE__ */ jsxDEV(Bullets, { items: d.opportunities }) }) : null,
    citations.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Sources & citations", children: /* @__PURE__ */ jsxDEV("ul", { class: "src", children: citations.map((c) => /* @__PURE__ */ jsxDEV("li", { children: [
      String(c.claim),
      " \u2014 ",
      /* @__PURE__ */ jsxDEV("a", { href: String(c.source), target: "_blank", rel: "noopener nofollow", children: hostOf(String(c.source)) })
    ] })) }) }) : Array.isArray(d.sources) && d.sources.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Sources", children: /* @__PURE__ */ jsxDEV(SourceList, { sources: d.sources }) }) : null
  ] });
}, "MarketBody");
var PersonasBody = /* @__PURE__ */ __name(({ d }) => {
  const personas = Array.isArray(d.personas) ? d.personas : [];
  if (!personas.length) return /* @__PURE__ */ jsxDEV("p", { class: "lede", children: "No personas." });
  return /* @__PURE__ */ jsxDEV(Fragment, { children: personas.map((p) => /* @__PURE__ */ jsxDEV("div", { class: "persona", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: String(p.name || "Persona") }),
    p.snapshot ? /* @__PURE__ */ jsxDEV("p", { class: "lede", children: String(p.snapshot) }) : null,
    Array.isArray(p.goals) && p.goals.length ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("h3", { children: "Goals" }),
      /* @__PURE__ */ jsxDEV(Bullets, { items: p.goals })
    ] }) : null,
    Array.isArray(p.pains) && p.pains.length ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("h3", { children: "Pains" }),
      /* @__PURE__ */ jsxDEV(Bullets, { items: p.pains })
    ] }) : null,
    Array.isArray(p.channels) && p.channels.length ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("h3", { children: "Channels" }),
      /* @__PURE__ */ jsxDEV(Bullets, { items: p.channels })
    ] }) : null,
    Array.isArray(p.hooks) && p.hooks.length ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("h3", { children: "Hooks" }),
      /* @__PURE__ */ jsxDEV(Bullets, { items: p.hooks })
    ] }) : null
  ] })) });
}, "PersonasBody");
var BenchmarkBody = /* @__PURE__ */ __name(({ d }) => {
  const rows = Array.isArray(d.rows) ? d.rows : [];
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    d.summary ? /* @__PURE__ */ jsxDEV("p", { class: "lede", children: String(d.summary) }) : null,
    /* @__PURE__ */ jsxDEV("div", { class: "tbl-wrap", children: /* @__PURE__ */ jsxDEV("table", { children: [
      /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { children: "Metric" }),
        /* @__PURE__ */ jsxDEV("th", { children: "You" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Typical" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Verdict" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("tbody", { children: rows.length ? rows.map((r) => /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("td", { class: "metric", children: String(r.metric ?? "") }),
        /* @__PURE__ */ jsxDEV("td", { children: String(r.yours ?? "") }),
        /* @__PURE__ */ jsxDEV("td", { children: [
          String(r.typical ?? ""),
          r.grounded && r.source ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
            " ",
            /* @__PURE__ */ jsxDEV("a", { href: String(r.source), target: "_blank", rel: "noopener nofollow", class: "src-link", children: [
              "(",
              hostOf(String(r.source)),
              ")"
            ] })
          ] }) : /* @__PURE__ */ jsxDEV("span", { class: "est", children: "estimate \u2014 no source" }),
          r.note ? /* @__PURE__ */ jsxDEV("div", { class: "note", children: String(r.note) }) : null
        ] }),
        /* @__PURE__ */ jsxDEV("td", { children: String(r.verdict ?? "") })
      ] })) : /* @__PURE__ */ jsxDEV("tr", { children: /* @__PURE__ */ jsxDEV("td", { colspan: 4, children: "No rows." }) }) })
    ] }) }),
    /* @__PURE__ */ jsxDEV("p", { class: "fine", children: '"Typical" figures are only marked grounded when they come from a cited source; everything else is flagged as an estimate.' })
  ] });
}, "BenchmarkBody");
var StrategyBody = /* @__PURE__ */ __name(({ d }) => {
  const pillars = Array.isArray(d.pillars) ? d.pillars : [];
  const cadence = Array.isArray(d.cadence) ? d.cadence : [];
  const angles = Array.isArray(d.angles_by_persona) ? d.angles_by_persona : [];
  const cal = Array.isArray(d.starter_calendar) ? d.starter_calendar : [];
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    d.positioning_summary ? /* @__PURE__ */ jsxDEV("div", { class: "posbox", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "stat-label light", children: "Positioning" }),
      /* @__PURE__ */ jsxDEV("div", { class: "posbox-txt", children: String(d.positioning_summary) })
    ] }) : null,
    pillars.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Content pillars", children: pillars.map((p) => /* @__PURE__ */ jsxDEV("div", { class: "pillar", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pillar-theme", children: String(p.theme ?? "") }),
      p.why ? /* @__PURE__ */ jsxDEV("div", { class: "pillar-why", children: String(p.why) }) : null
    ] })) }) : null,
    cadence.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Cadence", children: cadence.map((c) => /* @__PURE__ */ jsxDEV("div", { class: "cad", children: [
      /* @__PURE__ */ jsxDEV("strong", { children: String(c.platform ?? "") }),
      " \xB7 ",
      String(c.frequency ?? ""),
      Array.isArray(c.formats) && c.formats.length ? /* @__PURE__ */ jsxDEV("div", { class: "cad-fmt", children: c.formats.map(String).join(" \xB7 ") }) : null
    ] })) }) : null,
    angles.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Angles by persona", children: angles.map((a) => /* @__PURE__ */ jsxDEV("div", { class: "angle", children: [
      /* @__PURE__ */ jsxDEV("h3", { children: String(a.persona || "Persona") }),
      /* @__PURE__ */ jsxDEV(Bullets, { items: a.angles })
    ] })) }) : null,
    cal.length ? /* @__PURE__ */ jsxDEV(Section2, { title: "Starter calendar", children: /* @__PURE__ */ jsxDEV("div", { class: "tbl-wrap", children: /* @__PURE__ */ jsxDEV("table", { children: [
      /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { children: "Week" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Platform" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Pillar" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Idea" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Goal" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("tbody", { children: cal.map((it) => /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("td", { class: "metric", children: String(it.week ?? "") }),
        /* @__PURE__ */ jsxDEV("td", { children: String(it.platform ?? "") }),
        /* @__PURE__ */ jsxDEV("td", { children: String(it.pillar ?? "") }),
        /* @__PURE__ */ jsxDEV("td", { children: String(it.idea ?? "") }),
        /* @__PURE__ */ jsxDEV("td", { children: String(it.goal ?? "") })
      ] })) })
    ] }) }) }) : null
  ] });
}, "StrategyBody");
var Body = /* @__PURE__ */ __name(({ kind, data }) => {
  const d = data || {};
  switch (kind) {
    case "market":
      return /* @__PURE__ */ jsxDEV(MarketBody, { d });
    case "personas":
      return /* @__PURE__ */ jsxDEV(PersonasBody, { d });
    case "benchmark":
      return /* @__PURE__ */ jsxDEV(BenchmarkBody, { d });
    case "strategy":
      return /* @__PURE__ */ jsxDEV(StrategyBody, { d });
    default:
      return /* @__PURE__ */ jsxDEV(CompetitorBody, { d });
  }
}, "Body");
var KIND_LABEL = {
  market: "Market Report",
  personas: "Audience Personas",
  benchmark: "Benchmark",
  strategy: "Content Strategy",
  competitor: "Competitor Insights"
};
var REPORT_CSS = `
.toolbar{position:sticky;top:0;z-index:20;background:var(--glass-1);
-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);
box-shadow:var(--spec),0 1px 0 var(--hairline);padding:10px clamp(14px,3vw,26px);
display:flex;justify-content:flex-end;gap:10px}
.sheet{max-width:820px;margin:clamp(18px,3vw,34px) auto clamp(40px,6vw,80px);
background:var(--glass-1);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);
border-radius:var(--r-panel);box-shadow:var(--spec),var(--shadow-2);
padding:clamp(24px,5vw,60px)}
.rpt-logo{max-height:46px;max-width:200px;width:auto;margin:0 0 16px;display:block;border-radius:8px}
.rpt-head{border-top:3px solid var(--brand);padding-top:22px;
padding-bottom:22px;margin-bottom:30px;border-bottom:1px solid var(--hairline)}
.rpt-head h1{font-size:clamp(27px,4.2vw,40px);line-height:1.05;letter-spacing:-.03em;
font-weight:700;margin:0 0 14px;overflow-wrap:anywhere}
.kicker{display:block;font-size:11px;font-weight:640;letter-spacing:.085em;text-transform:uppercase;
color:var(--accent-ink);margin:0 0 10px}
.meta{font-size:12.5px;color:var(--ink-3);display:flex;gap:12px;flex-wrap:wrap;align-items:center;
font-family:var(--font-mono);letter-spacing:0}
.meta .dot{opacity:.45}
.sec{margin:28px 0}
.sec h2{font-size:19px;font-weight:640;letter-spacing:-.018em;margin:0 0 12px;padding-bottom:7px;
border-bottom:1px solid var(--hairline)}
.sheet h3{font-size:11px;font-weight:640;letter-spacing:.075em;text-transform:uppercase;
color:var(--ink-3);margin:16px 0 5px}
p.lede{font-size:16.5px;line-height:1.55;color:var(--ink-2);margin:0 0 14px;max-width:68ch}
.sheet ul{margin:6px 0 0;padding-left:20px}
.sheet li{margin:6px 0;color:var(--ink);max-width:66ch}
.sheet li::marker{color:var(--accent-ink)}
ul.src{list-style:none;padding-left:0;font-size:13.5px}
ul.src li{margin:7px 0;color:var(--ink-2)}
.sheet a{color:var(--accent-ink);text-decoration:underline;text-decoration-thickness:1px;
text-underline-offset:3px;overflow-wrap:anywhere}
.stat{background:var(--glass-2);border-radius:var(--r-inner);padding:14px 18px;margin:18px 0;
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline-2)}
.stat-label{display:block;font-size:10.5px;text-transform:uppercase;letter-spacing:.075em;
color:var(--ink-3);font-weight:640}
.stat-label.light{color:rgba(255,255,255,.72)}
.stat-value{font-size:19px;font-weight:640;letter-spacing:-.02em;margin-top:4px;color:var(--ink)}
.persona{background:var(--glass-2);border-radius:var(--r-inner);padding:18px 20px;margin:0 0 14px;
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline-2)}
.persona h2{border:none;padding:0;margin:0 0 4px;font-size:19px}
.tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:8px}
.sheet table{width:100%;border-collapse:collapse;font-size:13.5px}
.sheet th{text-align:left;font-size:10.5px;text-transform:uppercase;letter-spacing:.075em;
color:var(--ink-3);font-weight:640;padding:8px 10px;border-bottom:2px solid var(--brand-line);
white-space:nowrap}
.sheet td{padding:10px;border-bottom:1px solid var(--hairline-2);color:var(--ink);vertical-align:top}
.sheet tr:last-child td{border-bottom:0}
td.metric{font-weight:600}
.src-link{font-size:12px}
.est{display:inline-block;font-size:10.5px;font-weight:620;color:var(--warn);
background:var(--warn-wash);border-radius:var(--r-chip);padding:1px 8px;margin-left:6px;
white-space:nowrap}
.note{font-size:12px;color:var(--ink-3);margin-top:4px}
.fine{font-size:12px;color:var(--ink-3);margin-top:14px}
.posbox{background:var(--brand);color:#fff;border-radius:var(--r-inner);padding:18px 20px;margin:0 0 22px;
box-shadow:var(--spec),0 10px 26px -14px var(--brand-glow)}
html[data-branded] .posbox{color:var(--on-brand)}
html[data-branded] .posbox .stat-label.light{color:var(--on-brand);opacity:.72}
.posbox-txt{font-size:16.5px;line-height:1.5;margin-top:5px}
.pillar{background:var(--glass-2);border-radius:var(--r-control);padding:12px 16px;margin:0 0 8px;
box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pillar-theme{font-weight:640;font-size:15.5px;letter-spacing:-.014em}
.pillar-why{color:var(--ink-2);font-size:13.5px;margin-top:2px}
.cad{border-top:1px solid var(--hairline-2);padding:10px 0}
.cad:first-child{border-top:0}
.cad-fmt{color:var(--ink-3);font-size:13px;margin-top:2px}
.angle{margin:0 0 10px}
.rpt-foot{margin-top:40px;padding-top:18px;border-top:1px solid var(--hairline);
font-size:12px;color:var(--ink-3);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.rpt-foot strong{color:var(--ink-2);font-weight:600}
@media (prefers-color-scheme:dark){
/* A customer logo is usually dark artwork on transparency; on the dark ground it would
   disappear, so it sits on a light plate rather than being inverted. */
.rpt-logo{background:rgba(255,255,255,.92);padding:5px 9px}
}

/* --- PRINT ---------------------------------------------------------------
 * The deliverable. Opaque paper, no material, no chrome, and pages that break
 * where a person would break them. */
@page{margin:16mm}
@media print{
:root{
--ground:#fff;--glass-1:#fff;--glass-2:#fff;--glass-solid:#fff;--blur:none;
--ink:#000;--ink-2:#242c38;--ink-3:#454e5c;
--hairline:#b9bec6;--hairline-2:#d8dbe1;--spec:none;--shadow-1:none;--shadow-2:none;
--brand-ink:var(--brand-ink-l);--accent-ink:var(--brand-ink-l);
--warn:#6b4a00;--warn-wash:#f3ecd8;
}
html,body{background:#fff}
body{font-size:10.5pt;line-height:1.45;color:#000;
-webkit-print-color-adjust:exact;print-color-adjust:exact}
body::before{display:none}
.toolbar{display:none !important}
*{-webkit-backdrop-filter:none !important;backdrop-filter:none !important;
box-shadow:none !important;text-shadow:none !important}
.pm-wrap{padding:0;max-width:none}
.sheet{max-width:none;margin:0;padding:0;border-radius:0;background:#fff !important}
.rpt-logo{background:none;padding:0}
.stat,.persona,.pillar{background:#fff !important;border:1px solid #b9bec6}
.posbox{background:var(--brand) !important;color:var(--on-brand) !important;
border-radius:8px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet a{color:#000;text-decoration:underline}
.rpt-head{break-after:avoid;page-break-after:avoid}
h1,h2,h3,.pillar-theme,.stat-label{break-after:avoid;page-break-after:avoid}
.sec,.persona,.pillar,.stat,.posbox,.cad,.angle,.rpt-foot,li,tr,ul.src{
break-inside:avoid;page-break-inside:avoid}
thead{display:table-header-group}
tfoot{display:table-footer-group}
p,li{orphans:3;widows:3}
.tbl-wrap{overflow:visible}
.sheet table{font-size:9.5pt}
p.lede,.posbox-txt{font-size:11.5pt}
.sec h2{font-size:13pt}
.rpt-head h1{font-size:20pt}
}`;
var PublicReport = /* @__PURE__ */ __name(({ kind, title: title2, createdAt, data, branding }) => {
  const dateStr = new Date(Number(createdAt) || Date.now()).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });
  const kindLabel = KIND_LABEL[kind] || "Research Report";
  const brandName = branding?.name || "PUSH Marketing System";
  const palette = brandPalette(branding?.accent);
  const logoUrl = branding?.logoUrl || null;
  const whiteLabeled = !!branding?.whiteLabeled;
  return /* @__PURE__ */ jsxDEV("html", { lang: "en", style: brandVars(palette), "data-branded": palette.isDefault ? void 0 : "", children: [
    /* @__PURE__ */ jsxDEV("head", { children: [
      /* @__PURE__ */ jsxDEV("meta", { charset: "utf-8" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "color-scheme", content: "light dark" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "robots", content: "noindex, nofollow" }),
      /* @__PURE__ */ jsxDEV("title", { children: title2 }),
      /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: DESIGN_CSS } }),
      /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: BRAND_CSS } }),
      /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: REPORT_CSS } })
    ] }),
    /* @__PURE__ */ jsxDEV("body", { children: [
      /* @__PURE__ */ jsxDEV("div", { class: "toolbar", children: /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-accent", onclick: "window.print()", children: "Print / Save as PDF" }) }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: /* @__PURE__ */ jsxDEV("article", { class: "sheet", children: [
        /* @__PURE__ */ jsxDEV("header", { class: "rpt-head", children: [
          logoUrl ? /* @__PURE__ */ jsxDEV("img", { class: "rpt-logo", src: logoUrl, alt: brandName }) : null,
          /* @__PURE__ */ jsxDEV("p", { class: "kicker", children: kindLabel }),
          /* @__PURE__ */ jsxDEV("h1", { children: title2 }),
          /* @__PURE__ */ jsxDEV("div", { class: "meta", children: [
            /* @__PURE__ */ jsxDEV("span", { children: [
              "Prepared with ",
              brandName
            ] }),
            /* @__PURE__ */ jsxDEV("span", { class: "dot", children: "\u2022" }),
            /* @__PURE__ */ jsxDEV("span", { children: dateStr })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV(Body, { kind, data }),
        /* @__PURE__ */ jsxDEV("footer", { class: "rpt-foot", children: [
          /* @__PURE__ */ jsxDEV("span", { children: [
            /* @__PURE__ */ jsxDEV("strong", { children: brandName }),
            whiteLabeled ? null : " \u2014 your marketing department, as software."
          ] }),
          /* @__PURE__ */ jsxDEV("span", { children: "Confidential \u2014 prepared for the recipient." })
        ] })
      ] }) })
    ] })
  ] });
}, "PublicReport");

// src/ui/dashboard-public.tsx
var DASH_CSS = `
.cd-top{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap;
padding:22px 0 18px}
.cd-id{display:flex;align-items:center;gap:13px;min-width:0}
.cd-logo{max-height:44px;max-width:190px;width:auto;display:block;border-radius:8px}
.cd-mark{width:38px;height:38px;flex:none;border-radius:12px;background:var(--brand);
color:var(--on-brand);display:inline-flex;align-items:center;justify-content:center;
font-weight:700;font-size:17px;letter-spacing:-.02em;
box-shadow:var(--spec),0 4px 12px -4px var(--brand-glow)}
.cd-name{font-size:16px;font-weight:640;letter-spacing:-.018em;color:var(--ink);
overflow-wrap:anywhere}
.cd-live{display:inline-flex;align-items:center;gap:8px;padding:6px 12px 6px 10px;
border-radius:var(--r-control);background:var(--glass-1);
-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);
box-shadow:var(--spec),0 1px 2px rgba(16,24,40,.08),inset 0 0 0 1px var(--hairline-2);
font-size:12.5px;color:var(--ink-2);white-space:nowrap;font-family:var(--font-mono);letter-spacing:0}
.cd-dot{width:9px;height:9px;flex:none;border-radius:3px;background:var(--ok);
box-shadow:0 0 0 0 var(--ok-wash);animation:cd-pulse 2.4s var(--ease) infinite}
@keyframes cd-pulse{0%{box-shadow:0 0 0 0 var(--ok-wash)}
70%{box-shadow:0 0 0 7px rgba(0,0,0,0)}100%{box-shadow:0 0 0 0 rgba(0,0,0,0)}}
.cd-live.stale{color:var(--warn)}
.cd-live.stale .cd-dot{background:var(--warn);animation:none}
.cd-hero{padding:clamp(18px,2.6vw,28px) 0 clamp(16px,2.4vw,26px);border-top:2px solid var(--brand)}
.cd-hero h1{font-size:clamp(27px,4vw,40px);line-height:1.05;letter-spacing:-.03em;
font-weight:700;margin:0;overflow-wrap:anywhere}
.cd-cols{display:grid;grid-template-columns:1fr 1fr;gap:clamp(14px,1.8vw,20px)}
.cd-cols>*{min-width:0}
.cd-full{grid-column:1/-1}
@media(max-width:780px){.cd-cols{grid-template-columns:1fr}}
.cd-plat{text-transform:capitalize;font-weight:580;color:var(--ink)}
.cd-row{display:flex;justify-content:space-between;align-items:baseline;gap:12px;
padding:11px 0;border-top:1px solid var(--hairline-2)}
.cd-row:first-child{border-top:0}
.cd-row .n{text-transform:capitalize;font-weight:580;color:var(--ink)}
.cd-row .v{font-family:var(--font-mono);font-variant-numeric:tabular-nums;color:var(--ink-2);
font-size:13.5px;letter-spacing:0}
.cd-chg{font-size:12px;font-weight:640;margin-left:9px;font-family:var(--font-mono);letter-spacing:0}
.cd-chg.up{color:var(--ok)} .cd-chg.down{color:var(--bad)} .cd-chg.flat{color:var(--ink-3)}
.cd-post{padding:12px 0;border-top:1px solid var(--hairline-2)}
.cd-post:first-child{border-top:0}
.cd-post .m{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:4px}
.cd-post .pl{font-size:11px;font-weight:640;letter-spacing:.075em;text-transform:uppercase;
color:var(--accent-ink)}
.cd-post .rev{font-family:var(--font-mono);font-variant-numeric:tabular-nums;font-weight:620;
color:var(--ink);letter-spacing:0}
.cd-post .sn{font-size:13.5px;color:var(--ink-2);overflow-wrap:anywhere}
.cd-foot{margin-top:clamp(20px,3vw,32px);padding:16px 0 40px;border-top:1px solid var(--hairline);
font-size:12.5px;color:var(--ink-3);display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
.cd-foot strong{color:var(--ink-2);font-weight:600}
@media (prefers-color-scheme:dark){
/* A customer logo is usually dark artwork on transparency. On the dark ground it would
   disappear, so it sits on a light plate rather than being inverted. */
.cd-logo{background:rgba(255,255,255,.92);padding:5px 9px}
/* And a dark brand colour (the PUSH default navy among them) needs an edge, or the
   mark dissolves into the panel behind it. */
.cd-mark{box-shadow:var(--spec),0 4px 12px -4px var(--brand-glow),inset 0 0 0 1px rgba(255,255,255,.16)}
}
@media print{
:root{--glass-1:#fff;--glass-2:#fff;--blur:none;--ground:#fff;--ink:#000;--ink-2:#26313f;
--ink-3:#46505f;--hairline:#c4c9d1;--hairline-2:#dcdfe5;--spec:none;--shadow-1:none;--shadow-2:none}
body{background:#fff}
body::before{display:none}
.pm-panel,.card,.pm-inset,.pm-stat,.cd-live{background:#fff !important;box-shadow:none !important;
-webkit-backdrop-filter:none !important;backdrop-filter:none !important;border:1px solid #c4c9d1}
.cd-dot{animation:none;box-shadow:none}
.pm-panel,.pm-stat,.cd-post,.cd-row{break-inside:avoid}
.cd-foot{padding-bottom:0}
}`;
var DASH_JS = `
(function(){
  var TOKEN=document.body.getAttribute('data-token')||'';
  var lastUpdated=null, lastSig=null;
  function money(cents){ if(cents==null||isNaN(cents)) return '\u2014'; return '$'+(cents/100).toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:0}); }
  function pct(v){ if(v==null||isNaN(v)) return '\u2014'; return (Math.round(v*10)/10)+'%'; }
  function roas(v){ if(v==null||isNaN(v)) return '\u2014'; return (Math.round(v*100)/100)+'\xD7'; }
  function num(v){ if(v==null||isNaN(v)) return '\u2014'; return Number(v).toLocaleString(); }
  function setText(id,t){ var el=document.getElementById(id); if(el) el.textContent=t; }
  function el(tag,cls,text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
  function show(id,on){ var e=document.getElementById(id); if(e) e.style.display=on?'block':'none'; }

  function render(d){
    setText('brandName', d.brandName || 'Live results');
    setText('k_rev', money(d.roi.revenueCents));
    setText('k_profit', money(d.roi.profitCents));
    setText('k_roi', pct(d.roi.roiPct));
    setText('k_roas', roas(d.roi.roas));
    setText('k_foll', num(d.followers.total));
    setText('k_clicks', num(d.roi.clicks));
    setText('k_inter', num((d.roi.likes||0)+(d.roi.comments||0)+(d.roi.shares||0)));
    setText('k_eng', pct(d.roi.engagementRatePct));

    // by-platform table
    var pb=document.getElementById('platBody'); pb.textContent='';
    var plats=d.byPlatform||[];
    show('platEmpty', !plats.length);
    plats.forEach(function(p){
      var tr=document.createElement('tr');
      tr.appendChild(el('td','cd-plat',p.platform));
      tr.appendChild(el('td','num',money(p.revenueCents)));
      tr.appendChild(el('td','num',pct(p.roiPct)));
      pb.appendChild(tr);
    });

    // follower list with growth arrows
    var fb=document.getElementById('follBody'); fb.textContent='';
    var per=(d.followers&&d.followers.perPlatform)||[];
    show('follEmpty', !per.length);
    per.forEach(function(f){
      var row=el('div','cd-row');
      var left=el('div',null); left.appendChild(el('span','n',f.platform)); row.appendChild(left);
      var right=el('div',null);
      right.appendChild(el('span','v',num(f.followers)));
      if(f.change==null){ right.appendChild(el('span','cd-chg flat','\u2014')); }
      else if(f.change>0){ right.appendChild(el('span','cd-chg up','\u25B2 '+num(f.change))); }
      else if(f.change<0){ right.appendChild(el('span','cd-chg down','\u25BC '+num(Math.abs(f.change)))); }
      else { right.appendChild(el('span','cd-chg flat','0')); }
      row.appendChild(right);
      fb.appendChild(row);
    });

    // top posts
    var ob=document.getElementById('postBody'); ob.textContent='';
    var posts=d.topPosts||[];
    show('postEmpty', !posts.length);
    posts.forEach(function(p){
      var box=el('div','cd-post');
      var meta=el('div','m');
      meta.appendChild(el('span','pl',p.platform));
      meta.appendChild(el('span','rev',money(p.revenueCents)));
      box.appendChild(meta);
      box.appendChild(el('div','sn',p.snippet||'\u2014'));
      ob.appendChild(box);
    });
  }

  function tick(){
    if(lastUpdated==null) return;
    var secs=Math.max(0,Math.round((Date.now()-lastUpdated)/1000));
    setText('updated','Updated '+secs+'s ago \u2022 live');
  }

  function fresh(on){ var l=document.getElementById('live'); if(l) l.classList.toggle('stale',!on); }

  function apply(d){
    // Only touch the DOM when something actually changed. A 20s poll that rebuilds
    // identical rows would fight text selection and re-run every entry transition.
    // updatedAt is EXCLUDED from the signature on purpose: the server stamps it with
    // Date.now() on every request, so including it would make the diff never match and
    // the whole optimisation a no-op.
    var sig=JSON.stringify([d.brandName,d.roi,d.followers,d.byPlatform,d.topPosts]);
    if(sig!==lastSig){ lastSig=sig; render(d); }
    lastUpdated=d.updatedAt||Date.now();
    fresh(true);
    tick();
  }

  function load(){
    fetch('/api/public/dashboard/'+encodeURIComponent(TOKEN),{cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
      .then(apply)
      .catch(function(){ fresh(false); setText('updated','reconnecting\u2026'); });
  }

  load();
  setInterval(load, 20000);   // live: poll every 20s
  setInterval(tick, 1000);    // keep the "Xs ago" indicator fresh
})();
`;
var PublicDashboardPage = /* @__PURE__ */ __name(({ token, branding }) => {
  const brandName = branding?.name || "PUSH Marketing System";
  const palette = brandPalette(branding?.accent);
  const logoUrl = branding?.logoUrl || null;
  const whiteLabeled = !!branding?.whiteLabeled;
  const initial = (brandName.trim()[0] || "\u2022").toUpperCase();
  return /* @__PURE__ */ jsxDEV("html", { lang: "en", style: brandVars(palette), "data-branded": palette.isDefault ? void 0 : "", children: [
    /* @__PURE__ */ jsxDEV("head", { children: [
      /* @__PURE__ */ jsxDEV("meta", { charset: "utf-8" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "color-scheme", content: "light dark" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "robots", content: "noindex, nofollow" }),
      /* @__PURE__ */ jsxDEV("title", { children: [
        "Live dashboard \u2014 ",
        brandName
      ] }),
      /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: DESIGN_CSS } }),
      /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: BRAND_CSS } }),
      /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: DASH_CSS } })
    ] }),
    /* @__PURE__ */ jsxDEV("body", { "data-token": String(token), children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
        /* @__PURE__ */ jsxDEV("header", { class: "cd-top", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cd-id", children: [
            logoUrl ? /* @__PURE__ */ jsxDEV("img", { class: "cd-logo", src: logoUrl, alt: brandName }) : /* @__PURE__ */ jsxDEV("span", { class: "cd-mark", "aria-hidden": "true", children: initial }),
            /* @__PURE__ */ jsxDEV("span", { class: "cd-name", children: brandName })
          ] }),
          /* @__PURE__ */ jsxDEV("div", { class: "cd-live", id: "live", children: [
            /* @__PURE__ */ jsxDEV("span", { class: "cd-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxDEV("span", { id: "updated", children: "connecting\u2026" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "cd-hero", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: [
            "Live dashboard",
            whiteLabeled ? "" : " \u2014 powered by PUSH Marketing System"
          ] }),
          /* @__PURE__ */ jsxDEV("h1", { id: "brandName", children: "Loading\u2026" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
          /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
            /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: [
              /* @__PURE__ */ jsxDEV("h2", { children: "Results" }),
              /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Everything published, measured against what it cost." })
            ] }) }),
            /* @__PURE__ */ jsxDEV("div", { class: "pm-stats", id: "kpis", children: [
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat lead", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Revenue" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_rev", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Profit" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_profit", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "ROI" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_roi", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "ROAS" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_roas", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Followers" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_foll", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Clicks" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_clicks", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Interactions" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_inter", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Engagement rate" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_eng", children: "\u2014" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxDEV("div", { class: "cd-cols", children: [
            /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
              /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: /* @__PURE__ */ jsxDEV("h2", { children: "By platform" }) }) }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-scroll", children: /* @__PURE__ */ jsxDEV("table", { class: "pm-tbl", children: [
                /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
                  /* @__PURE__ */ jsxDEV("th", { children: "Platform" }),
                  /* @__PURE__ */ jsxDEV("th", { class: "num", children: "Revenue" }),
                  /* @__PURE__ */ jsxDEV("th", { class: "num", children: "ROI" })
                ] }) }),
                /* @__PURE__ */ jsxDEV("tbody", { id: "platBody" })
              ] }) }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-empty", id: "platEmpty", style: "display:none", children: [
                /* @__PURE__ */ jsxDEV("strong", { children: "No platform results yet" }),
                "They appear as soon as the first campaign reports back."
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
              /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: /* @__PURE__ */ jsxDEV("h2", { children: "Audience growth" }) }) }),
              /* @__PURE__ */ jsxDEV("div", { id: "follBody" }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-empty", id: "follEmpty", style: "display:none", children: [
                /* @__PURE__ */ jsxDEV("strong", { children: "No follower data yet" }),
                "Growth appears once a second snapshot exists."
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("section", { class: "pm-panel cd-full", children: [
              /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: /* @__PURE__ */ jsxDEV("h2", { children: "Top posts" }) }) }),
              /* @__PURE__ */ jsxDEV("div", { id: "postBody" }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-empty", id: "postEmpty", style: "display:none", children: [
                /* @__PURE__ */ jsxDEV("strong", { children: "No posts with results yet" }),
                "The best performers will be listed here."
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "cd-foot", children: [
          /* @__PURE__ */ jsxDEV("span", { children: [
            /* @__PURE__ */ jsxDEV("strong", { children: brandName }),
            whiteLabeled ? "" : " \u2014 your marketing department, as software."
          ] }),
          /* @__PURE__ */ jsxDEV("span", { children: "Live, read-only view. Refreshes automatically." })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: DASH_JS } })
    ] })
  ] });
}, "PublicDashboardPage");

// src/dashboard/public.ts
async function buildPublicDashboard(env, accountId, nowMs2) {
  const brand = await resolveActiveBrand(env.DB, accountId);
  const metrics = await listMetrics(env.DB, accountId);
  const roi = summarize(metrics);
  const posts = await listPosts(env.DB, accountId);
  const pmap = new Map(posts.map((p) => [p.id, p]));
  const byPost = summarizeByPost(metrics).sort((a, b) => b.revenue_cents - a.revenue_cents);
  const topPosts = byPost.slice(0, 5).map((r) => ({
    platform: pmap.get(r.post_id)?.platform ?? "\u2014",
    snippet: (pmap.get(r.post_id)?.body ?? "").slice(0, 80),
    revenueCents: r.revenue_cents
  }));
  const platRev = /* @__PURE__ */ new Map();
  for (const r of byPost) {
    const plat = pmap.get(r.post_id)?.platform ?? "\u2014";
    const cur = platRev.get(plat) ?? [0, 0];
    cur[0] += r.revenue_cents;
    cur[1] += r.spend_cents;
    platRev.set(plat, cur);
  }
  const byPlatform = [...platRev.entries()].map(([platform, [rev, spend]]) => ({ platform, revenueCents: rev, roiPct: spend > 0 ? (rev - spend) / spend * 100 : null })).sort((a, b) => b.revenueCents - a.revenueCents);
  const aud = brand ? await listAudience(env.DB, accountId, brand.id) : [];
  const per = audienceByPlatform(aud);
  return {
    brandName: brand?.name ?? null,
    updatedAt: nowMs2,
    roi: {
      revenueCents: roi.revenue_cents,
      spendCents: roi.spend_cents,
      profitCents: roi.profit_cents,
      roiPct: roi.roi_pct,
      roas: roi.roas,
      ctrPct: roi.ctr_pct,
      impressions: roi.impressions,
      clicks: roi.clicks,
      likes: roi.likes,
      comments: roi.comments,
      shares: roi.shares,
      engagementRatePct: roi.engagement_rate_pct
    },
    followers: {
      total: per.reduce((a, p) => a + p.followers, 0),
      perPlatform: per.map((p) => ({ platform: p.platform, followers: p.followers, change: p.change }))
    },
    byPlatform,
    topPosts
  };
}
__name(buildPublicDashboard, "buildPublicDashboard");

// src/routes/connections.ts
var connectionRoutes = new Hono2();
connectionRoutes.use("*", requireAuth);
var SUPPORTED = ["telegram", "scroll"];
function isHttpUrl(v) {
  if (typeof v !== "string") return false;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}
__name(isHttpUrl, "isHttpUrl");
connectionRoutes.get("/", requireRole("viewer"), async (c) => {
  const conns = await listConnections(c.env.DB, c.get("accountId"));
  return c.json({ connections: conns.map((x) => ({ platform: x.platform, created_at: x.created_at })), supported: SUPPORTED });
});
connectionRoutes.post("/:platform", requireRole("admin"), async (c) => {
  const platform = c.req.param("platform");
  if (!SUPPORTED.includes(platform)) return c.json({ error: "unsupported platform" }, 400);
  const creds = await c.req.json().catch(() => null);
  if (platform === "telegram" && (!creds?.botToken || !creds?.chatId)) return c.json({ error: "botToken and chatId required" }, 400);
  if (platform === "scroll") {
    if (!isHttpUrl(creds?.ingestUrl)) return c.json({ error: "ingestUrl (http/https) and ingestKey required" }, 400);
    if (typeof creds?.ingestKey !== "string" || !creds.ingestKey) return c.json({ error: "ingestUrl (http/https) and ingestKey required" }, 400);
    if (creds?.productUrl != null && !isHttpUrl(creds.productUrl)) return c.json({ error: "productUrl must be http/https" }, 400);
  }
  const accountId = c.get("accountId");
  const existing = await listConnections(c.env.DB, accountId);
  const alreadyConnected = existing.some((x) => x.platform === platform);
  if (!alreadyConnected) {
    const { plan } = await planLimits(c.env, accountId);
    if (!withinLimit(existing.length, plan.limits.connections))
      return c.json({ error: "channel limit reached \u2014 upgrade your plan", upgrade: true }, 402);
  }
  const enc = await encryptSecret(JSON.stringify(creds), c.env.CREDENTIALS_KEY);
  await upsertConnection(c.env.DB, accountId, platform, enc);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "connection.connected",
    entity_type: "connection",
    entity_id: platform,
    summary: `Connected ${platform}`,
    meta: { platform }
  });
  return c.json({ ok: true });
});
connectionRoutes.delete("/:platform", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const platform = c.req.param("platform");
  const existing = await getConnection(c.env.DB, accountId, platform).catch(() => null);
  await deleteConnection(c.env.DB, accountId, platform);
  if (existing) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "connection.disconnected",
      entity_type: "connection",
      entity_id: platform,
      summary: `Disconnected ${platform}`,
      meta: { platform }
    });
  }
  return c.json({ ok: true });
});

// src/routes/audit.ts
var auditRoutes = new Hono2();
auditRoutes.use("*", requireAuth);
function num(raw2) {
  if (raw2 === void 0 || raw2.trim() === "") return void 0;
  const n = Number(raw2);
  return Number.isFinite(n) ? n : void 0;
}
__name(num, "num");
function actorKind(raw2) {
  return raw2 === "system" || raw2 === "human" ? raw2 : void 0;
}
__name(actorKind, "actorKind");
auditRoutes.get("/", requireRole("admin"), async (c) => {
  const q = {
    entityType: c.req.query("entityType"),
    entityId: c.req.query("entityId"),
    action: c.req.query("action"),
    actorUserId: c.req.query("actorUserId"),
    actor: actorKind(c.req.query("actor")),
    since: num(c.req.query("since")),
    // The 500 hard cap lives in the DB layer and is NOT raised here — an oversized
    // limit is clamped there, never rejected.
    limit: num(c.req.query("limit"))
  };
  const entries = await listAudit(c.env.DB, c.get("accountId"), q);
  return c.json({ entries });
});

// src/routes/notifications.ts
var notificationRoutes = new Hono2();
notificationRoutes.use("*", requireAuth);
function num2(raw2) {
  if (raw2 === void 0 || raw2.trim() === "") return void 0;
  const n = Number(raw2);
  return Number.isFinite(n) ? n : void 0;
}
__name(num2, "num");
function flag(raw2) {
  return raw2 === "1" || raw2 === "true";
}
__name(flag, "flag");
notificationRoutes.get("/", requireRole("viewer"), async (c) => {
  const notifications = await listNotifications(c.env.DB, c.get("accountId"), c.get("userId"), {
    unreadOnly: flag(c.req.query("unreadOnly")),
    limit: num2(c.req.query("limit"))
  });
  return c.json({ notifications });
});
notificationRoutes.get("/count", requireRole("viewer"), async (c) => {
  return c.json({ unread: await unreadCount(c.env.DB, c.get("accountId"), c.get("userId")) });
});
notificationRoutes.get("/prefs", requireRole("viewer"), async (c) => {
  return c.json(await getNotifyPrefs(c.env.DB, c.get("accountId"), c.get("userId")));
});
notificationRoutes.post("/prefs", requireRole("viewer"), async (c) => {
  const payload = await c.req.json().catch(() => null);
  if (payload === null || typeof payload !== "object" || Array.isArray(payload))
    return c.json({ error: "invalid JSON body" }, 400);
  const { approval_digest } = payload;
  if (typeof approval_digest !== "boolean")
    return c.json({ error: "approval_digest (boolean) required" }, 400);
  await setApprovalDigestPref(c.env.DB, c.get("accountId"), c.get("userId"), approval_digest);
  return c.json({ ok: true, approval_digest });
});
notificationRoutes.post("/read", requireRole("viewer"), async (c) => {
  const payload = await c.req.json().catch(() => null);
  if (payload === null || typeof payload !== "object" || Array.isArray(payload))
    return c.json({ error: "invalid JSON body" }, 400);
  const { ids, all } = payload;
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  if (all === true) {
    await markAllRead(c.env.DB, accountId, userId);
    return c.json({ ok: true });
  }
  const clean = Array.isArray(ids) ? ids.filter((i) => typeof i === "string" && i.length > 0) : [];
  if (clean.length === 0) return c.json({ error: "ids (non-empty) or all:true required" }, 400);
  await markRead(c.env.DB, accountId, userId, clean);
  return c.json({ ok: true });
});

// src/billing/stripe.ts
async function createCheckout(env, opts, fetchImpl = fetch) {
  if (!env.STRIPE_SECRET_KEY) return null;
  const form2 = new URLSearchParams();
  form2.set("mode", "subscription");
  form2.set("line_items[0][price]", opts.priceId);
  form2.set("line_items[0][quantity]", "1");
  form2.set("success_url", opts.successUrl);
  form2.set("cancel_url", opts.cancelUrl);
  form2.set("client_reference_id", opts.accountId);
  if (opts.customerEmail) form2.set("customer_email", opts.customerEmail);
  try {
    const res = await fetchImpl("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { "authorization": `Bearer ${env.STRIPE_SECRET_KEY}`, "content-type": "application/x-www-form-urlencoded" },
      body: form2.toString()
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.url ? { url: data.url } : null;
  } catch {
    return null;
  }
}
__name(createCheckout, "createCheckout");
async function createPortalSession(env, opts, fetchImpl = fetch) {
  if (!env.STRIPE_SECRET_KEY) return null;
  const form2 = new URLSearchParams();
  form2.set("customer", opts.customerId);
  form2.set("return_url", opts.returnUrl);
  try {
    const res = await fetchImpl("https://api.stripe.com/v1/billing_portal/sessions", {
      method: "POST",
      headers: { "authorization": `Bearer ${env.STRIPE_SECRET_KEY}`, "content-type": "application/x-www-form-urlencoded" },
      body: form2.toString()
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.url ? { url: data.url } : null;
  } catch {
    return null;
  }
}
__name(createPortalSession, "createPortalSession");
async function verifyStripeSignature(payload, sigHeader, secret) {
  if (!sigHeader) return false;
  const parts = Object.fromEntries(sigHeader.split(",").map((kv) => kv.split("=")));
  const t = parts["t"];
  const v1 = parts["v1"];
  if (!t || !v1) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`));
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (hex.length !== v1.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ v1.charCodeAt(i);
  return diff === 0;
}
__name(verifyStripeSignature, "verifyStripeSignature");

// src/routes/billing.ts
var billingRoutes = new Hono2();
function statusAction(status) {
  switch (status) {
    case "past_due":
      return "plan.past_due";
    case "canceling":
      return "plan.canceling";
    case "canceled":
      return "plan.canceled";
    case "active":
      return "plan.renewed";
    default:
      return "plan.status_changed";
  }
}
__name(statusAction, "statusAction");
async function applyPlan(db, accountId, plan, status) {
  const before = await getAccountBilling(db, accountId).catch(() => null);
  await setAccountPlan(db, accountId, plan, status);
  const samePlan = before?.plan === plan;
  const sameStatus = before?.plan_status === status;
  if (samePlan && sameStatus) return;
  const fromPlan = before?.plan ?? "unknown";
  const fromStatus = before?.plan_status ?? "unknown";
  const action = samePlan ? statusAction(status) : "plan.changed";
  const summary = samePlan ? `Subscription ${fromStatus} \u2192 ${status} (plan ${plan})` : `Plan changed from ${fromPlan} to ${plan}`;
  await auditAsSystem(db, accountId, {
    action,
    entity_type: "account",
    entity_id: accountId,
    summary,
    // `from`/`to` are the plan keys (kept for existing readers); status fields are additive.
    meta: { from: fromPlan, to: plan, from_status: fromStatus, status }
  });
}
__name(applyPlan, "applyPlan");
function subscriptionToBilling(env, obj) {
  const priceId = obj.items?.data?.[0]?.price?.id;
  const planKey = priceId === env.STRIPE_PRICE_PRO ? "pro" : priceId === env.STRIPE_PRICE_STARTER ? "starter" : "free";
  const stripeStatus = obj.status;
  const cancelAtPeriodEnd = obj.cancel_at_period_end === true;
  if (stripeStatus === "active" || stripeStatus === "trialing") {
    return { plan: planKey, status: cancelAtPeriodEnd ? "canceling" : "active" };
  }
  if (stripeStatus === "past_due" || stripeStatus === "unpaid") {
    return { plan: planKey, status: "past_due" };
  }
  return { plan: "free", status: "canceled" };
}
__name(subscriptionToBilling, "subscriptionToBilling");
billingRoutes.get("/status", requireAuth, requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const billing = await getAccountBilling(c.env.DB, accountId);
  const plan = planFor(billing.plan);
  const [used, brands, members, connections] = await Promise.all([
    getUsage(c.env.DB, accountId, currentPeriod(Date.now())),
    listBrands(c.env.DB, accountId),
    listMembers(c.env.DB, accountId),
    listConnections(c.env.DB, accountId)
  ]);
  return c.json({
    configured: !!c.env.STRIPE_SECRET_KEY,
    plan: plan.key,
    planName: plan.name,
    status: billing.plan_status,
    hasSubscription: !!billing.stripe_subscription_id,
    limits: plan.limits,
    usage: {
      generations: used,
      brands: brands.length,
      members: members.length,
      connections: connections.length
    },
    plans: Object.values(PLANS)
  });
});
billingRoutes.post("/checkout", requireAuth, requireRole("admin"), async (c) => {
  const { plan } = await c.req.json().catch(() => ({}));
  if (plan !== "pro" && plan !== "starter") return c.json({ error: "unknown plan" }, 400);
  const priceId = plan === "pro" ? c.env.STRIPE_PRICE_PRO : c.env.STRIPE_PRICE_STARTER;
  if (!c.env.STRIPE_SECRET_KEY || !priceId) return c.json({ error: "billing not configured yet", configured: false }, 503);
  const user = await findUserById(c.env.DB, c.get("userId"));
  const origin = new URL(c.req.url).origin;
  const session = await createCheckout(c.env, {
    accountId: c.get("accountId"),
    priceId,
    successUrl: origin + "/settings?upgraded=1",
    cancelUrl: origin + "/settings",
    customerEmail: user?.email
  });
  if (!session) return c.json({ error: "billing not configured yet", configured: false }, 503);
  return c.json({ url: session.url });
});
billingRoutes.post("/portal", requireAuth, requireRole("admin"), async (c) => {
  if (!c.env.STRIPE_SECRET_KEY) return c.json({ error: "billing not configured yet", configured: false }, 503);
  const accountId = c.get("accountId");
  const billing = await getAccountBilling(c.env.DB, accountId);
  if (!billing.stripe_customer_id) {
    return c.json({ error: "no subscription yet \u2014 subscribe to a paid plan first", subscribe: true }, 400);
  }
  const origin = new URL(c.req.url).origin;
  const session = await createPortalSession(c.env, {
    customerId: billing.stripe_customer_id,
    returnUrl: origin + "/settings"
  });
  if (!session) return c.json({ error: "billing not configured yet", configured: false }, 503);
  return c.json({ url: session.url });
});
billingRoutes.post("/webhook", async (c) => {
  const secret = c.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return c.json({ error: "not configured" }, 503);
  const payload = await c.req.text();
  const ok = await verifyStripeSignature(payload, c.req.header("stripe-signature") ?? null, secret);
  if (!ok) return c.json({ error: "bad signature" }, 400);
  let event;
  try {
    event = JSON.parse(payload);
  } catch {
    return c.json({ error: "bad payload" }, 400);
  }
  const obj = event.data?.object ?? {};
  if (event.type === "checkout.session.completed") {
    const accountId = obj.client_reference_id;
    const customerId = obj.customer;
    const subscriptionId = obj.subscription ?? null;
    if (accountId && customerId) await setStripeIds(c.env.DB, accountId, customerId, subscriptionId);
  } else if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated") {
    const acct = await findAccountByCustomer(c.env.DB, obj.customer);
    if (acct) {
      const { plan, status } = subscriptionToBilling(c.env, obj);
      await applyPlan(c.env.DB, acct.id, plan, status);
    }
  } else if (event.type === "customer.subscription.deleted") {
    const acct = await findAccountByCustomer(c.env.DB, obj.customer);
    if (acct) await applyPlan(c.env.DB, acct.id, "free", "canceled");
  } else if (event.type === "invoice.payment_failed") {
    const acct = await findAccountByCustomer(c.env.DB, obj.customer);
    if (acct) {
      const current = await getAccountBilling(c.env.DB, acct.id);
      await applyPlan(c.env.DB, acct.id, current.plan, "past_due");
    }
  } else if (event.type === "invoice.payment_succeeded") {
    const acct = await findAccountByCustomer(c.env.DB, obj.customer);
    if (acct) {
      const current = await getAccountBilling(c.env.DB, acct.id);
      const nextStatus = current.plan_status === "canceling" ? "canceling" : "active";
      await applyPlan(c.env.DB, acct.id, current.plan, nextStatus);
    }
  }
  return c.json({ received: true });
});

// src/digest/cycle.ts
var WEEKLY_CYCLE_KEY = "digest:weekly:cycle";
var APPROVAL_CYCLE_KEY = "digest:approvals:cycle";
var DIGEST_AUDIT_ACCOUNT_ID = "system";
var IDLE = {
  ran: false,
  processed: 0,
  processedTotal: 0,
  complete: true,
  cursor: null,
  carriedOver: 0
};
async function readCycle(kv, key) {
  if (!kv) return null;
  const raw2 = await kv.get(key).catch(() => null);
  if (!raw2) return null;
  try {
    const parsed = JSON.parse(raw2);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}
__name(readCycle, "readCycle");
async function writeCycle(kv, key, state) {
  if (!kv) return;
  try {
    await kv.put(key, JSON.stringify(state));
  } catch {
  }
}
__name(writeCycle, "writeCycle");
async function clearCycle(kv, key) {
  if (!kv) return;
  try {
    await kv.delete(key);
  } catch {
  }
}
__name(clearCycle, "clearCycle");
async function runAccountCycleTick(env, opts) {
  const kv = env.RL;
  const now = opts.now ?? Date.now();
  let state = await readCycle(kv, opts.key);
  if (state) {
    if (opts.open) state = { ...state, carriedOver: state.carriedOver + 1 };
  } else {
    if (!opts.open) return IDLE;
    state = { job: opts.job, startedAt: now, cursor: null, processed: 0, ticks: 0, carriedOver: 0 };
  }
  const page = await listAccountsWithOwnerPage(env.DB, { after: state.cursor, limit: opts.batch });
  for (const account of page.rows) await opts.handle(account);
  const next = {
    ...state,
    processed: state.processed + page.rows.length,
    ticks: state.ticks + 1,
    // An empty page leaves the cursor where it was — there is nothing to advance past,
    // and the cycle is closing anyway.
    cursor: page.next ?? state.cursor
  };
  if (page.complete) await clearCycle(kv, opts.key);
  else await writeCycle(kv, opts.key, next);
  await auditAsSystem(env.DB, DIGEST_AUDIT_ACCOUNT_ID, {
    action: "digest.coverage",
    entity_type: "digest",
    entity_id: opts.job,
    summary: page.complete ? `${opts.job} digest cycle complete \u2014 ${next.processed} account${next.processed === 1 ? "" : "s"} covered in ${next.ticks} tick${next.ticks === 1 ? "" : "s"}` : `${opts.job} digest cycle in progress \u2014 ${next.processed} account${next.processed === 1 ? "" : "s"} covered so far`,
    meta: {
      job: opts.job,
      batch: opts.batch,
      processed_this_tick: page.rows.length,
      processed_total: next.processed,
      ticks: next.ticks,
      carried_over: next.carriedOver,
      complete: page.complete,
      started_at: next.startedAt,
      cursor_created_at: next.cursor?.createdAt ?? null,
      cursor_id: next.cursor?.id ?? null,
      kv: !!kv,
      ...opts.meta ? opts.meta() : {}
    }
  });
  return {
    ran: true,
    processed: page.rows.length,
    processedTotal: next.processed,
    complete: page.complete,
    cursor: page.complete ? null : next.cursor,
    carriedOver: next.carriedOver
  };
}
__name(runAccountCycleTick, "runAccountCycleTick");

// src/digest/weekly.ts
async function buildDigest(env, accountId, accountName) {
  const metrics = await listMetrics(env.DB, accountId);
  const roi = summarize(metrics);
  const posts = await listPosts(env.DB, accountId);
  const byPost = summarizeByPost(metrics).sort((a, b) => b.revenue_cents - a.revenue_cents);
  const topId = byPost[0]?.post_id;
  const topPostRow = topId ? posts.find((p) => p.id === topId) : void 0;
  const topPost = topPostRow && byPost[0] ? { body: topPostRow.body.slice(0, 140), revenueCents: byPost[0].revenue_cents } : null;
  const brand = await resolveActiveBrand(env.DB, accountId);
  const aud = brand ? await listAudience(env.DB, accountId, brand.id) : [];
  const totalFollowers = audienceByPlatform(aud).reduce((a, p) => a + p.followers, 0);
  return {
    accountName,
    revenueCents: roi.revenue_cents,
    spendCents: roi.spend_cents,
    profitCents: roi.profit_cents,
    roiPct: roi.roi_pct,
    totalFollowers,
    topPost
  };
}
__name(buildDigest, "buildDigest");
function digestEmail(d, appUrl) {
  const money = /* @__PURE__ */ __name((c) => "$" + (c / 100).toFixed(2), "money");
  const roi = d.roiPct == null ? "\u2014" : Math.round(d.roiPct) + "%";
  const subject = `Your week on PUSH Marketing System \u2014 ${money(d.revenueCents)} revenue, ${roi} ROI`;
  const top = d.topPost ? `<p><b>Top post</b> (${money(d.topPost.revenueCents)}): ${escapeHtml2(d.topPost.body)}</p>` : "";
  const html2 = `<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f1729">
    <div style="background:#1B2A44;color:#fff;padding:16px 20px;border-radius:0 0 14px 14px;font-weight:700">Your week \u2014 ${escapeHtml2(d.accountName)}</div>
    <div style="padding:20px">
      <p><b>Revenue:</b> ${money(d.revenueCents)} &nbsp; <b>Spend:</b> ${money(d.spendCents)} &nbsp; <b>Profit:</b> ${money(d.profitCents)} &nbsp; <b>ROI:</b> ${roi}</p>
      <p><b>Followers:</b> ${d.totalFollowers.toLocaleString()}</p>
      ${top}
      <p><a href="${appUrl}" style="display:inline-block;background:#E0703C;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Open your dashboard</a></p>
    </div>
    <div style="padding:12px 20px;color:#889;font-size:12px">PUSH Marketing System \u2014 a PUSH company.</div>
  </div>`;
  const text = `Your week \u2014 ${d.accountName}. Revenue ${money(d.revenueCents)}, Profit ${money(d.profitCents)}, ROI ${roi}, Followers ${d.totalFollowers}. ${appUrl}`;
  return { subject, html: html2, text };
}
__name(digestEmail, "digestEmail");
function escapeHtml2(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
__name(escapeHtml2, "escapeHtml");
var WEEKLY_BATCH = 25;
async function weeklyTick(env, appOrigin, open) {
  let emailed = 0;
  const tick = await runAccountCycleTick(env, {
    key: WEEKLY_CYCLE_KEY,
    job: "weekly",
    batch: WEEKLY_BATCH,
    open,
    meta: /* @__PURE__ */ __name(() => ({ emailed }), "meta"),
    handle: /* @__PURE__ */ __name(async (a) => {
      const d = await buildDigest(env, a.accountId, a.name);
      const tpl = digestEmail(d, appOrigin + "/dashboard");
      const res = await sendEmail(env, { to: a.ownerEmail, subject: tpl.subject, html: tpl.html, text: tpl.text });
      if (res.sent) emailed++;
    }, "handle")
  });
  return {
    processed: tick.processed,
    emailed,
    complete: tick.complete,
    ran: tick.ran,
    carriedOver: tick.carriedOver
  };
}
__name(weeklyTick, "weeklyTick");
async function runWeeklyDigest(env, appOrigin) {
  return await weeklyTick(env, appOrigin, true);
}
__name(runWeeklyDigest, "runWeeklyDigest");
async function drainWeeklyDigest(env, appOrigin) {
  return await weeklyTick(env, appOrigin, false);
}
__name(drainWeeklyDigest, "drainWeeklyDigest");

// src/digest/approvals.ts
var MAX_EXAMPLES = 3;
var SNIPPET_CHARS2 = 90;
function snippet2(body) {
  const trimmed = (body ?? "").trim();
  const points = [...trimmed];
  return points.length > SNIPPET_CHARS2 ? points.slice(0, SNIPPET_CHARS2).join("") + "\u2026" : trimmed;
}
__name(snippet2, "snippet");
async function buildApprovalDigest(db, accountId, accountName, nowMs2) {
  const pending = await listPendingReview(db, accountId);
  if (pending.length === 0) return null;
  const waitOf = /* @__PURE__ */ __name((p) => Math.max(0, nowMs2 - (p.submitted_at ?? p.created_at)), "waitOf");
  return {
    accountId,
    accountName,
    pending: pending.length,
    oldestWaitMs: waitOf(pending[0]),
    examples: pending.slice(0, MAX_EXAMPLES).map((p) => ({
      platform: p.platform,
      snippet: snippet2(p.body),
      waitMs: waitOf(p)
    }))
  };
}
__name(buildApprovalDigest, "buildApprovalDigest");
function humanWait(ms) {
  const minutes = Math.floor(ms / 6e4);
  if (minutes < 60) return `${Math.max(1, minutes)} minute${minutes === 1 ? "" : "s"}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}
__name(humanWait, "humanWait");
function approvalDigestEmail(d, queueUrl) {
  const noun = d.pending === 1 ? "post is" : "posts are";
  const subject = `${d.pending} ${noun} waiting for your review`;
  const oldest = humanWait(d.oldestWaitMs);
  const rows = d.examples.map((e) => `
    <li style="margin:0 0 10px">
      <b>${escapeHtml3(e.platform)}</b> <span style="color:#889">\xB7 waiting ${escapeHtml3(humanWait(e.waitMs))}</span><br>
      <span style="color:#445">${escapeHtml3(e.snippet)}</span>
    </li>`).join("");
  const more = d.pending > d.examples.length ? `<p style="color:#667">\u2026and ${d.pending - d.examples.length} more.</p>` : "";
  const html2 = `<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f1729">
    <div style="background:#1B2A44;color:#fff;padding:16px 20px;border-radius:0 0 14px 14px;font-weight:700">Review queue \u2014 ${escapeHtml3(d.accountName)}</div>
    <div style="padding:20px">
      <h1 style="margin:0 0 12px;font-size:20px">${d.pending} ${noun} waiting for you</h1>
      <p>The longest has been waiting <b>${escapeHtml3(oldest)}</b>.</p>
      <ul style="padding-left:18px;margin:0 0 16px">${rows}</ul>
      ${more}
      <p><a href="${queueUrl}" style="display:inline-block;background:#E0703C;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Open the review queue</a></p>
      <p style="color:#889;font-size:12px">Don't want these? Turn them off in Settings \u2192 Notifications.</p>
    </div>
    <div style="padding:12px 20px;color:#889;font-size:12px">PUSH Marketing System \u2014 a PUSH company.</div>
  </div>`;
  const text = `${d.pending} ${noun} waiting for your review in ${d.accountName}. The longest has been waiting ${oldest}. Open the queue: ${queueUrl}`;
  return { subject, html: html2, text };
}
__name(approvalDigestEmail, "approvalDigestEmail");
function escapeHtml3(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
__name(escapeHtml3, "escapeHtml");
var APPROVAL_BATCH = 100;
async function approvalTick(env, appOrigin, nowMs2, open) {
  const run = {
    accountsScanned: 0,
    accountsWithQueue: 0,
    recipients: [],
    optedOut: 0,
    emailed: 0,
    complete: true,
    ran: false,
    carriedOver: 0
  };
  const queueUrl = appOrigin + "/queue";
  const tick = await runAccountCycleTick(env, {
    key: APPROVAL_CYCLE_KEY,
    job: "approvals",
    batch: APPROVAL_BATCH,
    open,
    now: nowMs2,
    meta: /* @__PURE__ */ __name(() => ({
      accounts_with_queue: run.accountsWithQueue,
      recipients: run.recipients.length,
      opted_out: run.optedOut,
      emailed: run.emailed
    }), "meta"),
    handle: /* @__PURE__ */ __name(async (a) => {
      const digest = await buildApprovalDigest(env.DB, a.accountId, a.name, nowMs2);
      if (!digest) return;
      run.accountsWithQueue++;
      const members = await listMembers(env.DB, a.accountId);
      const optOuts = await listApprovalDigestOptOuts(env.DB, a.accountId);
      const tpl = approvalDigestEmail(digest, queueUrl);
      for (const m of members) {
        if (!atLeast(m.role, "approver")) continue;
        if (optOuts.has(m.id)) {
          run.optedOut++;
          continue;
        }
        run.recipients.push({ accountId: a.accountId, userId: m.id, email: m.email });
        const res = await sendEmail(env, { to: m.email, subject: tpl.subject, html: tpl.html, text: tpl.text });
        if (res.sent) run.emailed++;
      }
    }, "handle")
  });
  run.accountsScanned = tick.processed;
  run.complete = tick.complete;
  run.ran = tick.ran;
  run.carriedOver = tick.carriedOver;
  return run;
}
__name(approvalTick, "approvalTick");
async function runApprovalDigest(env, appOrigin, nowMs2 = Date.now()) {
  return await approvalTick(env, appOrigin, nowMs2, true);
}
__name(runApprovalDigest, "runApprovalDigest");
async function drainApprovalDigest(env, appOrigin, nowMs2 = Date.now()) {
  return await approvalTick(env, appOrigin, nowMs2, false);
}
__name(drainApprovalDigest, "drainApprovalDigest");

// src/recurring/run.ts
async function runDueGenerations(env, nowMs2) {
  const due = await listDueJobs(env.DB, nowMs2);
  let ran = 0;
  for (const job of due) {
    const next = nowMs2 + (CADENCE_MS[job.cadence] ?? CADENCE_MS.weekly);
    try {
      const brand = await getBrandForAccount(env.DB, job.account_id, job.brand_id);
      if (!brand) {
        await markJobRan(env.DB, job.id, nowMs2, next);
        continue;
      }
      const { plan } = await planLimits(env, job.account_id);
      const period = currentPeriod(nowMs2);
      const used = await getUsage(env.DB, job.account_id, period);
      if (!withinLimit(used, plan.limits.generationsPerMonth)) {
        await markJobRan(env.DB, job.id, nowMs2, next);
        continue;
      }
      const facts = await listFacts(env.DB, job.account_id, brand.id);
      const brandContext = assembleBrainContext(brand.name, facts);
      const corrections = await listCorrections(env.DB, job.account_id, brand.id);
      const allPosts = await listPosts(env.DB, job.account_id);
      const approved = allPosts.filter((p) => p.brand_id === brand.id && p.status === "approved").map((p) => p.body);
      const performers = topPerformers(await listMetrics(env.DB, job.account_id), allPosts, brand.id);
      const learnings = assembleLearnings(corrections, approved, performers);
      const fullContext = learnings ? `${brandContext}

${learnings}` : brandContext;
      const n = Math.min(Math.max(job.count, 1), 10);
      const bodies = await generatePosts(
        { brandContext: fullContext, platform: job.platform, goal: job.goal, count: n },
        makeModelFn(env)
      );
      const { social_requires_approval } = await getSettings(env.DB, job.account_id);
      const status = social_requires_approval ? "pending_review" : "draft";
      await insertDrafts(env.DB, job.account_id, brand.id, job.platform, job.goal, bodies, status);
      await incrUsage(env.DB, job.account_id, period, bodies.length);
      await auditAsSystem(env.DB, job.account_id, {
        action: "post.generated",
        entity_type: "recurring_job",
        entity_id: job.id,
        summary: `Generated ${bodies.length} ${job.platform} post${bodies.length === 1 ? "" : "s"} automatically`,
        meta: {
          job_id: job.id,
          brand_id: brand.id,
          platform: job.platform,
          goal: job.goal,
          cadence: job.cadence,
          count: bodies.length,
          status
        }
      });
      await markJobRan(env.DB, job.id, nowMs2, next);
      ran++;
    } catch {
      try {
        await markJobRan(env.DB, job.id, nowMs2, next);
      } catch {
      }
    }
  }
  return ran;
}
__name(runDueGenerations, "runDueGenerations");

// src/retention/media-sweep.ts
var MEDIA_SWEEP_GRACE_MS = 24 * 60 * 60 * 1e3;
var SWEEP_MAX_OBJECTS_PER_RUN = 5e3;
var SWEEP_MAX_DELETES_PER_RUN = 1e3;
var SWEEP_LIST_PAGE = 1e3;
var SWEEP_LOOKUP_CHUNK = 90;
var SWEEP_DELETE_BATCH = 1e3;
var SWEEP_CURSOR_KEY = "media-sweep:cursor";
function classifyMediaKey(key) {
  if (!key) return { kind: "unknown" };
  const slash = key.indexOf("/");
  if (slash <= 0 || slash === key.length - 1) return { kind: "unknown" };
  const head = key.slice(0, slash);
  const rest = key.slice(slash + 1);
  if (head === "wl") {
    if (rest.includes("/") || !rest.endsWith(".png")) return { kind: "unknown" };
    const accountId = rest.slice(0, -".png".length);
    return accountId ? { kind: "logo", accountId } : { kind: "unknown" };
  }
  return { kind: "post", accountId: head };
}
__name(classifyMediaKey, "classifyMediaKey");
function keySet(rows) {
  const s = /* @__PURE__ */ new Set();
  for (const r of rows) if (r.k) s.add(r.k);
  return s;
}
__name(keySet, "keySet");
async function postsIndexPopulated(db) {
  const row = await db.prepare("SELECT COUNT(*) AS n FROM posts WHERE image_key IS NOT NULL").first();
  return (row?.n ?? 0) > 0;
}
__name(postsIndexPopulated, "postsIndexPopulated");
async function logoIndexPopulated(db) {
  const row = await db.prepare("SELECT COUNT(*) AS n FROM settings WHERE wl_logo_key IS NOT NULL").first();
  return (row?.n ?? 0) > 0;
}
__name(logoIndexPopulated, "logoIndexPopulated");
async function referencedKeys(db, column, table, keys, chunk) {
  const found = /* @__PURE__ */ new Set();
  for (let i = 0; i < keys.length; i += chunk) {
    const slice = keys.slice(i, i + chunk);
    const placeholders = slice.map(() => "?").join(",");
    const { results } = await db.prepare(
      `SELECT ${column} AS k FROM ${table} WHERE ${column} IN (${placeholders})`
    ).bind(...slice).all();
    for (const k of keySet(results)) found.add(k);
  }
  return found;
}
__name(referencedKeys, "referencedKeys");
async function sweepOrphanMedia(bucket, db, kv, opts = {}) {
  const now = opts.now ?? Date.now();
  const graceMs = opts.graceMs ?? MEDIA_SWEEP_GRACE_MS;
  const maxObjects = opts.maxObjects ?? SWEEP_MAX_OBJECTS_PER_RUN;
  const maxDeletes = opts.maxDeletes ?? SWEEP_MAX_DELETES_PER_RUN;
  const pageSize = Math.min(opts.pageSize ?? SWEEP_LIST_PAGE, SWEEP_LIST_PAGE);
  const lookupChunk = opts.lookupChunk ?? SWEEP_LOOKUP_CHUNK;
  const deleteBatch = Math.min(opts.deleteBatch ?? SWEEP_DELETE_BATCH, SWEEP_DELETE_BATCH);
  const cutoff = now - graceMs;
  const report = {
    scanned: 0,
    candidates: 0,
    deleted: 0,
    skippedRecent: 0,
    unrecognised: 0,
    aborted: [],
    complete: false
  };
  const perAccount = /* @__PURE__ */ new Map();
  const tally = /* @__PURE__ */ __name((accountId, kind) => {
    const cur = perAccount.get(accountId) ?? { post: 0, logo: 0 };
    cur[kind] += 1;
    perAccount.set(accountId, cur);
  }, "tally");
  let postsOk;
  let logosOk;
  let cursor = kv ? await kv.get(SWEEP_CURSOR_KEY).catch(() => null) ?? void 0 : void 0;
  const saveCursor = /* @__PURE__ */ __name(async (value) => {
    if (!kv) return;
    try {
      if (value) await kv.put(SWEEP_CURSOR_KEY, value);
      else await kv.delete(SWEEP_CURSOR_KEY);
    } catch {
    }
  }, "saveCursor");
  const flushAudit = /* @__PURE__ */ __name(async () => {
    for (const [accountId, counts] of perAccount) {
      const total = counts.post + counts.logo;
      if (total === 0) continue;
      await auditAsSystem(db, accountId, {
        action: "media.swept",
        entity_type: "media",
        entity_id: null,
        summary: `Removed ${total} orphaned media object${total === 1 ? "" : "s"} with no owning record`,
        meta: { deleted: total, post_images: counts.post, logos: counts.logo, grace_ms: graceMs }
      });
    }
  }, "flushAudit");
  for (; ; ) {
    const pageStartCursor = cursor;
    const page = await bucket.list({ cursor, limit: pageSize });
    const postCandidates = [];
    const logoCandidates = [];
    const owners = /* @__PURE__ */ new Map();
    for (const obj of page.objects) {
      const uploaded = obj.uploaded instanceof Date ? obj.uploaded.getTime() : Number(obj.uploaded);
      if (!Number.isFinite(uploaded) || uploaded >= cutoff) {
        report.skippedRecent++;
        continue;
      }
      const cls = classifyMediaKey(obj.key);
      if (cls.kind === "unknown") {
        report.unrecognised++;
        continue;
      }
      owners.set(obj.key, cls.accountId);
      (cls.kind === "post" ? postCandidates : logoCandidates).push(obj.key);
    }
    report.candidates += postCandidates.length + logoCandidates.length;
    const orphans = [];
    if (postCandidates.length > 0) {
      if (postsOk === void 0) {
        postsOk = await postsIndexPopulated(db);
        if (!postsOk) report.aborted.push("posts-index-empty");
      }
      if (postsOk) {
        const referenced = await referencedKeys(db, "image_key", "posts", postCandidates, lookupChunk);
        for (const key of postCandidates) if (!referenced.has(key)) orphans.push({ key, kind: "post" });
      }
    }
    if (logoCandidates.length > 0) {
      if (logosOk === void 0) {
        logosOk = await logoIndexPopulated(db);
        if (!logosOk) report.aborted.push("logo-index-empty");
      }
      if (logosOk) {
        const referenced = await referencedKeys(db, "wl_logo_key", "settings", logoCandidates, lookupChunk);
        for (const key of logoCandidates) if (!referenced.has(key)) orphans.push({ key, kind: "logo" });
      }
    }
    const budget = maxDeletes - report.deleted;
    const doomed = orphans.slice(0, Math.max(0, budget));
    for (let i = 0; i < doomed.length; i += deleteBatch) {
      const slice = doomed.slice(i, i + deleteBatch);
      await bucket.delete(slice.map((d) => d.key));
      report.deleted += slice.length;
      for (const d of slice) tally(owners.get(d.key) ?? "unknown", d.kind);
    }
    report.scanned += page.objects.length;
    if (doomed.length < orphans.length) {
      await saveCursor(pageStartCursor);
      report.complete = false;
      await flushAudit();
      return report;
    }
    if (!page.truncated) {
      await saveCursor(void 0);
      report.complete = true;
      await flushAudit();
      return report;
    }
    cursor = page.cursor;
    if (report.scanned >= maxObjects || report.deleted >= maxDeletes) {
      await saveCursor(cursor);
      report.complete = false;
      await flushAudit();
      return report;
    }
  }
}
__name(sweepOrphanMedia, "sweepOrphanMedia");
async function runMediaSweep(env, opts = {}) {
  return await sweepOrphanMedia(env.MEDIA, env.DB, env.RL, opts);
}
__name(runMediaSweep, "runMediaSweep");

// src/ui/hq.tsx
var HQ_CSS = `
.hq-top{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap;
padding:24px 0 20px;border-bottom:1px solid var(--hairline);margin-bottom:clamp(16px,2.4vw,24px)}
.hq-live{display:inline-flex;align-items:center;gap:8px;padding:6px 12px 6px 10px;
border-radius:var(--r-control);background:var(--glass-1);
-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);
box-shadow:var(--spec),0 1px 2px rgba(16,24,40,.08),inset 0 0 0 1px var(--hairline-2);
font-size:12.5px;color:var(--ink-2);white-space:nowrap;font-family:var(--font-mono);letter-spacing:0}
.hq-dot{width:9px;height:9px;flex:none;border-radius:3px;background:var(--ok);
box-shadow:0 0 0 0 var(--ok-wash);animation:hq-pulse 2.4s var(--ease) infinite}
@keyframes hq-pulse{0%{box-shadow:0 0 0 0 var(--ok-wash)}
70%{box-shadow:0 0 0 7px rgba(0,0,0,0)}100%{box-shadow:0 0 0 0 rgba(0,0,0,0)}}
.hq-live.stale{color:var(--warn)}
.hq-live.stale .hq-dot{background:var(--warn);animation:none}
.hq-cols{display:grid;grid-template-columns:1fr 1fr;gap:clamp(14px,1.8vw,20px)}
.hq-cols>*{min-width:0}
@media(max-width:780px){.hq-cols{grid-template-columns:1fr}}
.hq-plans{margin-top:14px;display:flex;gap:8px;flex-wrap:wrap}
.hq-notwired{padding:20px 16px;text-align:center;color:var(--ink-3);font-size:13.5px;
border-radius:var(--r-inner);box-shadow:inset 0 0 0 1px var(--hairline);margin-top:8px}
.hq-foot{margin-top:clamp(20px,3vw,32px);padding:16px 0 40px;border-top:1px solid var(--hairline);
font-size:12.5px;color:var(--ink-3);display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
.hq-foot strong{color:var(--ink-2);font-weight:600}
.hq-gate{max-width:430px;margin:12vh auto 0}
.hq-gate h1{font-size:26px;letter-spacing:-.024em;margin:0 0 6px}
.hq-gate .lede{color:var(--ink-3);font-size:13.5px;margin:0 0 18px}
.hq-gate button{width:100%;margin-top:14px;padding:11px 14px;font-size:14.5px}

/* System-health panel: a full-width row under the two product columns. The cron
 * heartbeat list is the headline \u2014 a stale row is the real alarm \u2014 with the recent
 * error feed below it. All values are painted with textContent (never a raw-markup sink). */
.hq-health{margin-top:clamp(14px,1.8vw,20px)}
.hq-hb{display:grid;gap:8px;margin-top:4px}
.hq-hb-row{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:var(--r-inner);
background:var(--glass-2);box-shadow:inset 0 0 0 1px var(--hairline-2)}
.hq-hb-row .lbl{font-size:13px;color:var(--ink);font-weight:520;flex:1;min-width:0}
.hq-hb-row .when{font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3);
font-variant-numeric:tabular-nums;white-space:nowrap}
.hq-errhd{margin:clamp(16px,2vw,22px) 0 8px;font-family:var(--font-mono);font-size:11px;
font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-3)}
.hq-errcounts{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
.hq-err{padding:10px 0;border-top:1px solid var(--hairline-2)}
.hq-err:first-child{border-top:0}
.hq-err-top{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.hq-err-src{font-family:var(--font-mono);font-size:12px;color:var(--ink-2);
font-variant-numeric:tabular-nums;word-break:break-all}
.hq-err-when{font-family:var(--font-mono);font-size:11px;color:var(--ink-3);
font-variant-numeric:tabular-nums;margin-left:auto;white-space:nowrap}
.hq-err-msg{margin:3px 0 0;font-size:13px;color:var(--ink);white-space:pre-wrap;word-break:break-word}
`;
var HQ_JS = `
(function(){
  var KEY=document.body.getAttribute('data-key')||'';
  function money(cents){ if(cents==null||isNaN(cents)) return '\u2014'; return '$'+(cents/100).toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:0}); }
  function pct(v){ if(v==null||isNaN(v)) return '\u2014'; return (Math.round(v*10)/10)+'%'; }
  function num(v){ if(v==null||isNaN(v)) return '\u2014'; return Number(v).toLocaleString(); }
  function setText(id,t){ var el=document.getElementById(id); if(el) el.textContent=t; }
  function fresh(on){ var l=document.getElementById('hqLive'); if(l) l.classList.toggle('stale',!on); }

  function render(d){
    var m=(d&&d.marketing)||{};
    setText('m_accounts', num(m.accounts));
    setText('m_posts', num(m.posts));
    setText('m_brands', num(m.brands));
    setText('m_gens', num(m.generations_total));
    setText('m_rev', money(m.revenue_cents));
    setText('m_roi', pct(m.roi_pct));
    var pl=m.plans||{};
    setText('p_free', num(pl.free));
    setText('p_starter', num(pl.starter));
    setText('p_pro', num(pl.pro));

    var s=d&&d.scroll;
    var t=s&&s.totals;
    if(t){
      document.getElementById('scrollWired').style.display='block';
      document.getElementById('scrollNotWired').style.display='none';
      var rev=t.revenue_cents, sp=t.spend_cents;
      var profit=(rev!=null&&sp!=null)?(rev-sp):null;
      var roi=(sp!=null&&sp>0&&rev!=null)?((rev-sp)/sp*100):null;
      setText('s_rev', money(rev));
      setText('s_spend', money(sp));
      setText('s_profit', money(profit));
      setText('s_roi', pct(roi));
      setText('s_promos', num(s.promos?s.promos.length:0));
    } else {
      document.getElementById('scrollWired').style.display='none';
      document.getElementById('scrollNotWired').style.display='block';
    }
    fresh(true);
    setText('updated','Updated '+new Date().toLocaleTimeString()+' \u2022 live');
  }

  // --- System health -------------------------------------------------------
  // Every value below is written with textContent onto createElement'd nodes; no
  // raw-markup sink is used anywhere, so a sanitised error message that still
  // contains markup is inert. The pill CLASS comes from a fixed allow-list, never the payload.
  function ago(ts){
    if(ts==null||isNaN(ts)) return 'never';
    var s=Math.max(0,Math.floor((Date.now()-ts)/1000));
    if(s<60) return s+'s ago';
    if(s<3600) return Math.floor(s/60)+'m ago';
    if(s<86400) return Math.floor(s/3600)+'h ago';
    return Math.floor(s/86400)+'d ago';
  }
  function hbPill(status){
    var map={ ok:'pill pill-ok', stale:'pill pill-bad', never:'pill pill-warn' };
    var label={ ok:'live', stale:'STALE', never:'no run yet' };
    var span=document.createElement('span');
    span.className=map[status]||'pill';
    span.textContent=label[status]||status;
    return span;
  }
  function el(tag,cls,text){
    var n=document.createElement(tag);
    if(cls) n.className=cls;
    if(text!=null) n.textContent=text;
    return n;
  }
  function renderHealth(d){
    var hb=(d&&d.heartbeats)||[], list=document.getElementById('hbList');
    if(list){
      list.textContent='';
      for(var i=0;i<hb.length;i++){
        var h=hb[i], row=el('div','hq-hb-row');
        row.appendChild(el('span','lbl',h.label||h.name));
        row.appendChild(el('span','when', h.last_success_at?ago(h.last_success_at):'never'));
        row.appendChild(hbPill(h.status));
        list.appendChild(row);
      }
    }
    var counts=(d&&d.counts_by_source)||[], cc=document.getElementById('errCounts');
    if(cc){
      cc.textContent='';
      if(!counts.length){ cc.appendChild(el('span','muted','No errors recorded.')); }
      for(var j=0;j<counts.length;j++){
        var pill=el('span','pill', (counts[j].source||'?')+' ');
        pill.appendChild(el('b',null,String(counts[j].count)));
        cc.appendChild(pill);
      }
    }
    var errs=(d&&d.errors)||[], ec=document.getElementById('errList');
    if(ec){
      ec.textContent='';
      if(!errs.length){ ec.appendChild(el('div','muted','Nothing has thrown. Quiet is good.')); }
      for(var k=0;k<errs.length && k<25;k++){
        var e=errs[k], box=el('div','hq-err'), top=el('div','hq-err-top');
        top.appendChild(el('span','hq-err-src', e.source||'?'));
        top.appendChild(el('span','hq-err-when', ago(e.created_at)));
        box.appendChild(top);
        box.appendChild(el('p','hq-err-msg', e.message||''));
        ec.appendChild(box);
      }
    }
  }
  function loadHealth(){
    fetch('/api/hq/health?key='+encodeURIComponent(KEY),{cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
      .then(renderHealth)
      .catch(function(){ /* the main panel already shows the reconnect state */ });
  }

  function load(){
    fetch('/api/hq?key='+encodeURIComponent(KEY),{cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
      .then(render)
      .catch(function(){ fresh(false); setText('updated','reconnecting\u2026'); });
    loadHealth();
  }
  load();
  setInterval(load, 30000);
})();
`;
var GATE_JS = `
(function(){
  var f=document.getElementById('gateForm');
  if(!f) return;
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var k=document.getElementById('k').value.trim();
    if(k) location.href='/hq?key='+encodeURIComponent(k);
  });
})();
`;
var KeyGate = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
  /* @__PURE__ */ jsxDEV("section", { class: "pm-panel hq-gate", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "PUSH HQ" }),
    /* @__PURE__ */ jsxDEV("h1", { children: "Operator access" }),
    /* @__PURE__ */ jsxDEV("p", { class: "lede", children: "Enter the operator key to view cross-product platform health." }),
    /* @__PURE__ */ jsxDEV("form", { id: "gateForm", children: [
      /* @__PURE__ */ jsxDEV("label", { for: "k", children: "Operator key" }),
      /* @__PURE__ */ jsxDEV("input", { id: "k", type: "password", autocomplete: "off", spellcheck: false, placeholder: "operator key" }),
      /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-accent", children: "Open dashboard" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: GATE_JS } })
] }), "KeyGate");
var Dashboard2 = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
  /* @__PURE__ */ jsxDEV("header", { class: "hq-top", children: [
    /* @__PURE__ */ jsxDEV("div", { children: [
      /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "PUSH HQ \u2014 cross-product operator dashboard" }),
      /* @__PURE__ */ jsxDEV("h1", { class: "pm-title", children: "Platform health" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "hq-live", id: "hqLive", children: [
      /* @__PURE__ */ jsxDEV("span", { class: "hq-dot", "aria-hidden": "true" }),
      /* @__PURE__ */ jsxDEV("span", { id: "updated", children: "connecting\u2026" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "hq-cols", children: [
    /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: [
        /* @__PURE__ */ jsxDEV("h2", { children: "Marketing System" }),
        /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Across all accounts" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-stats", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Accounts" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_accounts", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Posts" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_posts", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Brands" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_brands", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Generations" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_gens", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat lead", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Revenue" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_rev", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "ROI" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_roi", children: "\u2014" })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "hq-plans", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "pill", children: [
          "Free ",
          /* @__PURE__ */ jsxDEV("b", { id: "p_free", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("span", { class: "pill", children: [
          "Starter ",
          /* @__PURE__ */ jsxDEV("b", { id: "p_starter", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("span", { class: "pill", children: [
          "Pro ",
          /* @__PURE__ */ jsxDEV("b", { id: "p_pro", children: "\u2014" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: [
        /* @__PURE__ */ jsxDEV("h2", { children: "Scroll" }),
        /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Shopping-app platform economics" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("div", { id: "scrollWired", style: "display:none", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-stats", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat lead", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Revenue" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "s_rev", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Spend" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "s_spend", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Profit" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "s_profit", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "ROI" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "s_roi", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Promos" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "s_promos", children: "\u2014" })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxDEV("div", { class: "hq-notwired", id: "scrollNotWired", children: [
        "Scroll not connected \u2014 set ",
        /* @__PURE__ */ jsxDEV("code", { children: "SCROLL_ADMIN_KEY" }),
        " to pull its platform economics."
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("section", { class: "pm-panel hq-health", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "System health" }),
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Cron heartbeats and recent errors, across the platform. A stale job is the alarm." })
    ] }) }),
    /* @__PURE__ */ jsxDEV("div", { class: "hq-hb", id: "hbList" }),
    /* @__PURE__ */ jsxDEV("div", { class: "hq-errhd", children: "Errors by source" }),
    /* @__PURE__ */ jsxDEV("div", { class: "hq-errcounts", id: "errCounts" }),
    /* @__PURE__ */ jsxDEV("div", { class: "hq-errhd", children: "Recent errors" }),
    /* @__PURE__ */ jsxDEV("div", { id: "errList" })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "hq-foot", children: [
    /* @__PURE__ */ jsxDEV("span", { children: [
      /* @__PURE__ */ jsxDEV("strong", { children: "PUSH HQ" }),
      " \u2014 Marketing System + Scroll, one operator view."
    ] }),
    /* @__PURE__ */ jsxDEV("span", { children: "Aggregates only. Auto-refreshes every 30s." })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: HQ_JS } })
] }), "Dashboard");
var HqPage = /* @__PURE__ */ __name(({ hasKey, keyValue }) => /* @__PURE__ */ jsxDEV("html", { lang: "en", children: [
  /* @__PURE__ */ jsxDEV("head", { children: [
    /* @__PURE__ */ jsxDEV("meta", { charset: "utf-8" }),
    /* @__PURE__ */ jsxDEV("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
    /* @__PURE__ */ jsxDEV("meta", { name: "color-scheme", content: "light dark" }),
    /* @__PURE__ */ jsxDEV("meta", { name: "robots", content: "noindex, nofollow" }),
    /* @__PURE__ */ jsxDEV("title", { children: "PUSH HQ" }),
    /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: DESIGN_CSS } }),
    /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: HQ_CSS } })
  ] }),
  /* @__PURE__ */ jsxDEV("body", { "data-key": hasKey ? String(keyValue) : void 0, children: hasKey ? /* @__PURE__ */ jsxDEV(Dashboard2, {}) : /* @__PURE__ */ jsxDEV(KeyGate, {}) })
] }), "HqPage");

// src/hq/operator.ts
function timingSafeEqual2(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
__name(timingSafeEqual2, "timingSafeEqual");
function checkOperator(c) {
  const expected = c.env.OPERATOR_KEY;
  if (!expected) return { ok: false, status: 503 };
  const provided = c.req.header("x-operator-key") ?? c.req.query("key") ?? "";
  if (!timingSafeEqual2(provided, expected)) return { ok: false, status: 401 };
  return { ok: true };
}
__name(checkOperator, "checkOperator");

// src/hq/stats.ts
async function marketingStats(env) {
  const one = /* @__PURE__ */ __name(async (sql) => (await env.DB.prepare(sql).first())?.n ?? 0, "one");
  const accounts = await one("SELECT COUNT(*) n FROM accounts");
  const posts = await one("SELECT COUNT(*) n FROM posts");
  const brands = await one("SELECT COUNT(*) n FROM brands");
  const generations_total = await one("SELECT COALESCE(SUM(generations),0) n FROM usage");
  const planRows = (await env.DB.prepare("SELECT plan, COUNT(*) n FROM accounts GROUP BY plan").all()).results;
  const plans = { free: 0, starter: 0, pro: 0 };
  for (const r of planRows) if (r.plan in plans) plans[r.plan] = r.n;
  const raw2 = (await env.DB.prepare(
    "SELECT impressions,clicks,spend_cents,revenue_cents,likes,comments,shares FROM metrics"
  ).all()).results;
  const metrics = raw2.map((m) => ({
    post_id: "",
    impressions: Number(m.impressions ?? 0),
    clicks: Number(m.clicks ?? 0),
    spend_cents: Number(m.spend_cents ?? 0),
    revenue_cents: Number(m.revenue_cents ?? 0),
    likes: Number(m.likes ?? 0),
    comments: Number(m.comments ?? 0),
    shares: Number(m.shares ?? 0)
  }));
  const s = summarize(metrics);
  return {
    accounts,
    posts,
    brands,
    revenue_cents: s.revenue_cents,
    spend_cents: s.spend_cents,
    profit_cents: s.profit_cents,
    roi_pct: s.roi_pct,
    generations_total,
    plans
  };
}
__name(marketingStats, "marketingStats");

// src/hq/scroll.ts
async function scrollStats(env) {
  if (!env.SCROLL || !env.SCROLL_ADMIN_KEY) return null;
  try {
    const res = await env.SCROLL.fetch(
      "https://scroll-feed.primeunityholding.workers.dev/api/admin/roi",
      { headers: { "x-admin-key": env.SCROLL_ADMIN_KEY } }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
__name(scrollStats, "scrollStats");

// src/observability/capture.ts
var ERROR_LOG_CAP = 500;
var MAX_STACK_CHARS = 1500;
function truncate2(s, max) {
  return s.length > max ? s.slice(0, max - 1) + "\u2026" : s;
}
__name(truncate2, "truncate");
function stripControlKeepNewlines(s) {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (code === 10) {
      out += "\n";
      continue;
    }
    if (code <= 31 || code === 127) {
      out += " ";
      continue;
    }
    out += s[i];
  }
  return out;
}
__name(stripControlKeepNewlines, "stripControlKeepNewlines");
function sanitizeStack(raw2) {
  const stack = raw2 instanceof Error && typeof raw2.stack === "string" ? raw2.stack : "";
  if (!stack.trim()) return null;
  let t = stripControlKeepNewlines(scrubSecrets(stack));
  t = t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return t ? truncate2(t, MAX_STACK_CHARS) : null;
}
__name(sanitizeStack, "sanitizeStack");
async function captureError(env, ctx, err, fetchImpl = fetch) {
  try {
    const c = typeof ctx === "string" ? { source: ctx } : ctx;
    const source = truncate2(String(c.source ?? "unknown"), 200);
    const message = sanitizeError(err);
    const stack = sanitizeStack(err);
    const severity = c.severity === "critical" ? "critical" : "error";
    const accountId = c.accountId ?? null;
    const at = Date.now();
    try {
      await persist(env.DB, { source, message, stack, accountId, severity, at });
    } catch {
    }
    try {
      const url = env.ERROR_WEBHOOK_URL;
      if (url) {
        const p = postWebhook(url, { source, message, stack, account_id: accountId, severity, at }, fetchImpl);
        if (c.waitUntil) c.waitUntil(p);
        else await p;
      }
    } catch {
    }
  } catch {
  }
}
__name(captureError, "captureError");
async function persist(db, row) {
  await db.prepare(
    "INSERT INTO error_log (id,source,message,stack,account_id,severity,created_at) VALUES (?,?,?,?,?,?,?)"
  ).bind(crypto.randomUUID(), row.source, row.message, row.stack, row.accountId, row.severity, row.at).run();
  await db.prepare(
    "DELETE FROM error_log WHERE seq NOT IN (SELECT seq FROM error_log ORDER BY seq DESC LIMIT ?)"
  ).bind(ERROR_LOG_CAP).run();
}
__name(persist, "persist");
async function postWebhook(url, payload, fetchImpl) {
  try {
    await fetchImpl(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch {
  }
}
__name(postWebhook, "postWebhook");

// src/observability/cron.ts
var JOB = {
  autoPublish: "auto-publish",
  recurringGenerations: "recurring-generations",
  notificationPrune: "notification-prune",
  weeklyDigestDrain: "weekly-digest-drain",
  approvalDigestDrain: "approval-digest-drain",
  weeklyDigest: "weekly-digest",
  mediaSweep: "media-sweep",
  approvalDigest: "approval-digest"
};
var MIN = 6e4;
var HOUR = 60 * MIN;
var DAY = 24 * HOUR;
var CRON_JOBS = [
  { name: JOB.autoPublish, label: "Auto-publish sweep", staleAfterMs: 20 * MIN },
  { name: JOB.recurringGenerations, label: "Recurring generations", staleAfterMs: 20 * MIN },
  { name: JOB.notificationPrune, label: "Notification prune", staleAfterMs: 20 * MIN },
  { name: JOB.weeklyDigestDrain, label: "Weekly digest drain", staleAfterMs: 20 * MIN },
  { name: JOB.approvalDigestDrain, label: "Approver digest drain", staleAfterMs: 20 * MIN },
  { name: JOB.weeklyDigest, label: "Weekly owner digest", staleAfterMs: 8 * DAY },
  { name: JOB.mediaSweep, label: "R2 orphan sweep", staleAfterMs: 8 * DAY },
  { name: JOB.approvalDigest, label: "Approver digest", staleAfterMs: 4 * DAY }
];
async function recordHeartbeat(env, job, at = Date.now()) {
  try {
    await env.DB.prepare(
      `INSERT INTO cron_heartbeats (job, last_success_at) VALUES (?, ?)
       ON CONFLICT(job) DO UPDATE SET last_success_at = excluded.last_success_at`
    ).bind(job, at).run();
  } catch {
  }
}
__name(recordHeartbeat, "recordHeartbeat");
async function readHeartbeat(env, job) {
  try {
    const row = await env.DB.prepare("SELECT last_success_at FROM cron_heartbeats WHERE job = ?").bind(job).first();
    if (!row) return null;
    const n = Number(row.last_success_at);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}
__name(readHeartbeat, "readHeartbeat");
async function runCronJob(env, name, run, waitUntil) {
  try {
    await run();
    await recordHeartbeat(env, name);
  } catch (e) {
    await captureError(env, { source: `cron:${name}`, severity: "critical", waitUntil }, e);
  }
}
__name(runCronJob, "runCronJob");

// src/observability/health.ts
var DEFAULT_LIMIT3 = 50;
var MAX_LIMIT3 = 200;
function clampLimit2(raw2) {
  const n = Math.trunc(Number(raw2));
  return Number.isFinite(n) && n > 0 ? Math.min(n, MAX_LIMIT3) : DEFAULT_LIMIT3;
}
__name(clampLimit2, "clampLimit");
async function systemHealth(env, nowMs2 = Date.now(), limit = DEFAULT_LIMIT3) {
  const { results: errs } = await env.DB.prepare(
    "SELECT id,source,message,stack,account_id,severity,created_at FROM error_log ORDER BY created_at DESC, seq DESC LIMIT ?"
  ).bind(clampLimit2(limit)).all();
  const { results: counts } = await env.DB.prepare(
    "SELECT source, COUNT(*) AS count FROM error_log GROUP BY source ORDER BY count DESC, source ASC LIMIT 50"
  ).bind().all();
  const total = (await env.DB.prepare("SELECT COUNT(*) AS n FROM error_log").first())?.n ?? 0;
  const heartbeats = await Promise.all(
    CRON_JOBS.map(async (j) => {
      const last = await readHeartbeat(env, j.name);
      const status = last == null ? "never" : nowMs2 - last > j.staleAfterMs ? "stale" : "ok";
      return {
        name: j.name,
        label: j.label,
        last_success_at: last,
        stale_after_ms: j.staleAfterMs,
        status,
        stale: status === "stale"
      };
    })
  );
  return { errors: errs, counts_by_source: counts, heartbeats, error_count: total };
}
__name(systemHealth, "systemHealth");

// src/mw/security.ts
var CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'"
].join("; ");
var HSTS = "max-age=63072000; includeSubDomains; preload";
var PERMISSIONS_POLICY = "camera=(), microphone=(), geolocation=(), payment=(), usb=()";
var securityHeaders = /* @__PURE__ */ __name(async (c, next) => {
  await next();
  const h = c.res.headers;
  h.set("Content-Security-Policy", CSP);
  h.set("Strict-Transport-Security", HSTS);
  h.set("X-Content-Type-Options", "nosniff");
  h.set("X-Frame-Options", "DENY");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  h.set("Permissions-Policy", PERMISSIONS_POLICY);
}, "securityHeaders");
function securityTxt(now = Date.now()) {
  const expires = new Date(now + 365 * 24 * 60 * 60 * 1e3).toISOString();
  return [
    "# PUSH Marketing System \u2014 security contact (RFC 9116)",
    "Contact: mailto:[SECURITY CONTACT EMAIL]",
    `Expires: ${expires}`,
    "Preferred-Languages: en, ar",
    ""
  ].join("\n");
}
__name(securityTxt, "securityTxt");

// src/brand/assets.ts
var FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="PUSH Marketing System">
  <title>PUSH Marketing System</title>
  <defs>
    <linearGradient id="pmTile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1C222C"/>
      <stop offset="1" stop-color="#0B0D11"/>
    </linearGradient>
  </defs>
  <!-- Squircle tile: graphite ground, soft-rounded, NO circle, NO hard corner. -->
  <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#pmTile)"/>
  <rect x="2.6" y="2.6" width="58.8" height="58.8" rx="14.4" fill="none"
        stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1.2"/>
  <!-- The mark: a single geometric "P" in signal gold, its counter cut with even-odd
       so the tile's graphite shows through (the "P" of PUSH; prove it, in money). -->
  <path fill="#E3B341" fill-rule="evenodd" d="
    M18.5 14 H37 C43 14 47 18 47 24.5 C47 31 43 35 37 35 H27.5 V50 H18.5 Z
    M27.5 20 H36 C39.5 20 41.5 22 41.5 24.5 C41.5 27 39.5 29.5 36 29.5 H27.5 Z"/>
</svg>
`;
var FAVICON_32_B64 = "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAABhlBMVEVMaXErLzkdICMoLjMiJywwMD4jKjEAAAApKTAkKC8jJy4nKjIhJCYwMz0jJy4mKzEnKzQiJy4jJy0aHSIgIyofIigqLTgbHiEjIyMkJCQqMTgrMDknLTYgICYgICYoLTUbHCIbHCLjs0EUGB8RFBoQExkXHCQWGyMYHSYPEhcTFx4RFRsSFRsZHicOERYVGSAQFBoOEBUSFRwSFhwVGSEZHygSFh0QExgVGiEUGSAPEhgVGiKvjDkXGyMXHCUYHSUWGiITFh2wjToNEBUaHygaICkNDxRMQiglKTIkKDAmKjMjKC8mKzQcHyQdICYbHiMbHSIeISevjDiCajGvjTmvjTobISoaHybhskAUFhogJi8ZHCMkKDElKTEkKC8jJy7Yqj8cHyUdICUdISceIiivizguKiFlVCvKoT2CaTF7ZS8XGRxaTCqMcjK9lzvOpD2IbjEoJiCjgzZfUCrfsEDFnDxvWy0kJCNIPycyLySWeTVBOiZUSClgUCx1YS4WGR+cfzVwXC4NguG1AAAAInRSTlMA0c5e6iUkAiXQz7ZcX+dd/Py1/Ob86+okI7i357O06OblbeXmsQAAAAlwSFlzAABcRgAAXEYBFJRDQQAAAaNJREFUeNqNk2dXQjEMQFFRQFEUcO8qCCoiLhw4cbCH4GI4ce+91z83aSPqO75zyNd7m6ZpolDkEqrS+obyQMDn83jSKa933e/fqCgrKVB988K8xNzs4KDNZrFMTpjN4x0dU2PDA/YVjZp41fJ/fKTNrizi+fNkOEQx3lKakOOdnUkdCHXyfHpID0Iz8RlGsXr+9Ei83whCOZ3PChCbz4L3VYIQoPy/BXb7znl3BgW6H4UZvP/+dZOxB867oiD4qD4UlkR9n4zdcd7OBaofhbio/4WxN87bd0Dw0PtQcIn3fTB2zXlvCAV6PwpnCxAnV4zdXHJuQiFN/Vn6/YoLwU3bIKSof/EfvHp6LLhzCwQv9dcF5CAWix0e7e/ReedoEAXqPwou0b8st6KwTv8jhL/cGgbBT//HBQnv4QL9LwqLEt4TAWGD/p8LEu5AoYLmgwsS7jCAUEbzg8KuhLtbQSjJzpc0v8M93whCwYo8X9Pi2GvsctyRz5dLrWyT4dW1YrWKipP/5s+vyS6vTm+szESjO6HQ9lYwGA5HIoaWJq0qp83/AnRjqfOzHd66AAAAAElFTkSuQmCC";
var ICON_180_B64 = "iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAMAAAAKE/YAAAACr1BMVEXjs0ESFhwOERYZHicRFBoRFRsXHCQUGB8TFx4QExkWGyMVGSESFRwWGiIPEhcYHSYPEhgYHSUVGiEVGSASFh0UGCAUGSATFh0TFx0OEBUZHygQExgXHCUQFBoNDxQaICkNEBUaHygSFRsXGyMRFBsPERcYHiYQFBkVGiIWGyIXGyQaHykNEBQMDxMbICobISoMDhMbISsMDhLdrkAPExgYHCUZHiYOERcaICoNDxORdjULDREcIiwLDhIcISscIisLDRJ0YC5aTSpaTChcTyxMQilaTCl0YC2PdDKRdTWQdDNcTixMQyngsUBcTiuPdDPiskGQdTRMQihaTSlbTip1YS+RdjZbTivhskCPczJNQyq6lDqDazJxXi5wXS6VeTW6lToVGR89NiTUqD7crkBuWy0uKiFMQyqSdzaQdTWxjTmLcDFYSymcfjVxXi9YSyqKcTOPdTQVGB8mJiOfgDUZHCDVqT9XSilqWS5WSilXSytURygUGB6DazF4ZDDarD+phzhxXC3Wqj8hISGlhTd3Yi+4kzqJcDI3MyYWGR2hgTaGbDJQRSqigzcbHB9IPibGnTzCmzw8Nienhjd9ZzAdHyPTqD5LQSclJCF8ZjBoVywtKiCHbjFLQSgbHSBAOicwLSO+lzsvLSPTpz+EbDEdHyG4kzmOczM1MCQYGyBhUivSpj8cHB42MSaxjTjAmTtsWi0uKyJPRCgfISA7NSVORCkdHiDfsEEmJSCVeDQrKCI5MyVdTimMcjMrKSPfsEDXqT8vLSQqKCJUSCm9lzo1MCKvjDgjIh9jUirVqD83MSNnVSskIyCOdDajhDU8NiMiIR+VeDNtWiwkJB+1kTkYGx0bHR5BOSWYezSSdjZ/aDCbfTUWGB2BajIzLyKkgzYsKSFfUCrPoz6JcDMYGh6pU8QEAAAACXBIWXMAAFxGAABcRgEUlENBAAAGeklEQVR42tXc95MVRRAH8H4np3eKiIIBA4bTExAUOQOKgqAohtMzwh1JMphzzjnnnHPOOeecc876hzgzu/vC3pvZ/fbOTlV/f++qT1HH292e7qEdTCZNmjhxyyRbmGxuMn78+kk2U9nQZO0oyzVkm87OzlWSrBpn63VVlq/LqFEdHR0rVjNy5MpJRoxYzWSlOEN01lBZXWWFhpBAcxsJNBu0NLNGizMrtDxzGwk0K7Q8cxsJNCu0PHMbCTTX0ILMVbQkc4IWZY7RssxrkUCzQUsza7Q4s0LLM69JAs0xWpY5QgszG7Q081ASaFZoeeahJNAco2WZI7Qwc4UEmjVanFmh5ZkrJNCs0PLMFRJorqEFmatoSeaBJNAco2WZI7Qws0HD5s+XLv35IJXtXdk9ybJl++r8O+uIU6653odZo/F/5y7i5sULjnr++KJmhWb8bfDROguOvqiYeSPi/D0XQxP1nHVnEbNBw/8Hi6KJZrx8LN/cSpzfjeJookcvY5sVmvFb5wNNM66bxzS3Euf32QuaaO7DPHOMBp8pntA0dx7LHKHR56AvNN3MMhs0/Oz2hu45kmPWaPx9wxuaznmDYVZoxjuSPzSdxzC3Eue9ziOabsfNGxPnXdQn+uBjYHOMBt+ffaLpGdg8gDjv/F7R18Jmg4a/U6zo3/v6+pYs2ctkapz9VKZOP+mMy++1PM6fRs0ajX9bWdG7uL6thjw+64RmRXNQs0IzvgcdaPf34P2zF/YvegI1DyDON6wdnfkN+9DMfkXdz4LmFDrnd7cDnfndfcch/apuBM2N6Ly9Ajs6R6/g3LvTVeeD5gZ07v5GBjqjv/Fcd6rqONBcj87fk3GjM3syD6YfiqC5Dg30kZzo7D7S26mqG0DzesTpfbnQeXpf76XKrsDMVTTUr3Ogc/Xr7kuVvYSZEzTWY7Sj8/UYn0qVLcbMmxKnL2pF75mvL3piquwTzByh0V5uFjqrLzolVfYHZm4nTv85A53Zy52TKvsLM2s03jN3o7P7zxemyj7DzArN6PM70Tl65lenGgn/YeZ24pxNuNA5zHelqv4Bze3EOU9xoPOcTVyaqvoONGs0fgZkR+cxv5Iu/wk0KzTj3MqK3jvPGdDh6apFoLmdOGdtTnSWeXa/qh9Bcw2NnA+60Fnmd9Nv07Twe9BcRUNnmg50hvm0yf3M9CdqTtDYOawdnWF+55ImRR+h5hgNnh1b0dOd5ntuO7NJTdeHqHkd4px3u9BNzS/c9OrJp89sXvM1bDZo+Izeay/vS9is0fhcgU/0F7hZoRmzEB7R3e/j5q2IM7/hEX0owzyYODMn/tBXPcYwJ2hsTsYbums+xxyjwdkeX+ie11jmCI3OI/lCn80zGzQ8Q+UH3bOIadZofO7LC/qtU7lmhWbMqvlAP7CYbR5MnPm64uiPv/mNbx5EnJnAougFv3w1sIDZoOE5xkLo7g8+/aFSyKzR+OwlG/3mk9P+/rZSKWhWaMa8qBX964Eqk+uzW5JbHjnsylsvRr+7m5oHEWfG1Yo+gDMnA5sb0Lnncl3oAOZ6dP5ZYgc6hLkODcw/29FBzDU0MrNtRU8JYt6EOHPmudDlmRM0NhufB12iOUaD8/w50GWatyXODkI2ulRzC3H2JjLR5Zo1Gt/1yEKXbFZoxn5KBrpscwtxdmrc6NLNCs3YA3Kiyze3EGd3yYUOYNZofN/KgQ5hVmjGjpgdHcTcQpy9Nit6/yDmOjSwi+dCBzDX0Mj+oAMdwlxFQzuPdnQQc4LG9jSt6F2DmGM0uFvqQgcwDyPOPqwDHcJs0PAOrx0dxKzR+N6xG126WaEZu9JOdPnmYcTZ73ahA5gVmrGT7kCHMA8jzh69HR3EvAFxdv+t6J2DmKto6L6CLHTJ5gSN3bGQgS7bHKPBeyHc6NLNERq9y8KJLt9s0PD9Gy50APNo4twZ4kCHMCs0454TOzqIeTRx7mbJQJdtVmjGfTJudOnm4cS5A8eJLt8co8F7e17fI84+OtPi9Pb2zg9ijtDe7hoKYzZoaWaNFmdWaHnm4STQXEVLMidoUebtSKA5QgszjyGBZo0WZ1ZoeeYxJNAcoYWZDVqaeSwJNCu0PPNYEmg2aGlmjRZnVmh55nEk0GzQ0swaLc6s0PLM40igOYWWYW5ECzE3oKWY69FizDuSQHMNLci8Ewk0J2hR5gkk0ByhhZkNWppZo8WZFVqeecL/VFfg1HeA6OIAAAAASUVORK5CYII=";
var OG_PNG_B64 = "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";
function decode(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
__name(decode, "decode");
var FAVICON_32_PNG = decode(FAVICON_32_B64);
var ICON_180_PNG = decode(ICON_180_B64);
var OG_PNG = decode(OG_PNG_B64);

// src/index.tsx
var app = new Hono2();
async function onAppError(err, c) {
  let path = "";
  try {
    path = new URL(c.req.url).pathname;
  } catch {
    path = c.req.path;
  }
  let accountId = null;
  try {
    accountId = c.get("accountId") ?? null;
  } catch {
    accountId = null;
  }
  await captureError(c.env, {
    source: `fetch ${c.req.method} ${path}`,
    accountId,
    severity: "error",
    waitUntil: /* @__PURE__ */ __name((p) => {
      try {
        c.executionCtx.waitUntil(p);
      } catch {
      }
    }, "waitUntil")
  }, err);
  return c.json({ error: "internal error" }, 500);
}
__name(onAppError, "onAppError");
app.onError(onAppError);
app.use("*", securityHeaders);
app.get("/.well-known/security.txt", (c) => c.text(securityTxt(), 200, { "content-type": "text/plain; charset=utf-8" }));
app.get("/health", (c) => c.json({ ok: true }));
app.route("/auth", authRoutes);
app.route("/api/brand", brandRoutes);
app.route("/api/studio", studioRoutes);
app.route("/api/settings", settingsRoutes);
app.route("/api/metrics", metricsRoutes);
app.route("/api/team", teamRoutes);
app.route("/api/account", accountRoutes);
app.route("/api/whitelabel", whitelabelRoutes);
app.route("/api/research", researchRoutes);
app.route("/api/campaigns", campaignRoutes);
app.route("/api/recurring", recurringRoutes);
app.route("/api/connections", connectionRoutes);
app.route("/api/billing", billingRoutes);
app.route("/api/audit", auditRoutes);
app.route("/api/notifications", notificationRoutes);
app.get("/api/me", requireAuth, async (c) => {
  const { results } = await c.env.DB.prepare("SELECT email FROM users WHERE id = ?").bind(c.get("userId")).all();
  return c.json({ email: results[0]?.email });
});
app.get("/media/:key{.+}", requireAuth, async (c) => {
  const key = c.req.param("key");
  const accountId = c.get("accountId");
  if (!key || !key.startsWith(accountId + "/")) return c.json({ error: "forbidden" }, 403);
  const obj = await c.env.MEDIA.get(key);
  if (!obj) return c.json({ error: "not found" }, 404);
  return new Response(obj.body, { headers: { "content-type": obj.httpMetadata?.contentType ?? "image/jpeg" } });
});
app.get("/wl-logo/:accountId", async (c) => {
  const accountId = c.req.param("accountId");
  const key = await getWhiteLabelLogoKey(c.env.DB, accountId);
  if (!key) return c.json({ error: "not found" }, 404);
  const obj = await c.env.MEDIA.get(key);
  if (!obj) return c.json({ error: "not found" }, 404);
  return new Response(obj.body, { headers: { "content-type": obj.httpMetadata?.contentType ?? "image/png" } });
});
app.get("/api/plans", (c) => c.json({ plans: Object.values(PLANS) }));
app.get("/robots.txt", (c) => {
  const origin = new URL(c.req.url).origin;
  return c.text(
    [
      "User-agent: *",
      "Allow: /$",
      "Allow: /pricing",
      "Allow: /legal",
      "Allow: /terms",
      "Allow: /privacy",
      "Allow: /dpa",
      "Disallow: /app",
      "Disallow: /dashboard",
      "Disallow: /queue",
      "Disallow: /calendar",
      "Disallow: /campaigns",
      "Disallow: /team",
      "Disallow: /settings",
      "Disallow: /audit",
      "Disallow: /research",
      "Disallow: /notifications",
      "Disallow: /api/",
      "Disallow: /d/",
      "Disallow: /r/",
      "Disallow: /hq",
      `Sitemap: ${origin}/sitemap.xml`
    ].join("\n"),
    200,
    { "content-type": "text/plain; charset=utf-8" }
  );
});
app.get("/sitemap.xml", (c) => {
  const origin = new URL(c.req.url).origin;
  const paths = ["/", "/pricing", "/legal", "/terms", "/privacy", "/dpa"];
  const urls = paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
  return c.text(xml, 200, { "content-type": "application/xml; charset=utf-8" });
});
var IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
var asset = /* @__PURE__ */ __name((bytes, type) => new Response(bytes, { status: 200, headers: { "content-type": type, "cache-control": IMMUTABLE_CACHE } }), "asset");
app.get("/favicon.svg", () => asset(FAVICON_SVG, "image/svg+xml; charset=utf-8"));
app.get("/favicon-32.png", () => asset(FAVICON_32_PNG, "image/png"));
app.get("/favicon.ico", () => asset(FAVICON_32_PNG, "image/png"));
app.get("/icon-180.png", () => asset(ICON_180_PNG, "image/png"));
app.get("/og.png", () => asset(OG_PNG, "image/png"));
app.get("/", (c) => c.html(/* @__PURE__ */ jsxDEV(Landing, {})));
app.get("/pricing", (c) => c.html(/* @__PURE__ */ jsxDEV(Pricing, {})));
app.get("/legal", (c) => c.html(/* @__PURE__ */ jsxDEV(LegalIndex, {})));
app.get("/terms", (c) => c.html(/* @__PURE__ */ jsxDEV(Terms, {})));
app.get("/privacy", (c) => c.html(/* @__PURE__ */ jsxDEV(Privacy, {})));
app.get("/dpa", (c) => c.html(/* @__PURE__ */ jsxDEV(Dpa, {})));
app.get("/app", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(AppShell, {})));
app.get("/dashboard", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Dashboard, {})));
app.get("/calendar", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Calendar, {})));
app.get("/campaigns", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Campaigns, {})));
app.get("/queue", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Queue, {})));
app.get("/notifications", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Notifications, {})));
app.get("/team", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Team, {})));
app.get("/audit", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Audit, {})));
app.get("/research", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Research, {})));
app.get("/settings", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Settings, {})));
app.get("/join", (c) => c.html(/* @__PURE__ */ jsxDEV(Join, {})));
app.get("/login", (c) => c.html(/* @__PURE__ */ jsxDEV(Login, {})));
app.get("/forgot", (c) => c.html(/* @__PURE__ */ jsxDEV(Forgot, {})));
app.get("/reset", (c) => c.html(/* @__PURE__ */ jsxDEV(Reset, {})));
app.get("/r/:token", async (c) => {
  const r = await getReportByToken(c.env.DB, c.req.param("token"));
  if (!r || !r.share_token) return c.html('<!doctype html><meta charset=utf-8><title>Report not found</title><body style="font-family:system-ui;max-width:520px;margin:80px auto;text-align:center;color:#1B2A44"><h1>Report not found</h1><p style="color:#5b6472">This share link is invalid or has been revoked.</p></body>', 404);
  let data = {};
  try {
    data = JSON.parse(r.content);
  } catch {
  }
  const branding = await getBranding(c.env.DB, r.account_id);
  return c.html(/* @__PURE__ */ jsxDEV(PublicReport, { kind: r.kind, title: r.title, createdAt: r.created_at, data, branding }));
});
app.get("/api/public/dashboard/:token", async (c) => {
  const accountId = await getAccountByDashboardToken(c.env.DB, c.req.param("token"));
  if (!accountId) return c.json({ error: "not found" }, 404);
  return c.json(await buildPublicDashboard(c.env, accountId, Date.now()));
});
app.get("/d/:token", async (c) => {
  const accountId = await getAccountByDashboardToken(c.env.DB, c.req.param("token"));
  if (!accountId) return c.html('<!doctype html><meta charset=utf-8><title>Dashboard not found</title><body style="font-family:system-ui;max-width:520px;margin:80px auto;text-align:center;color:#1B2A44"><h1>Dashboard not found</h1><p style="color:#5b6472">This link is invalid or has been revoked.</p></body>', 404);
  const branding = await getBranding(c.env.DB, accountId);
  return c.html(/* @__PURE__ */ jsxDEV(PublicDashboardPage, { token: c.req.param("token"), branding }));
});
app.get("/api/hq", async (c) => {
  const gate = checkOperator(c);
  if (!gate.ok) return c.json({ error: gate.status === 503 ? "operator dashboard not configured" : "unauthorized" }, gate.status);
  const [marketing, scroll] = await Promise.all([marketingStats(c.env), scrollStats(c.env)]);
  return c.json({ marketing, scroll });
});
app.get("/api/hq/health", async (c) => {
  const gate = checkOperator(c);
  if (!gate.ok) return c.json({ error: gate.status === 503 ? "operator dashboard not configured" : "unauthorized" }, gate.status);
  return c.json(await systemHealth(c.env, Date.now()));
});
app.get("/hq", (c) => {
  const key = c.req.query("key");
  return c.html(/* @__PURE__ */ jsxDEV(HqPage, { hasKey: !!key, keyValue: key ?? "" }));
});
async function runScheduledPublish(env) {
  const due = await listDuePosts(env.DB, Date.now());
  let published = 0;
  for (const post of due) {
    try {
      const conn = await resolveConnection(env, post.account_id, post.platform);
      const res = await publishToChannel(post, conn);
      if (res.ok) {
        await markPublishedById(env.DB, post.id, Date.now());
        await auditAsSystem(env.DB, post.account_id, {
          action: "post.published",
          entity_type: "post",
          entity_id: post.id,
          summary: `Auto-published to ${post.platform} (scheduled)`,
          meta: { platform: post.platform, scheduled_at: post.scheduled_at ?? null, external_id: res.externalId ?? null }
        });
        published++;
      } else {
        await handlePublishFailure(env, post, res.error);
      }
    } catch (e) {
      await handlePublishFailure(env, post, e);
    }
  }
  return published;
}
__name(runScheduledPublish, "runScheduledPublish");
async function handlePublishFailure(env, post, rawError) {
  try {
    await recordAndAnnouncePublishFailure(env, post, rawError);
  } catch {
  }
}
__name(handlePublishFailure, "handlePublishFailure");
async function recordAndAnnouncePublishFailure(env, post, rawError) {
  const outcome = await recordPublishFailure(env.DB, post, rawError, Date.now());
  if (!outcome.applied) return;
  const meta2 = {
    platform: post.platform,
    scheduled_at: post.scheduled_at ?? null,
    attempts: outcome.attempts,
    max_attempts: MAX_PUBLISH_ATTEMPTS,
    next_attempt_at: outcome.nextAttemptAt,
    // Sanitised at the single choke point in src/publish/failure.ts. `audit_log` is
    // APPEND-ONLY (migration 0018 triggers), so an unredacted credential reaching this
    // meta could never be removed — which is why the redaction happens before the value
    // exists, not here.
    error: outcome.error
  };
  await auditAsSystem(env.DB, post.account_id, {
    action: outcome.abandoned ? "post.publish_abandoned" : "post.publish_failed",
    entity_type: "post",
    entity_id: post.id,
    summary: outcome.abandoned ? `Gave up publishing to ${post.platform} after ${outcome.attempts} attempts` : `Publish to ${post.platform} failed (attempt ${outcome.attempts} of ${MAX_PUBLISH_ATTEMPTS}) \u2014 retrying`,
    meta: meta2
  });
  if (outcome.abandoned) {
    await notifyPublishAbandoned(env, post.account_id, post, {
      attempts: outcome.attempts,
      error: outcome.error
    });
  }
}
__name(recordAndAnnouncePublishFailure, "recordAndAnnouncePublishFailure");
function jobsForCron(cron, env) {
  if (cron === "0 8 * * 1") return [
    { name: JOB.weeklyDigest, run: /* @__PURE__ */ __name(() => runWeeklyDigest(env, env.APP_ORIGIN), "run") },
    { name: JOB.mediaSweep, run: /* @__PURE__ */ __name(() => runMediaSweep(env), "run") }
  ];
  if (cron === "0 9 * * 1-5") return [
    { name: JOB.approvalDigest, run: /* @__PURE__ */ __name(() => runApprovalDigest(env, env.APP_ORIGIN), "run") }
  ];
  return [
    { name: JOB.autoPublish, run: /* @__PURE__ */ __name(() => runScheduledPublish(env), "run") },
    { name: JOB.recurringGenerations, run: /* @__PURE__ */ __name(() => runDueGenerations(env, Date.now()), "run") },
    { name: JOB.notificationPrune, run: /* @__PURE__ */ __name(() => pruneNotifications(env.DB, Date.now()), "run") },
    { name: JOB.weeklyDigestDrain, run: /* @__PURE__ */ __name(() => drainWeeklyDigest(env, env.APP_ORIGIN), "run") },
    { name: JOB.approvalDigestDrain, run: /* @__PURE__ */ __name(() => drainApprovalDigest(env, env.APP_ORIGIN), "run") }
  ];
}
__name(jobsForCron, "jobsForCron");
async function runScheduled(event, env, ctx) {
  const cron = event.cron;
  const waitUntil = /* @__PURE__ */ __name((p) => {
    try {
      ctx.waitUntil(p);
    } catch {
    }
  }, "waitUntil");
  for (const job of jobsForCron(cron, env)) {
    await runCronJob(env, job.name, job.run, waitUntil);
  }
}
__name(runScheduled, "runScheduled");
var index_default = {
  // Wrap app.fetch so an exception the framework itself surfaces (rather than a handler
  // throw, which onError catches) is still captured and answered with a clean 500. Both
  // paths route through captureError, which never throws.
  fetch: /* @__PURE__ */ __name(async (req, env, ctx) => {
    try {
      return await app.fetch(req, env, ctx);
    } catch (e) {
      let path = "";
      try {
        path = new URL(req.url).pathname;
      } catch {
        path = req.url;
      }
      await captureError(env, {
        source: `fetch ${req.method} ${path}`,
        severity: "error",
        waitUntil: /* @__PURE__ */ __name((p) => {
          try {
            ctx.waitUntil(p);
          } catch {
          }
        }, "waitUntil")
      }, e);
      return new Response(JSON.stringify({ error: "internal error" }), {
        status: 500,
        headers: { "content-type": "application/json" }
      });
    }
  }, "fetch"),
  scheduled: /* @__PURE__ */ __name(async (event, env, ctx) => {
    await runScheduled(event, env, ctx);
  }, "scheduled")
};
export {
  index_default as default,
  jobsForCron,
  onAppError,
  runScheduled,
  runScheduledPublish
};
//# sourceMappingURL=index.js.map

--9300870095f2ab33169f46af54e8df528d7d2a4698af25f6dd7a618b1ad8--
