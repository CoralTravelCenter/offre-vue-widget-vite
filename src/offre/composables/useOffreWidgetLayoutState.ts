import { useEventListener, useMutationObserver, useResizeObserver } from "@vueuse/core";
import { computed, ref, shallowRef, watch, type Ref } from "vue";
import { buildMapViewKey, shouldActivateMapView } from "@/offre/lib/offre-widget-root";
import type { OffreViewMode } from "@/offre/types";

const MV_MODE_TOP_OFFSET = 76;
const NAVIGATION_GAP = 16;

function useNavigationTopOffset() {
  const top = ref(NAVIGATION_GAP);
  if (typeof window === "undefined") return top;
  if (new URLSearchParams(window.location.search).get("mv") === "true") {
    top.value = MV_MODE_TOP_OFFSET;
    return top;
  }

  const header = shallowRef<HTMLElement | null>(null);

  function measure() {
    const element = header.value;
    const style = element && getComputedStyle(element);
    if (!element || style?.visibility !== "visible") {
      top.value = NAVIGATION_GAP;
      return;
    }

    const rect = element.getBoundingClientRect();
    // A fixed header can start below zero on screen even when fully pinned.
    const pinned = style.position === "fixed" || (style.position === "sticky" && rect.top <= 0);
    top.value = NAVIGATION_GAP + (pinned && rect.top < window.innerHeight ? Math.max(0, rect.bottom) : 0);
  }

  function findHeader() {
    header.value = document.querySelector<HTMLElement>(".header-mobile-container");
    measure();
  }

  findHeader();
  useResizeObserver(header, measure);
  useMutationObserver(header, measure, { attributes: true, attributeFilter: ["class", "style"] });
  useEventListener(header, "transitionend", measure);
  useEventListener(window, "resize", findHeader);
  useEventListener(window, "scroll", measure, { passive: true });
  return top;
}

export function useOffreWidgetLayoutState(params: {
  viewModeRef: Ref<OffreViewMode>;
  activeRegionIdSource: Ref<string>;
  selectedDepartureIdSource: Ref<string>;
  selectedTimeframeSource: Ref<string>;
}) {
  const navigationTop = useNavigationTopOffset();
  const navigationRef = shallowRef<HTMLElement | null>(null);
  const navigationFloating = ref(false);
  const hasActivatedMapView = ref(shouldActivateMapView(params.viewModeRef.value));

  watch(params.viewModeRef, (nextViewMode) => {
    if (shouldActivateMapView(nextViewMode)) {
      hasActivatedMapView.value = true;
    }
  }, { immediate: true });

  watch([navigationRef, navigationTop], ([panel, top], _, onCleanup) => {
    if (!panel || typeof IntersectionObserver === "undefined") return;

    // Inset the observer by one extra pixel so a pinned panel is no longer fully visible.
    const observer = new IntersectionObserver(entries => {
      navigationFloating.value = entries[entries.length - 1].boundingClientRect.top < top + 1;
    }, { rootMargin: `-${Math.floor(top) + 1}px 0px 0px`, threshold: [0, 1] });
    observer.observe(panel);
    onCleanup(() => observer.disconnect());
  }, { flush: "post" });

  const mapViewKey = computed(() => {
    return buildMapViewKey({
      activeRegionId: params.activeRegionIdSource.value,
      selectedDepartureId: params.selectedDepartureIdSource.value,
      selectedTimeframe: params.selectedTimeframeSource.value
    });
  });

  return {
    navigationTop,
    navigationRef,
    navigationFloating,
    hasActivatedMapView,
    mapViewKey
  };
}
