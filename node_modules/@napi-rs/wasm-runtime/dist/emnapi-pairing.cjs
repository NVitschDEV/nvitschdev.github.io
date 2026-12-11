Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
// emnapi-pairing.js
const EMNAPI_RUNTIME_PATH = /[\\/]@emnapi[\\/]runtime[\\/]/;
function realpath(b, file) {
	try {
		return b.fs.realpathSync(file);
	} catch {
		return file;
	}
}
function isUnder(b, file, directory) {
	return file.startsWith(directory + b.path.sep);
}
function createdBy(context, runtime) {
	try {
		return runtime !== null && (typeof runtime === "object" || typeof runtime === "function") && typeof runtime.Context === "function" && context instanceof runtime.Context;
	} catch {
		return false;
	}
}
function generationOf(version) {
	const major = Number.parseInt(String(version), 10);
	return Number.isInteger(major) ? major : void 0;
}
function contextGeneration(context) {
	const createEnv = context !== null && context.createEnv;
	if (typeof createEnv !== "function") return void 0;
	if (createEnv.length === 6) return 1;
	if (createEnv.length === 4) return 2;
}
function sameRuntime(a, b) {
	return a === b || typeof a.Context === "function" && a.Context === b.Context;
}
function declaresOwnEmnapi(manifest) {
	const dependencies = manifest.dependencies;
	return Boolean(dependencies !== null && typeof dependencies === "object" && dependencies["@emnapi/core"] && dependencies["@emnapi/runtime"]);
}
function resolvePair(b, anchor, runtime) {
	try {
		const anchorRequire = b.createRequire(anchor);
		const resolvedRuntime = anchorRequire("@emnapi/runtime");
		if (runtime !== void 0 && !sameRuntime(resolvedRuntime, runtime)) return;
		const core = anchorRequire("@emnapi/core");
		if (typeof core.instantiateNapiModuleSync !== "function" || typeof core.instantiateNapiModule !== "function" || typeof core.MessageHandler !== "function" || typeof resolvedRuntime.createContext !== "function" || typeof resolvedRuntime.getDefaultContext !== "function") return;
		return {
			core,
			runtime: resolvedRuntime,
			require: anchorRequire
		};
	} catch {
		return;
	}
}
function createPairedRuntime({ ownCore, ownRuntime, ownRequire, ownModule, getBuiltins, emnapiAsyncWorkPlugin, emnapiTSFNPlugin }) {
	const ownPair = {
		core: ownCore,
		runtime: ownRuntime,
		require: ownRequire,
		plugins: void 0
	};
	const knownPairs = [ownPair];
	const packages = /* @__PURE__ */ new Map();
	function cachedModules() {
		const cache = typeof ownRequire === "function" ? ownRequire.cache : void 0;
		if (cache === null || typeof cache !== "object") return [];
		return Object.values(cache).filter((entry) => entry !== null && typeof entry === "object" && typeof entry.filename === "string");
	}
	function packageOf(b, file) {
		let directory = b.path.dirname(file);
		const visited = [];
		let found = null;
		for (;;) {
			if (packages.has(directory)) {
				found = packages.get(directory);
				break;
			}
			visited.push(directory);
			let manifest;
			try {
				manifest = JSON.parse(b.fs.readFileSync(b.path.join(directory, "package.json"), "utf8"));
			} catch {}
			if (manifest !== null && typeof manifest === "object" && typeof manifest.name === "string") {
				found = {
					directory,
					manifest
				};
				break;
			}
			const parent = b.path.dirname(directory);
			if (parent === directory || b.path.basename(directory) === "node_modules") break;
			directory = parent;
		}
		for (const each of visited) packages.set(each, found);
		return found;
	}
	function internPair(candidate) {
		for (const pair of knownPairs) if (pair.core === candidate.core && sameRuntime(pair.runtime, candidate.runtime)) return pair;
		const pair = {
			...candidate,
			plugins: void 0
		};
		knownPairs.push(pair);
		return pair;
	}
	function pairOfContext(context) {
		for (const pair of knownPairs) if (createdBy(context, pair.runtime) && pair.core.version === pair.runtime.version) return pair;
		const b = getBuiltins();
		if (b === null) return void 0;
		const modules = cachedModules();
		for (const runtimeModule of modules) {
			if (!EMNAPI_RUNTIME_PATH.test(runtimeModule.filename)) continue;
			if (!createdBy(context, runtimeModule.exports)) continue;
			const runtimePackage = packageOf(b, runtimeModule.filename);
			if (runtimePackage === null || runtimePackage.manifest.name !== "@emnapi/runtime") continue;
			const runtimeDirectory = runtimePackage.directory;
			const runtimeVersion = runtimePackage.manifest.version;
			const runtime = runtimeModule.exports;
			for (const parent of modules) {
				if (!Array.isArray(parent.children) || isUnder(b, parent.filename, runtimeDirectory) || !parent.children.some((child) => child !== null && typeof child === "object" && typeof child.filename === "string" && isUnder(b, child.filename, runtimeDirectory))) continue;
				const candidate = resolvePair(b, parent.filename, runtime);
				if (candidate !== void 0 && candidate.core.version === runtimeVersion) return internPair(candidate);
			}
			const coreDirectory = b.path.join(b.path.dirname(runtimeDirectory), "core");
			try {
				const manifest = JSON.parse(b.fs.readFileSync(b.path.join(coreDirectory, "package.json"), "utf8"));
				if (manifest.name === "@emnapi/core" && manifest.version === runtimeVersion) {
					const anchor = b.path.join(coreDirectory, "package.json");
					const coreRequire = b.createRequire(anchor);
					if (isUnder(b, realpath(b, coreRequire.resolve("@emnapi/core")), realpath(b, coreDirectory))) {
						const core = coreRequire("@emnapi/core");
						if (typeof core.instantiateNapiModuleSync === "function") return internPair({
							core,
							runtime,
							require: coreRequire
						});
					}
				}
			} catch {}
		}
	}
	function pairOfCaller() {
		const b = getBuiltins();
		if (b === null) return ownPair;
		const files = [];
		if (ownModule !== void 0) {
			for (const entry of cachedModules()) if (entry !== ownModule && entry.loaded === false && Array.isArray(entry.children) && entry.children.includes(ownModule)) files.push(entry.filename);
		}
		if (files.length === 0 && b.workerThreads && b.workerThreads.isMainThread === false && typeof process.argv[1] === "string") {
			let entry = process.argv[1];
			if (entry.startsWith("file:") && b.url) try {
				entry = b.url.fileURLToPath(entry);
			} catch {}
			files.push(entry);
		}
		let found;
		for (const file of files) {
			if (!b.path.isAbsolute(file)) continue;
			const filename = realpath(b, file);
			const callerPackage = packageOf(b, filename);
			if (callerPackage === null || !declaresOwnEmnapi(callerPackage.manifest)) continue;
			const candidate = resolvePair(b, filename);
			if (candidate === void 0 || candidate.core.version !== candidate.runtime.version) continue;
			if (found === void 0) found = candidate;
			else if (found.core !== candidate.core || !sameRuntime(found.runtime, candidate.runtime)) return ownPair;
		}
		return found === void 0 ? ownPair : internPair(found);
	}
	function pluginsOf(pair) {
		if (pair.plugins === void 0) {
			pair.plugins = null;
			if ((generationOf(pair.core.version) ?? 0) >= 2) try {
				if (pair.require("@emnapi/core") !== pair.core) return null;
				const b = getBuiltins();
				if (b !== null) {
					const corePackage = packageOf(b, realpath(b, pair.require.resolve("@emnapi/core")));
					const pluginsPackage = packageOf(b, realpath(b, pair.require.resolve("@emnapi/core/plugins")));
					if (corePackage === null || pluginsPackage === null || corePackage.directory !== pluginsPackage.directory) return null;
				}
				const plugins = pair.require("@emnapi/core/plugins");
				if (typeof plugins.asyncWork === "function" && typeof plugins.tsfn === "function") pair.plugins = plugins;
			} catch {}
		}
		return pair.plugins;
	}
	function withPlugins(options, plugins) {
		return new Proxy(Object.create(null), {
			get(_target, key) {
				return key === "plugins" ? plugins : Reflect.get(options, key, options);
			},
			has(_target, key) {
				return Reflect.has(options, key);
			},
			ownKeys() {
				return Reflect.ownKeys(options);
			},
			getOwnPropertyDescriptor(_target, key) {
				const descriptor = Reflect.getOwnPropertyDescriptor(options, key);
				if (descriptor === void 0) return void 0;
				return key === "plugins" ? {
					value: plugins,
					writable: true,
					enumerable: descriptor.enumerable,
					configurable: true
				} : {
					...descriptor,
					configurable: true
				};
			},
			getPrototypeOf() {
				return Reflect.getPrototypeOf(options);
			},
			set(_target, key, value) {
				return Reflect.set(options, key, value, options);
			},
			defineProperty(_target, key, descriptor) {
				return descriptor.configurable !== false && Reflect.defineProperty(options, key, descriptor);
			},
			deleteProperty(_target, key) {
				return Reflect.deleteProperty(options, key);
			},
			preventExtensions() {
				return false;
			}
		});
	}
	function prepare(options) {
		const context = options != null ? options.context : void 0;
		let pair;
		if (context !== null && typeof context === "object") pair = pairOfContext(context) ?? ownPair;
		else pair = pairOfCaller();
		const coreGeneration = generationOf(pair.core.version);
		const ctxGeneration = context !== null && typeof context === "object" ? contextGeneration(context) : void 0;
		if (coreGeneration !== void 0 && ctxGeneration !== void 0 && coreGeneration !== ctxGeneration) throw new TypeError(`@napi-rs/wasm-runtime: the emnapi context was created by @emnapi/runtime v${ctxGeneration}, but @emnapi/core ${pair.core.version} would load the module. @emnapi/core and @emnapi/runtime must be the same copy; this usually means a package manager installed this package's @emnapi/core peer separately from the binding's own emnapi dependencies.`);
		if (options != null && Array.isArray(options.plugins)) {
			const own = pluginsOf(pair);
			if (own !== null) {
				let changed = false;
				const plugins = options.plugins.map((plugin) => {
					if (plugin === emnapiAsyncWorkPlugin) {
						changed = true;
						return own.asyncWork;
					}
					if (plugin === emnapiTSFNPlugin) {
						changed = true;
						return own.tsfn;
					}
					return plugin;
				});
				if (changed) options = withPlugins(options, plugins);
			}
		}
		return {
			core: pair.core,
			options
		};
	}
	function instantiateNapiModuleSync(wasmInput, options) {
		const prepared = prepare(options);
		return prepared.core.instantiateNapiModuleSync(wasmInput, prepared.options);
	}
	function instantiateNapiModule(wasmInput, options) {
		let prepared;
		try {
			prepared = prepare(options);
		} catch (error) {
			return Promise.reject(error);
		}
		return prepared.core.instantiateNapiModule(wasmInput, prepared.options);
	}
	function createContext(...args) {
		return pairOfCaller().runtime.createContext(...args);
	}
	function getDefaultContext(...args) {
		return pairOfCaller().runtime.getDefaultContext(...args);
	}
	const MessageHandler = new Proxy(ownCore.MessageHandler, { construct(target, args, newTarget) {
		if (newTarget !== MessageHandler) return Reflect.construct(target, args, newTarget);
		const Handler = pairOfCaller().core.MessageHandler;
		return Reflect.construct(Handler, args, Handler);
	} });
	return {
		MessageHandler,
		createContext,
		getDefaultContext,
		instantiateNapiModule,
		instantiateNapiModuleSync
	};
}
exports.createPairedRuntime = createPairedRuntime;
