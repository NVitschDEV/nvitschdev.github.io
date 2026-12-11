const require_opaque_reference = require("./opaque-reference-DtC1ZtWA.cjs");
const require_error = require("./error-DdtGS18h.cjs");
//#region src/core/utils/valid-properties.ts
function isValidKey(key) {
	switch (key) {
		case "constructor":
		case "__proto__":
		case "prototype":
		case "__defineGetter__":
		case "__defineSetter__":
		case "__lookupGetter__":
		case "__lookupSetter__": return false;
		default: return true;
	}
}
function isValidSymbol(symbol) {
	switch (symbol) {
		case require_opaque_reference.SYM_ASYNC_ITERATOR:
		case require_opaque_reference.SYM_IS_CONCAT_SPREADABLE:
		case require_opaque_reference.SYM_TO_STRING_TAG:
		case require_opaque_reference.SYM_ITERATOR: return true;
		default: return false;
	}
}
//#endregion
//#region src/core/context/deserializer.ts
const DEFAULT_MAX_BASE64_LENGTH = 1e6;
const MAX_BIGINT_LENGTH = 1e4;
const MAX_REGEXP_SOURCE_LENGTH = 2e4;
function applyObjectFlag(obj, flag) {
	switch (flag) {
		case 3: return Object.freeze(obj);
		case 1: return Object.preventExtensions(obj);
		case 2: return Object.seal(obj);
		default: return obj;
	}
}
const MAX_REGEXP_PROPERTY_ESCAPES = 32;
const REGEXP_PROPERTY_ESCAPE = /\\[pP]\{/g;
const REGEXP_EMOJI_ESCAPE = /\\p\{RGI_Emoji/g;
function createBaseDeserializerContext(options) {
	const maxBase64Length = options.maxBase64Length ?? DEFAULT_MAX_BASE64_LENGTH;
	if (!Number.isSafeInteger(maxBase64Length) || maxBase64Length < 0) {
		const error = new RangeError(require_opaque_reference.getDevMessage("SRV019", { value: maxBase64Length }));
		throw Object.assign(error, { code: "SRV019" });
	}
	const refs = options.refs ?? /* @__PURE__ */ new Map();
	if (!("types" in refs)) Object.assign(refs, { types: /* @__PURE__ */ new Map() });
	return {
		plugins: options.plugins,
		refs,
		features: options.features ?? 127 ^ (options.disabledFeatures ?? 0),
		depthLimit: options.depthLimit || 64,
		maxBase64Length,
		regexpPropertyEscapes: MAX_REGEXP_PROPERTY_ESCAPES
	};
}
function createVanillaDeserializerContext(options) {
	return {
		base: createBaseDeserializerContext(options),
		marked: new Set(options.markedRefs)
	};
}
function createCrossDeserializerContext(options) {
	return {
		base: createBaseDeserializerContext(options),
		marked: void 0
	};
}
function guardIndexedValue(ctx, id) {
	const node = {
		t: 4,
		i: id
	};
	if (id < 0 || !Number.isInteger(id)) throw new require_opaque_reference.SerovalMalformedNodeError(node, "id must be a non-negative integer");
	if (ctx.refs.has(id)) throw new require_opaque_reference.SerovalConflictedNodeIdError(node);
}
function isThennable(value) {
	return !!value && (typeof value === "object" || typeof value === "function") && "then" in value && typeof value.then === "function";
}
const ignoreRejection = () => {};
function assignIndexedValue(ctx, id, value) {
	guardIndexedValue(ctx.base, id);
	if (value instanceof Promise) value.catch(ignoreRejection);
	const marked = ctx.marked;
	if (!marked || marked.has(id)) ctx.base.refs.set(id, value);
	return value;
}
function deserializeKnownValue(node, record, key) {
	if (Object.hasOwn(record, key)) return record[key];
	throw new require_opaque_reference.SerovalMalformedNodeError(node, "value is not a known one");
}
function deserializeReference(ctx, node) {
	return assignIndexedValue(ctx, node.i, require_opaque_reference.getReference(require_opaque_reference.deserializeString(node.s)));
}
function validateNodeList(node, list) {
	if (!Array.isArray(list)) throw new require_opaque_reference.SerovalMalformedNodeError(node, "expected a list");
}
function deserializeArray(ctx, depth, node) {
	const items = node.a;
	validateNodeList(node, items);
	const len = items.length;
	const result = assignIndexedValue(ctx, node.i, new Array(len));
	for (let i = 0, item; i < len; i++) {
		item = items[i];
		if (item) result[i] = deserialize$1(ctx, depth, item);
	}
	applyObjectFlag(result, node.o);
	return result;
}
function assignStringProperty(object, key, value) {
	if (isValidKey(key)) object[key] = value;
	else Object.defineProperty(object, key, {
		value,
		configurable: true,
		enumerable: true,
		writable: true
	});
}
const SYM_NONE = Symbol();
function validatePropertyValue(key, value) {
	if (value.t === 28 && key !== require_opaque_reference.SYM_ITERATOR || value.t === 30 && key !== require_opaque_reference.SYM_ASYNC_ITERATOR) throw new require_opaque_reference.SerovalMalformedNodeError(value);
}
function assignProperty(ctx, depth, object, key, value) {
	if (typeof key === "string") {
		validatePropertyValue(SYM_NONE, value);
		assignStringProperty(object, require_opaque_reference.deserializeString(key), deserialize$1(ctx, depth, value));
	} else {
		const actual = deserialize$1(ctx, depth, key);
		switch (typeof actual) {
			case "string":
				validatePropertyValue(SYM_NONE, value);
				assignStringProperty(object, actual, deserialize$1(ctx, depth, value));
				break;
			case "symbol":
				if (isValidSymbol(actual)) {
					validatePropertyValue(actual, value);
					object[actual] = deserialize$1(ctx, depth, value);
				}
				break;
			default: throw new require_opaque_reference.SerovalMalformedNodeError(key, "property key must be a string or a symbol");
		}
	}
}
function assignNodeType(ctx, id, type) {
	ctx.base.refs.types.set(id, type);
}
function validateNodeType(ctx, node, id, type) {
	if (ctx.base.refs.types.get(id) !== type) throw new require_opaque_reference.SerovalMalformedNodeError(node, "the node it refers to has a different type");
}
function deserializeProperties(ctx, depth, node, result) {
	const keys = node.k;
	validateNodeList(node, keys);
	validateNodeList(node, node.v);
	const len = keys.length;
	if (len > 0) for (let i = 0, vals = node.v; i < len; i++) assignProperty(ctx, depth, result, keys[i], vals[i]);
	return result;
}
function deserializeObject(ctx, depth, node) {
	const result = assignIndexedValue(ctx, node.i, node.t === 10 ? {} : Object.create(null));
	deserializeProperties(ctx, depth, node.p, result);
	applyObjectFlag(result, node.o);
	return result;
}
function deserializeDate(ctx, node) {
	return assignIndexedValue(ctx, node.i, new Date(node.s));
}
function deserializeTemporal(ctx, node) {
	if (!(ctx.base.features & 64)) throw new require_opaque_reference.SerovalUnsupportedNodeError(node, "Temporal is not enabled");
	const construct = Temporal[deserializeKnownValue(node, require_opaque_reference.TEMPORAL_TYPE_NAME, node.c)];
	return assignIndexedValue(ctx, node.i, construct.from(node.s));
}
function deserializeRegExp(ctx, node) {
	if (ctx.base.features & 32) {
		const source = require_opaque_reference.deserializeString(node.c);
		if (source.length > MAX_REGEXP_SOURCE_LENGTH) throw new require_opaque_reference.SerovalMalformedNodeError(node, "regexp source is too long");
		if (/[uv]/.test(String(node.m))) {
			const escapes = source.match(REGEXP_PROPERTY_ESCAPE);
			if (escapes) {
				const emoji = source.match(REGEXP_EMOJI_ESCAPE);
				ctx.base.regexpPropertyEscapes -= escapes.length + (emoji ? emoji.length * 15 : 0);
				if (ctx.base.regexpPropertyEscapes < 0) throw new require_opaque_reference.SerovalMalformedNodeError(node, "too many regexp property escapes");
			}
		}
		return assignIndexedValue(ctx, node.i, new RegExp(source, node.m));
	}
	throw new require_opaque_reference.SerovalUnsupportedNodeError(node, "RegExp is not enabled");
}
function deserializeSet(ctx, depth, node) {
	const result = assignIndexedValue(ctx, node.i, /* @__PURE__ */ new Set());
	validateNodeList(node, node.a);
	for (let i = 0, items = node.a, len = items.length; i < len; i++) result.add(deserialize$1(ctx, depth, items[i]));
	return result;
}
function deserializeMap(ctx, depth, node) {
	const result = assignIndexedValue(ctx, node.i, /* @__PURE__ */ new Map());
	validateNodeList(node, node.e.k);
	validateNodeList(node, node.e.v);
	for (let i = 0, keys = node.e.k, vals = node.e.v, len = keys.length; i < len; i++) result.set(deserialize$1(ctx, depth, keys[i]), deserialize$1(ctx, depth, vals[i]));
	return result;
}
function deserializeArrayBuffer(ctx, node) {
	if (typeof node.s !== "string") throw new require_opaque_reference.SerovalMalformedNodeError(node, "source must be a string");
	if (node.s.length > ctx.base.maxBase64Length) throw new require_opaque_reference.SerovalBase64LimitError(ctx.base.maxBase64Length);
	const source = require_opaque_reference.deserializeString(node.s);
	const buffer = require_error.decodeArrayBuffer(source);
	return assignIndexedValue(ctx, node.i, buffer);
}
function deserializeView(ctx, depth, node, construct) {
	const source = deserialize$1(ctx, depth, node.f);
	if (!(source instanceof ArrayBuffer)) throw new require_opaque_reference.SerovalMalformedNodeError(node, "buffer must be an ArrayBuffer");
	const offset = node.b ?? 0;
	if (offset < 0 || offset > source.byteLength) throw new require_opaque_reference.SerovalMalformedNodeError(node, "byte offset is out of range");
	return assignIndexedValue(ctx, node.i, construct ? new construct(source, offset, node.l) : new DataView(source, offset, node.l));
}
function deserializeDictionary(ctx, depth, node, result) {
	if (node.p) {
		const fields = deserializeProperties(ctx, depth, node.p, {});
		Object.defineProperties(result, Object.getOwnPropertyDescriptors(fields));
	}
	return result;
}
function deserializeAggregateError(ctx, depth, node) {
	const message = require_opaque_reference.deserializeString(node.m);
	return deserializeDictionary(ctx, depth, node, assignIndexedValue(ctx, node.i, require_error.constructError(() => new AggregateError([], message))));
}
function deserializeError(ctx, depth, node) {
	const construct = deserializeKnownValue(node, require_opaque_reference.ERROR_CONSTRUCTOR, node.s);
	const message = require_opaque_reference.deserializeString(node.m);
	return deserializeDictionary(ctx, depth, node, assignIndexedValue(ctx, node.i, require_error.constructError(() => new construct(message))));
}
function deserializePromise(ctx, depth, node) {
	const deferred = require_opaque_reference.PROMISE_CONSTRUCTOR();
	const result = assignIndexedValue(ctx, node.i, deferred.p);
	const deserialized = deserialize$1(ctx, depth, node.f);
	if (isThennable(deserialized)) throw new require_opaque_reference.SerovalMalformedNodeError(node.f, "a promise cannot resolve to a thenable");
	if (node.s) deferred.s(deserialized);
	else deferred.f(deserialized);
	return result;
}
function deserializeBoxed(ctx, depth, node) {
	const value = deserialize$1(ctx, depth, node.f);
	switch (typeof value) {
		case "boolean":
		case "number":
		case "string":
		case "bigint": return assignIndexedValue(ctx, node.i, Object(value));
		default: throw new require_opaque_reference.SerovalMalformedNodeError(node.f, "a boxed value must wrap a boolean, number, string or bigint");
	}
}
function getPluginFieldChecks(node, validate) {
	const info = node.s;
	if (info == null || typeof info !== "object") throw new require_opaque_reference.SerovalMalformedNodeError(node, "plugin payload must be an object");
	const checks = [];
	for (const field of Object.keys(validate)) {
		const check = validate[field];
		if (check) checks.push([
			Reflect.get(info, field),
			field,
			check
		]);
	}
	return checks;
}
function deserializePlugin(ctx, depth, node) {
	const currentPlugins = ctx.base.plugins;
	if (currentPlugins) {
		const tag = require_opaque_reference.deserializeString(node.c);
		for (let i = 0, len = currentPlugins.length; i < len; i++) {
			const plugin = currentPlugins[i];
			if (plugin.tag === tag) {
				const checks = plugin.validate ? getPluginFieldChecks(node, plugin.validate) : void 0;
				return assignIndexedValue(ctx, node.i, plugin.deserialize(node.s, { deserialize: (current) => {
					const value = deserialize$1(ctx, depth, current);
					if (checks) {
						for (const [fieldNode, field, check] of checks) if (fieldNode === current && !check(value)) throw new require_opaque_reference.SerovalPluginValidationError(tag, field);
					}
					return value;
				} }, { id: node.i }));
			}
		}
	}
	throw new require_opaque_reference.SerovalMissingPluginError(node.c);
}
function deserializePromiseConstructor(ctx, node) {
	const value = assignIndexedValue(ctx, node.i, assignIndexedValue(ctx, node.s, require_opaque_reference.PROMISE_CONSTRUCTOR()).p);
	assignNodeType(ctx, node.s, 22);
	ctx.base.pending?.add(node.s);
	return value;
}
function deserializePromiseFulfill(ctx, depth, node) {
	const deferred = ctx.base.refs.get(node.i);
	if (deferred) {
		validateNodeType(ctx, node, node.i, 22);
		const deserialized = deserialize$1(ctx, depth, node.a[1]);
		if (isThennable(deserialized)) throw new require_opaque_reference.SerovalMalformedNodeError(node.a[1], "a promise cannot resolve to a thenable");
		if (node.t === 23) deferred.s(deserialized);
		else deferred.f(deserialized);
		ctx.base.pending?.delete(node.i);
		return;
	}
	throw new require_opaque_reference.SerovalMissingInstanceError("Promise");
}
function deserializeIteratorFactoryInstance(ctx, depth, node) {
	deserialize$1(ctx, depth, node.a[0]);
	const source = deserialize$1(ctx, depth, node.a[1]);
	if (!require_opaque_reference.isSequence(source)) throw new require_opaque_reference.SerovalMalformedNodeError(node.a[1], "source must be a sequence");
	return require_opaque_reference.sequenceToIterator(source);
}
function deserializeAsyncIteratorFactoryInstance(ctx, depth, node) {
	deserialize$1(ctx, depth, node.a[0]);
	const source = deserialize$1(ctx, depth, node.a[1]);
	if (!require_opaque_reference.isStream(source)) throw new require_opaque_reference.SerovalMalformedNodeError(node.a[1], "source must be a stream");
	return require_opaque_reference.streamToAsyncIterable(source);
}
function deserializeStreamConstructor(ctx, depth, node) {
	const result = assignIndexedValue(ctx, node.i, new require_opaque_reference.Stream(node.l === 1 ? 1 : void 0));
	assignNodeType(ctx, node.i, 31);
	ctx.base.pending?.add(node.i);
	const items = node.a;
	validateNodeList(node, items);
	const len = items.length;
	if (len) for (let i = 0; i < len; i++) deserialize$1(ctx, depth, items[i]);
	return result;
}
function deserializeStreamCall(ctx, depth, node, method) {
	const deferred = ctx.base.refs.get(node.i);
	if (deferred) {
		validateNodeType(ctx, node, node.i, 31);
		deferred[method](deserialize$1(ctx, depth, node.f));
		if (method !== "next") ctx.base.pending?.delete(node.i);
		return;
	}
	throw new require_opaque_reference.SerovalMissingInstanceError("Stream");
}
function deserializeIteratorFactory(ctx, depth, node) {
	deserialize$1(ctx, depth, node.f);
}
function deserializeAsyncIteratorFactory(ctx, depth, node) {
	deserialize$1(ctx, depth, node.a[1]);
}
function isSequenceIndex(value, size) {
	return Number.isInteger(value) && value >= -1 && value < size;
}
function deserializeSequence(ctx, depth, node) {
	validateNodeList(node, node.a);
	const size = node.a.length;
	if (!(isSequenceIndex(node.s, size) && isSequenceIndex(node.l, size))) throw new require_opaque_reference.SerovalMalformedNodeError(node, "start and end must be integers within the list");
	const result = assignIndexedValue(ctx, node.i, require_opaque_reference.createSequence([], node.s, node.l));
	assignNodeType(ctx, node.i, 35);
	for (let i = 0; i < size; i++) result.v[i] = deserialize$1(ctx, depth, node.a[i]);
	return result;
}
function deserialize$1(ctx, depth, node) {
	if (depth > ctx.base.depthLimit) throw new require_opaque_reference.SerovalDepthLimitError(ctx.base.depthLimit);
	depth += 1;
	switch (node.t) {
		case 2: return deserializeKnownValue(node, require_opaque_reference.CONSTANT_VAL, node.s);
		case 0: return Number(node.s);
		case 1: return require_opaque_reference.deserializeString(String(node.s));
		case 3:
			if (String(node.s).length > MAX_BIGINT_LENGTH) throw new require_opaque_reference.SerovalMalformedNodeError(node, "value is too long");
			return BigInt(node.s);
		case 4: return ctx.base.refs.get(node.i);
		case 18: return deserializeReference(ctx, node);
		case 9: return deserializeArray(ctx, depth, node);
		case 10:
		case 11: return deserializeObject(ctx, depth, node);
		case 5: return deserializeDate(ctx, node);
		case 6: return deserializeRegExp(ctx, node);
		case 7: return deserializeSet(ctx, depth, node);
		case 8: return deserializeMap(ctx, depth, node);
		case 19: return deserializeArrayBuffer(ctx, node);
		case 16: return deserializeView(ctx, depth, node, deserializeKnownValue(node, require_opaque_reference.BIG_INT_TYPED_ARRAY_CONSTRUCTOR, node.s));
		case 15: return deserializeView(ctx, depth, node, deserializeKnownValue(node, require_opaque_reference.TYPED_ARRAY_CONSTRUCTOR, node.s));
		case 20: return deserializeView(ctx, depth, node);
		case 14: return deserializeAggregateError(ctx, depth, node);
		case 13: return deserializeError(ctx, depth, node);
		case 12: return deserializePromise(ctx, depth, node);
		case 17: return assignIndexedValue(ctx, node.i, deserializeKnownValue(node, require_opaque_reference.SYMBOL_REF, node.s));
		case 21: return deserializeBoxed(ctx, depth, node);
		case 25: return deserializePlugin(ctx, depth, node);
		case 22: return deserializePromiseConstructor(ctx, node);
		case 23:
		case 24: return deserializePromiseFulfill(ctx, depth, node);
		case 28: return deserializeIteratorFactoryInstance(ctx, depth, node);
		case 30: return deserializeAsyncIteratorFactoryInstance(ctx, depth, node);
		case 31: return deserializeStreamConstructor(ctx, depth, node);
		case 32: return deserializeStreamCall(ctx, depth, node, "next");
		case 33: return deserializeStreamCall(ctx, depth, node, "throw");
		case 34: return deserializeStreamCall(ctx, depth, node, "return");
		case 27: return deserializeIteratorFactory(ctx, depth, node);
		case 29: return deserializeAsyncIteratorFactory(ctx, depth, node);
		case 35: return deserializeSequence(ctx, depth, node);
		case 36: return deserializeTemporal(ctx, node);
		default: throw new require_opaque_reference.SerovalUnsupportedNodeError(node, "unknown node type");
	}
}
function deserializeTop(ctx, node) {
	ctx.base.regexpPropertyEscapes = MAX_REGEXP_PROPERTY_ESCAPES;
	try {
		return deserialize$1(ctx, 0, node);
	} catch (error) {
		throw new require_opaque_reference.SerovalDeserializationError(error);
	}
}
/**
* Rejects every pending promise and throws into every open stream tracked
* by `ctx.base.pending`, then drops the bookkeeping so the context no longer
* accepts deferred values. Does nothing once the bookkeeping is gone.
*/
function abortDeferred(ctx, reason) {
	const pending = ctx.base.pending;
	if (pending) {
		ctx.base.pending = void 0;
		const refs = ctx.base.refs;
		const errors = [];
		for (const id of pending) try {
			const value = refs.get(id);
			if (refs.types.get(id) === 22) value.f(reason);
			else value.throw(reason);
		} catch (error) {
			errors.push(error);
		}
		if (errors.length) throw errors[0];
	}
}
//#endregion
//#region src/core/cross/read.ts
function createFromCrossJSONContext(options) {
	return createCrossDeserializerContext({
		maxBase64Length: options.maxBase64Length,
		plugins: require_opaque_reference.resolvePlugins(options.plugins),
		refs: options.refs,
		features: options.features,
		disabledFeatures: options.disabledFeatures,
		depthLimit: options.depthLimit
	});
}
/**
* Rebuilds a value from a {@link SerovalNode} tree produced by the
* cross-reference parsers ({@link toCrossJSON}, {@link toCrossJSONAsync},
* {@link toCrossJSONStream}). The `refs` map must be shared across every chunk
* of the same value so cross-references resolve to the same instances; it never
* evaluates code.
*/
function fromCrossJSON(source, options) {
	return deserializeTop(createFromCrossJSONContext(options), source);
}
function createCrossDeserializer(options) {
	const ctx = createFromCrossJSONContext(options);
	ctx.base.pending = /* @__PURE__ */ new Set();
	return {
		deserialize(node) {
			if (!ctx.base.pending) throw new require_opaque_reference.SerovalAbortedError();
			return deserializeTop(ctx, node);
		},
		get pending() {
			return ctx.base.pending?.size ?? 0;
		},
		abort(reason) {
			abortDeferred(ctx, reason);
		}
	};
}
//#endregion
//#region src/core/tree/read.ts
/**
* Evaluates a string produced by {@link serialize} / {@link serializeAsync}
* back into a value.
*
* The input is run as JavaScript through `eval`, so only pass strings this
* library produced from data you trust. For untrusted transport use the
* JSON-tree pipeline ({@link toJSON} / {@link fromJSON}), which never evaluates
* code.
*
* @param source A JavaScript expression string.
*/
function deserialize(source) {
	return (0, eval)(source);
}
/**
* Rebuilds a value from a {@link SerovalJSON} tree produced by {@link toJSON} /
* {@link toJSONAsync}. Unlike {@link deserialize} this constructs the value
* directly without ever evaluating code, so it is the safe choice for input
* that crossed an untrusted boundary.
*/
function fromJSON(source, options = {}) {
	const plugins = require_opaque_reference.resolvePlugins(options.plugins);
	const disabledFeatures = options.disabledFeatures ?? 0;
	const sourceFeatures = source.f ?? 127;
	return deserializeTop(createVanillaDeserializerContext({
		depthLimit: options.depthLimit,
		maxBase64Length: options.maxBase64Length,
		plugins,
		markedRefs: source.m,
		features: sourceFeatures & ~disabledFeatures,
		disabledFeatures
	}), source.t);
}
//#endregion
Object.defineProperty(exports, "createCrossDeserializer", {
	enumerable: true,
	get: function() {
		return createCrossDeserializer;
	}
});
Object.defineProperty(exports, "deserialize", {
	enumerable: true,
	get: function() {
		return deserialize;
	}
});
Object.defineProperty(exports, "fromCrossJSON", {
	enumerable: true,
	get: function() {
		return fromCrossJSON;
	}
});
Object.defineProperty(exports, "fromJSON", {
	enumerable: true,
	get: function() {
		return fromJSON;
	}
});
