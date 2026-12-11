import { t as Validator } from "./validator-CxDhXc0k.cjs";
//#region src/core/live-stream.d.ts
type LiveStreamEvent<T> = {
  type: 'next';
  value: T;
} | {
  type: 'return';
  value: T;
} | {
  type: 'throw';
  error: unknown;
};
interface LiveStreamDelivery<T> {
  event: LiveStreamEvent<T>;
  /**
   * Release the event and resolve the producer operation that sent it.
   * Call it only after the serialized record for the event has been
   * accepted by its destination. Late or repeated calls are ignored.
   */
  accept(): void;
}
interface LiveStreamConsumer<T> {
  read(): Promise<LiveStreamDelivery<T>>;
  cancel(reason?: unknown): void;
}
interface LiveStreamProducer<T> {
  write(value: T): Promise<void>;
  close(value: T): Promise<void>;
  fail(error: unknown): Promise<void>;
}
/**
 * Receives events from `LiveStream.pump`. Each handler gets the event value
 * and the accept function for it, and returns `undefined` to keep going or
 * the error that stopped the sink. `error` runs if the stream is cancelled
 * while a read is pending.
 */
interface LiveStreamSink<T> {
  next(value: T, accept: () => void): unknown;
  throw(value: unknown, accept: () => void): unknown;
  return(value: T, accept: () => void): unknown;
  /** Runs once after the terminal event, or after a handler failed. */
  done?(): void;
  /** Runs if the stream is cancelled while a read is pending. */
  error?(reason: unknown): void;
}
interface LiveStreamOptions {
  onCancel?: (reason: unknown) => void;
}
declare const BRAND: unique symbol;
declare function isLiveStream<T>(value: unknown): value is LiveStream<T>;
/**
 * A single-consumer stream for incremental serialization. Unlike
 * `createStream`, it keeps no history: at most one event is held, and the
 * producer operation that sent it settles only when the consumer accepts it.
 *
 * An internal class rather than a tagged POJO: identity is checked with
 * `isLiveStream`, which untrusted input cannot forge. The class is exported
 * because bundlers cannot drop an unexported top-level class.
 */
declare class LiveStream<T> {
  private readonly [BRAND];
  private pending;
  private waiting;
  private consumed;
  private closed;
  private cancelled;
  private cancelReason;
  private options;
  constructor(options?: LiveStreamOptions);
  private deliver;
  /** @internal */
  push(event: LiveStreamEvent<T>): Promise<void>;
  private cancel;
  private read;
  consume(): LiveStreamConsumer<T>;
  /**
   * Consumes the stream through a replay-style listener, accepting each
   * event as soon as it has been delivered. Use `consume` or `pump` when
   * acceptance must wait for processing.
   */
  on(listener: StreamListener<T>): () => void;
  /**
   * Consumes the stream into a sink that controls acceptance. Returns the
   * cancel function.
   * @internal
   */
  pump(sink: LiveStreamSink<T>): (reason?: unknown) => void;
}
/**
 * Creates a live stream and the producer that writes to it.
 */
declare function createLiveStream<T>(options?: LiveStreamOptions): {
  stream: LiveStream<T>;
  producer: LiveStreamProducer<T>;
};
//#endregion
//#region src/core/stream.d.ts
/** The callbacks a {@link Stream} consumer registers through {@link Stream.on}. */
interface StreamListener<T> {
  /** Called for each value pushed onto the stream. */
  next(value: T): void;
  /** Called once when the stream ends with an error. */
  throw(value: unknown): void;
  /** Called once when the stream ends normally, with its final value. */
  return(value: T): void;
}
/**
 * An internal class rather than a tagged POJO: identity is checked with
 * `instanceof`, which untrusted input cannot forge. The class is exported
 * because bundlers cannot drop an unexported top-level class.
 *
 * The behavior is intentionally duplicated from `STREAM_CONSTRUCTOR`. That
 * constructor's source is embedded verbatim into the eval-based `deserialize`
 * output, which has no access to this class, so the two cannot be shared. A
 * stream read back through `deserialize` is therefore a plain POJO and, by
 * design, is not treated as a genuine Stream on re-serialization. Keep the two
 * implementations in sync.
 */
