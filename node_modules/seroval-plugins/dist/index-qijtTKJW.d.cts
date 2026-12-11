import { SerovalNode, Stream } from "seroval/shared";
//#endregion
//#region web/abort-signal.d.ts
declare const AbortSignalPlugin: import("seroval").PluginWithBinaryMode<AbortSignal, {
  reason?: SerovalNode;
  controller?: SerovalNode;
  factory?: SerovalNode;
}, {
  reason: unknown;
} | {
  controller: Promise<unknown>;
}>;
//#endregion
//#region web/blob.d.ts
type BlobNode = {
  type: SerovalNode;
  buffer: SerovalNode;
};
type BlobBinaryData = {
  type: string;
  bytes: Promise<ArrayBuffer>;
};
declare const BlobPlugin: import("seroval").PluginWithBinaryMode<Blob, BlobNode, BlobBinaryData>;
//#endregion
//#region web/custom-event.d.ts
type CustomEventNode = {
  type: SerovalNode;
  options: SerovalNode;
};
type CustomEventBinaryData = {
  type: string;
  options: CustomEventInit;
};
declare const CustomEventPlugin: import("seroval").PluginWithBinaryMode<CustomEvent<any>, CustomEventNode, CustomEventBinaryData>;
//#endregion
//#region web/dom-exception.d.ts
type DOMExceptionNode = {
  name: SerovalNode;
  message: SerovalNode;
};
type DOMExceptionBinaryData = {
  name: string;
  message: string;
};
declare const DOMExceptionPlugin: import("seroval").PluginWithBinaryMode<DOMException, DOMExceptionNode, DOMExceptionBinaryData>;
//#endregion
//#region web/event.d.ts
type EventNode = {
  type: SerovalNode;
  options: SerovalNode;
};
type EventBinaryData = {
  type: string;
  options: EventInit;
};
declare const EventPlugin: import("seroval").PluginWithBinaryMode<Event, EventNode, EventBinaryData>;
//#endregion
//#region web/file.d.ts
type FileNode = {
  name: SerovalNode;
  options: SerovalNode;
  buffer: SerovalNode;
};
type FileBinaryData = {
  name: string;
  options: {
    type: string;
    lastModified: number;
  };
  buffer: Promise<ArrayBuffer>;
};
declare const FilePlugin: import("seroval").PluginWithBinaryMode<File, FileNode, FileBinaryData>;
//#endregion
//#region web/form-data.d.ts
type FormDataInit = [key: string, value: FormDataEntryValue][];
type FormDataNode = {
  factory: SerovalNode;
  entries: SerovalNode;
};
type FormDataBinaryData = {
  entries: FormDataInit;
};
declare const FormDataPlugin: import("seroval").PluginWithBinaryMode<FormData, FormDataNode, FormDataBinaryData>;
//#endregion
//#region web/headers.d.ts
type HeadersEntries = [key: string, value: string][];
declare const HeadersPlugin: import("seroval").PluginWithBinaryMode<Headers, {
  value: SerovalNode;
}, {
  value: HeadersEntries;
}>;
//#endregion
//#region web/image-data.d.ts
type ImageDataNode = {
  data: SerovalNode;
  width: SerovalNode;
  height: SerovalNode;
  options: SerovalNode;
};
type ImageDataBinaryData = {
  data: ImageDataArray;
  width: number;
  height: number;
  options: {
    colorSpace: PredefinedColorSpace;
  };
};
declare const ImageDataPlugin: import("seroval").PluginWithBinaryMode<ImageData, ImageDataNode, ImageDataBinaryData>;
//#endregion
//#region web/readable-stream.d.ts
type ReadableStreamNode = {
  factory: SerovalNode;
  stream: SerovalNode;
};
type ReadableStreamBinaryData = {
  stream: Stream<unknown>;
};
declare const ReadableStreamPlugin: import("seroval").PluginWithBinaryMode<ReadableStream<any>, ReadableStreamNode, ReadableStreamBinaryData>;
//#endregion
//#region web/request.d.ts
type RequestOptions = RequestInit & {
  duplex?: 'half';
};
type RequestNode = {
  url: SerovalNode;
  options: SerovalNode;
};
type RequestBinaryData = {
  url: string;
  options: RequestOptions;
};
declare const RequestPlugin: import("seroval").PluginWithBinaryMode<Request, RequestNode, RequestBinaryData>;
//#endregion
//#region web/response.d.ts
type ResponseNode = {
  body: SerovalNode;
  options: SerovalNode;
};
type ResponseBinarydata = {
  body: ReadableStream<Uint8Array> | null;
  options: ResponseInit;
};
declare const ResponsePlugin: import("seroval").PluginWithBinaryMode<Response, ResponseNode, ResponseBinarydata>;
//#endregion
//#region web/url.d.ts
declare const URLPlugin: import("seroval").PluginWithBinaryMode<URL, {
  value: SerovalNode;
}, {
  value: string;
}>;
//#endregion
//#region web/url-search-params.d.ts
declare const URLSearchParamsPlugin: import("seroval").PluginWithBinaryMode<URLSearchParams, {
  value: SerovalNode;
}, {
  value: string;
}>;
declare namespace index_d_exports {
  export { AbortSignalPlugin, BlobPlugin, CustomEventPlugin, DOMExceptionPlugin, EventPlugin, FilePlugin, FormDataPlugin, HeadersPlugin, ImageDataPlugin, ReadableStreamPlugin, RequestPlugin, ResponsePlugin, URLPlugin, URLSearchParamsPlugin };
}
//#endregion
export { RequestPlugin as a, HeadersPlugin as c, EventPlugin as d, DOMExceptionPlugin as f, AbortSignalPlugin as h, ResponsePlugin as i, FormDataPlugin as l, BlobPlugin as m, URLSearchParamsPlugin as n, ReadableStreamPlugin as o, CustomEventPlugin as p, URLPlugin as r, ImageDataPlugin as s, index_d_exports as t, FilePlugin as u };