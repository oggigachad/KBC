// Type definitions for ML modules

declare module '@xenova/transformers' {
  export interface PipelineOptions {
    quantized?: boolean;
    revision?: string;
    progress_callback?: (progress: any) => void;
  }

  export interface GenerationOptions {
    max_new_tokens?: number;
    max_length?: number;
    min_length?: number;
    temperature?: number;
    top_k?: number;
    top_p?: number;
    do_sample?: boolean;
    num_beams?: number;
    num_return_sequences?: number;
    early_stopping?: boolean;
    repetition_penalty?: number;
    length_penalty?: number;
  }

  export interface ExtractionOptions {
    pooling?: 'mean' | 'cls' | 'none';
    normalize?: boolean;
  }

  export interface Pipeline {
    (input: string | string[], options?: any): Promise<any>;
  }

  export function pipeline(
    task: string,
    model?: string,
    options?: PipelineOptions
  ): Promise<Pipeline>;

  export const env: {
    allowLocalModels: boolean;
    useBrowserCache: boolean;
    backends: {
      onnx: {
        wasm: {
          proxy: boolean;
        };
      };
    };
  };
}
