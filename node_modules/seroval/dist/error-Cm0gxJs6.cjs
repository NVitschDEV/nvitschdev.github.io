const require_opaque_reference = require("./opaque-reference-WMC72myy.cjs");
//#region src/core/binary-browser.ts
function encodeArrayBuffer$1(current) {
	const bytes = new Uint8Array(current);
	if (typeof bytes.toBase64 === "function") return bytes.toBase64();
	let result = "";
	for (let i = 0, len = bytes.length; i < len; i++) result += String.fromCharCode(bytes[i]);
	return btoa(result);
}
//#endregion
//#region src/core/binary-neutral.ts
const MIN_NATIVE_BASE64_LENGTH = 512;
function encodeArrayBuffer(current) {
	if (typeof Buffer !== "undefined") return Buffer.from(current).toString("base64");
	return encodeArrayBuffer$1(current);
}
function decodeArrayBuffer(source) {
	if (source.length < MIN_NATIVE_BASE64_LENGTH || typeof Buffer === "undefined") return require_opaque_reference.ARRAY_BUFFER_CONSTRUCTOR(source);
	const decoded = atob(source);
	const buffer = new ArrayBuffer(decoded.length);
	Buffer.from(buffer).write(decoded, "latin1");
	return buffer;
}
//#endregion
//#region src/core/utils/error.ts
function getErrorConstructor(error) {
	for (let i = 1; i <= 6; i++) if (error instanceof require_opaque_reference.ERROR_CONSTRUCTOR[i]) return i;
	return 0;
}
function getErrorOptions(error, features) {
	const options = Object.create(null);
	const construct = require_opaque_reference.ERROR_CONSTRUCTOR_STRING[getErrorConstructor(error)];
	if (error.name !== construct) options.name = error.name;
	else if (error.constructor.name !== construct) options.name = error.constructor.name;
	for (const name of Object.getOwnPropertyNames(error)) if (name !== "name" && name !== "message" && (name !== "stack" || features & 4)) options[name] = error[name];
	return options;
}
function constructError(create) {
	const limit = Error.stackTraceLimit;
	if (typeof limit !== "number") return create();
	Reflect.set(Error, "stackTraceLimit", 0);
	try {
		return create();
	} finally {
		Reflect.set(Error, "stackTraceLimit", limit);
	}
}
//#endregion
Object.defineProperty(exports, "constructError", {
	enumerable: true,
	get: function() {
		return constructError;
	}
});
Object.defineProperty(exports, "decodeArrayBuffer", {
	enumerable: true,
	get: function() {
		return decodeArrayBuffer;
	}
});
Object.defineProperty(exports, "encodeArrayBuffer", {
	enumerable: true,
	get: function() {
		return encodeArrayBuffer;
	}
});
Object.defineProperty(exports, "getErrorConstructor", {
	enumerable: true,
	get: function() {
		return getErrorConstructor;
	}
});
Object.defineProperty(exports, "getErrorOptions", {
	enumerable: true,
	get: function() {
		return getErrorOptions;
	}
});
