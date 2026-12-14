import { bootstrapOffreWidgets } from "@/widget/entry";
import html from "./examples.html?raw";
import { hostReactAppReady } from "./host-react-app-ready";

async function bootstrapMonkeyWidget() {
  const host = await hostReactAppReady(import.meta.env.VITE_MONKEY_TARGET?.trim() || undefined);
  const root = document.getElementById("monkey-app") ?? document.createElement("div");
  if (root.hasAttribute("data-offre-examples")) return;

  if (!root.isConnected) {
    root.id = "monkey-app";
    host.append(root);
  }
  root.insertAdjacentHTML("beforeend", html);
  root.setAttribute("data-offre-examples", "");
  bootstrapOffreWidgets(root);
}

void bootstrapMonkeyWidget().catch((error: unknown) => {
  console.error("OffreWidget: unable to mount monkey widget", error);
});
