import { useEventListener, useMutationObserver, useResizeObserver } from "@vueuse/core";
import { computed, ref, shallowRef, watch, type Ref } from "vue";
import { buildMapViewKey, shouldActivateMapView } from "@/offre/lib/offre-widget-root";
import type { OffreViewMode } from "@/offre/types";

const CONTROLS_FIXED_Z_INDEX = 30;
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
    const pinned = style && (style.position === "fixed" || style.position === "sticky");
    const rect = element && pinned && style.visibility === "visible"
      ? element.getBoundingClientRect()
      : null;
    top.value = NAVIGATION_GAP + (rect && rect.top <= 0 ? Math.max(0, rect.bottom) : 0);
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
  const navigationFloating = ref(false);
  const hasActivatedMapView = ref(shouldActivateMapView(params.viewModeRef.value));

  watch(params.viewModeRef, (nextViewMode) => {
    if (shouldActivateMapView(nextViewMode)) {
      hasActivatedMapView.value = true;
    }
  }, { immediate: true });

  const navigationFixedOptions = computed(() => ({
    top: navigationTop.value,
    zIndex: CONTROLS_FIXED_Z_INDEX,
    onStick: (fixedState: { fixed: boolean }) => {
      navigationFloating.value = fixedState.fixed;
    }
  }));

  const mapViewKey = computed(() => {
    return buildMapViewKey({
      activeRegionId: params.activeRegionIdSource.value,
      selectedDepartureId: params.selectedDepartureIdSource.value,
      selectedTimeframe: params.selectedTimeframeSource.value
    });
  });

  return {
    navigationFixedOptions,
    navigationFloating,
    hasActivatedMapView,
    mapViewKey
  };
}
