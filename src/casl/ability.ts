import { AbilityBuilder, createMongoAbility, type MongoAbility } from "@casl/ability";

export type UserRole = "admin" | "venue_owner" | "coach" | "organizer" | "player";
export type Actions = "manage" | "create" | "read" | "update" | "delete";
export type Subjects =
  | "all"
  | "Dashboard"
  | "User"
  | "Venue"
  | "Booking"
  | "Coach"
  | "Event"
  | "Product"
  | "Payment"
  | "Admin";

export type AppAbility = MongoAbility<[Actions, Subjects]>;

export function defineAbilityFor(role?: UserRole): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility);
  if (!role) return build();

  if (role === "admin") {
    can("manage", "all");
    return build();
  }

  can("read", ["Dashboard", "Venue", "Coach", "Event", "Product"]);
  can(["read", "create", "update"], ["Booking", "Payment"]);

  if (role === "venue_owner") can(["create", "update", "delete"], "Venue");
  if (role === "coach") can(["create", "update"], "Coach");
  if (role === "organizer") can(["create", "update", "delete"], "Event");

  return build();
}