declare class Stream<T> {
  private buffer;
  private listeners;
  private alive;
  private success;
  private count;
  private live;
  constructor(live?: number);
  private flush;
  private replay;
  on(listener: StreamListener<T>): () => void;
  /**
   * Returns the events of a stream that has ended, without subscribing, so a
   * live receiver is not consumed. The last value is the `return` or `throw`
   * value. Returns `undefined` while the stream is open, or when a live
   * receiver was already consumed and has no events left.
   * @internal
   */
  endedEvents(): {
    values: unknown[];
    success: boolean;
  } | undefined;
  next(value: T): void;
  throw(value: unknown): void;
  return(value: T): void;
}
declare function isStream<T>(value: unknown): value is Stream<T> | LiveStream<T>;
/** Creates an empty {@link Stream} that can be driven manually. */
declare function createStream<T>(): Stream<T>;
//#endregion
//#region src/binary/serializer.d.ts
type Cleanup = () => void;
interface BinarySerializerPluginContext {
  /** Registers a function that runs once serialization ends or is aborted. */
  addCleanup(cleanup: Cleanup): void;
  /**
   * Turns an async iterable into a stream that the serializer can send. The
   * serializer stops pulling from the source and calls its `return` method
   * when serialization ends or is aborted.
   */
  streamSource<T>(source: AsyncIterable<T>): Stream<T>;
}
/**
 * Receives each serialized chunk. Returning a promise holds back the
 * acceptance of the live stream event behind the chunk until the promise
 * settles. Other chunks are not delayed.
 */
