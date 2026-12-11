"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fragmentCB = exports.createCB = exports.convert = exports.fragment = exports.create = exports.builder = void 0;
var builder_1 = require("./builder");
Object.defineProperty(exports, "builder", { enumerable: true, get: function () { return builder_1.builder; } });
Object.defineProperty(exports, "create", { enumerable: true, get: function () { return builder_1.create; } });
Object.defineProperty(exports, "fragment", { enumerable: true, get: function () { return builder_1.fragment; } });
Object.defineProperty(exports, "convert", { enumerable: true, get: function () { return builder_1.convert; } });
Object.defineProperty(exports, "createCB", { enumerable: true, get: function () { return builder_1.createCB; } });
Object.defineProperty(exports, "fragmentCB", { enumerable: true, get: function () { return builder_1.fragmentCB; } });
__exportStar(require("./interfaces"), exports);
//# sourceMappingURL=index.js.map