"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var aria_hidden_exports = {};
__export(aria_hidden_exports, {
  hideOthers: () => hideOthers,
  inertOthers: () => inertOthers,
  notifyExcludedElementMounted: () => notifyExcludedElementMounted,
  notifyExcludedElementUnmounting: () => notifyExcludedElementUnmounting,
  supportsInert: () => supportsInert,
  suppressOthers: () => suppressOthers
});
module.exports = __toCommonJS(aria_hidden_exports);
var import_is_development = require("@radix-ui/utils/is-development");
let counterMap = /* @__PURE__ */ new WeakMap();
let uncontrolledNodes = /* @__PURE__ */ new WeakMap();
let lockCount = 0;
const markerMap = /* @__PURE__ */ new Map();
const SKIPPED_ELEMENTS = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]);
const EXCLUDED_SELECTOR = "[aria-live], [data-radix-aria-hidden-exclude]";
const EXCLUDED_ELEMENT_MOUNT_EVENT = "radix-aria-hidden-exclude-mount";
const EXCLUDED_ELEMENT_UNMOUNT_EVENT = "radix-aria-hidden-exclude-unmount";
function notifyExcludedElementMounted(element) {
  element.dispatchEvent(new Event(EXCLUDED_ELEMENT_MOUNT_EVENT, { bubbles: true, composed: true }));
}
__name(notifyExcludedElementMounted, "notifyExcludedElementMounted");
function notifyExcludedElementUnmounting(element) {
  element.dispatchEvent(
    new Event(EXCLUDED_ELEMENT_UNMOUNT_EVENT, { bubbles: true, composed: true })
  );
}
__name(notifyExcludedElementUnmounting, "notifyExcludedElementUnmounting");
function unwrapHost(node) {
  return node && (node.host || unwrapHost(node.parentNode));
}
__name(unwrapHost, "unwrapHost");
function correctTargets(parent, targets) {
  const correctedTargets = /* @__PURE__ */ new Set();
  for (const target of targets) {
    if (parent.contains(target)) {
      correctedTargets.add(target);
    } else {
      const correctedTarget = unwrapHost(target);
      if (correctedTarget && parent.contains(correctedTarget)) {
        correctedTargets.add(correctedTarget);
      } else {
        if (import_is_development.IS_DEVELOPMENT) {
          console.error(
            "aria-hidden",
            target,
            "in not contained inside",
            parent,
            ". Doing nothing"
          );
        }
      }
    }
  }
  return correctedTargets;
}
__name(correctTargets, "correctTargets");
function applyAttributeToOthers(originalTargets, parentNode, markerName, controlAttribute) {
  const targets = correctTargets(parentNode, originalTargets);
  const markerCounter = markerMap.get(markerName) ?? /* @__PURE__ */ new WeakMap();
  markerMap.set(markerName, markerCounter);
  const hiddenNodes = /* @__PURE__ */ new Set();
  const visibleAncestors = /* @__PURE__ */ new WeakSet();
  const keptTargets = new Set(targets);
  for (const target of parentNode.querySelectorAll(EXCLUDED_SELECTOR)) {
    keptTargets.add(target);
  }
  let elementsToKeep = /* @__PURE__ */ new Set();
  let elementsToStop = /* @__PURE__ */ new Set();
  let isReleased = false;
  hideOutsideKeptTargets(parentNode, keptTargets);
  lockCount++;
  parentNode.addEventListener(EXCLUDED_ELEMENT_MOUNT_EVENT, handleExcludedElementMount);
  parentNode.addEventListener(EXCLUDED_ELEMENT_UNMOUNT_EVENT, handleExcludedElementUnmount);
  return () => {
    isReleased = true;
    parentNode.removeEventListener(EXCLUDED_ELEMENT_MOUNT_EVENT, handleExcludedElementMount);
    parentNode.removeEventListener(EXCLUDED_ELEMENT_UNMOUNT_EVENT, handleExcludedElementUnmount);
    for (const node of hiddenNodes) {
      unhideNode(node);
    }
    lockCount--;
    if (!lockCount) {
      counterMap = /* @__PURE__ */ new WeakMap();
      uncontrolledNodes = /* @__PURE__ */ new WeakMap();
      markerMap.clear();
    }
  };
  function hideOutsideKeptTargets(root, targetsToKeep) {
    elementsToKeep = /* @__PURE__ */ new Set();
    elementsToStop = new Set(keptTargets);
    for (const target of targetsToKeep) {
      keep(target);
    }
    deep(root);
    elementsToKeep.clear();
    elementsToStop.clear();
  }
  __name(hideOutsideKeptTargets, "hideOutsideKeptTargets");
  function hideNode(node) {
    const attr = node.getAttribute(controlAttribute);
    const alreadyHidden = controlAttribute === "inert" ? attr !== null : attr !== null && attr !== "false";
    const counterValue = (counterMap.get(node) || 0) + 1;
    const markerValue = (markerCounter.get(node) || 0) + 1;
    counterMap.set(node, counterValue);
    markerCounter.set(node, markerValue);
    hiddenNodes.add(node);
    if (counterValue === 1 && alreadyHidden) {
      uncontrolledNodes.set(node, true);
    }
    if (markerValue === 1) {
      node.setAttribute(markerName, "true");
    }
    if (!alreadyHidden) {
      node.setAttribute(controlAttribute, "true");
    }
  }
  __name(hideNode, "hideNode");
  function unhideNode(node) {
    const counterValue = counterMap.get(node) - 1;
    const markerValue = markerCounter.get(node) - 1;
    counterMap.set(node, counterValue);
    markerCounter.set(node, markerValue);
    hiddenNodes.delete(node);
    if (!counterValue) {
      if (!uncontrolledNodes.has(node)) {
        node.removeAttribute(controlAttribute);
      }
      uncontrolledNodes.delete(node);
    }
    if (!markerValue) {
      node.removeAttribute(markerName);
    }
  }
  __name(unhideNode, "unhideNode");
  function containsKeptTarget(node) {
    for (const target of keptTargets) {
      if (node.contains(target)) {
        return true;
      }
    }
    return false;
  }
  __name(containsKeptTarget, "containsKeptTarget");
  function isInsideKeptTarget(node) {
    for (const target of keptTargets) {
      if (target.contains(node)) {
        return true;
      }
    }
    return false;
  }
  __name(isInsideKeptTarget, "isInsideKeptTarget");
  function handleExcludedElementMount(event) {
    const element = event.target;
    let hiddenAncestor = null;
    let isInsideVisibleAncestor = false;
    let node = element;
    while (node && node !== parentNode) {
      if (hiddenNodes.has(node)) {
        hiddenAncestor = node;
        break;
      }
      if (visibleAncestors.has(node)) {
        isInsideVisibleAncestor = true;
      }
      node = node.parentElement;
    }
    if (hiddenAncestor) {
      keptTargets.add(element);
      unhideNode(hiddenAncestor);
      hideOutsideKeptTargets(hiddenAncestor, [element]);
    } else if (isInsideVisibleAncestor) {
      keptTargets.add(element);
    }
  }
  __name(handleExcludedElementMount, "handleExcludedElementMount");
  function handleExcludedElementUnmount(event) {
    const element = event.target;
    if (!keptTargets.has(element)) {
      return;
    }
    const ancestors = [];
    let ancestor = element.parentElement;
    while (ancestor && ancestor !== parentNode) {
      ancestors.push(ancestor);
      ancestor = ancestor.parentElement;
    }
    queueMicrotask(() => {
      if (isReleased || element.isConnected) {
        return;
      }
      keptTargets.delete(element);
      let nodeToHide = null;
      for (const ancestor2 of ancestors) {
        if (!ancestor2.isConnected) {
          continue;
        }
        if (containsKeptTarget(ancestor2) || isInsideKeptTarget(ancestor2)) {
          break;
        }
        if (visibleAncestors.has(ancestor2)) {
          nodeToHide = ancestor2;
        }
      }
      if (!nodeToHide) {
        return;
      }
      for (const node of hiddenNodes) {
        if (nodeToHide.contains(node)) {
          unhideNode(node);
        }
      }
      hideNode(nodeToHide);
    });
  }
  __name(handleExcludedElementUnmount, "handleExcludedElementUnmount");
  function keep(el) {
    if (!el || elementsToKeep.has(el)) {
      return;
    }
    elementsToKeep.add(el);
    keep(el.parentNode);
  }
  __name(keep, "keep");
  function deep(parent) {
    if (!parent || elementsToStop.has(parent)) {
      return;
    }
    visibleAncestors.add(parent);
    for (const node of parent.children) {
      if (SKIPPED_ELEMENTS.has(node.localName)) {
        continue;
      }
      if (elementsToKeep.has(node)) {
        deep(node);
      } else {
        try {
          hideNode(node);
        } catch (e) {
          if (import_is_development.IS_DEVELOPMENT) {
            console.error("aria-hidden: cannot operate on ", node, e);
          }
        }
      }
    }
  }
  __name(deep, "deep");
}
__name(applyAttributeToOthers, "applyAttributeToOthers");
function hideOthers(originalTargets, parentNode, markerName = "data-aria-hidden") {
  return applyAttributeToOthers(originalTargets, parentNode, markerName, "aria-hidden");
}
__name(hideOthers, "hideOthers");
function inertOthers(originalTargets, parentNode, markerName = "data-inert-ed") {
  return applyAttributeToOthers(originalTargets, parentNode, markerName, "inert");
}
__name(inertOthers, "inertOthers");
function supportsInert() {
  return typeof HTMLElement !== "undefined" && HTMLElement.prototype.hasOwnProperty("inert");
}
__name(supportsInert, "supportsInert");
function suppressOthers(originalTargets, parentNode, markerName = "data-suppressed") {
  return (supportsInert() ? inertOthers : hideOthers)(originalTargets, parentNode, markerName);
}
__name(suppressOthers, "suppressOthers");
//# sourceMappingURL=aria-hidden.js.map