type BinarySerializeCallback = (bytes: Uint8Array) => void | PromiseLike<void>;
interface SerializerContextOptions {
  features?: number;
  disabledFeatures?: number;
  depthLimit?: number;
  /**
   * Sends only the bytes each typed array or `DataView` covers, instead of
   * its whole backing `ArrayBuffer`. Views of one buffer then get separate
   * buffers on the receiving side.
   */
  compactArrayBufferViews?: boolean;
  refs: Map<unknown, number>;
  plugins?: PluginWithBinaryMode<any, any, any>[];
  onSerialize: BinarySerializeCallback;
  onDone(): void;
  onError(error: unknown): void;
}
//#endregion
//#region src/core/constants.d.ts
declare const enum SerovalConstant {
  Null = 0,
  Undefined = 1,
  True = 2,
  False = 3,
  NegZero = 4,
  Inf = 5,
  NegInf = 6,
  Nan = 7
}
declare const enum SerovalNodeType {
  Number = 0,
  String = 1,
  Constant = 2,
  BigInt = 3,
  IndexedValue = 4,
  Date = 5,
  RegExp = 6,
  Set = 7,
  Map = 8,
  Array = 9,
  Object = 10,
  NullConstructor = 11,
  Promise = 12,
  Error = 13,
  AggregateError = 14,
  TypedArray = 15,
  BigIntTypedArray = 16,
  WKSymbol = 17,
  Reference = 18,
  ArrayBuffer = 19,
  DataView = 20,
  Boxed = 21,
  PromiseConstructor = 22,
  PromiseSuccess = 23,
  PromiseFailure = 24,
  Plugin = 25,
  SpecialReference = 26,
  IteratorFactory = 27,
  IteratorFactoryInstance = 28,
  AsyncIteratorFactory = 29,
  AsyncIteratorFactoryInstance = 30,
  StreamConstructor = 31,
  StreamNext = 32,
  StreamThrow = 33,
  StreamReturn = 34,
  Sequence = 35,
  Temporal = 36
}
declare const enum SerovalTemporalType {
  Instant = 0,
  Duration = 1,
  PlainDate = 2,
  PlainDateTime = 3,
  PlainMonthDay = 4,
  PlainTime = 5,
  PlainYearMonth = 6,
  ZonedDateTime = 7
}
declare const enum SerovalObjectFlags {
  None = 0,
  NonExtensible = 1,
  Sealed = 2,
  Frozen = 3
}
declare const enum Symbols {
  AsyncIterator = 0,
  HasInstance = 1,
  IsConcatSpreadable = 2,
  Iterator = 3,
  Match = 4,
  MatchAll = 5,
  Replace = 6,
  Search = 7,
  Species = 8,
  Split = 9,
  ToPrimitive = 10,
  ToStringTag = 11,
  Unscopables = 12
}
declare const enum ErrorConstructorTag {
  Error = 0,
  EvalError = 1,
  RangeError = 2,
  ReferenceError = 3,
  SyntaxError = 4,
  TypeError = 5,
  URIError = 6
}
declare const enum TypedArrayTag {
  Int8Array = 1,
  Int16Array = 2,
  Int32Array = 3,
  Uint8Array = 4,
  Uint16Array = 5,
  Uint32Array = 6,
  Uint8ClampedArray = 7,
  Float32Array = 8,
  Float64Array = 9
}
declare const enum BigIntTypedArrayTag {
  BigInt64Array = 1,
  BigUint64Array = 2
}
//#endregion
//#region src/core/special-reference.d.ts
declare const enum SpecialReference {
  MapSentinel = 0,
  PromiseConstructor = 1,
  PromiseSuccess = 2,
  PromiseFailure = 3,
  StreamConstructor = 4,
  ArrayBufferConstructor = 5
}
//#endregion
//#region src/core/types.d.ts
interface SerovalBaseNode {
  t: SerovalNodeType;
  i: number | undefined;
  s: unknown;
  c: string | SerovalTemporalType | undefined;
  m: string | undefined;
  p: SerovalObjectRecordNode | undefined;
  e: SerovalMapRecordNode | undefined;
  a: (SerovalNode | 0)[] | undefined;
  f: SerovalNode | undefined;
  b: number | undefined;
  o: SerovalObjectFlags | undefined;
  l: number | undefined;
}
type SerovalObjectRecordKey = string | SerovalNode;
interface SerovalObjectRecordNode {
  k: SerovalObjectRecordKey[];
  v: SerovalNode[];
}
interface SerovalMapRecordNode {
  k: SerovalNode[];
  v: SerovalNode[];
}
interface SerovalNumberNode extends SerovalBaseNode {
  t: SerovalNodeType.Number;
  s: number;
}
interface SerovalStringNode extends SerovalBaseNode {
  t: SerovalNodeType.String;
  s: string;
}
interface SerovalConstantNode extends SerovalBaseNode {
  t: SerovalNodeType.Constant;
  s: SerovalConstant;
}
type SerovalPrimitiveNode = SerovalNumberNode | SerovalStringNode | SerovalConstantNode;
interface SerovalIndexedValueNode extends SerovalBaseNode {
  t: SerovalNodeType.IndexedValue;
  i: number;
}
interface SerovalBigIntNode extends SerovalBaseNode {
  t: SerovalNodeType.BigInt;
  s: string;
}
interface SerovalDateNode extends SerovalBaseNode {
  t: SerovalNodeType.Date;
  i: number;
  s: string;
}
interface SerovalRegExpNode extends SerovalBaseNode {
  t: SerovalNodeType.RegExp;
  i: number;
  c: string;
  m: string;
}
interface SerovalArrayBufferNode extends SerovalBaseNode {
  t: SerovalNodeType.ArrayBuffer;
  i: number;
  s: string;
  f: SerovalNodeWithID;
}
interface SerovalTypedArrayNode extends SerovalBaseNode {
  t: SerovalNodeType.TypedArray;
  i: number;
  s: TypedArrayTag;
  f: SerovalNode;
  b: number;
  l: number;
}
interface SerovalBigIntTypedArrayNode extends SerovalBaseNode {
  t: SerovalNodeType.BigIntTypedArray;
  i: number;
  s: BigIntTypedArrayTag;
  f: SerovalNode;
  b: number;
  l: number;
}
interface SerovalTemporalNode extends SerovalBaseNode {
  t: SerovalNodeType.Temporal;
  i: number;
  c: SerovalTemporalType;
  s: string;
}
type SerovalSemiPrimitiveNode = SerovalBigIntNode | SerovalDateNode | SerovalRegExpNode | SerovalTypedArrayNode | SerovalBigIntTypedArrayNode | SerovalTemporalNode;
interface SerovalSetNode extends SerovalBaseNode {
  t: SerovalNodeType.Set;
  i: number;
  a: SerovalNode[];
}
interface SerovalMapNode extends SerovalBaseNode {
  t: SerovalNodeType.Map;
  i: number;
  e: SerovalMapRecordNode;
  f: SerovalNodeWithID;
}
interface SerovalArrayNode extends SerovalBaseNode {
  t: SerovalNodeType.Array;
  a: (SerovalNode | 0)[];
  i: number;
  o: SerovalObjectFlags;
}
interface SerovalObjectNode extends SerovalBaseNode {
  t: SerovalNodeType.Object;
  p: SerovalObjectRecordNode;
  i: number;
  o: SerovalObjectFlags;
}
interface SerovalNullConstructorNode extends SerovalBaseNode {
  t: SerovalNodeType.NullConstructor;
  p: SerovalObjectRecordNode;
  i: number;
  o: SerovalObjectFlags;
}
interface SerovalPromiseNode extends SerovalBaseNode {
  t: SerovalNodeType.Promise;
  s: 0 | 1;
  f: SerovalNode;
  i: number;
}
interface SerovalErrorNode extends SerovalBaseNode {
  t: SerovalNodeType.Error;
  s: ErrorConstructorTag;
  m: string;
  p: SerovalObjectRecordNode | undefined;
  i: number;
}
interface SerovalAggregateErrorNode extends SerovalBaseNode {
  t: SerovalNodeType.AggregateError;
  i: number;
  m: string;
  p: SerovalObjectRecordNode | undefined;
}
interface SerovalWKSymbolNode extends SerovalBaseNode {
  t: SerovalNodeType.WKSymbol;
  i: number;
  s: Symbols;
}
interface SerovalReferenceNode extends SerovalBaseNode {
  t: SerovalNodeType.Reference;
  i: number;
  s: string;
}
interface SerovalDataViewNode extends SerovalBaseNode {
  t: SerovalNodeType.DataView;
  i: number;
  f: SerovalNode;
  b: number;
  l: number;
}
interface SerovalBoxedNode extends SerovalBaseNode {
  t: SerovalNodeType.Boxed;
  i: number;
  f: SerovalNode;
}
interface SerovalPromiseConstructorNode extends SerovalBaseNode {
  t: SerovalNodeType.PromiseConstructor;
  i: number;
  s: number;
  f: SerovalNodeWithID;
}
interface SerovalPromiseResolveNode extends SerovalBaseNode {
  t: SerovalNodeType.PromiseSuccess;
  i: number;
  a: [resolver: SerovalNodeWithID, resolved: SerovalNode];
}
interface SerovalPromiseRejectNode extends SerovalBaseNode {
  t: SerovalNodeType.PromiseFailure;
  i: number;
  a: [resolver: SerovalNodeWithID, resolved: SerovalNode];
}
interface SerovalPluginNode extends SerovalBaseNode {
  t: SerovalNodeType.Plugin;
  i: number;
  s: Record<string, SerovalNode>;
  c: string;
}
/**
 * Represents special values as placeholders
 */
