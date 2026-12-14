import { ReactNode } from "react"

declare module "next-themes" {
  export type Theme = string | undefined

  export interface ThemeProviderProps {
    children?: ReactNode
    attribute?: string
    defaultTheme?: Theme
    enableSystem?: boolean
    disableTransitionOnChange?: boolean
    forceTheme?: Theme
    storageKey?: string
  }

  export function useTheme(): {
    theme: Theme
    setTheme: (theme: Theme) => void
    resolvedTheme: Theme
  }

  export function ThemeProvider(props: ThemeProviderProps): ReactNode
}
