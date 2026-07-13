export type ClickEventRecord = {
  productSlug: string;
  productTitle: string;
  category: string;
  merchant: string;
  price: number;
  country: string;
  clickedAt: string; // ISO timestamp
};

export type SearchQueryRecord = {
  query: string;
  resultCount: number;
  searchedAt: string;
};