interface SerovalSpecialReferenceNode extends SerovalBaseNode {
  t: SerovalNodeType.SpecialReference;
  i: number;
  s: SpecialReference;
}
interface SerovalIteratorFactoryNode extends SerovalBaseNode {
  t: SerovalNodeType.IteratorFactory;
  i: number;
  f: SerovalNodeWithID;
}
interface SerovalIteratorFactoryInstanceNode extends SerovalBaseNode {
  t: SerovalNodeType.IteratorFactoryInstance;
  a: [instance: SerovalNodeWithID, sequence: SerovalNodeWithID];
}
interface SerovalAsyncIteratorFactoryNode extends SerovalBaseNode {
  t: SerovalNodeType.AsyncIteratorFactory;
  i: number;
  a: [promise: SerovalNodeWithID, symbol: SerovalNodeWithID];
}
interface SerovalAsyncIteratorFactoryInstanceNode extends SerovalBaseNode {
  t: SerovalNodeType.AsyncIteratorFactoryInstance;
  a: [instance: SerovalNodeWithID, sequence: SerovalNodeWithID];
}
interface SerovalStreamConstructorNode extends SerovalBaseNode {
  t: SerovalNodeType.StreamConstructor;
  i: number;
  a: SerovalNode[];
  f: SerovalNodeWithID;
  l: 1 | undefined;
}
interface SerovalStreamNextNode extends SerovalBaseNode {
  t: SerovalNodeType.StreamNext;
  i: number;
  f: SerovalNode;
}
interface SerovalStreamThrowNode extends SerovalBaseNode {
  t: SerovalNodeType.StreamThrow;
  i: number;
  f: SerovalNode;
}
interface SerovalStreamReturnNode extends SerovalBaseNode {
  t: SerovalNodeType.StreamReturn;
  i: number;
  f: SerovalNode;
}
interface SerovalSequenceNode extends SerovalBaseNode {
  t: SerovalNodeType.Sequence;
  i: number;
  s: number;
  a: SerovalNode[];
  l: number;
}
type SerovalSyncNode = SerovalPrimitiveNode | SerovalIndexedValueNode | SerovalSemiPrimitiveNode | SerovalSetNode | SerovalMapNode | SerovalArrayNode | SerovalObjectNode | SerovalNullConstructorNode | SerovalPromiseNode | SerovalErrorNode | SerovalAggregateErrorNode | SerovalWKSymbolNode | SerovalReferenceNode | SerovalArrayBufferNode | SerovalDataViewNode | SerovalBoxedNode | SerovalPluginNode | SerovalSpecialReferenceNode | SerovalIteratorFactoryNode | SerovalIteratorFactoryInstanceNode | SerovalAsyncIteratorFactoryNode | SerovalAsyncIteratorFactoryInstanceNode | SerovalSequenceNode;
type SerovalAsyncNode = SerovalPromiseNode | SerovalPromiseConstructorNode | SerovalPromiseResolveNode | SerovalPromiseRejectNode | SerovalStreamConstructorNode | SerovalStreamNextNode | SerovalStreamThrowNode | SerovalStreamReturnNode;
/**
 * A single node in seroval's intermediate representation - the parsed,
 * JSON-serializable form of a value before it becomes a string or is rebuilt.
 * It is the element type of a {@link SerovalJSON} tree and the value the
 * cross-reference JSON API ({@link toCrossJSON}, {@link fromCrossJSON}) passes
 * around. Plugins receive and return nodes through their parse context.
 */
