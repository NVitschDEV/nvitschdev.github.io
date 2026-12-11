import { Node, FilterResult, NodeFilter } from "./interfaces";
/**
 * Represents a node filter.
 */
export declare class NodeFilterImpl implements NodeFilter {
    static FILTER_ACCEPT: number;
    static FILTER_REJECT: number;
    static FILTER_SKIP: number;
    static SHOW_ALL: number;
    static SHOW_ELEMENT: number;
    static SHOW_ATTRIBUTE: number;
    static SHOW_TEXT: number;
    static SHOW_CDATA_SECTION: number;
    static SHOW_ENTITY_REFERENCE: number;
    static SHOW_ENTITY: number;
    static SHOW_PROCESSING_INSTRUCTION: number;
    static SHOW_COMMENT: number;
    static SHOW_DOCUMENT: number;
    static SHOW_DOCUMENT_TYPE: number;
    static SHOW_DOCUMENT_FRAGMENT: number;
    static SHOW_NOTATION: number;
    readonly FILTER_ACCEPT: number;
    readonly FILTER_REJECT: number;
    readonly FILTER_SKIP: number;
    readonly SHOW_ALL: number;
    readonly SHOW_ELEMENT: number;
    readonly SHOW_ATTRIBUTE: number;
    readonly SHOW_TEXT: number;
    readonly SHOW_CDATA_SECTION: number;
    readonly SHOW_ENTITY_REFERENCE: number;
    readonly SHOW_ENTITY: number;
    readonly SHOW_PROCESSING_INSTRUCTION: number;
    readonly SHOW_COMMENT: number;
    readonly SHOW_DOCUMENT: number;
    readonly SHOW_DOCUMENT_TYPE: number;
    readonly SHOW_DOCUMENT_FRAGMENT: number;
    readonly SHOW_NOTATION: number;
    /**
     * Initializes a new instance of `NodeFilter`.
     */
    private constructor();
    /**
     * Callback function.
     */
    acceptNode(node: Node): FilterResult;
    /**
     * Creates a new `NodeFilter`.
     */
    static _create(): NodeFilter;
}
