import { D as SerovalNode } from "./plugin-MJpUJ3SQ.cjs";
//#region src/core/sequence.d.ts
/**
 * An internal class rather than a tagged POJO: identity is checked with
 * `instanceof`, which untrusted input cannot forge. The class is exported
 * because bundlers cannot drop an unexported top-level class.
 * The eval-based `deserialize` path still rebuilds a `{__SEROVAL_SEQUENCE__…}`
 * POJO from embedded source - it has no access to this class - so a value read
 * back through `deserialize` is not an instance and, by design, is not treated
 * as a genuine Sequence on re-serialization.
 */
declare class Sequence {
  v: unknown[];
  t: number;
  d: number;
  constructor(values: unknown[], throwAt: number, doneAt: number);
}
//#endregion
//#region src/core/compat.d.ts
/**
 * Flags for runtime features the deserializing target is assumed to support.
 * Every flag is enabled by default; pass a bitwise-OR of the ones to switch off
 * as `disabledFeatures` so the output avoids syntax or globals the target lacks
 * (for example disable {@link Feature.Temporal} for a runtime without the
 * Temporal API). A value that requires a disabled feature throws instead of
 * being serialized.
 *
 * Stays a runtime `enum` so the published declaration is unchanged for
 * consumers. Its values must match the internal bits (checked by
 * test/feature.test.ts).
 */
declare enum Feature {
  /** `AggregateError`. */
  AggregateError = 1,
  /**
   * @deprecated Has no effect. Output follows the syntax of the build seroval
   * runs in: arrow functions, or `function` expressions in an ES5 build.
   */
  ArrowFunction = 2,
  /** Preserving `Error.prototype.stack`. */
  ErrorPrototypeStack = 4,
  /** `Object.assign`, used to rebuild objects with special keys. */
  ObjectAssign = 8,
  /** `BigInt64Array` / `BigUint64Array`. */
  BigIntTypedArray = 16,
  /** `RegExp`. */
  RegExp = 32,
  /** The `Temporal` API. */
  Temporal = 64
}
//#endregion
//#region src/core/error-catalog.d.ts
type SerovalErrorStep = 'parse' | 'serialize' | 'deserialize';
type LiveStreamErrorReason = 'consumed' | 'pending' | 'reading' | 'closed';
/** The docs page that explains a code is `<DOCS_ERRORS_URL>/<code>`. */
declare const DOCS_ERRORS_URL = "https://seroval.pages.dev/docs/errors";
/**
 * Every code with the name of its class or throw site. Throw sites use the
 * code literal instead, so bundlers can drop the codes a bundle never throws.
 */
declare const ERROR_CODES: {
  readonly UnsupportedType: 'SRV001';
  readonly UnsupportedNode: 'SRV002';
  readonly MissingPlugin: 'SRV003';
  readonly MissingInstance: 'SRV004';
  readonly MissingReference: 'SRV005';
  readonly MissingReferenceForId: 'SRV006';
  readonly UnknownTypedArray: 'SRV007';
  readonly MalformedNode: 'SRV008';
  readonly ConflictedNodeId: 'SRV009';
  readonly DepthLimit: 'SRV010';
  readonly Aborted: 'SRV011';
  readonly LiveStream: 'SRV012';
  readonly PluginValidation: 'SRV013';
  readonly ParseFailure: 'SRV014';
  readonly SerializeFailure: 'SRV015';
  readonly DeserializeFailure: 'SRV016';
  readonly StreamConsumed: 'SRV017';
  readonly StreamOutputUnavailable: 'SRV018';
  readonly InvalidMaxBase64Length: 'SRV019';
  readonly Base64LengthLimit: 'SRV020';
  readonly MalformedBinarySource: 'SRV021';
  readonly MalformedBinaryType: 'SRV022';
  readonly UnknownBinaryType: 'SRV023';
  readonly UnexpectedBinaryType: 'SRV024';
  readonly MissingBinaryRef: 'SRV025';
  readonly InvalidBinaryLimit: 'SRV026';
  readonly ArrayBufferLengthLimit: 'SRV027';
  readonly ArrayLengthLimit: 'SRV028';
};
type ErrorName = keyof typeof ERROR_CODES;
type ErrorCode = (typeof ERROR_CODES)[ErrorName];
/** The details of each code. Throw sites and messages agree on these keys. */
interface CatalogDetails {
  SRV001: {
    value: unknown;
  };
  SRV002: {
    nodeType: number;
    nodeId?: number;
    detail?: string;
  };
  SRV003: {
    tag: string;
  };
  SRV004: {
    tag: string;
  };
  SRV005: {
    value: unknown;
  };
  SRV006: {
    id: string;
  };
  SRV007: {
    name?: string;
  };
  SRV008: {
    nodeType?: number;
    nodeId?: number;
    detail?: string;
  };
  SRV009: {
    nodeId: number;
  };
  SRV010: {
    limit: number;
  };
  SRV011: Record<never, never>;
  SRV012: {
    reason: LiveStreamErrorReason;
  };
  SRV013: {
    tag: string;
    field: string;
  };
  SRV014: {
    cause: unknown;
  };
  SRV015: {
    cause: unknown;
  };
  SRV016: {
    cause: unknown;
  };
  SRV017: Record<never, never>;
  SRV018: Record<never, never>;
  SRV019: {
    value: unknown;
  };
  SRV020: {
    limit: number;
  };
  SRV021: Record<never, never>;
  SRV022: {
    binaryType: number;
  };
  SRV023: {
    binaryType: number;
  };
  SRV024: {
    from: number;
    expected: number;
    received: number;
  };
  SRV025: {
    ref: number;
  };
  SRV026: {
    option: string;
    value: unknown;
  };
  SRV027: {
    limit: number;
  };
  SRV028: {
    limit: number;
  };
}
interface CatalogEntry<C extends ErrorCode = ErrorCode> {
  code: C;
  /**
   * The class that throws the code, or the standard class (such as
   * `RangeError`) for errors caused by how the API is called.
   */
  name: string;
  /** One line for the docs page. */
  title: string;
  /** The development message. It is not part of production builds. */
  message(details: CatalogDetails[C]): string;
}
/**
 * Type-only shape of the base class. errors-base implements it in
 * `core/errors.ts`.
 */