type SerovalNode = SerovalSyncNode | SerovalAsyncNode;
type SerovalNodeWithID = Extract<SerovalNode, {
  i: number;
}>;
//#endregion
//#region src/core/context/parser.d.ts
interface BaseParserContextOptions extends PluginAccessOptions {
  disabledFeatures?: number;
  refs?: Map<unknown, number>;
  depthLimit?: number;
  /** Copy each typed array or DataView's visible bytes into its own buffer. */
  compactArrayBufferViews?: boolean;
}
//#endregion
//#region src/core/context/async-parser.d.ts
type AsyncParserContextOptions = BaseParserContextOptions;
interface AsyncParsePluginContext {
  parse<T>(current: T): Promise<SerovalNode>;
  parseStreamSource(current: AsyncIterable<unknown>): Promise<SerovalNode>;
}
//#endregion
//#region src/core/context/deserializer.d.ts
interface BaseDeserializerContextOptions extends PluginAccessOptions {
  refs?: Map<number, unknown>;
  features?: number;
  disabledFeatures?: number;
  depthLimit?: number;
  /** Maximum encoded characters per ArrayBuffer. Defaults to 1,000,000. */
  maxBase64Length?: number;
}
interface VanillaDeserializerContextOptions extends Omit<BaseDeserializerContextOptions, 'refs'> {
  markedRefs: number[] | Set<number>;
}
type CrossDeserializerContextOptions = BaseDeserializerContextOptions;
interface DeserializePluginContext {
  deserialize<T>(node: SerovalNode): T;
}
//#endregion
//#region src/core/context/serializer.d.ts
interface BaseSerializerContextOptions extends PluginAccessOptions {
  features: number;
  markedRefs: number[] | Set<number>;
  assignSharedRefsOnly?: boolean;
}
interface CrossContextOptions {
  scopeId?: string;
}
type VanillaSerializerContextOptions = BaseSerializerContextOptions;
interface CrossSerializerContextOptions extends BaseSerializerContextOptions, CrossContextOptions {}
interface SerializePluginContext {
  serialize(node: SerovalNode): string;
}
//#endregion
//#region src/core/context/sync-parser.d.ts
type SyncParserContextOptions = BaseParserContextOptions;
interface SyncParsePluginContext {
  parse<T>(current: T): SerovalNode;
}
interface StreamParserContextOptions extends SyncParserContextOptions {
  /**
   * Receives each parsed record. Returning a promise defers the next record,
   * and the acceptance of the source event that produced it, until the
   * promise settles.
   */
  onParse: (node: SerovalNode, initial: boolean) => void | PromiseLike<void>;
  onError?: (error: unknown) => void;
  onDone?: () => void;
}
//#endregion
//#region src/core/context/stream-parser.d.ts
interface StreamParsePluginContext {
  parse<T>(current: T): SerovalNode;
  parseStreamSource(current: AsyncIterable<unknown>): SerovalNode;
  parseWithError<T>(current: T): SerovalNode | undefined;
  isAlive(): boolean;
  pushPendingState(): void;
  popPendingState(): void;
  onParse(node: SerovalNode): void;
  onError(error: unknown): void;
  addCleanup(callback: () => void): void;
}
//#endregion
//#region src/core/plugin.d.ts
declare const enum SerovalMode {
  Vanilla = 1,
  Cross = 2
}
interface PluginData {
  id: number;
}
type PluginInfo = {
  [key: string]: SerovalNode;
};
/**
 * Teaches seroval to (de)serialize a type it does not support natively. A
 * plugin recognizes its values with {@link Plugin.test}, breaks them down into
 * a serializable {@link PluginInfo} during `parse`, and rebuilds them in
 * {@link Plugin.serialize} (to a JS string) and {@link Plugin.deserialize} (to a
 * runtime value). Register plugins through the `plugins` option on any
 * serializer or deserializer.
 *
 * @typeParam Value The runtime type the plugin handles.
 * @typeParam Info The intermediate, serializable shape produced during parsing.
 */
