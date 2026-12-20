export function createOverlay(isSelected = false) {
  const overlay = document.createElement("div");
  overlay.style.position = "absolute";
  overlay.style.pointerEvents = "none";
  overlay.style.transition = "all 0.1s ease-in-out";
  overlay.style.zIndex = "9999";

  if (isSelected) {
    overlay.style.border = "2px solid #2563EB";
  } else {
    overlay.style.border = "2px solid #95a5fc";
    overlay.style.backgroundColor = "rgba(99, 102, 241, 0.05)";
  }

  return overlay;
}

export function positionOverlay(overlay, element, isSelected = false, isVisualEditMode = true) {
  if (!element || !isVisualEditMode) return;

  // Force layout recalculation
  void element.offsetWidth;

  const rect = element.getBoundingClientRect();
  overlay.style.top = `${rect.top + window.scrollY}px`;
  overlay.style.left = `${rect.left + window.scrollX}px`;
  overlay.style.width = `${rect.width}px`;
  overlay.style.height = `${rect.height}px`;

  let label = overlay.querySelector("div");
  if (!label) {
    label = document.createElement("div");
    label.textContent = element.tagName.toLowerCase();
    label.style.position = "absolute";
    label.style.top = "-27px";
    label.style.left = "-2px";
    label.style.padding = "2px 8px";
    label.style.fontSize = "11px";
    label.style.fontWeight = isSelected ? "500" : "400";
    label.style.color = isSelected ? "#ffffff" : "#526cff";
    label.style.backgroundColor = isSelected ? "#526cff" : "#DBEAFE";
    label.style.borderRadius = "3px";
    label.style.boxShadow = "none";
    label.style.minWidth = "24px";
    label.style.textAlign = "center";
    overlay.appendChild(label);
  }
}

export function findElementsById(id) {
  if (!id) return [];
  const sourceElements = [...document.querySelectorAll(`[data-source-location="${id}"]`)];
  if (sourceElements.length > 0) {
    return sourceElements;
  }
  return [...document.querySelectorAll(`[data-visual-selector-id="${id}"]`)];
}

export function removeOverlays(overlays = []) {
  overlays.forEach((overlay) => {
    if (overlay && overlay.parentNode) {
      overlay.remove();
    }
  });
}

export function getElementPosition(element) {
  const rect = element.getBoundingClientRect();
  return {
    top: rect.top,
    left: rect.left,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.width,
    height: rect.height,
    centerX: rect.left + rect.width / 2,
    centerY: rect.top + rect.height / 2,
  };
}

export function postElementPositionUpdate(visualSelectorId) {
  if (!visualSelectorId) return;
  const elements = findElementsById(visualSelectorId);
  if (elements.length === 0) return;

  const element = elements[0];
  const rect = element.getBoundingClientRect();
  const isInViewport =
    rect.top < window.innerHeight &&
    rect.bottom > 0 &&
    rect.left < window.innerWidth &&
    rect.right > 0;

  window.parent.postMessage(
    {
      type: "element-position-update",
      position: getElementPosition(element),
      isInViewport,
      visualSelectorId,
    },
    "*"
  );
}

export function assignMissingVisualSelectorIds() {
  const elementsWithLineNumber = document.querySelectorAll(
    "[data-linenumber]:not([data-visual-selector-id])"
  );
  elementsWithLineNumber.forEach((el, index) => {
    el.dataset.visualSelectorId = `visual-id-${el.dataset.filename}-${el.dataset.linenumber}-${index}`;
  });
}

export function hasVisualSelectorIdInSubtree(node) {
  if (node.nodeType !== Node.ELEMENT_NODE) return false;
  if (node.dataset && node.dataset.visualSelectorId) return true;
  for (let i = 0; i < node.children.length; i += 1) {
    if (hasVisualSelectorIdInSubtree(node.children[i])) return true;
  }
  return false;
}
