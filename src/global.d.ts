interface Window {
  REQUEST_STATE: Promise<Response>[];
  watchRequest?: (request: Promise<Response>) => void;
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $tt: (mainKey: string, subKey: string = '') => string;
  }
}
export {};
