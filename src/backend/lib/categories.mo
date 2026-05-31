import List "mo:core/List";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Types "../types/categories";

/// Domain logic for category management.
/// All functions are stateless — caller injects the `categories` list.
module {

  public type Category = Types.Category;

  /// Return all categories sorted ascending by `order`, deduplicated by both id and name.
  public func getAll(categories : List.List<Category>) : [Category] {
    // Deduplicate by BOTH id and name — guards against any duplicate seeding scenario
    let seenIds = List.empty<Nat>();
    let seenNames = List.empty<Text>();
    let deduped = List.empty<Category>();
    for (cat in categories.values()) {
      let idNew = seenIds.find(func(n : Nat) : Bool { n == cat.id }) == null;
      let nameNew = seenNames.find(func(t : Text) : Bool { Text.equal(t, cat.name) }) == null;
      if (idNew and nameNew) {
        seenIds.add(cat.id);
        seenNames.add(cat.name);
        deduped.add(cat);
      };
    };
    deduped.toArray().sort(func(a : Category, b : Category) = Nat.compare(a.order, b.order));
  };

  /// Append a new category; assign the next available order value.
  /// Returns the new category and the next incremented id.
  public func add(
    categories : List.List<Category>,
    nextId : Nat,
    name : Text,
    description : Text,
  ) : (Category, Nat) {
    let ord = categories.size();
    let cat : Category = { id = nextId; name = name; description = description; order = ord };
    categories.add(cat);
    (cat, nextId + 1);
  };

  /// Replace name/description of an existing category.
  /// Returns false when the id is not found.
  public func update(
    categories : List.List<Category>,
    id : Nat,
    newName : Text,
    newDescription : Text,
  ) : Bool {
    switch (categories.findIndex(func(c : Category) : Bool { c.id == id })) {
      case null { false };
      case (?idx) {
        let existing = categories.at(idx);
        categories.put(idx, { existing with name = newName; description = newDescription });
        true;
      };
    };
  };

  /// Remove a category by id.
  /// Returns false when the id is not found.
  public func delete(categories : List.List<Category>, id : Nat) : Bool {
    switch (categories.findIndex(func(c : Category) : Bool { c.id == id })) {
      case null { false };
      case (?_) {
        let arr = categories.toArray();
        categories.clear();
        for (cat in arr.vals()) {
          if (cat.id != id) {
            categories.add(cat);
          };
        };
        true;
      };
    };
  };

  /// Apply a batch of (categoryId, newOrder) pairs atomically.
  /// Returns #err when any id is unknown.
  public func updateOrder(
    categories : List.List<Category>,
    updates : [(Nat, Nat)],
  ) : { #ok; #err : Text } {
    // Validate all ids first
    for ((id, _) in updates.vals()) {
      switch (categories.findIndex(func(c : Category) : Bool { c.id == id })) {
        case null { return #err("Category id not found: " # id.toText()) };
        case (?_) {};
      };
    };
    // Apply updates
    for ((id, newOrder) in updates.vals()) {
      switch (categories.findIndex(func(c : Category) : Bool { c.id == id })) {
        case null {};
        case (?idx) {
          let existing = categories.at(idx);
          categories.put(idx, { existing with order = newOrder });
        };
      };
    };
    #ok;
  };

};
