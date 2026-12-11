const require_opaque_reference = require("./opaque-reference-DtC1ZtWA.cjs");
const require_error = require("./error-DdtGS18h.cjs");
//#region src/core/node.ts
function createSerovalNode(t, i, s, c, m, p, e, a, f, b, o, l) {
	if (c === void 0 && m === void 0 && p === void 0 && e === void 0 && a === void 0 && f === void 0 && b === void 0 && o === void 0 && l === void 0) return {
		t,
		i,
		s
	};
	return {
		t,
		i,
		s,
		c,
		m,
		p,
		e,
		a,
		f,
		b,
		o,
		l
	};
}
//#endregion
//#region src/core/literals.ts
function createConstantNode(value) {
	return createSerovalNode(2, void 0, value);
}
const TRUE_NODE = /* @__PURE__ */ createConstantNode(2);
const FALSE_NODE = /* @__PURE__ */ createConstantNode(3);
const UNDEFINED_NODE = /* @__PURE__ */ createConstantNode(1);
const NULL_NODE = /* @__PURE__ */ createConstantNode(0);
const NEG_ZERO_NODE = /* @__PURE__ */ createConstantNode(4);
const INFINITY_NODE = /* @__PURE__ */ createConstantNode(5);
const NEG_INFINITY_NODE = /* @__PURE__ */ createConstantNode(6);
const NAN_NODE = /* @__PURE__ */ createConstantNode(7);
//#endregion
//#region src/core/utils/get-object-flag.ts
function getObjectFlag(obj) {
	if (Object.isExtensible(obj)) return 0;
	if (Object.isFrozen(obj)) return 3;
	if (Object.isSealed(obj)) return 2;
	return 1;
}
//#endregion
//#region src/core/base-primitives.ts
function createNumberNode(value) {
	switch (value) {
		case Number.POSITIVE_INFINITY: return INFINITY_NODE;
		case Number.NEGATIVE_INFINITY: return NEG_INFINITY_NODE;
	}
	if (value !== value) return NAN_NODE;
	if (Object.is(value, -0)) return NEG_ZERO_NODE;
	return createSerovalNode(0, void 0, value);
}
function createStringNode(value) {
	return createSerovalNode(1, void 0, require_opaque_reference.serializeString(value));
}
function createBigIntNode(current) {
	return createSerovalNode(3, void 0, "" + current);
}
function createIndexedValueNode(id) {
	return createSerovalNode(4, id);
}
const getDateTime = Date.prototype.getTime;
const getDateISOString = Date.prototype.toISOString;
function createDateNode(id, current) {
	const timestamp = getDateTime.call(current);
	return createSerovalNode(5, id, timestamp === timestamp ? getDateISOString.call(current) : "");
}
function createTemporalNode(id, type, temporalClass, current) {
	return createSerovalNode(36, id, temporalClass.prototype.toString.call(current), type);
}
const getRegExpSource = Object.getOwnPropertyDescriptor(RegExp.prototype, "source").get;
const getRegExpFlags = Object.getOwnPropertyDescriptor(RegExp.prototype, "flags").get;
function createRegExpNode(id, current) {
	return createSerovalNode(6, id, void 0, require_opaque_reference.serializeString(getRegExpSource.call(current)), getRegExpFlags.call(current));
}
function createWKSymbolNode(id, current) {
	return createSerovalNode(17, id, require_opaque_reference.INV_SYMBOL_REF[current]);
}
function createReferenceNode(id, referenceId) {
	return createSerovalNode(18, id, require_opaque_reference.serializeString(referenceId));
}
function createPluginNode(id, tag, value) {
	return createSerovalNode(25, id, value, require_opaque_reference.serializeString(tag));
}
function createArrayNode(id, current, parsedItems) {
	return createSerovalNode(9, id, void 0, void 0, void 0, void 0, void 0, parsedItems, void 0, void 0, getObjectFlag(current));
}
function createBoxedNode(id, boxed) {
	return createSerovalNode(21, id, void 0, void 0, void 0, void 0, void 0, void 0, boxed);
}
const MAX_TYPED_ARRAY_LENGTH = 1e6;
/**
* Rejects a sparse array with more holes than the typed array limit. Each hole
* still costs a node and output, however few elements the array holds.
*/
function assertArrayHoles(current) {
	const len = current.length;
	if (len > MAX_TYPED_ARRAY_LENGTH && len - Object.keys(current).length > MAX_TYPED_ARRAY_LENGTH) throw new require_opaque_reference.SerovalUnsupportedTypeError(current);
}
function createViewNode(type, id, current, view, buffer) {
	const isDataView = type === 20;
	const size = view.length;
	if (size > MAX_TYPED_ARRAY_LENGTH) throw new require_opaque_reference.SerovalUnsupportedTypeError(current);
	return createSerovalNode(type, id, isDataView ? void 0 : type === 16 ? require_opaque_reference.getBigIntTypedArrayTag(current) : require_opaque_reference.getTypedArrayTag(current), void 0, void 0, void 0, void 0, void 0, buffer, view.byteOffset, void 0, size);
}
function createErrorNode(type, id, current, options) {
	return createSerovalNode(type, id, require_error.getErrorConstructor(current), void 0, require_opaque_reference.serializeString(current.message), options);
}
function createSetNode(id, items) {
	return createSerovalNode(7, id, void 0, void 0, void 0, void 0, void 0, items);
}
function createIteratorFactoryInstanceNode(type, factory, items) {
	return createSerovalNode(type, void 0, void 0, void 0, void 0, void 0, void 0, [factory, items]);
}
function createStreamConstructorNode(id, factory, sequence, live) {
	return createSerovalNode(31, id, void 0, void 0, void 0, void 0, void 0, sequence, factory, void 0, void 0, live);
}
function createStreamEventNode(type, id, parsed) {
	return createSerovalNode(type, id, void 0, void 0, void 0, void 0, void 0, void 0, parsed);
}
function createSequenceNode(id, sequence, throwAt, doneAt) {
	return createSerovalNode(35, id, throwAt, void 0, void 0, void 0, void 0, sequence, void 0, void 0, void 0, doneAt);
}
//#endregion
//#region src/core/special-reference.ts
const ITERATOR = {};
const ASYNC_ITERATOR = {};
/**
* Placeholder references
*/
const SPECIAL_REFS = {
	[0]: {},
	[1]: {},
	[2]: {},
	[3]: {},
	[4]: {},
	[5]: {}
};
const SPECIAL_REF_STRING = {
	[0]: "[]",
	[1]: require_opaque_reference.SERIALIZED_PROMISE_CONSTRUCTOR,
	[2]: require_opaque_reference.SERIALIZED_PROMISE_SUCCESS,
	[3]: require_opaque_reference.SERIALIZED_PROMISE_FAILURE,
	[4]: require_opaque_reference.SERIALIZED_STREAM_CONSTRUCTOR,
	[5]: require_opaque_reference.SERIALIZED_ARRAY_BUFFER_CONSTRUCTOR
};
//#endregion
//#region src/core/context/parser.ts
function createBaseParserContext(options) {
	return {
		plugins: options.plugins,
		plainObjectPlugins: require_opaque_reference.getPlainObjectPlugins(options.plugins),
		marked: /* @__PURE__ */ new Set(),
		features: 127 ^ (options.disabledFeatures ?? 0),
		refs: options.refs ?? /* @__PURE__ */ new Map(),
		depthLimit: options.depthLimit || 64,
		compactArrayBufferViews: options.compactArrayBufferViews ?? false
	};
}
/**
* Returns the plugins to test for an object. Plain objects, whose prototype is
* `Object.prototype`, skip the plugins that set `skipPlainObjects`. Checking
* the prototype as well as `constructor` keeps instances whose prototype has
* no own `constructor` property from skipping those plugins.
*/
function getObjectPlugins(ctx, current, currentClass) {
	return currentClass === Object && Object.getPrototypeOf(current) === Object.prototype ? ctx.plainObjectPlugins : ctx.plugins;
}
/**
* Ensures that the value (based on an identifier) has been visited by the parser.
* @param ctx
* @param id
*/
function markParserRef(ctx, id) {
	ctx.marked.add(id);
}
/**
* Creates an identifier for a value
* @param ctx
* @param current
*/
function createIndexForValue(ctx, current) {
	const id = ctx.refs.size;
	ctx.refs.set(current, id);
	return id;
}
/**
* Removes the ids registered from `size` on. A parse that fails emits none of
* them, so a caller-owned map must not keep them for later calls.
*/
function rollbackRefs(refs, size) {
	if (refs.size > size) {
		for (const [value, id] of refs) if (id >= size) refs.delete(value);
	}
}
const BASE_MESSAGES = /* @__PURE__ */ new WeakMap();
const PATH_WRAPPERS = /* @__PURE__ */ new WeakSet();
/** The error a wrapper made by `addErrorPath` was made around, else the error. */
function unwrapPathError(error) {
	return error instanceof require_opaque_reference.SerovalError && PATH_WRAPPERS.has(error) ? error.cause : error;
}
function canAddPath(error) {
	if (!Object.isExtensible(error)) return false;
	const path = error.path;
	return path === void 0 || Array.isArray(path) && Object.isExtensible(path);
}
/**
* Prepends the segments of one container to the path of an error that passes
* up through a parser, and returns the error to throw. It runs only on throw.
* Only a `SerovalError` gets a path. Any other value, and a seroval error that
* cannot take one, is wrapped in a `SerovalParserError` first and stays
* reachable as its `cause`, so nothing the user threw is written to.
*/
function addErrorPath(error, first, second) {
	let target;
	if (error instanceof require_opaque_reference.SerovalError && canAddPath(error)) target = error;
	else {
		target = new require_opaque_reference.SerovalParserError(error);
		if (!(error instanceof require_opaque_reference.SerovalError)) PATH_WRAPPERS.add(target);
		if (target.path) {
			const suffix = "\n\nAt " + require_opaque_reference.formatErrorPath(target.path);
			BASE_MESSAGES.set(target, target.message.slice(0, target.message.length - suffix.length));
		}
	}
	if (second === void 0) {
		if (target.path) target.path.unshift(first);
		else target.path = [first];
	} else if (target.path) target.path.unshift(first, second);
	else target.path = [first, second];
	{
		const base = BASE_MESSAGES.get(target) ?? target.message;
		BASE_MESSAGES.set(target, base);
		target.message = base + "\n\nAt " + require_opaque_reference.formatErrorPath(target.path);
	}
	return target;
}
function getNodeForIndexedValue(ctx, current) {
	const registeredId = ctx.refs.get(current);
	if (registeredId != null) {
		markParserRef(ctx, registeredId);
		return createIndexedValueNode(registeredId);
	}
	return createIndexForValue(ctx, current);
}
function getReferenceNode(ctx, current) {
	const indexed = getNodeForIndexedValue(ctx, current);
	if (typeof indexed !== "number") return indexed;
	const referenceId = require_opaque_reference.getReferenceID(current);
	return referenceId === void 0 ? indexed : createReferenceNode(indexed, referenceId);
}
/**
* Parsing methods
*/
function parseWellKnownSymbol(ctx, current) {
	const ref = getReferenceNode(ctx, current);
	if (typeof ref !== "number") return ref;
	if (require_opaque_reference.isWellKnownSymbol(current)) return createWKSymbolNode(ref, current);
	throw new require_opaque_reference.SerovalUnsupportedTypeError(current);
}
function parseSpecialReference(ctx, ref) {
	const result = getNodeForIndexedValue(ctx, SPECIAL_REFS[ref]);
	if (typeof result !== "number") return result;
	return createSerovalNode(26, result, ref);
}
function parseIteratorFactory(ctx) {
	const result = getNodeForIndexedValue(ctx, ITERATOR);
	if (typeof result !== "number") return result;
	return createSerovalNode(27, result, void 0, void 0, void 0, void 0, void 0, void 0, parseWellKnownSymbol(ctx, require_opaque_reference.SYM_ITERATOR));
}
function parseAsyncIteratorFactory(ctx) {
	const result = getNodeForIndexedValue(ctx, ASYNC_ITERATOR);
	if (typeof result !== "number") return result;
	return createSerovalNode(29, result, void 0, void 0, void 0, void 0, void 0, [parseSpecialReference(ctx, 1), parseWellKnownSymbol(ctx, require_opaque_reference.SYM_ASYNC_ITERATOR)]);
}
function getTemporalType(currentClass) {
	switch (currentClass) {
		case Temporal.Instant: return 0;
		case Temporal.Duration: return 1;
		case Temporal.PlainDate: return 2;
		case Temporal.PlainDateTime: return 3;
		case Temporal.PlainMonthDay: return 4;
		case Temporal.PlainTime: return 5;
		case Temporal.PlainYearMonth: return 6;
		case Temporal.ZonedDateTime: return 7;
		default: return;
	}
}
function getObjectClass(current) {
	const proto = Object.getPrototypeOf(current);
	if (proto === null) return void 0;
	if (proto === Object.prototype) return Object;
	const currentClass = proto.constructor;
	if (typeof currentClass !== "function" || currentClass === Object || currentClass.prototype === proto) return currentClass;
	return proto;
}
/**
* Decides how an object is parsed. Shared by the sync, stream and async
* parsers so the class checks and feature gates live in one place.
*/
function getObjectKind(current, currentClass, features) {
	switch (currentClass) {
		case Object: return 1;
		case void 0: return 2;
		case Date: return 3;
		case Error:
		case EvalError:
		case RangeError:
		case ReferenceError:
		case SyntaxError:
		case TypeError:
		case URIError: return 4;
		case Number:
		case Boolean:
		case String:
		case BigInt: return 6;
		case ArrayBuffer: return 7;
		case Int8Array:
		case Int16Array:
		case Int32Array:
		case Uint8Array:
		case Uint16Array:
		case Uint32Array:
		case Uint8ClampedArray:
		case Float32Array:
		case Float64Array: return 8;
		case DataView: return 10;
		case Map: return 11;
		case Set: return 12;
	}
	if (currentClass === Promise || current instanceof Promise) return 13;
	if (features & 32 && currentClass === RegExp) return 14;
	if (features & 16 && (currentClass === BigInt64Array || currentClass === BigUint64Array)) return 9;
	if (features & 1 && typeof AggregateError !== "undefined" && (currentClass === AggregateError || current instanceof AggregateError)) return 5;
	if (features & 64 && typeof Temporal !== "undefined" && getTemporalType(currentClass) != null) return 15;
	if (ArrayBuffer.isView(current)) {
		if (current instanceof DataView) return 10;
		if (!(current instanceof BigInt64Array || current instanceof BigUint64Array)) return 8;
		if (features & 16) return 9;
	}
	if (current instanceof Error) return 4;
	if (require_opaque_reference.SYM_ITERATOR in current || require_opaque_reference.SYM_ASYNC_ITERATOR in current) return 16;
	return 0;
}
function createObjectNode(id, current, empty, record) {
	return createSerovalNode(empty ? 11 : 10, id, void 0, void 0, void 0, record, void 0, void 0, void 0, void 0, getObjectFlag(current));
}
/**
* Gets the sentinel node for a Map. Call it before parsing the entries, so
* that an outer Map declares the sentinel before any Map inside it uses it.
*/
function parseMapSentinel(ctx) {
	return parseSpecialReference(ctx, 0);
}
function createMapNode(id, sentinel, k, v) {
	return createSerovalNode(8, id, void 0, void 0, void 0, void 0, {
		k,
		v
	}, void 0, sentinel);
}
function createPromiseConstructorNode(ctx, id, resolver) {
	return createSerovalNode(22, id, resolver, void 0, void 0, void 0, void 0, void 0, parseSpecialReference(ctx, 1));
}
function getArrayBufferView(ctx, view) {
	if (!ctx.compactArrayBufferViews) return view;
	return {
		buffer: new Uint8Array(view.buffer, view.byteOffset, view.byteLength).slice().buffer,
		byteOffset: 0,
		byteLength: view.byteLength,
		length: view.length
	};
}
function createArrayBufferNode(ctx, id, current) {
	return createSerovalNode(19, id, require_error.encodeArrayBuffer(current), void 0, void 0, void 0, void 0, void 0, parseSpecialReference(ctx, 5));
}
//#endregion
Object.defineProperty(exports, "FALSE_NODE", {
	enumerable: true,
	get: function() {
		return FALSE_NODE;
	}
});
Object.defineProperty(exports, "NULL_NODE", {
	enumerable: true,
	get: function() {
		return NULL_NODE;
	}
});
Object.defineProperty(exports, "SPECIAL_REF_STRING", {
	enumerable: true,
	get: function() {
		return SPECIAL_REF_STRING;
	}
});
Object.defineProperty(exports, "TRUE_NODE", {
	enumerable: true,
	get: function() {
		return TRUE_NODE;
	}
});
Object.defineProperty(exports, "UNDEFINED_NODE", {
	enumerable: true,
	get: function() {
		return UNDEFINED_NODE;
	}
});
Object.defineProperty(exports, "addErrorPath", {
	enumerable: true,
	get: function() {
		return addErrorPath;
	}
});
Object.defineProperty(exports, "assertArrayHoles", {
	enumerable: true,
	get: function() {
		return assertArrayHoles;
	}
});
Object.defineProperty(exports, "createArrayBufferNode", {
	enumerable: true,
	get: function() {
		return createArrayBufferNode;
	}
});
Object.defineProperty(exports, "createArrayNode", {
	enumerable: true,
	get: function() {
		return createArrayNode;
	}
});
Object.defineProperty(exports, "createBaseParserContext", {
	enumerable: true,
	get: function() {
		return createBaseParserContext;
	}
});
Object.defineProperty(exports, "createBigIntNode", {
	enumerable: true,
	get: function() {
		return createBigIntNode;
	}
});
Object.defineProperty(exports, "createBoxedNode", {
	enumerable: true,
	get: function() {
		return createBoxedNode;
	}
});
Object.defineProperty(exports, "createDateNode", {
	enumerable: true,
	get: function() {
		return createDateNode;
	}
});
Object.defineProperty(exports, "createErrorNode", {
	enumerable: true,
	get: function() {
		return createErrorNode;
	}
});
Object.defineProperty(exports, "createIndexForValue", {
	enumerable: true,
	get: function() {
		return createIndexForValue;
	}
});
Object.defineProperty(exports, "createIteratorFactoryInstanceNode", {
	enumerable: true,
	get: function() {
		return createIteratorFactoryInstanceNode;
	}
});
Object.defineProperty(exports, "createMapNode", {
	enumerable: true,
	get: function() {
		return createMapNode;
	}
});
Object.defineProperty(exports, "createNumberNode", {
	enumerable: true,
	get: function() {
		return createNumberNode;
	}
});
Object.defineProperty(exports, "createObjectNode", {
	enumerable: true,
	get: function() {
		return createObjectNode;
	}
});
Object.defineProperty(exports, "createPluginNode", {
	enumerable: true,
	get: function() {
		return createPluginNode;
	}
});
Object.defineProperty(exports, "createPromiseConstructorNode", {
	enumerable: true,
	get: function() {
		return createPromiseConstructorNode;
	}
});
Object.defineProperty(exports, "createRegExpNode", {
	enumerable: true,
	get: function() {
		return createRegExpNode;
	}
});
Object.defineProperty(exports, "createSequenceNode", {
	enumerable: true,
	get: function() {
		return createSequenceNode;
	}
});
Object.defineProperty(exports, "createSerovalNode", {
	enumerable: true,
	get: function() {
		return createSerovalNode;
	}
});
Object.defineProperty(exports, "createSetNode", {
	enumerable: true,
	get: function() {
		return createSetNode;
	}
});
Object.defineProperty(exports, "createStreamConstructorNode", {
	enumerable: true,
	get: function() {
		return createStreamConstructorNode;
	}
});
Object.defineProperty(exports, "createStreamEventNode", {
	enumerable: true,
	get: function() {
		return createStreamEventNode;
	}
});
Object.defineProperty(exports, "createStringNode", {
	enumerable: true,
	get: function() {
		return createStringNode;
	}
});
Object.defineProperty(exports, "createTemporalNode", {
	enumerable: true,
	get: function() {
		return createTemporalNode;
	}
});
Object.defineProperty(exports, "createViewNode", {
	enumerable: true,
	get: function() {
		return createViewNode;
	}
});
Object.defineProperty(exports, "getArrayBufferView", {
	enumerable: true,
	get: function() {
		return getArrayBufferView;
	}
});
Object.defineProperty(exports, "getObjectClass", {
	enumerable: true,
	get: function() {
		return getObjectClass;
	}
});
Object.defineProperty(exports, "getObjectFlag", {
	enumerable: true,
	get: function() {
		return getObjectFlag;
	}
});
Object.defineProperty(exports, "getObjectKind", {
	enumerable: true,
	get: function() {
		return getObjectKind;
	}
});
Object.defineProperty(exports, "getObjectPlugins", {
	enumerable: true,
	get: function() {
		return getObjectPlugins;
	}
});
Object.defineProperty(exports, "getReferenceNode", {
	enumerable: true,
	get: function() {
		return getReferenceNode;
	}
});
Object.defineProperty(exports, "getTemporalType", {
	enumerable: true,
	get: function() {
		return getTemporalType;
	}
});
Object.defineProperty(exports, "markParserRef", {
	enumerable: true,
	get: function() {
		return markParserRef;
	}
});
Object.defineProperty(exports, "parseAsyncIteratorFactory", {
	enumerable: true,
	get: function() {
		return parseAsyncIteratorFactory;
	}
});
Object.defineProperty(exports, "parseIteratorFactory", {
	enumerable: true,
	get: function() {
		return parseIteratorFactory;
	}
});
Object.defineProperty(exports, "parseMapSentinel", {
	enumerable: true,
	get: function() {
		return parseMapSentinel;
	}
});
Object.defineProperty(exports, "parseSpecialReference", {
	enumerable: true,
	get: function() {
		return parseSpecialReference;
	}
});
Object.defineProperty(exports, "parseWellKnownSymbol", {
	enumerable: true,
	get: function() {
		return parseWellKnownSymbol;
	}
});
Object.defineProperty(exports, "rollbackRefs", {
	enumerable: true,
	get: function() {
		return rollbackRefs;
	}
});
Object.defineProperty(exports, "unwrapPathError", {
	enumerable: true,
	get: function() {
		return unwrapPathError;
	}
});
