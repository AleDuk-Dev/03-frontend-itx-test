/*
 * Raw API shapes, as measured against the live API. Field names keep the API's
 * own spelling (`dimentions`, `secondaryCmera`); normalize.ts maps them to the
 * domain types below.
 */

/** Many detail fields arrive either as a string or as a list of strings. */
export type ApiText = string | string[];

export interface ApiProductSummary {
  id: string;
  brand: string;
  model: string;
  /** Numeric string, or "" when the product has no price. */
  price: string;
  imgUrl: string;
}

export interface ApiOption {
  code: number;
  name: string;
}

export interface ApiProductDetail extends ApiProductSummary {
  cpu: ApiText;
  ram: ApiText;
  os: ApiText;
  /** Holds the screen size ("6.0 inches ..."), despite its name. */
  displayResolution: ApiText;
  /** Holds the pixel resolution ("720 x 1280 pixels ..."), despite its name. */
  displaySize: ApiText;
  battery: ApiText;
  primaryCamera: ApiText;
  secondaryCmera: ApiText;
  dimentions: ApiText;
  /** Grams, without unit. */
  weight: ApiText;
  options: {
    colors: ApiOption[];
    storages: ApiOption[];
  };
}

export interface CartResponse {
  count: number;
}

/* Domain types used by the UI. */

export interface ProductSummary {
  id: string;
  brand: string;
  model: string;
  /** Price in euros, or null when the API has none. */
  price: number | null;
  imageUrl: string;
}

export interface ProductOption {
  code: number;
  name: string;
}

/** Every value is display-ready text, or null when the API has no data. */
export interface ProductSpecs {
  cpu: string | null;
  ram: string | null;
  os: string | null;
  screenResolution: string | null;
  screenSize: string | null;
  battery: string | null;
  primaryCamera: string | null;
  secondaryCamera: string | null;
  dimensions: string | null;
  weight: string | null;
}

export interface ProductDetail extends ProductSummary {
  specs: ProductSpecs;
  colors: ProductOption[];
  storages: ProductOption[];
}
