import { createHmac, createHash } from "crypto";
import { CountryCode } from "@/lib/countries";
import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Amazon Associates / PA-API 5.0 adapter with AWS SigV4 signing.
// Automatically switches to live PA-API calls once AMAZON_ACCESS_KEY,
// AMAZON_SECRET_KEY, and AMAZON_PARTNER_TAG are all configured.

const PAAPI_ENDPOINTS: Record<CountryCode, { host: string; region: string; marketplace: string }> = {
  IN: { host: "webservices.amazon.in", region: "eu-west-1", marketplace: "www.amazon.in" },
  US: { host: "webservices.amazon.com", region: "us-east-1", marketplace: "www.amazon.com" },
  GB: { host: "webservices.amazon.co.uk", region: "eu-west-1", marketplace: "www.amazon.co.uk" },
  DE: { host: "webservices.amazon.de", region: "eu-west-1", marketplace: "www.amazon.de" },
  AE: { host: "webservices.amazon.ae", region: "eu-west-1", marketplace: "www.amazon.ae" },
  SA: { host: "webservices.amazon.sa", region: "eu-west-1", marketplace: "www.amazon.sa" },
};

function sha256Hex(data: string): string {
  return createHash("sha256").update(data, "utf8").digest("hex");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data, "utf8").digest();
}

function signPaapiHeaders(
  payload: string,
  host: string,
  region: string,
  accessKey: string,
  secretKey: string
) {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const service = "ProductAdvertisingAPI";
  const target = "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.SearchItems";

  const canonicalHeaders =
    `content-encoding:amz-1.0\n` +
    `content-type:application/json; charset=utf-8\n` +
    `host:${host}\n` +
    `x-amz-date:${amzDate}\n` +
    `x-amz-target:${target}\n`;

  const signedHeaders = "content-encoding;content-type;host;x-amz-date;x-amz-target";
  const canonicalRequest = [
    "POST",
    "/paapi5/searchitems",
    "",
    canonicalHeaders,
    signedHeaders,
    sha256Hex(payload),
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = hmacSha256(kSigning, stringToSign).toString("hex");

  return {
    "content-encoding": "amz-1.0",
    "content-type": "application/json; charset=utf-8",
    host,
    "x-amz-date": amzDate,
    "x-amz-target": target,
    Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
}

type PaapiItem = {
  ASIN: string;
  DetailPageURL: string;
  ItemInfo?: {
    Title?: { DisplayValue?: string };
    ByLineInfo?: { Brand?: { DisplayValue?: string } };
    ManufactureInfo?: { Model?: { DisplayValue?: string } };
  };
  Images?: { Primary?: { Large?: { URL?: string } } };
  Offers?: {
    Listings?: {
      Price?: { Amount?: number; Currency?: string; Savings?: { Percentage?: number } };
      DeliveryInfo?: { IsFreeShippingEligible?: boolean };
      Availability?: { Type?: string };
    }[];
  };
};

export const amazonAdapter: AffiliateAdapter = {
  merchantName: "Amazon",

  isConfigured() {
    return Boolean(
      process.env.AMAZON_ACCESS_KEY &&
        process.env.AMAZON_SECRET_KEY &&
        process.env.AMAZON_PARTNER_TAG
    );
  },

  async fetchOffers(query: string, country: CountryCode = "IN"): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[amazonAdapter] not configured — mock mode, returning []");
      return [];
    }

    const cfg = PAAPI_ENDPOINTS[country] ?? PAAPI_ENDPOINTS.IN;
    const payload = JSON.stringify({
      Keywords: query,
      SearchIndex: "All",
      ItemCount: 5,
      PartnerTag: process.env.AMAZON_PARTNER_TAG!,
      PartnerType: "Associates",
      Marketplace: cfg.marketplace,
      Resources: [
        "Images.Primary.Large",
        "ItemInfo.Title",
        "ItemInfo.ByLineInfo",
        "ItemInfo.ManufactureInfo",
        "Offers.Listings.Price",
        "Offers.Listings.DeliveryInfo.IsFreeShippingEligible",
        "Offers.Listings.Availability.Type",
      ],
    });

    const headers = signPaapiHeaders(
      payload,
      cfg.host,
      cfg.region,
      process.env.AMAZON_ACCESS_KEY!,
      process.env.AMAZON_SECRET_KEY!
    );

    const res = await fetch(`https://${cfg.host}/paapi5/searchitems`, {
      method: "POST",
      headers,
      body: payload,
    });
    if (!res.ok) {
      throw new Error(`Amazon PA-API failed (${res.status})`);
    }
    const json = (await res.json()) as { SearchResult?: { Items?: PaapiItem[] } };
    const items = json.SearchResult?.Items ?? [];

    return items
      .filter((it) => it.Offers?.Listings?.[0]?.Price?.Amount)
      .map((it) => {
        const listing = it.Offers!.Listings![0];
        return {
          externalId: it.ASIN,
          title: it.ItemInfo?.Title?.DisplayValue,
          brand: it.ItemInfo?.ByLineInfo?.Brand?.DisplayValue,
          modelNumber: it.ItemInfo?.ManufactureInfo?.Model?.DisplayValue,
          imageUrl: it.Images?.Primary?.Large?.URL,
          price: listing.Price!.Amount!,
          currency: listing.Price?.Currency || "INR",
          country,
          discountPct: listing.Price?.Savings?.Percentage,
          shipping: listing.DeliveryInfo?.IsFreeShippingEligible ? "Free" : "Standard",
          inStock: listing.Availability?.Type !== "OutOfStock",
          productUrl: it.DetailPageURL,
        };
      });
  },

  buildDeepLink(productUrl: string, subId?: string) {
    const tag = process.env.AMAZON_PARTNER_TAG || "MOCK_TAG";
    return appendTracking(productUrl, {
      affiliateParam: { key: "tag", value: tag },
      subId,
      subIdKey: "ascsubtag",
      utmCampaign: "product-page",
    });
  },
};
