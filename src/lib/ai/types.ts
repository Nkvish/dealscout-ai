// The AI content engine only ever sees VERIFIED attributes — never price,
// rating, review count, or stock. Those come exclusively from affiliate
// feeds/adapters and are rendered separately. This is enforced at the type
// level: VerifiedProductAttributes has no price/rating/stock fields at all,
// so there is nothing for the prompt builder to leak even by accident.

export type VerifiedSpec = { group: string; attribute: string; value: string };

export type VerifiedProductAttributes = {
  title: string;
  brand: string;
  modelNumber?: string;
  category: string;
  specs: VerifiedSpec[];
};

export type AiContentType =
  | "DESCRIPTION"
  | "SUMMARY"
  | "PROS_CONS"
  | "BUYING_GUIDE"
  | "BUYER_GUIDANCE"
  | "FAQ"
  | "META_TITLE"
  | "META_DESCRIPTION"
  | "COMPARISON_SUMMARY";

export type GeneratedContent = {
  type: AiContentType;
  content: string; // plain text, or JSON string for structured types (PROS_CONS, FAQ, BUYER_GUIDANCE)
  generatedAt: string;
  isApproved: boolean; // every new generation starts unapproved; admin can approve & persist
  flaggedForReview: boolean;
  flagReasons: string[];
};
