module {

  /// Category as stored in the actor state.
  /// `order` drives drag-to-reorder; lower values appear first.
  public type Category = {
    id : Nat;
    name : Text;
    description : Text;
    order : Nat;
  };

  /// Old Category shape (before the `order` field was added).
  /// Kept here so migration.mo can reference it cleanly.
  public type OldCategory = {
    id : Nat;
    name : Text;
    description : Text;
  };

};
