import { A as CatalogDetails, B as getDevMessage, C as SerovalStreamConsumedError, D as SerovalUnknownTypedArrayError, E as SerovalUnknownBinaryTypeError, F as ErrorName, H as Feature, I as LiveStreamErrorReason, L as SerovalErrorShape, M as DOCS_ERRORS_URL, N as ERROR_CODES, O as SerovalUnsupportedNodeError, P as ErrorCode, R as SerovalErrorStep, S as SerovalSerializationError, T as SerovalUnexpectedBinaryTypeError, U as Sequence, V as getProdMessage, _ as SerovalMissingPluginError, a as SerovalArrayLengthLimitError, b as SerovalParserError, c as SerovalDepthLimitError, d as SerovalLiveStreamError, f as SerovalMalformedBinarySourceError, g as SerovalMissingInstanceError, h as SerovalMissingBinaryRefError, i as SerovalArrayBufferLimitError, j as CatalogEntry, k as SerovalUnsupportedTypeError, l as SerovalDeserializationError, m as SerovalMalformedNodeError, n as OpaqueReference, o as SerovalBase64LimitError, p as SerovalMalformedBinaryTypeError, r as SerovalAbortedError, s as SerovalConflictedNodeIdError, t as createReference, u as SerovalError, v as SerovalMissingReferenceError, w as SerovalStreamOutputError, x as SerovalPluginValidationError, y as SerovalMissingReferenceForIdError, z as getCatalogEntry } from "./shared-akKW7qgL.js";
import { A as StreamListener, B as isLiveStream, C as VanillaDeserializerContextOptions, D as SerovalNode, F as LiveStreamDelivery, I as LiveStreamEvent, L as LiveStreamOptions, M as isStream, N as LiveStream, P as LiveStreamConsumer, R as LiveStreamProducer, S as DeserializePluginContext, a as PluginInfo, b as BaseDeserializerContextOptions, c as createPlugin, d as StreamParsePluginContext, i as PluginData, j as createStream, k as Stream, l as getPlainObjectPlugins, n as Plugin, o as PluginWithBinaryMode, p as SyncParsePluginContext, r as PluginAccessOptions, s as SerovalMode, t as BinaryPlugin, u as resolvePlugins, v as SerializePluginContext, w as AsyncParsePluginContext, x as CrossDeserializerContextOptions, z as createLiveStream } from "./plugin-BXhsmJxY.js";
import { t as Validator } from "./validator-CxDhXc0k.js";
import { i as fromJSON, n as SerovalJSON, r as deserialize, t as FromJSONOptions } from "./read-Dd2ZWihW.js";
//#region src/core/cross/read.d.ts
export type FromCrossJSONOptions = CrossDeserializerContextOptions;
/**
 * Rebuilds a value from a {@link SerovalNode} tree produced by the
 * cross-reference parsers ({@link toCrossJSON}, {@link toCrossJSONAsync},
 * {@link toCrossJSONStream}). The `refs` map must be shared across every chunk
 * of the same value so cross-references resolve to the same instances; it never
 * evaluates code.
 */
export declare function fromCrossJSON<T>(source: SerovalNode, options: FromCrossJSONOptions): T;
export interface CrossDeserializer {
  /** Deserializes one streamed record. Records share references. */
  deserialize<T>(node: SerovalNode): T;
  /** Deferred values (promises, streams) created but not yet settled. */
  readonly pending: number;
  /** Rejects pending promises and throws into open streams; idempotent. */
  abort(reason: unknown): void;
}
export type CrossDeserializerOptions = FromCrossJSONOptions;
export declare function createCrossDeserializer(options: CrossDeserializerOptions): CrossDeserializer;
//#endregion
export { type AsyncParsePluginContext, type BaseDeserializerContextOptions, BinaryPlugin, CatalogDetails, CatalogEntry, type CrossDeserializerContextOptions, DOCS_ERRORS_URL, type DeserializePluginContext, ERROR_CODES, ErrorCode, ErrorName, Feature, FromJSONOptions, LiveStream, type LiveStreamConsumer, type LiveStreamDelivery, LiveStreamErrorReason, type LiveStreamEvent, type LiveStreamOptions, type LiveStreamProducer, OpaqueReference, Plugin, PluginAccessOptions, PluginData, PluginInfo, PluginWithBinaryMode, Sequence, type SerializePluginContext, SerovalAbortedError, SerovalArrayBufferLimitError, SerovalArrayLengthLimitError, SerovalBase64LimitError, SerovalConflictedNodeIdError, SerovalDepthLimitError, SerovalDeserializationError, SerovalError, SerovalErrorShape, SerovalErrorStep, SerovalJSON, SerovalLiveStreamError, SerovalMalformedBinarySourceError, SerovalMalformedBinaryTypeError, SerovalMalformedNodeError, SerovalMissingBinaryRefError, SerovalMissingInstanceError, SerovalMissingPluginError, SerovalMissingReferenceError, SerovalMissingReferenceForIdError, SerovalMode, type SerovalNode, SerovalParserError, SerovalPluginValidationError, SerovalSerializationError, SerovalStreamConsumedError, SerovalStreamOutputError, SerovalUnexpectedBinaryTypeError, SerovalUnknownBinaryTypeError, SerovalUnknownTypedArrayError, SerovalUnsupportedNodeError, SerovalUnsupportedTypeError, Stream, type StreamListener, type StreamParsePluginContext, type SyncParsePluginContext, type Validator, type VanillaDeserializerContextOptions, createLiveStream, createPlugin, createReference, createStream, deserialize, fromJSON, getCatalogEntry, getDevMessage, getPlainObjectPlugins, getProdMessage, isLiveStream, isStream, resolvePlugins };