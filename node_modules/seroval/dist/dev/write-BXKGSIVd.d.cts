import { D as SerovalNode, E as BaseParserContextOptions, T as AsyncParserContextOptions, f as StreamParserContextOptions, g as CrossContextOptions, m as SyncParserContextOptions, r as PluginAccessOptions } from "./plugin-MJpUJ3SQ.cjs";
import { n as SerovalJSON } from "./read-CfRY7vIl.cjs";
//#region src/core/cross/write.d.ts
interface CrossAssignmentOptions {
  /**
   * Only assign `$R[n]` for values that the output reads more than once,
   * such as shared references and cycles. The output is shorter, but later
   * scripts cannot read the other values from `$R`. Only use it when no
   * later output that shares the same references refers back to this one.
   */
  assignSharedRefsOnly?: boolean;
}
interface CrossSerializeOptions extends SyncParserContextOptions, CrossContextOptions, CrossAssignmentOptions {}
/**
 * Cross-reference variant of {@link serialize}. The output references a shared
 * `$R` reference table on the target realm instead of being fully
 * self-contained, so several payloads that share a `refs` map (and optionally a
 * `scopeId`) can point at the same instances after evaluation - the basis for
 * streaming a value across a network boundary in multiple chunks.
 *
 * Synchronous: use {@link crossSerializeAsync} for values containing Promises,
 * or {@link crossSerializeStream} to emit chunks as they resolve.
 */
declare function crossSerialize<T>(source: T, options?: CrossSerializeOptions): string;
interface CrossSerializeAsyncOptions extends AsyncParserContextOptions, CrossContextOptions, CrossAssignmentOptions {}
/**
 * Asynchronous variant of {@link crossSerialize}: awaits every reachable
 * `Promise` before producing the cross-referenced string.
 */
declare function crossSerializeAsync<T>(source: T, options?: CrossSerializeAsyncOptions): Promise<string>;
type ToCrossJSONOptions = SyncParserContextOptions;
/**
 * Cross-reference variant of {@link toJSON}. Produces a single
 * {@link SerovalNode} tree (not wrapped with feature/marked metadata) meant to
 * be rebuilt with {@link fromCrossJSON} using a shared `refs` map.
 *
 * Synchronous: use {@link toCrossJSONAsync} for Promises, or
 * {@link toCrossJSONStream} to emit nodes as they resolve.
 */
declare function toCrossJSON<T>(source: T, options?: ToCrossJSONOptions): SerovalNode;
type ToCrossJSONAsyncOptions = AsyncParserContextOptions;
/**
 * Asynchronous variant of {@link toCrossJSON}: awaits every reachable `Promise`
 * before producing the node tree.
 */
declare function toCrossJSONAsync<T>(source: T, options?: ToCrossJSONAsyncOptions): Promise<SerovalNode>;
interface CrossSerializeStreamOptions extends Omit<StreamParserContextOptions, 'onParse'>, CrossContextOptions {
  /**
   * Called for each serialized chunk. `initial` is `true` for the first chunk
   * (the synchronous part of the value) and `false` for chunks emitted later as
   * Promises and streams resolve. Returning a promise defers the next
   * record, and the acceptance of the live stream event behind this one,
   * until the promise settles.
   */
  onSerialize: (data: string, initial: boolean) => void | PromiseLike<void>;
}
/**
 * Streaming variant of {@link crossSerialize}. Emits the synchronous portion of
 * the value immediately through `onSerialize`, then one further chunk each time
 * a reachable `Promise` or `ReadableStream` produces a value, calling `onDone`
 * when everything has settled.
 *
 * @returns A function that aborts the stream and releases its resources.
 */
declare function crossSerializeStream<T>(source: T, options: CrossSerializeStreamOptions): (reason?: unknown) => void;
type ToCrossJSONStreamOptions = StreamParserContextOptions;
/**
 * Streaming variant of {@link toCrossJSON}. Delivers {@link SerovalNode} chunks
 * through `onParse` - the synchronous part first, then one per resolving
 * `Promise` / `ReadableStream` - and calls `onDone` when the value has fully
 * settled.
 *
 * @returns A function that aborts the stream and releases its resources.
 */
declare function toCrossJSONStream<T>(source: T, options: ToCrossJSONStreamOptions): (reason?: unknown) => void;
//#endregion
//#region src/core/keys.d.ts
/**
 * Returns the JavaScript snippet that initializes the shared cross-reference
 * table (`self.$R`) which {@link crossSerialize} and {@link crossSerializeStream}
 * output depends on. Emit it once on the target realm before evaluating any
 * cross-serialized chunk.
 *
 * @param id When given, scopes the table to that id (`scopeId`); otherwise a
 * single global table is used. The id is escaped before being embedded.
 */
declare function getCrossReferenceHeader(id?: string): string;
//#endregion
//#region src/core/Serializer.d.ts
/** Options for the incremental {@link Serializer}. */
interface SerializerOptions extends PluginAccessOptions {
  /** Expression the emitted chunks assign onto on the target realm, e.g. `self.$R`. */
  globalIdentifier: string;
  /** Scopes the shared cross-reference table; see {@link getCrossReferenceHeader}. */
  scopeId?: string;
  /** Feature flags to disable; see {@link Feature}. */
  disabledFeatures?: number;
  /** Encodes typed arrays and DataViews compactly; see the compact views docs. */
  compactArrayBufferViews?: boolean;
  /** Maximum nesting depth before serialization throws. */
  depthLimit?: number;
  /** Called with each serialized chunk. */
  onData: (result: string) => void;
  /** Called when serializing a value fails. */
  onError: (error: unknown) => void;
  /** Called after {@link Serializer.flush} once all pending values have settled. */
  onDone?: () => void;
}
/**
 * A stateful, incremental cross-serializer. Feed it values one at a time with
 * {@link Serializer.write} or {@link Serializer.push}; each produces cross-
 * referenced chunks through `onData` that assign onto the `globalIdentifier`
 * object on the target realm. Call {@link Serializer.flush} once every value
 * has been written, or {@link Serializer.close} to abort. It shares one `refs`
 * map across all writes, so values repeated between them are emitted once.
 */
