export {default as Button} from "./Button.vue"

export const buttonBaseClass = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-normal transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive"

export const buttonVariantClasses = {
  default: "bg-primary text-primary-foreground hover:not-disabled:bg-primary-hover",
  destructive: "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
  outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
  "brand-outline": "offre-button--brand-outline",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
  link: "text-primary underline-offset-4 hover:underline",
}

export const buttonVariantTones: Partial<Record<keyof typeof buttonVariantClasses, "vivid" | "pale" | "ghost" | "inline">> = {
  default: "vivid",
  outline: "pale",
  "brand-outline": "ghost",
  secondary: "pale",
  ghost: "ghost",
  link: "inline",
}

export const buttonSizeClasses = {
  "default": "h-9 px-4 py-2 text-sm has-[>svg]:px-3",
  "sm": "h-8 rounded-md gap-1.5 px-3 text-sm has-[>svg]:px-2.5",
  "lg": "h-10 px-6 text-sm has-[>svg]:px-4",
  "brand": "h-12 rounded-lg px-4 py-3 text-(length:--brand-text-button) leading-(--brand-leading-button)",
  "brand-compact": "h-(--brand-control-height-compact) rounded-lg px-4 text-(length:--brand-text-body) leading-(--brand-leading-button) transition-[background-color]",
  "icon": "size-9 text-sm",
  "icon-sm": "size-8 text-sm",
  "icon-lg": "size-10 text-sm",
}