interface SerovalErrorShape {
  readonly name: string;
  readonly code: ErrorCode;
  readonly step?: SerovalErrorStep;
  readonly path?: (string | number)[];
  readonly nodeType?: number;
  readonly nodeId?: number;
  readonly tag?: string;
  readonly limit?: number;
  readonly detail?: string;
  readonly value?: unknown;
  readonly field?: string;
  readonly reason?: LiveStreamErrorReason;
  readonly cause?: unknown;
}
/** The entry of a code. It is `undefined` in production builds. */
declare function getCatalogEntry<C extends ErrorCode>(code: C): CatalogEntry<C> | undefined;
/** The development message of a code. It is empty in production builds. */
declare function getDevMessage<C extends ErrorCode>(code: C, details: CatalogDetails[C]): string;
/** The production message: the code, the step and the docs link, no values. */
declare function getProdMessage(code: ErrorCode, step?: SerovalErrorStep): string;
//#endregion
//#region src/core/errors.d.ts
interface ErrorFields {
  path?: (string | number)[];
  nodeType?: number;
  nodeId?: number;
  tag?: string;
  limit?: number;
  detail?: string;
}
interface ErrorInit extends ErrorFields {
  code: ErrorCode;
  step?: SerovalErrorStep;
  details: unknown;
  message?: string;
}
declare class SerovalError extends Error {
  cause: unknown;
  code: ErrorCode;
  step?: SerovalErrorStep;
  path?: (string | number)[];
  nodeType?: number;
  nodeId?: number;
  tag?: string;
  limit?: number;
  detail?: string;
  /**
   * `type` is the step that failed (`parsing`, `serialization` or
   * `deserialization`) and `cause` is the error it wraps. A wrapper takes the
   * code of a wrapped seroval error. Subclasses pass `init` instead.
   */
  constructor(type: string, cause: unknown, init?: ErrorInit);
}
declare class SerovalParserError extends SerovalError {
  constructor(cause: unknown);
}
declare class SerovalSerializationError extends SerovalError {
  constructor(cause: unknown);
}
declare class SerovalDeserializationError extends SerovalError {
  constructor(cause: unknown);
}
declare class SerovalUnsupportedTypeError extends SerovalError {
  value: unknown;
  constructor(value: unknown);
}
declare class SerovalUnsupportedNodeError extends SerovalError {
  constructor(node: SerovalNode, detail?: string);
}
declare class SerovalMissingPluginError extends SerovalError {
  constructor(tag: string);
}
declare class SerovalPluginValidationError extends SerovalError {
  field: string;
  constructor(tag: string, field: string);
}
declare class SerovalMissingInstanceError extends SerovalError {
  constructor(tag: string);
}
/**
 * @deprecated Not thrown by seroval. A missing `createReference` key throws
 * {@link SerovalMissingReferenceForIdError} instead.
 */
