import { O as SerializerContextOptions, o as PluginWithBinaryMode } from "./plugin-MJpUJ3SQ.cjs";
//#region src/core/constructors.d.ts
type SpecialPromise = Promise<unknown> & {
  s?: 1 | 2;
  v?: unknown;
};
interface PromiseConstructorResolver {
  p: SpecialPromise;
  s: (value: unknown) => void;
  f: (value: unknown) => void;
}
//#endregion
//#region src/binary/nodes.d.ts
declare const enum SerovalBinaryType {
  Preamble = 0,
  Root = 1,
  Constant = 2,
  Number = 3,
  String = 4,
  BigInt = 5,
  WKSymbol = 6,
  ObjectAssign = 7,
  ArrayAssign = 8,
  ObjectFlag = 9,
  Array = 10,
  Stream = 11,
  StreamNext = 12,
  StreamThrow = 13,
  StreamReturn = 14,
  Sequence = 15,
  SequencePush = 16,
  Plugin = 17,
  Object = 18,
  NullConstructor = 19,
  Date = 20,
  Error = 21,
  Boxed = 22,
  ArrayBuffer = 23,
  TypedArray = 24,
  BigIntTypedArray = 25,
  DataView = 26,
  Map = 27,
  MapSet = 28,
  Set = 29,
  SetAdd = 30,
  Promise = 31,
  PromiseSuccess = 32,
  PromiseFailure = 33,
  RegExp = 34,
  AggregateError = 35,
  Iterator = 36,
  AsyncIterator = 37,
  Pending = 38,
  Temporal = 39,
  Reference = 40
}
//#endregion
//#region src/binary/deserializer.d.ts
interface PendingState {
  count: number;
  declared: boolean;
  inflight: number;
  settled: boolean;
  received: number;
  tail: Promise<void> | undefined;
  length: number;
  resolver: PromiseConstructorResolver | undefined;
}
interface ReferenceMap {
  values: Map<number, unknown>;
  deferred: Map<number, Promise<unknown>>;
  types: Map<number, SerovalBinaryType>;
  promiseResolvers: Map<number, PromiseConstructorResolver>;
  pendingResolvers: Map<number, PendingState>;
  unsettled: number;
  children: Map<number, number[]>;
  complete: Set<number>;
  closed: Set<number>;
}
export declare function createReferenceMap(): ReferenceMap;
interface DeserializerContextOptions {
  read(): Promise<Uint8Array | undefined>;
  onError(error: unknown): void;
  refs?: ReferenceMap;
  plugins?: PluginWithBinaryMode<any, any, any>[];
  disabledFeatures?: number;
  features?: number;
  /** Largest `ArrayBuffer`, in bytes, that the payload may hold. */
  maxArrayBufferLength?: number;
  /** Largest array length that the payload may hold. */
  maxArrayLength?: number;
  /**
   * Stops decoding when aborted. The root value, if it is not decoded yet, and
   * every unsettled promise and open stream are rejected with the reason.
   */
  signal?: AbortSignal;
}
/** The result of {@link deserializeStart}. */
interface DeserializeResult<T> {
  value: T;
  /** Promises and streams in the value that have not settled or ended yet. */
  readonly pending: number;
}
interface DeserializerContext {
  read(): Promise<Uint8Array | undefined>;
  onError(error: unknown): void;
  refs: ReferenceMap;
  plugins?: PluginWithBinaryMode<any, any, any>[];
  maxArrayBufferLength: number;
  maxArrayLength: number;
  signal: AbortSignal | undefined;
  root: {
    resolver: PromiseConstructorResolver;
    found: boolean;
    read: boolean;
  };
  done: boolean;
  buffer: Uint8Array;
  view: DataView;
  offset: number;
  littleEndian: boolean;
  chunks: Uint8Array[];
  chunkSize: number;
  features: number;
  containers: number[];
  openPromises: Set<number>;
  openStreams: Set<number>;
  settlingPromises: Set<number>;
  endingStreams: Set<number>;
  streamTails: Map<number, Promise<void>>;
  aborted: boolean;
  subtreeWaits: Map<number, Promise<void>>;
  regexpPropertyEscapes: number;
  arrayHoles: number;
}
//#endregion
//#region src/binary/index.d.ts
export type SerializeOptions = SerializerContextOptions;
/**
 * Serializes a value into the binary format, emitting `Uint8Array` chunks
 * through `onSerialize` as they are produced and calling `onDone` once every
 * value - including async ones like `Promise` and `ReadableStream` - has
 * settled. The binary format is a compact, streamable alternative to the string
 * output of the tree API and is decoded with {@link deserialize}.
 *
 * @returns A function that aborts serialization and releases its resources.
 */
