export type PinPackage = {
  keyword: string;
  title: string;
  description: string;
  altText: string;
  styleDirection: string;
  colorDirection: string;
  visualDirection: string;
  backgroundImagePrompt: string;
  downloadFilename: string;
  designReasoning?: string;
  pinBase64?: string;
};

export type GenerationResponse = {
  articleSummary: string;
  articleTitle: string;
  metaDescription: string;
  pins: PinPackage[];
};
