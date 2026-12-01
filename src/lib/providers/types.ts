export type GenerateDroneShowInput = {
  photoBuffer: Buffer;
  mimeType: string;
  prompt: string;
  /** e.g. "16:9" */
  aspectRatio?: string;
  /** AbortSignal from the route's 120s timeout. */
  signal?: AbortSignal;
};

export type GenerateDroneShowResult = {
  /** Raw image bytes returned by the provider (PNG or JPEG). */
  image: Buffer;
  mimeType: string;
  provider: string;
  model: string;
};

export interface ImageProvider {
  readonly name: string;
  generateDroneShow(input: GenerateDroneShowInput): Promise<GenerateDroneShowResult>;
}