export declare function serialize(value: unknown, options: SerializeOptions): () => void;
export type DeserializeOptions = DeserializerContextOptions;
/**
 * Decodes a binary payload produced by {@link serialize}, pulling chunks from
 * `read` (which resolves to `undefined` at end of stream) and building the
 * value without ever evaluating code. The returned promise resolves as soon as
 * the root value is available - which, for a streamed value, can be before its
 * nested Promises and streams have finished settling.
 *
 * @returns A promise for `{ value }`, the decoded value.
 */
export declare function deserialize<T>(options: DeserializeOptions): Promise<DeserializeResult<T>>;
export interface DeserializerOptions extends Omit<DeserializeOptions, 'read' | 'onError' | 'refs' | 'signal'> {
  /**
   * Receives an error that stopped a payload after `push` or `end` returned,
   * such as a plugin whose `deserialize` failed. The payload is aborted with
   * it. Errors while `push` or `end` runs are thrown instead.
   */
  onError?: (error: unknown) => void;
}
export interface DeserializerPayloadOptions {
  /**
   * Receives an error that stopped this payload after `push` or `end`
   * returned. Runs instead of the session's `onError`.
   */
  onError?: (error: unknown) => void;
}
/** One payload of a {@link Deserializer}, which takes its bytes as they arrive. */
export interface DeserializerPayload<T> {
  /**
   * Decodes every node that `chunk` completes. Throws when the bytes are
   * malformed, and aborts the payload with the error. Does nothing once the
   * payload is aborted.
   */
  push(chunk: Uint8Array): void;
  /**
   * Ends the payload. Throws when it is incomplete, and aborts the payload
   * with the error.
   */
  end(): void;
  /**
   * Rejects the root value if it is not decoded yet, and every promise and
   * stream of the payload that has not settled or ended. Idempotent.
   */
  abort(reason: unknown): void;
  /**
   * Resolves as soon as the root value is decoded, as {@link deserialize}
   * does. Rejects when the payload is aborted first.
   */
  readonly result: Promise<DeserializeResult<T>>;
  /** Promises and streams of the payload that have not settled or ended yet. */
  readonly pending: number;
}
/** A session of payloads that share references, from {@link createDeserializer}. */
export interface Deserializer {
  /** Starts a payload. Throws a `SerovalAbortedError` once the session aborted. */
  open<T>(options?: DeserializerPayloadOptions): DeserializerPayload<T>;
  /**
   * Promises and streams that have not settled or ended yet, in the payloads
   * that have not ended or aborted.
   */
  readonly pending: number;
  /**
   * Aborts every payload that has not ended or aborted. Later calls to `open`
   * throw. Idempotent.
   */
  abort(reason: unknown): void;
}
/**
 * Creates a session that decodes many payloads from {@link serialize} with
 * one set of references, as `createCrossDeserializer` does for JSON. Each
 * payload takes its bytes through `push`, which decodes them before it
 * returns. A payload can refer to the values of payloads whose bytes were
 * pushed before, even while those are still open. Serialize the payloads
 * with one `refs` map, and push their bytes in the order they were produced.
 */
export declare function createDeserializer(options?: DeserializerOptions): Deserializer;
//#endregion
export type { DeserializeResult, DeserializerContext, ReferenceMap, SerializerContextOptions };