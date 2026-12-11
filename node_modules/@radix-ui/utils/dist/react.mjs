var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/react.ts
import * as React from "react";
import { isPromiseLike } from "./type-checking.mjs";
var use = React[" use ".trim().toString()];
var REACT_LAZY_TYPE = Symbol.for("react.lazy");
function isLazyComponent(element) {
  return element != null && typeof element === "object" && "$$typeof" in element && element.$$typeof === REACT_LAZY_TYPE && "_payload" in element && isPromiseLike(element._payload);
}
__name(isLazyComponent, "isLazyComponent");
function useUnwrappedLazy(value) {
  let unwrapped = value;
  while (isLazyComponent(unwrapped) && typeof use === "function") {
    unwrapped = use(unwrapped._payload);
  }
  return unwrapped;
}
__name(useUnwrappedLazy, "useUnwrappedLazy");
export {
  isLazyComponent,
  useUnwrappedLazy
};
//# sourceMappingURL=react.mjs.map
