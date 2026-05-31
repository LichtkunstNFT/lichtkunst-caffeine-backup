import List "mo:core/List";
import Runtime "mo:core/Runtime";
import CategoryLib "../lib/categories";
import Types "../types/categories";

/// Public API surface for the categories domain.
/// State is injected via mixin parameters.
/// Note: nextCategoryId cannot be incremented here since it's passed by value (Nat).
/// The addCategory function returns the new id; main.mo must manage nextCategoryId separately.
mixin (
  categories : List.List<Types.Category>,
  isAdmin : Principal -> Bool,
) {

  /// Return all categories sorted by order ascending.
  public query func getCategories() : async [Types.Category] {
    CategoryLib.getAll(categories);
  };

  /// Admin: delete a category by id.
  public shared ({ caller }) func deleteCategory(id : Nat) : async Bool {
    if (not isAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins can delete categories");
    };
    CategoryLib.delete(categories, id);
  };

  /// Admin: batch-update the order of multiple categories at once.
  /// `updates` is a list of (categoryId, newOrder) pairs.
  public shared ({ caller }) func updateCategoryOrder(updates : [(Nat, Nat)]) : async { #ok; #err : Text } {
    if (not isAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins can reorder categories");
    };
    CategoryLib.updateOrder(categories, updates);
  };

};