declare class Serializer {
  private alive;
  private flushed;
  private done;
  private pending;
  private cleanups;
  private readonly refs;
  private plugins?;
  private options;
  constructor(options: SerializerOptions);
  keys: Set<string>;
  /**
   * Serializes `value` and assigns the result to `globalIdentifier[key]` on the
   * target realm, streaming chunks through `onData` as async parts resolve.
   */
  write(key: string, value: unknown): void;
  private finishWrite;
  ids: number;
  private getNextID;
  /**
   * Like {@link Serializer.write} but generates a fresh key for the value.
   * @returns The generated key the value was assigned to.
   */
  push(value: unknown): string;
  /**
   * Signals that no more values will be written. Once every pending async value
   * has settled, `onDone` is called. Writes after this are ignored.
   */
  flush(): void;
  /**
   * Aborts serialization immediately, cancelling any pending async values and
   * releasing their resources, then calls `onDone`.
   */
  close(): void;
  private finish;
}
//#endregion
//#region src/core/tree/write.d.ts
/**
 * Options for `serialize`. The same as the parser options, without `refs`:
 * the output is self-contained, so there is nothing to share between calls.
 */
type SerializeOptions = Omit<BaseParserContextOptions, 'refs'>;
/** Options for `serializeAsync`. */
type SerializeAsyncOptions = Omit<BaseParserContextOptions, 'refs'>;
/** Options for `toJSON`. */
type ToJSONOptions = SerializeOptions;
/** Options for `toJSONAsync`. */
type ToJSONAsyncOptions = SerializeAsyncOptions;
/**
 * Serializes a JavaScript value into a self-contained JavaScript expression
 * string. Turn it back into a value with {@link deserialize} (or by evaluating
 * it in a `<script>`). Preserves cyclic and repeated references and supports
 * many built-in types (`Date`, `RegExp`, `Map`, `Set`, typed arrays, `Error`,
 * boxed primitives, and more).
 *
 * This is the synchronous variant: asynchronous values such as `Promise` or
 * `ReadableStream` are not supported - use {@link serializeAsync} for those.
 *
 * @param source The value to serialize.
 * @param options Plugins and disabled feature flags.
 * @returns A JavaScript expression string.
 */
declare function serialize<T>(source: T, options?: SerializeOptions): string;
/**
 * Asynchronous variant of {@link serialize}. Awaits every `Promise` and drains
 * every `ReadableStream` / async iterable reachable from `source`, inlining the
 * resolved values, before producing the final JavaScript expression string.
 *
 * @param source The value to serialize.
 * @param options Plugins and disabled feature flags.
 * @returns A promise for a JavaScript expression string.
 */
declare function serializeAsync<T>(source: T, options?: SerializeAsyncOptions): Promise<string>;
/**
 * Serializes a value into a plain, JSON-serializable tree ({@link SerovalJSON})
 * rather than a JavaScript string. Send the tree with `JSON.stringify`, then
 * rebuild the value with {@link fromJSON} - a pipeline that never evaluates
 * code and is therefore safe across an untrusted boundary.
 *
 * Synchronous: use {@link toJSONAsync} for values containing Promises.
 */
declare function toJSON<T>(source: T, options?: ToJSONOptions): SerovalJSON;
/**
 * Asynchronous variant of {@link toJSON}. Awaits every reachable `Promise`
 * before producing the {@link SerovalJSON} tree.
 */
declare function toJSONAsync<T>(source: T, options?: ToJSONAsyncOptions): Promise<SerovalJSON>;
/**
 * Compiles a {@link SerovalJSON} tree into a JavaScript expression string - the
 * same output {@link serialize} produces - which can then be evaluated with
 * {@link deserialize}.
 *
 * The compiler assumes the tree was produced by this library's parser: it
 * interpolates the tree's already-escaped string fields verbatim and does not
 * re-escape them. Only pass trees you produced yourself, never an untrusted
 * tree - for that, rebuild the value with {@link fromJSON} instead.
 */
declare function compileJSON(source: SerovalJSON, options?: PluginAccessOptions): string;
//#endregion
export { toCrossJSONAsync as C, toCrossJSON as S, ToCrossJSONOptions as _, compileJSON as a, crossSerializeAsync as b, toJSON as c, getCrossReferenceHeader as d, CrossAssignmentOptions as f, ToCrossJSONAsyncOptions as g, CrossSerializeStreamOptions as h, ToJSONOptions as i, toJSONAsync as l, CrossSerializeOptions as m, SerializeOptions as n, serialize as o, CrossSerializeAsyncOptions as p, ToJSONAsyncOptions as r, serializeAsync as s, SerializeAsyncOptions as t, Serializer as u, ToCrossJSONStreamOptions as v, toCrossJSONStream as w, crossSerializeStream as x, crossSerialize as y };