declare class SerovalMissingReferenceError extends SerovalError {
  value: unknown;
  constructor(value: unknown);
}
declare class SerovalMissingReferenceForIdError extends SerovalError {
  constructor(id: string);
}
declare class SerovalUnknownTypedArrayError extends SerovalError {
  /**
   * `name` is optional. The parsers find the type by `instanceof` and do not
   * read a name from the value, so they leave it out.
   */
  constructor(name?: string);
}
declare class SerovalMalformedNodeError extends SerovalError {
  /**
   * `node` is what the throw site has at hand. It can be a part of a node, such
   * as a key, so `nodeType` and `nodeId` are set only when it is a node.
   */
  constructor(node: unknown, detail?: string);
}
declare class SerovalConflictedNodeIdError extends SerovalError {
  constructor(node: SerovalNode);
}
declare class SerovalDepthLimitError extends SerovalError {
  constructor(limit: number);
}
declare class SerovalAbortedError extends SerovalError {
  constructor();
}
declare class SerovalLiveStreamError extends SerovalError {
  reason: LiveStreamErrorReason;
  constructor(reason: LiveStreamErrorReason);
}
declare class SerovalStreamConsumedError extends SerovalError {
  constructor();
}
declare class SerovalStreamOutputError extends SerovalError {
  constructor();
}
declare class SerovalBase64LimitError extends SerovalError {
  constructor(limit: number);
}
declare class SerovalMalformedBinarySourceError extends SerovalError {
  constructor();
}
declare class SerovalMalformedBinaryTypeError extends SerovalError {
  constructor(binaryType: number);
}
declare class SerovalUnknownBinaryTypeError extends SerovalError {
  constructor(binaryType: number);
}
declare class SerovalUnexpectedBinaryTypeError extends SerovalError {
  constructor(from: number, expected: number, received: number);
}
declare class SerovalMissingBinaryRefError extends SerovalError {
  constructor(ref: number);
}
declare class SerovalArrayBufferLimitError extends SerovalError {
  constructor(limit: number);
}
declare class SerovalArrayLengthLimitError extends SerovalError {
  constructor(limit: number);
}
//#endregion
//#region src/core/opaque-reference.d.ts
/**
 * Hides a value from the serializer. When an `OpaqueReference` is encountered,
 * its `value` is never serialized; the `replacement` is serialized in its place
 * (or `undefined` if none is given). Use it to keep a non-serializable or
 * sensitive value out of the output while still producing a valid result.
 *
 * @typeParam V The hidden value's type.
 * @typeParam R The replacement's type.
 */
declare class OpaqueReference<V, R = undefined> {
  /** The value that is hidden from serialization. */
  readonly value: V;
  /** The value serialized in place of {@link value}; defaults to `undefined`. */
  readonly replacement?: R | undefined;
  constructor(
  /** The value that is hidden from serialization. */
  value: V,
  /** The value serialized in place of {@link value}; defaults to `undefined`. */
  replacement?: R | undefined);
}
//#endregion
//#region src/core/reference.d.ts
/**
 * Registers a value under a stable string `id` so it can be serialized by
 * reference instead of by value. Values that cannot be serialized structurally
 * - functions, class instances, symbols - become serializable this way, as
 * long as the same `id` is registered on both the serializing and
 * deserializing realms (an isomorphic reference).
 *
 * Call this once at module scope on each realm; it returns `value` unchanged so
 * it can wrap a declaration.
 *
 * @param id A stable identifier, unique within the reference registry.
 * @param value The value to register.
 * @returns The same `value`.
 */
declare function createReference<T>(id: string, value: T): T;
//#endregion
export { CatalogDetails as A, getDevMessage as B, SerovalStreamConsumedError as C, SerovalUnknownTypedArrayError as D, SerovalUnknownBinaryTypeError as E, ErrorName as F, Feature as H, LiveStreamErrorReason as I, SerovalErrorShape as L, DOCS_ERRORS_URL as M, ERROR_CODES as N, SerovalUnsupportedNodeError as O, ErrorCode as P, SerovalErrorStep as R, SerovalSerializationError as S, SerovalUnexpectedBinaryTypeError as T, Sequence as U, getProdMessage as V, SerovalMissingPluginError as _, SerovalArrayLengthLimitError as a, SerovalParserError as b, SerovalDepthLimitError as c, SerovalLiveStreamError as d, SerovalMalformedBinarySourceError as f, SerovalMissingInstanceError as g, SerovalMissingBinaryRefError as h, SerovalArrayBufferLimitError as i, CatalogEntry as j, SerovalUnsupportedTypeError as k, SerovalDeserializationError as l, SerovalMalformedNodeError as m, OpaqueReference as n, SerovalBase64LimitError as o, SerovalMalformedBinaryTypeError as p, SerovalAbortedError as r, SerovalConflictedNodeIdError as s, createReference as t, SerovalError as u, SerovalMissingReferenceError as v, SerovalStreamOutputError as w, SerovalPluginValidationError as x, SerovalMissingReferenceForIdError as y, getCatalogEntry as z };