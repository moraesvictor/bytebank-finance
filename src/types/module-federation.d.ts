declare global {
  interface Window {
    dashboard?: {
      get: (module: string) => Promise<() => React.ComponentType>;
      init: (shared: unknown) => Promise<void>;
    };
    transactions?: {
      get: (module: string) => Promise<() => React.ComponentType>;
      init: (shared: unknown) => Promise<void>;
    };
    transfers?: {
      get: (module: string) => Promise<() => React.ComponentType>;
      init: (shared: unknown) => Promise<void>;
    };
    investments?: {
      get: (module: string) => Promise<() => React.ComponentType>;
      init: (shared: unknown) => Promise<void>;
    };
  }
}

export {};
