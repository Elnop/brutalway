declare global {
  namespace NodeJS {
    interface ProcessEnv {
      readonly NEXT_PUBLIC_POSTHOG_KEY?: string;
    }
  }
}
export type PosthogKey = string;