interface Plugin<Value, Info extends PluginInfo> {
  /**
   * A unique string that helps idenfity the plugin
   */
  tag: string;
  /**
   * List of dependency plugins
   */
  extends?: Plugin<any, any>[];
  /**
   * Method to test if a value is an expected value of the plugin
   * @param value
   */
  test(value: unknown): boolean;
  /**
   * Set to `true` if `test` never returns `true` for a plain object, whose
   * prototype is `Object.prototype`, such as an object literal. The parsers
   * then skip this plugin for those objects. Leave it unset if unsure. A
   * plugin that sets it is never applied to such objects.
   */
  skipPlainObjects?: boolean;
  /**
   * Parsing modes
   */
  parse: {
    sync?: (value: Value, ctx: SyncParsePluginContext, data: PluginData) => Info;
    async?: (value: Value, ctx: AsyncParsePluginContext, data: PluginData) => Promise<Info>;
    stream?: (value: Value, ctx: StreamParsePluginContext, data: PluginData) => Info;
  };
  /**
   * Convert the parsed node into a JS string
   */
  serialize(node: Info, ctx: SerializePluginContext, data: PluginData): string;
  /**
   * Validators for the fields of a node, by field name. The fields come from
   * input that may be untrusted. When `deserialize` reads a listed field with
   * `ctx.deserialize`, the decoded value is checked before it is returned, and
   * `SerovalPluginValidationError` is thrown if the check fails. Fields that
   * are not listed, or that `deserialize` never reads, are not checked.
   *
   * It applies to `fromJSON`, `fromCrossJSON` and `createCrossDeserializer`.
   * Build the validators from the `v` helpers, for example
   * `{ type: v.string }`.
   */
  validate?: { [K in keyof Info]?: Validator<unknown>; };
  /**
   * Convert the parsed node into its runtime equivalent.
   */
  deserialize(node: Info, ctx: DeserializePluginContext, data: PluginData): Value;
}
/**
 * The binary-mode half of a plugin, used by the `binary` serializer/
 * deserializer. It converts a value to and from a `BinaryData` payload that
 * seroval itself knows how to encode.
 */
