import { D as SerovalNode, b as BaseDeserializerContextOptions, r as PluginAccessOptions } from "./plugin-MJpUJ3SQ.cjs";
//#region src/core/tree/read.d.ts
/** The plain, JSON-serializable representation produced by {@link toJSON}. */
interface SerovalJSON {
  /** The root node of the serialized tree. */
  t: SerovalNode;
  /** Bitmask of the runtime features enabled when the tree was produced. */
  f: number;
  /** Ids of the references that were deduplicated (marked) in the tree. */
  m: number[];
}
/** Options for {@link fromJSON}. */
interface FromJSONOptions extends PluginAccessOptions, Pick<BaseDeserializerContextOptions, 'depthLimit' | 'maxBase64Length'> {
  /** Feature flags to disable when rebuilding the value. */
  disabledFeatures?: number;
}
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
declare function deserialize<T>(source: string): T;
/**
 * Rebuilds a value from a {@link SerovalJSON} tree produced by {@link toJSON} /
 * {@link toJSONAsync}. Unlike {@link deserialize} this constructs the value
 * directly without ever evaluating code, so it is the safe choice for input
 * that crossed an untrusted boundary.
 */
declare function fromJSON<T>(source: SerovalJSON, options?: FromJSONOptions): T;
//#endregion
export { fromJSON as i, SerovalJSON as n, deserialize as r, FromJSONOptions as t };