import "server-only";
import { callApi } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

type Schemas = components["schemas"];
export type RewardOffer = Schemas["RewardOfferAdminOut"];
export type Redemption = Schemas["RedemptionAdminOut"];
export type RedemptionStatus = Schemas["RedemptionStatus"];
export type RewardKind = Schemas["RewardKind"];
export type MobileOperator = Schemas["MobileOperator"];

/** Number of exchange requests shown per page. */
export const REDEMPTIONS_PAGE_SIZE = 10;

/** Every offer, active or not, in display order. */
export function loadOffers() {
  return callApi((api) => api.GET("/api/v1/admin/rewards/offers"));
}

/** One page of exchange requests in the given status. */
export function loadRedemptions(status: RedemptionStatus, page: number) {
  return callApi((api) =>
    api.GET("/api/v1/admin/rewards/redemptions", {
      params: {
        query: { status, offset: (page - 1) * REDEMPTIONS_PAGE_SIZE, limit: REDEMPTIONS_PAGE_SIZE },
      },
    }),
  );
}

export const kindLabels: Record<RewardKind, string> = {
  credit: "Crédit téléphonique",
  data: "Internet mobile",
  autre: "Autre",
};

export const operatorLabels: Record<MobileOperator, string> = {
  orange: "Orange",
  mtn: "MTN",
  cellcom: "Cellcom",
};

export const redemptionStatusLabels: Record<RedemptionStatus, string> = {
  en_attente: "À servir",
  servie: "Servie",
  refusee: "Refusée",
};
