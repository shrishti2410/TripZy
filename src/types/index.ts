/** Shared domain and API types for the travel booking app. */

export type EntityId = string;

export type BookingDraft = {
  type: "flight" | "hotel";
  entityId: EntityId;
};