interface BinaryPlugin<Value, BinaryData> {
  /** Reduces a value to a serializable `BinaryData` payload. */
  serialize(value: Value, ctx: BinarySerializerPluginContext): BinaryData;
  /**
   * Validators for the fields of the decoded payload, by field name. The
   * payload comes from input that may be untrusted. Each listed field is
   * checked before `deserialize` runs, and `SerovalPluginValidationError` is
   * thrown if a check fails. Fields that are not listed are not checked.
   */
  validate?: { [K in keyof BinaryData]?: Validator<unknown>; };
  /** Rebuilds the value from its `BinaryData` payload, possibly asynchronously. */
  deserialize(value: BinaryData): Value | Promise<Value>;
}
/** A {@link Plugin} that also supports binary mode via a {@link BinaryPlugin}. */
interface PluginWithBinaryMode<Value, Info extends PluginInfo, BinaryData> extends Plugin<Value, Info> {
  extends?: PluginWithBinaryMode<any, any, any>[];
  binary: BinaryPlugin<Value, BinaryData>;
}
/**
 * Identity helper that defines a plugin with full type inference. Returns the
 * plugin unchanged; its only job is to bind the `Value`/`Info`/`BinaryData`
 * type parameters so the `parse`, `serialize` and `deserialize` callbacks are
 * checked against each other.
 */
declare function createPlugin<Value, Info extends PluginInfo>(plugin: Plugin<Value, Info>): Plugin<Value, Info>;
declare function createPlugin<Value, Info extends PluginInfo, BinaryData>(plugin: PluginWithBinaryMode<Value, Info, BinaryData>): PluginWithBinaryMode<Value, Info, BinaryData>;
interface PluginAccessOptions {
  plugins?: Plugin<any, any>[];
}
declare function resolvePlugins(plugins?: PluginWithBinaryMode<any, any, any>[]): PluginWithBinaryMode<any, any, any>[] | undefined;
declare function resolvePlugins(plugins?: Plugin<any, any>[]): Plugin<any, any>[] | undefined;
/**
 * Returns the plugins that are tested for plain objects. It is the same array
 * when no plugin sets `skipPlainObjects`.
 */
declare function getPlainObjectPlugins<P extends Plugin<any, any>>(plugins: P[] | undefined): P[] | undefined;
//#endregion
export { StreamListener as A, isLiveStream as B, VanillaDeserializerContextOptions as C, SerovalNode as D, BaseParserContextOptions as E, LiveStreamDelivery as F, LiveStreamEvent as I, LiveStreamOptions as L, isStream as M, LiveStream as N, SerializerContextOptions as O, LiveStreamConsumer as P, LiveStreamProducer as R, DeserializePluginContext as S, AsyncParserContextOptions as T, CrossSerializerContextOptions as _, PluginInfo as a, BaseDeserializerContextOptions as b, createPlugin as c, StreamParsePluginContext as d, StreamParserContextOptions as f, CrossContextOptions as g, BaseSerializerContextOptions as h, PluginData as i, createStream as j, Stream as k, getPlainObjectPlugins as l, SyncParserContextOptions as m, Plugin as n, PluginWithBinaryMode as o, SyncParsePluginContext as p, PluginAccessOptions as r, SerovalMode as s, BinaryPlugin as t, resolvePlugins as u, SerializePluginContext as v, AsyncParsePluginContext as w, CrossDeserializerContextOptions as x, VanillaSerializerContextOptions as y, createLiveStream as z };