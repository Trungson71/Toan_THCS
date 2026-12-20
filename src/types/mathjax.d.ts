/**
 * TypeScript Declarations for MathJax v3 Global Object
 */
export interface MathJaxObject {
  typesetPromise?: (elements?: (HTMLElement | Element | null)[]) => Promise<void>;
  typesetClear?: (elements?: (HTMLElement | Element | null)[]) => void;
  tex2chtml?: (latex: string, options?: { display?: boolean; em?: number; ex?: number; containerWidth?: number }) => HTMLElement;
  tex2chtmlPromise?: (latex: string, options?: { display?: boolean }) => Promise<HTMLElement>;
  startup?: {
    defaultReady?: () => void;
    defaultPageReady?: () => Promise<void>;
    document?: any;
    promise?: Promise<void>;
  };
  tex?: any;
  options?: any;
  chtml?: any;
  svg?: any;
}

declare global {
  interface Window {
    MathJax?: MathJaxObject;
  }
}

export {};
