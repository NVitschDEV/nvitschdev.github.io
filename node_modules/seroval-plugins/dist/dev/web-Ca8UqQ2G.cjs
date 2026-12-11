//#region \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
//#endregion
let seroval_shared = require("seroval/shared");
let seroval_validator = require("seroval/validator");
seroval_validator = __toESM(seroval_validator, 1);
//#region web/abort-signal.ts
const ABORT_REASON = "__serovalAbortReason";
const PROMISE_TO_ABORT_SIGNAL = (promise) => {
	const controller = new AbortController();
	const sink = { done(value) {
		controller.abort(value !== null && typeof value === "object" && Object.prototype.hasOwnProperty.call(value, "__serovalAbortReason") ? Reflect.get(value, "__serovalAbortReason") : value);
	} };
	promise.then(sink.done, sink.done);
	return controller;
};
async function whenAborted(signal) {
	if (!signal.aborted) await new Promise((resolve) => {
		signal.addEventListener("abort", () => {
			resolve();
		}, { once: true });
	});
}
function abortFulfillment(reason) {
	if (reason === null || typeof reason !== "object" && typeof reason !== "function") return reason;
	if (typeof reason.then === "function" || Object.hasOwn(reason, ABORT_REASON)) return { [ABORT_REASON]: reason };
	return reason;
}
function watchAbortSignal(signal, ctx) {
	return new Promise((resolve) => {
		const listener = () => {
			resolve(abortFulfillment(signal.reason));
		};
		signal.addEventListener("abort", listener, { once: true });
		ctx.addCleanup(() => {
			signal.removeEventListener("abort", listener);
		});
	});
}
const ABORT_CONTROLLER = {};
const AbortSignalPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/AbortSignal",
	extends: [/* @__PURE__ */ (0, seroval_shared.createPlugin)({
		tag: "seroval-plugins/web/AbortControllerFactoryPlugin",
		test(value) {
			return value === ABORT_CONTROLLER;
		},
		parse: {
			sync() {
				return ABORT_CONTROLLER;
			},
			async async() {
				return await Promise.resolve(ABORT_CONTROLLER);
			},
			stream() {
				return ABORT_CONTROLLER;
			}
		},
		serialize() {
			return PROMISE_TO_ABORT_SIGNAL.toString();
		},
		deserialize(node) {
			throw new seroval_shared.SerovalMalformedNodeError(node, "AbortControllerFactoryPlugin cannot be deserialized directly");
		},
		binary: {
			serialize() {
				return ABORT_CONTROLLER;
			},
			deserialize() {
				throw new seroval_shared.SerovalMalformedNodeError(void 0, "AbortControllerFactoryPlugin cannot be deserialized directly");
			}
		}
	})],
	skipPlainObjects: true,
	test(value) {
		if (typeof AbortSignal === "undefined") return false;
		return value instanceof AbortSignal;
	},
	parse: {
		sync(value, ctx) {
			if (value.aborted) return { reason: ctx.parse(value.reason) };
			return {};
		},
		async async(value, ctx) {
			if (value.aborted) return { reason: await ctx.parse(value.reason) };
			await whenAborted(value);
			return { reason: await ctx.parse(value.reason) };
		},
		stream(value, ctx) {
			if (value.aborted) return { reason: ctx.parse(value.reason) };
			const promise = whenAborted(value).then(() => abortFulfillment(value.reason));
			return {
				factory: ctx.parse(ABORT_CONTROLLER),
				controller: ctx.parse(promise)
			};
		}
	},
	serialize(node, ctx) {
		if (node.reason) return "AbortSignal.abort(" + ctx.serialize(node.reason) + ")";
		if (node.controller && node.factory) return "(" + ctx.serialize(node.factory) + ")(" + ctx.serialize(node.controller) + ").signal";
		return "(new AbortController).signal";
	},
	validate: { controller: /* @__PURE__ */ seroval_validator.instanceOf(Promise) },
	deserialize(node, ctx) {
		if (node.reason) return AbortSignal.abort(ctx.deserialize(node.reason));
		if (node.controller) return PROMISE_TO_ABORT_SIGNAL(ctx.deserialize(node.controller)).signal;
		return new AbortController().signal;
	},
	binary: {
		serialize(value, ctx) {
			if (value.aborted) return { reason: value.reason };
			return { controller: watchAbortSignal(value, ctx) };
		},
		validate: { controller: /* @__PURE__ */ seroval_validator.optional(/* @__PURE__ */ seroval_validator.instanceOf(Promise)) },
		deserialize(data) {
			if ("reason" in data) return AbortSignal.abort(data.reason);
			return PROMISE_TO_ABORT_SIGNAL(data.controller).signal;
		}
	}
});
//#endregion
//#region web/validate.ts
const CLAIMED = /* @__PURE__ */ new WeakSet();
function claim(value, tag, field) {
	if (typeof value === "object" && value !== null) {
		if (CLAIMED.has(value)) throw new seroval_shared.SerovalPluginValidationError(tag, field);
		CLAIMED.add(value);
	}
	return value;
}
function entries(value) {
	return (list) => {
		if (!Array.isArray(list)) return false;
		for (const entry of list) if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[0] !== "string" || !value(entry[1])) return false;
		return true;
	};
}
function copyEntries(list, tag, field) {
	claim(list, tag, field);
	const result = [];
	for (const entry of list) result.push([entry[0], entry[1]]);
	return result;
}
function isOptionalHeaders(value) {
	return value === void 0 || value instanceof Headers;
}
function isBody(value) {
	return value == null || value instanceof ArrayBuffer || typeof ReadableStream !== "undefined" && value instanceof ReadableStream;
}
//#endregion
//#region web/blob.ts
const BlobPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/Blob",
	skipPlainObjects: true,
	test(value) {
		if (typeof Blob === "undefined") return false;
		return value instanceof Blob;
	},
	parse: { async async(value, ctx) {
		return {
			type: await ctx.parse(value.type),
			buffer: await ctx.parse(await value.arrayBuffer())
		};
	} },
	serialize(node, ctx) {
		return "new Blob([" + ctx.serialize(node.buffer) + "],{type:" + ctx.serialize(node.type) + "})";
	},
	validate: {
		type: seroval_validator.string,
		buffer: /* @__PURE__ */ seroval_validator.instanceOf(ArrayBuffer)
	},
	deserialize(node, ctx) {
		return new Blob([claim(ctx.deserialize(node.buffer), "seroval-plugins/web/Blob", "buffer")], { type: ctx.deserialize(node.type) });
	},
	binary: {
		serialize(value) {
			const bytes = value.arrayBuffer();
			bytes.catch(() => void 0);
			return {
				type: value.type,
				bytes
			};
		},
		validate: {
			type: seroval_validator.string,
			bytes: /* @__PURE__ */ seroval_validator.instanceOf(Promise)
		},
		async deserialize(data) {
			const bytes = await claim(claim(data).bytes);
			if (!(bytes instanceof ArrayBuffer)) throw new seroval_shared.SerovalPluginValidationError("seroval-plugins/web/Blob", "bytes");
			return new Blob([claim(bytes)], { type: data.type });
		}
	}
});
//#endregion
//#region web/custom-event.ts
function createCustomEventOptions(current) {
	return {
		detail: current.detail,
		bubbles: current.bubbles,
		cancelable: current.cancelable,
		composed: current.composed
	};
}
const isCustomEventOptions = /* @__PURE__ */ seroval_validator.object({
	bubbles: /* @__PURE__ */ seroval_validator.optional(seroval_validator.boolean),
	cancelable: /* @__PURE__ */ seroval_validator.optional(seroval_validator.boolean),
	composed: /* @__PURE__ */ seroval_validator.optional(seroval_validator.boolean)
});
function copyCustomEventOptions(options) {
	return {
		detail: options.detail,
		bubbles: options.bubbles,
		cancelable: options.cancelable,
		composed: options.composed
	};
}
const CustomEventPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/CustomEvent",
	skipPlainObjects: true,
	test(value) {
		if (typeof CustomEvent === "undefined") return false;
		return value instanceof CustomEvent;
	},
	parse: {
		sync(value, ctx) {
			return {
				type: ctx.parse(value.type),
				options: ctx.parse(createCustomEventOptions(value))
			};
		},
		async async(value, ctx) {
			return {
				type: await ctx.parse(value.type),
				options: await ctx.parse(createCustomEventOptions(value))
			};
		},
		stream(value, ctx) {
			return {
				type: ctx.parse(value.type),
				options: ctx.parse(createCustomEventOptions(value))
			};
		}
	},
	serialize(node, ctx) {
		return "new CustomEvent(" + ctx.serialize(node.type) + "," + ctx.serialize(node.options) + ")";
	},
	validate: {
		type: seroval_validator.string,
		options: isCustomEventOptions
	},
	deserialize(node, ctx) {
		return new CustomEvent(ctx.deserialize(node.type), copyCustomEventOptions(ctx.deserialize(node.options)));
	},
	binary: {
		serialize(value) {
			return {
				type: value.type,
				options: createCustomEventOptions(value)
			};
		},
		validate: {
			type: seroval_validator.string,
			options: isCustomEventOptions
		},
		deserialize(data) {
			return new CustomEvent(data.type, copyCustomEventOptions(data.options));
		}
	}
});
//#endregion
//#region web/dom-exception.ts
const DOMExceptionPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/DOMException",
	skipPlainObjects: true,
	test(value) {
		if (typeof DOMException === "undefined") return false;
		return value instanceof DOMException;
	},
	parse: {
		sync(value, ctx) {
			return {
				name: ctx.parse(value.name),
				message: ctx.parse(value.message)
			};
		},
		async async(value, ctx) {
			return {
				name: await ctx.parse(value.name),
				message: await ctx.parse(value.message)
			};
		},
		stream(value, ctx) {
			return {
				name: ctx.parse(value.name),
				message: ctx.parse(value.message)
			};
		}
	},
	serialize(node, ctx) {
		return "new DOMException(" + ctx.serialize(node.message) + "," + ctx.serialize(node.name) + ")";
	},
	validate: {
		name: seroval_validator.string,
		message: seroval_validator.string
	},
	deserialize(node, ctx) {
		return new DOMException(ctx.deserialize(node.message), ctx.deserialize(node.name));
	},
	binary: {
		serialize(value) {
			return {
				name: value.name,
				message: value.message
			};
		},
		validate: {
			name: seroval_validator.string,
			message: seroval_validator.string
		},
		deserialize(data) {
			return new DOMException(data.message, data.name);
		}
	}
});
//#endregion
//#region web/event.ts
function createEventOptions(current) {
	return {
		bubbles: current.bubbles,
		cancelable: current.cancelable,
		composed: current.composed
	};
}
const isEventOptions = /* @__PURE__ */ seroval_validator.object({
	bubbles: /* @__PURE__ */ seroval_validator.optional(seroval_validator.boolean),
	cancelable: /* @__PURE__ */ seroval_validator.optional(seroval_validator.boolean),
	composed: /* @__PURE__ */ seroval_validator.optional(seroval_validator.boolean)
});
function copyEventOptions(options) {
	return {
		bubbles: options.bubbles,
		cancelable: options.cancelable,
		composed: options.composed
	};
}
const EventPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/Event",
	skipPlainObjects: true,
	test(value) {
		if (typeof Event === "undefined") return false;
		return value instanceof Event;
	},
	parse: {
		sync(value, ctx) {
			return {
				type: ctx.parse(value.type),
				options: ctx.parse(createEventOptions(value))
			};
		},
		async async(value, ctx) {
			return {
				type: await ctx.parse(value.type),
				options: await ctx.parse(createEventOptions(value))
			};
		},
		stream(value, ctx) {
			return {
				type: ctx.parse(value.type),
				options: ctx.parse(createEventOptions(value))
			};
		}
	},
	serialize(node, ctx) {
		return "new Event(" + ctx.serialize(node.type) + "," + ctx.serialize(node.options) + ")";
	},
	validate: {
		type: seroval_validator.string,
		options: isEventOptions
	},
	deserialize(node, ctx) {
		return new Event(ctx.deserialize(node.type), copyEventOptions(ctx.deserialize(node.options)));
	},
	binary: {
		serialize(value) {
			return {
				type: value.type,
				options: createEventOptions(value)
			};
		},
		validate: {
			type: seroval_validator.string,
			options: isEventOptions
		},
		deserialize(data) {
			return new Event(data.type, copyEventOptions(data.options));
		}
	}
});
//#endregion
//#region web/file.ts
const isFileOptions = /* @__PURE__ */ seroval_validator.object({
	type: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string),
	lastModified: /* @__PURE__ */ seroval_validator.optional(seroval_validator.number)
});
function copyFileOptions(options) {
	return {
		type: options.type,
		lastModified: options.lastModified
	};
}
const FilePlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/File",
	skipPlainObjects: true,
	test(value) {
		if (typeof File === "undefined") return false;
		return value instanceof File;
	},
	parse: { async async(value, ctx) {
		return {
			name: await ctx.parse(value.name),
			options: await ctx.parse({
				type: value.type,
				lastModified: value.lastModified
			}),
			buffer: await ctx.parse(await value.arrayBuffer())
		};
	} },
	serialize(node, ctx) {
		return "new File([" + ctx.serialize(node.buffer) + "]," + ctx.serialize(node.name) + "," + ctx.serialize(node.options) + ")";
	},
	validate: {
		name: seroval_validator.string,
		options: isFileOptions,
		buffer: /* @__PURE__ */ seroval_validator.instanceOf(ArrayBuffer)
	},
	deserialize(node, ctx) {
		return new File([claim(ctx.deserialize(node.buffer), "seroval-plugins/web/File", "buffer")], ctx.deserialize(node.name), copyFileOptions(ctx.deserialize(node.options)));
	},
	binary: {
		serialize(value) {
			const buffer = value.arrayBuffer();
			buffer.catch(() => void 0);
			return {
				name: value.name,
				options: {
					type: value.type,
					lastModified: value.lastModified
				},
				buffer
			};
		},
		validate: {
			name: seroval_validator.string,
			options: isFileOptions,
			buffer: /* @__PURE__ */ seroval_validator.instanceOf(Promise)
		},
		async deserialize(data) {
			const buffer = await claim(claim(data).buffer);
			if (!(buffer instanceof ArrayBuffer)) throw new seroval_shared.SerovalPluginValidationError("seroval-plugins/web/File", "buffer");
			return new File([claim(buffer)], data.name, copyFileOptions(data.options));
		}
	}
});
//#endregion
//#region web/form-data.ts
function isFormDataEntryValue(value) {
	return typeof value === "string" || value instanceof Blob;
}
const isFormDataInit = /* @__PURE__ */ entries(isFormDataEntryValue);
function convertFormData(instance) {
	const items = [];
	instance.forEach((value, key) => {
		items.push([key, value]);
	});
	return items;
}
const FORM_DATA_FACTORY = {};
const FORM_DATA_FACTORY_CONSTRUCTOR = (e, f = new FormData(), i = 0, s = e.length, t) => {
	for (; i < s; i++) {
		t = e[i];
		f.append(t[0], t[1]);
	}
	return f;
};
const FormDataPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/FormData",
	extends: [FilePlugin, /* @__PURE__ */ (0, seroval_shared.createPlugin)({
		tag: "seroval-plugins/web/FormDataFactory",
		test(value) {
			return value === FORM_DATA_FACTORY;
		},
		parse: {
			sync() {
				return FORM_DATA_FACTORY;
			},
			async async() {
				return await Promise.resolve(FORM_DATA_FACTORY);
			},
			stream() {
				return FORM_DATA_FACTORY;
			}
		},
		serialize() {
			return FORM_DATA_FACTORY_CONSTRUCTOR.toString();
		},
		deserialize() {
			return FORM_DATA_FACTORY;
		},
		binary: {
			serialize() {
				return FORM_DATA_FACTORY;
			},
			deserialize() {
				return FORM_DATA_FACTORY;
			}
		}
	})],
	skipPlainObjects: true,
	test(value) {
		if (typeof FormData === "undefined") return false;
		return value instanceof FormData;
	},
	parse: {
		sync(value, ctx) {
			return {
				factory: ctx.parse(FORM_DATA_FACTORY),
				entries: ctx.parse(convertFormData(value))
			};
		},
		async async(value, ctx) {
			return {
				factory: await ctx.parse(FORM_DATA_FACTORY),
				entries: await ctx.parse(convertFormData(value))
			};
		},
		stream(value, ctx) {
			return {
				factory: ctx.parse(FORM_DATA_FACTORY),
				entries: ctx.parse(convertFormData(value))
			};
		}
	},
	serialize(node, ctx) {
		return "(" + ctx.serialize(node.factory) + ")(" + ctx.serialize(node.entries) + ")";
	},
	validate: { entries: isFormDataInit },
	deserialize(node, ctx) {
		return FORM_DATA_FACTORY_CONSTRUCTOR(copyEntries(ctx.deserialize(node.entries), "seroval-plugins/web/FormData", "entries"));
	},
	binary: {
		serialize(value) {
			return { entries: convertFormData(value) };
		},
		validate: { entries: isFormDataInit },
		deserialize(data) {
			return FORM_DATA_FACTORY_CONSTRUCTOR(copyEntries(data.entries));
		}
	}
});
//#endregion
//#region web/headers.ts
const isHeadersInit = /* @__PURE__ */ entries(seroval_validator.string);
function convertHeaders(instance) {
	const items = [];
	instance.forEach((value, key) => {
		items.push([key, value]);
	});
	return items;
}
const HeadersPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/Headers",
	skipPlainObjects: true,
	test(value) {
		if (typeof Headers === "undefined") return false;
		return value instanceof Headers;
	},
	parse: {
		sync(value, ctx) {
			return { value: ctx.parse(convertHeaders(value)) };
		},
		async async(value, ctx) {
			return { value: await ctx.parse(convertHeaders(value)) };
		},
		stream(value, ctx) {
			return { value: ctx.parse(convertHeaders(value)) };
		}
	},
	serialize(node, ctx) {
		return "new Headers(" + ctx.serialize(node.value) + ")";
	},
	validate: { value: isHeadersInit },
	deserialize(node, ctx) {
		return new Headers(copyEntries(ctx.deserialize(node.value), "seroval-plugins/web/Headers", "value"));
	},
	binary: {
		serialize(value) {
			return { value: convertHeaders(value) };
		},
		validate: { value: isHeadersInit },
		deserialize(data) {
			return new Headers(copyEntries(data.value));
		}
	}
});
//#endregion
//#region web/image-data.ts
const isImageDataSettings = /* @__PURE__ */ seroval_validator.object({ colorSpace: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string) });
function copyImageDataSettings(options) {
	return { colorSpace: options.colorSpace };
}
const IMAGE_DATA_VALIDATE = {
	data: /* @__PURE__ */ seroval_validator.instanceOf(Uint8ClampedArray),
	width: seroval_validator.number,
	height: seroval_validator.number,
	options: isImageDataSettings
};
const ImageDataPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/ImageData",
	skipPlainObjects: true,
	test(value) {
		if (typeof ImageData === "undefined") return false;
		return value instanceof ImageData;
	},
	parse: {
		sync(value, ctx) {
			return {
				data: ctx.parse(value.data),
				width: ctx.parse(value.width),
				height: ctx.parse(value.height),
				options: ctx.parse({ colorSpace: value.colorSpace })
			};
		},
		async async(value, ctx) {
			return {
				data: await ctx.parse(value.data),
				width: await ctx.parse(value.width),
				height: await ctx.parse(value.height),
				options: await ctx.parse({ colorSpace: value.colorSpace })
			};
		},
		stream(value, ctx) {
			return {
				data: ctx.parse(value.data),
				width: ctx.parse(value.width),
				height: ctx.parse(value.height),
				options: ctx.parse({ colorSpace: value.colorSpace })
			};
		}
	},
	serialize(node, ctx) {
		return "new ImageData(" + ctx.serialize(node.data) + "," + ctx.serialize(node.width) + "," + ctx.serialize(node.height) + "," + ctx.serialize(node.options) + ")";
	},
	validate: IMAGE_DATA_VALIDATE,
	deserialize(node, ctx) {
		return new ImageData(ctx.deserialize(node.data), ctx.deserialize(node.width), ctx.deserialize(node.height), copyImageDataSettings(ctx.deserialize(node.options)));
	},
	binary: {
		serialize(value) {
			return {
				data: value.data,
				width: value.width,
				height: value.height,
				options: { colorSpace: value.colorSpace }
			};
		},
		validate: IMAGE_DATA_VALIDATE,
		deserialize(data) {
			return new ImageData(data.data, data.width, data.height, copyImageDataSettings(data.options));
		}
	}
});
//#endregion
//#region web/readable-stream.ts
const READABLE_STREAM_FACTORY = {};
const READABLE_STREAM_FACTORY_CONSTRUCTOR = (stream) => new ReadableStream({ start(controller) {
	stream.on({
		next(value) {
			try {
				controller.enqueue(value);
			} catch (_error) {}
		},
		throw(value) {
			controller.error(value);
		},
		return() {
			try {
				controller.close();
			} catch (_error) {}
		}
	});
} });
const ReadableStreamFactoryPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/ReadableStreamFactory",
	test(value) {
		return value === READABLE_STREAM_FACTORY;
	},
	parse: {
		sync() {
			return READABLE_STREAM_FACTORY;
		},
		async async() {
			return await Promise.resolve(READABLE_STREAM_FACTORY);
		},
		stream() {
			return READABLE_STREAM_FACTORY;
		}
	},
	serialize() {
		return READABLE_STREAM_FACTORY_CONSTRUCTOR.toString();
	},
	deserialize() {
		return READABLE_STREAM_FACTORY;
	},
	binary: {
		serialize() {
			return READABLE_STREAM_FACTORY;
		},
		deserialize() {
			return READABLE_STREAM_FACTORY;
		}
	}
});
function toAsyncIterable(value) {
	return { [Symbol.asyncIterator]() {
		const reader = value.getReader();
		let active = true;
		let reading = false;
		const release = () => {
			try {
				reader.releaseLock();
			} catch {}
		};
		return {
			async next() {
				if (!active) return {
					done: true,
					value: void 0
				};
				reading = true;
				let result;
				try {
					result = await reader.read();
				} catch (error) {
					reading = false;
					release();
					if (!active) return {
						done: true,
						value: void 0
					};
					active = false;
					throw error;
				}
				reading = false;
				if (!active || result.done) {
					active = false;
					release();
					return {
						done: true,
						value: void 0
					};
				}
				return result;
			},
			return(reason) {
				if (active) {
					active = false;
					try {
						reader.cancel(reason).catch(() => {});
					} catch {}
					if (!reading) release();
				}
				return Promise.resolve({
					done: true,
					value: void 0
				});
			}
		};
	} };
}
const ReadableStreamPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval/plugins/web/ReadableStream",
	extends: [ReadableStreamFactoryPlugin],
	skipPlainObjects: true,
	test(value) {
		if (typeof ReadableStream === "undefined") return false;
		return value instanceof ReadableStream;
	},
	parse: {
		async async(value, ctx) {
			return {
				factory: await ctx.parse(READABLE_STREAM_FACTORY),
				stream: await ctx.parseStreamSource(toAsyncIterable(value))
			};
		},
		stream(value, ctx) {
			return {
				factory: ctx.parse(READABLE_STREAM_FACTORY),
				stream: ctx.parseStreamSource(toAsyncIterable(value))
			};
		}
	},
	serialize(node, ctx) {
		return "(" + ctx.serialize(node.factory) + ")(" + ctx.serialize(node.stream) + ")";
	},
	validate: { stream: seroval_shared.isStream },
	deserialize(node, ctx) {
		const stream = ctx.deserialize(node.stream);
		return READABLE_STREAM_FACTORY_CONSTRUCTOR(claim(stream, "seroval/plugins/web/ReadableStream", "stream"));
	},
	binary: {
		serialize(value, ctx) {
			return { stream: ctx.streamSource(toAsyncIterable(value)) };
		},
		validate: { stream: seroval_shared.isStream },
		deserialize(data) {
			return READABLE_STREAM_FACTORY_CONSTRUCTOR(claim(claim(data).stream));
		}
	}
});
//#endregion
//#region web/request.ts
function createRequestOptions(current, body) {
	return {
		body,
		cache: current.cache,
		credentials: current.credentials,
		headers: current.headers,
		integrity: current.integrity,
		keepalive: current.keepalive,
		method: current.method,
		mode: current.mode,
		redirect: current.redirect,
		referrer: current.referrer,
		referrerPolicy: current.referrerPolicy
	};
}
const isRequestOptions = /* @__PURE__ */ seroval_validator.object({
	body: isBody,
	cache: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string),
	credentials: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string),
	headers: isOptionalHeaders,
	integrity: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string),
	keepalive: /* @__PURE__ */ seroval_validator.optional(seroval_validator.boolean),
	method: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string),
	mode: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string),
	redirect: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string),
	referrer: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string),
	referrerPolicy: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string),
	duplex: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string)
});
function createStreamRequestOptions(current, body) {
	const options = createRequestOptions(current, body);
	if (body) options.duplex = "half";
	return options;
}
function hasRequestBody(current) {
	if (current.bodyUsed) return false;
	if (current.body !== void 0) return current.body !== null;
	return current.method !== "GET" && current.method !== "HEAD";
}
function createRequestBodyStream(current) {
	const clone = current.clone();
	if (clone.body) return clone.body;
	return new ReadableStream({ start(controller) {
		clone.arrayBuffer().then((buffer) => {
			if (buffer.byteLength > 0) controller.enqueue(new Uint8Array(buffer));
			controller.close();
		}, (error) => {
			controller.error(error);
		});
	} });
}
function copyRequestOptions(options) {
	return {
		body: claim(options.body, "seroval-plugins/web/Request", "body"),
		cache: options.cache,
		credentials: options.credentials,
		headers: claim(options.headers, "seroval-plugins/web/Request", "headers"),
		integrity: options.integrity,
		keepalive: options.keepalive,
		method: options.method,
		mode: options.mode,
		redirect: options.redirect,
		referrer: options.referrer,
		referrerPolicy: options.referrerPolicy,
		duplex: options.duplex
	};
}
const RequestPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/Request",
	extends: [ReadableStreamPlugin, HeadersPlugin],
	skipPlainObjects: true,
	test(value) {
		if (typeof Request === "undefined") return false;
		return value instanceof Request;
	},
	parse: {
		async async(value, ctx) {
			return {
				url: await ctx.parse(value.url),
				options: await ctx.parse(createRequestOptions(value, hasRequestBody(value) ? await value.clone().arrayBuffer() : null))
			};
		},
		stream(value, ctx) {
			return {
				url: ctx.parse(value.url),
				options: ctx.parse(createStreamRequestOptions(value, hasRequestBody(value) ? createRequestBodyStream(value) : null))
			};
		}
	},
	serialize(node, ctx) {
		return "new Request(" + ctx.serialize(node.url) + "," + ctx.serialize(node.options) + ")";
	},
	validate: {
		url: seroval_validator.string,
		options: isRequestOptions
	},
	deserialize(node, ctx) {
		return new Request(ctx.deserialize(node.url), copyRequestOptions(ctx.deserialize(node.options)));
	},
	binary: {
		serialize(value) {
			const body = value.body && !value.bodyUsed ? value.clone().body : null;
			const options = createRequestOptions(value, body);
			if (body) options.duplex = "half";
			return {
				url: value.url,
				options
			};
		},
		validate: {
			url: seroval_validator.string,
			options: isRequestOptions
		},
		deserialize(data) {
			claim(data);
			return new Request(data.url, copyRequestOptions(data.options));
		}
	}
});
//#endregion
//#region web/response.ts
function createResponseOptions(current) {
	return {
		headers: current.headers,
		status: current.status,
		statusText: current.statusText
	};
}
const isResponseOptions = /* @__PURE__ */ seroval_validator.object({
	headers: isOptionalHeaders,
	status: /* @__PURE__ */ seroval_validator.optional(seroval_validator.number),
	statusText: /* @__PURE__ */ seroval_validator.optional(seroval_validator.string)
});
function copyResponseOptions(options) {
	return {
		headers: claim(options.headers, "seroval-plugins/web/Response", "headers"),
		status: options.status,
		statusText: options.statusText
	};
}
const ResponsePlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/Response",
	extends: [ReadableStreamPlugin, HeadersPlugin],
	skipPlainObjects: true,
	test(value) {
		if (typeof Response === "undefined") return false;
		return value instanceof Response;
	},
	parse: {
		async async(value, ctx) {
			return {
				body: await ctx.parse(value.body && !value.bodyUsed ? await value.clone().arrayBuffer() : null),
				options: await ctx.parse(createResponseOptions(value))
			};
		},
		stream(value, ctx) {
			return {
				body: ctx.parse(value.body && !value.bodyUsed ? value.clone().body : null),
				options: ctx.parse(createResponseOptions(value))
			};
		}
	},
	serialize(node, ctx) {
		return "new Response(" + ctx.serialize(node.body) + "," + ctx.serialize(node.options) + ")";
	},
	validate: {
		body: isBody,
		options: isResponseOptions
	},
	deserialize(node, ctx) {
		return new Response(claim(ctx.deserialize(node.body), "seroval-plugins/web/Response", "body"), copyResponseOptions(ctx.deserialize(node.options)));
	},
	binary: {
		serialize(value) {
			return {
				body: value.body && !value.bodyUsed ? value.clone().body : null,
				options: createResponseOptions(value)
			};
		},
		validate: {
			body: isBody,
			options: isResponseOptions
		},
		deserialize(data) {
			return new Response(claim(claim(data).body), copyResponseOptions(data.options));
		}
	}
});
//#endregion
//#region web/url.ts
const URLPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/URL",
	skipPlainObjects: true,
	test(value) {
		if (typeof URL === "undefined") return false;
		return value instanceof URL;
	},
	parse: {
		sync(value, ctx) {
			return { value: ctx.parse(value.href) };
		},
		async async(value, ctx) {
			return { value: await ctx.parse(value.href) };
		},
		stream(value, ctx) {
			return { value: ctx.parse(value.href) };
		}
	},
	serialize(node, ctx) {
		return "new URL(" + ctx.serialize(node.value) + ")";
	},
	validate: { value: seroval_validator.string },
	deserialize(node, ctx) {
		return new URL(ctx.deserialize(node.value));
	},
	binary: {
		serialize(value) {
			return { value: value.href };
		},
		validate: { value: seroval_validator.string },
		deserialize(data) {
			return new URL(data.value);
		}
	}
});
//#endregion
//#region web/url-search-params.ts
const URLSearchParamsPlugin = /* @__PURE__ */ (0, seroval_shared.createPlugin)({
	tag: "seroval-plugins/web/URLSearchParams",
	skipPlainObjects: true,
	test(value) {
		if (typeof URLSearchParams === "undefined") return false;
		return value instanceof URLSearchParams;
	},
	parse: {
		sync(value, ctx) {
			return { value: ctx.parse(value.toString()) };
		},
		async async(value, ctx) {
			return { value: await ctx.parse(value.toString()) };
		},
		stream(value, ctx) {
			return { value: ctx.parse(value.toString()) };
		}
	},
	serialize(node, ctx) {
		return "new URLSearchParams(" + ctx.serialize(node.value) + ")";
	},
	validate: { value: seroval_validator.string },
	deserialize(node, ctx) {
		return new URLSearchParams(ctx.deserialize(node.value));
	},
	binary: {
		serialize(value) {
			return { value: value.toString() };
		},
		validate: { value: seroval_validator.string },
		deserialize(data) {
			return new URLSearchParams(data.value);
		}
	}
});
//#endregion
//#region web/index.ts
var web_exports = /* @__PURE__ */ __exportAll({
	AbortSignalPlugin: () => AbortSignalPlugin,
	BlobPlugin: () => BlobPlugin,
	CustomEventPlugin: () => CustomEventPlugin,
	DOMExceptionPlugin: () => DOMExceptionPlugin,
	EventPlugin: () => EventPlugin,
	FilePlugin: () => FilePlugin,
	FormDataPlugin: () => FormDataPlugin,
	HeadersPlugin: () => HeadersPlugin,
	ImageDataPlugin: () => ImageDataPlugin,
	ReadableStreamPlugin: () => ReadableStreamPlugin,
	RequestPlugin: () => RequestPlugin,
	ResponsePlugin: () => ResponsePlugin,
	URLPlugin: () => URLPlugin,
	URLSearchParamsPlugin: () => URLSearchParamsPlugin
});
//#endregion
Object.defineProperty(exports, "AbortSignalPlugin", {
	enumerable: true,
	get: function() {
		return AbortSignalPlugin;
	}
});
Object.defineProperty(exports, "BlobPlugin", {
	enumerable: true,
	get: function() {
		return BlobPlugin;
	}
});
Object.defineProperty(exports, "CustomEventPlugin", {
	enumerable: true,
	get: function() {
		return CustomEventPlugin;
	}
});
Object.defineProperty(exports, "DOMExceptionPlugin", {
	enumerable: true,
	get: function() {
		return DOMExceptionPlugin;
	}
});
Object.defineProperty(exports, "EventPlugin", {
	enumerable: true,
	get: function() {
		return EventPlugin;
	}
});
Object.defineProperty(exports, "FilePlugin", {
	enumerable: true,
	get: function() {
		return FilePlugin;
	}
});
Object.defineProperty(exports, "FormDataPlugin", {
	enumerable: true,
	get: function() {
		return FormDataPlugin;
	}
});
Object.defineProperty(exports, "HeadersPlugin", {
	enumerable: true,
	get: function() {
		return HeadersPlugin;
	}
});
Object.defineProperty(exports, "ImageDataPlugin", {
	enumerable: true,
	get: function() {
		return ImageDataPlugin;
	}
});
Object.defineProperty(exports, "ReadableStreamPlugin", {
	enumerable: true,
	get: function() {
		return ReadableStreamPlugin;
	}
});
Object.defineProperty(exports, "RequestPlugin", {
	enumerable: true,
	get: function() {
		return RequestPlugin;
	}
});
Object.defineProperty(exports, "ResponsePlugin", {
	enumerable: true,
	get: function() {
		return ResponsePlugin;
	}
});
Object.defineProperty(exports, "URLPlugin", {
	enumerable: true,
	get: function() {
		return URLPlugin;
	}
});
Object.defineProperty(exports, "URLSearchParamsPlugin", {
	enumerable: true,
	get: function() {
		return URLSearchParamsPlugin;
	}
});
Object.defineProperty(exports, "web_exports", {
	enumerable: true,
	get: function() {
		return web_exports;
	}
});
