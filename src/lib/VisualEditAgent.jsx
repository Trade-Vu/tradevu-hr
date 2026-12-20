import { useEffect, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import {
  assignMissingVisualSelectorIds,
  createOverlay,
  findElementsById,
  getElementPosition,
  hasVisualSelectorIdInSubtree,
  positionOverlay,
  postElementPositionUpdate,
  removeOverlays,
} from "./visualEditDomUtils";

export default function VisualEditAgent() {
  const [isVisualEditMode, setIsVisualEditMode] = useState(false);
  const isVisualEditModeRef = useRef(false);
  const [isPopoverDragging, setIsPopoverDragging] = useState(false);
  const isPopoverDraggingRef = useRef(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const isDropdownOpenRef = useRef(false);
  const hoverOverlaysRef = useRef([]);
  const selectedOverlaysRef = useRef([]);
  const currentHighlightedElementsRef = useRef([]);
  const selectedElementIdRef = useRef(null);

  const clearHoverOverlays = () => {
    removeOverlays(hoverOverlaysRef.current);
    hoverOverlaysRef.current = [];
    currentHighlightedElementsRef.current = [];
  };

  const clearSelectedOverlays = () => {
    removeOverlays(selectedOverlaysRef.current);
    selectedOverlaysRef.current = [];
  };

  const repositionSelectedOverlays = (visualSelectorId) => {
    if (selectedElementIdRef.current !== visualSelectorId) return;
    const elements = findElementsById(visualSelectorId);
    selectedOverlaysRef.current.forEach((overlay, index) => {
      if (index < elements.length) {
        positionOverlay(overlay, elements[index], false, isVisualEditModeRef.current);
      }
    });
  };

  const handleMouseOver = (e) => {
    if (!isVisualEditModeRef.current || isPopoverDraggingRef.current) return;
    if (isDropdownOpenRef.current || e.target.tagName.toLowerCase() === "path") {
      clearHoverOverlays();
      return;
    }

    const element = e.target.closest("[data-source-location], [data-visual-selector-id]");
    if (!element) {
      clearHoverOverlays();
      return;
    }

    const selectorId = element.dataset.sourceLocation || element.dataset.visualSelectorId;
    if (selectedElementIdRef.current === selectorId) {
      clearHoverOverlays();
      return;
    }

    const elements = findElementsById(selectorId);
    clearHoverOverlays();
    elements.forEach((el) => {
      const overlay = createOverlay(false);
      document.body.appendChild(overlay);
      hoverOverlaysRef.current.push(overlay);
      positionOverlay(overlay, el, false, isVisualEditModeRef.current);
    });
    currentHighlightedElementsRef.current = elements;
  };

  const handleMouseOut = () => {
    if (isPopoverDraggingRef.current) return;
    clearHoverOverlays();
  };

  const handleElementClick = (e) => {
    if (!isVisualEditModeRef.current) return;

    if (isDropdownOpenRef.current) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      window.parent.postMessage({ type: "close-dropdowns" }, "*");
      return;
    }

    if (e.target.tagName.toLowerCase() === "path") return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    const element = e.target.closest("[data-source-location], [data-visual-selector-id]");
    if (!element) return;

    const visualSelectorId = element.dataset.sourceLocation || element.dataset.visualSelectorId;
    clearSelectedOverlays();
    findElementsById(visualSelectorId).forEach((el) => {
      const overlay = createOverlay(true);
      document.body.appendChild(overlay);
      selectedOverlaysRef.current.push(overlay);
      positionOverlay(overlay, el, true, isVisualEditModeRef.current);
    });

    selectedElementIdRef.current = visualSelectorId;
    clearHoverOverlays();

    window.parent.postMessage(
      {
        type: "element-selected",
        tagName: element.tagName,
        classes: element.className?.baseVal || element.className || "",
        visualSelectorId,
        content: element.innerText,
        dataSourceLocation: element.dataset.sourceLocation,
        isDynamicContent: element.dataset.dynamicContent === "true",
        linenumber: element.dataset.linenumber,
        filename: element.dataset.filename,
        position: getElementPosition(element),
      },
      "*"
    );
  };

  const unselectElement = () => {
    clearSelectedOverlays();
    selectedElementIdRef.current = null;
  };

  const updateElementClasses = (visualSelectorId, classes, replace = false) => {
    const elements = findElementsById(visualSelectorId);
    if (elements.length === 0) return;

    elements.forEach((element) => {
      if (replace) {
        element.className = classes;
      } else {
        const currentClasses = element.className?.baseVal || element.className || "";
        element.className = twMerge(currentClasses, classes);
      }
    });

    setTimeout(() => {
      repositionSelectedOverlays(visualSelectorId);
      const hoveredId = currentHighlightedElementsRef.current[0]?.dataset?.visualSelectorId;
      if (hoveredId === visualSelectorId) {
        hoverOverlaysRef.current.forEach((overlay, index) => {
          if (index < currentHighlightedElementsRef.current.length) {
            positionOverlay(
              overlay,
              currentHighlightedElementsRef.current[index],
              false,
              isVisualEditModeRef.current
            );
          }
        });
      }
    }, 50);
  };

  const updateElementContent = (visualSelectorId, content) => {
    const elements = findElementsById(visualSelectorId);
    if (elements.length === 0) return;
    elements.forEach((element) => {
      element.innerText = content;
    });
    setTimeout(() => repositionSelectedOverlays(visualSelectorId), 50);
  };

  const toggleVisualEditMode = (isEnabled) => {
    setIsVisualEditMode(isEnabled);
    isVisualEditModeRef.current = isEnabled;

    if (!isEnabled) {
      clearHoverOverlays();
      clearSelectedOverlays();
      selectedElementIdRef.current = null;
      document.body.style.cursor = "default";
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      document.removeEventListener("click", handleElementClick, true);
    } else {
      document.body.style.cursor = "crosshair";
      document.addEventListener("mouseover", handleMouseOver);
      document.addEventListener("mouseout", handleMouseOut);
      document.addEventListener("click", handleElementClick, true);
    }
  };

  useEffect(() => {
    assignMissingVisualSelectorIds();

    const handleScroll = () => postElementPositionUpdate(selectedElementIdRef.current);

    const handleMessage = (event) => {
      const message = event.data;
      switch (message.type) {
        case "toggle-visual-edit-mode":
          toggleVisualEditMode(message.data.enabled);
          break;
        case "update-classes":
          if (message.data && message.data.classes !== undefined) {
            updateElementClasses(
              message.data.visualSelectorId,
              message.data.classes,
              message.data.replace || false
            );
          } else {
            console.warn("[Agent] Invalid update-classes message:", message);
          }
          break;
        case "unselect-element":
          unselectElement();
          break;
        case "refresh-page":
          window.location.reload();
          break;
        case "update-content":
          if (message.data && message.data.content !== undefined) {
            updateElementContent(message.data.visualSelectorId, message.data.content);
          } else {
            console.warn("[Agent] Invalid update-content message:", message);
          }
          break;
        case "request-element-position":
          postElementPositionUpdate(selectedElementIdRef.current);
          break;
        case "popover-drag-state":
          if (message.data && message.data.isDragging !== undefined) {
            setIsPopoverDragging(message.data.isDragging);
            isPopoverDraggingRef.current = message.data.isDragging;
            if (message.data.isDragging) clearHoverOverlays();
          }
          break;
        case "dropdown-state":
          if (message.data && message.data.isOpen !== undefined) {
            setIsDropdownOpen(message.data.isOpen);
            isDropdownOpenRef.current = message.data.isOpen;
            if (message.data.isOpen) clearHoverOverlays();
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener("message", handleMessage);
    window.addEventListener("scroll", handleScroll, true);
    document.addEventListener("scroll", handleScroll, true);
    window.parent.postMessage({ type: "visual-edit-agent-ready" }, "*");

    return () => {
      window.removeEventListener("message", handleMessage);
      window.removeEventListener("scroll", handleScroll, true);
      document.removeEventListener("scroll", handleScroll, true);
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      document.removeEventListener("click", handleElementClick, true);
      clearHoverOverlays();
      removeOverlays(selectedOverlaysRef.current);
    };
  }, []);

  useEffect(() => {
    isVisualEditModeRef.current = isVisualEditMode;
  }, [isVisualEditMode]);

  useEffect(() => {
    isPopoverDraggingRef.current = isPopoverDragging;
  }, [isPopoverDragging]);

  useEffect(() => {
    isDropdownOpenRef.current = isDropdownOpen;
  }, [isDropdownOpen]);

  useEffect(() => {
    const handleResize = () => {
      repositionSelectedOverlays(selectedElementIdRef.current);
      hoverOverlaysRef.current.forEach((overlay, index) => {
        if (index < currentHighlightedElementsRef.current.length) {
          positionOverlay(
            overlay,
            currentHighlightedElementsRef.current[index],
            false,
            isVisualEditModeRef.current
          );
        }
      });
    };

    const mutationObserver = new MutationObserver((mutations) => {
      const needsUpdate = mutations.some((mutation) => {
        const isLayoutChange =
          mutation.type === "attributes" &&
          ["style", "class", "width", "height"].includes(mutation.attributeName);
        return isLayoutChange && hasVisualSelectorIdInSubtree(mutation.target);
      });
      if (needsUpdate) setTimeout(handleResize, 50);
    });

    mutationObserver.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ["style", "class", "width", "height"],
    });

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleResize);
      mutationObserver.disconnect();
    };
  }, []);

  return null;
}
