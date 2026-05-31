import List "mo:core/List";
import Map "mo:core/Map";
import Order "mo:core/Order";

import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Time "mo:core/Time";



actor {

  // ── Admin principals ──────────────────────────────────────────────────────
  let adminPrincipals : [Principal] = [
    Principal.fromText("uorkh-nazas-r5n3p-kj44w-gwm4i-liaj3-jqjll-ws44w-7dlve-3mshw-sae"),
    Principal.fromText("kcznz-vfjcj-xmtzc-aw23m-th6f7-43fd3-ytu3i-ot3ig-nuwnj-oba6h-fqe"),
    Principal.fromText("d5t6k-adjdl-ak3tk-xi2mp-lpwl2-wx2mt-35n2k-xy7nd-l5kbv-cyb6v-mqe"),
    Principal.fromText("3v75a-wjltj-sunb6-sasdr-dqqeh-ckksg-tchoh-dhopt-ufuqd-fiezq-kqe"),
    Principal.fromText("22kws-4bakc-bygdt-7v6cz-zd6xa-asw3m-bzgau-fxyln-7hljo-vlcp3-kqe"),
  ];

  // ── ICRC-7 Types ─────────────────────────────────────────────────────────
  public type Account = {
    owner : Principal;
    subaccount : ?Blob;
  };

  public type NFTMetadata = {
    name : Text;
    description : Text;
    imageUrl : Text;
    attributes : [(Text, Text)];
    categories : [Nat];
  };

  // Value type for ICRC-7 metadata responses
  public type Value = {
    #Nat : Nat;
    #Int : Int;
    #Text : Text;
    #Blob : Blob;
    #Bool : Bool;
    #Array : [Value];
    #Map : [(Text, Value)];
  };

  // ── Category Types ────────────────────────────────────────────────────────
  public type Category = {
    id : Nat;
    name : Text;
    description : Text;
    order : Nat;
  };

  func isAdminPrincipal(p : Principal) : Bool {
    for (ap in adminPrincipals.vals()) {
      if (Principal.equal(ap, p)) return true;
    };
    false;
  };

  func attributesToValues(attrs : [(Text, Text)]) : [Value] {
    attrs.map(func(kv : (Text, Text)) : Value {
      let (traitType, traitValue) = kv;
      #Map ([("trait_type", #Text traitType), ("value", #Text traitValue)])
    });
  };

  public type TransferArg = {
    token_id : Nat;
    from_subaccount : ?Blob;
    to : Account;
    memo : ?Blob;
    created_at_time : ?Nat64;
  };

  public type TransferError = {
    #NonExistingTokenId;
    #InvalidRecipient;
    #Unauthorized;
    #TooOld;
    #CreatedInFuture : { ledger_time : Nat64 };
    #Duplicate : { duplicate_of : Nat };
    #GenericError : { error_code : Nat; message : Text };
  };

  public type TransferResult = {
    #Ok : Nat;
    #Err : TransferError;
  };

  // ── Internal token storage ────────────────────────────────────────────────
  // token_id → metadata
  let tokenMetadata = Map.empty<Nat, NFTMetadata>();
  // token_id → owner account (owner principal text, subaccount blob as ?Text)
  let tokenOwners = Map.empty<Nat, Account>();
  var nextTokenId : Nat = 0;

  // ── Newsletter storage ────────────────────────────────────────────────────
  let subscribers = Map.empty<Text, Int>();

  // ── Category storage ──────────────────────────────────────────────────────
  let categories = List.empty<Category>();
  var nextCategoryId : Nat = 0;
  var _categoriesInitialized : Bool = false;

  // Seed default categories only once — primary guard is categories.size() == 0
  // so even if the flag somehow resets, duplicates are never added.
  if (categories.size() == 0) {
    let defaults : [(Text, Text)] = [
      ("Lichtkunstprojekte", "Lichtkunst-Installationen und -Projekte"),
      ("Tafelmalerei", "Klassische Tafelmalerei und Gemälde"),
      ("Grafische Werke", "Druckgrafik, Zeichnungen und grafische Arbeiten"),
      ("Plastik", "Plastiken und dreidimensionale Kunstwerke"),
      ("Sky Art", "Himmelskunst in der Tradition von Otto Piene"),
      ("Land Art", "Erdkunst und Kunst im Freiraum"),
    ];
    for ((name, desc) in defaults.vals()) {
      let cat : Category = { id = nextCategoryId; name = name; description = desc; order = nextCategoryId };
      categories.add(cat);
      nextCategoryId += 1;
    };
    _categoriesInitialized := true;
  };

  // ── Collection metadata ───────────────────────────────────────────────────
  let collectionName : Text = "Lichtkunst - Istvan Seidel";
  let collectionSymbol : Text = "LICHT";
  let collectionDescription : Text = "Unique NFTs from ephemeral light art phenomena by Istvan Seidel (Lichtkünstler). Each artwork captures a moment where light portrays itself.";

  // ── ICRC-7 Standard Queries ───────────────────────────────────────────────

  public query func icrc7_name() : async Text {
    collectionName;
  };

  public query func icrc7_symbol() : async Text {
    collectionSymbol;
  };

  public query func icrc7_total_supply() : async Nat {
    tokenMetadata.size();
  };

  public query func icrc7_collection_metadata() : async [(Text, Value)] {
    [
      ("icrc7:name", #Text (collectionName)),
      ("icrc7:symbol", #Text (collectionSymbol)),
      ("icrc7:description", #Text (collectionDescription)),
      ("icrc7:total_supply", #Nat (tokenMetadata.size())),
    ];
  };

  public query func icrc7_token_metadata(tokenIds : [Nat]) : async [?[(Text, Value)]] {
    tokenIds.map(
      func(id : Nat) : ?[(Text, Value)] {
        switch (tokenMetadata.get(id)) {
          case null { null };
          case (?meta) {
            ?[
              ("icrc7:token_id", #Nat (id)),
              ("icrc7:name", #Text (meta.name)),
              ("icrc7:description", #Text (meta.description)),
              ("icrc7:image", #Text (meta.imageUrl)),
              ("icrc7:attributes", #Array (attributesToValues(meta.attributes))),
              // Non-prefixed keys for frontend compatibility
              ("name", #Text (meta.name)),
              ("description", #Text (meta.description)),
              ("attributes", #Array (attributesToValues(meta.attributes))),
              ("categories", #Array (meta.categories.map(func(n : Nat) : Value { #Nat n }))),
            ];
          };
        };
      }
    );
  };

  public query func icrc7_owner_of(tokenIds : [Nat]) : async [?Account] {
    tokenIds.map(
      func(id : Nat) : ?Account { tokenOwners.get(id) }
    );
  };

  public query func icrc7_balance_of(accounts : [Account]) : async [Nat] {
    accounts.map(
      func(account : Account) : Nat {
        var count : Nat = 0;
        for ((_, owner) in tokenOwners.entries()) {
          if (Principal.equal(owner.owner, account.owner)) {
            count += 1;
          };
        };
        count;
      }
    );
  };

  public query func icrc7_tokens(prev : ?Nat, take : ?Nat) : async [Nat] {
    let limit = switch (take) { case (?n) n; case null 100 };
    let allIds = tokenMetadata.keys().toArray();
    let startIdx = switch (prev) {
      case null { 0 };
      case (?p) {
        switch (allIds.findIndex(func(id : Nat) : Bool { id == p })) {
          case null { 0 };
          case (?i) { i + 1 };
        };
      };
    };
    allIds.sliceToArray(startIdx, startIdx + limit);
  };

  public query func icrc7_tokens_of(account : Account, prev : ?Nat, take : ?Nat) : async [Nat] {
    let limit = switch (take) { case (?n) n; case null 100 };
    var ownedIds : [Nat] = [];
    for ((id, owner) in tokenOwners.entries()) {
      if (Principal.equal(owner.owner, account.owner)) {
        ownedIds := ownedIds.concat([id]);
      };
    };
    let startIdx = switch (prev) {
      case null { 0 };
      case (?p) {
        switch (ownedIds.findIndex(func(id : Nat) : Bool { id == p })) {
          case null { 0 };
          case (?i) { i + 1 };
        };
      };
    };
    ownedIds.sliceToArray(startIdx, startIdx + limit);
  };

  // ── ICRC-7 Transfer ───────────────────────────────────────────────────────

  public shared ({ caller }) func icrc7_transfer(args : [TransferArg]) : async [?TransferResult] {
    args.map(
      func(arg : TransferArg) : ?TransferResult {
        switch (tokenOwners.get(arg.token_id)) {
          case null {
            ?#Err(#NonExistingTokenId);
          };
          case (?currentOwner) {
            // Owner or admin can transfer
            if (not Principal.equal(currentOwner.owner, caller) and not isAdminPrincipal(caller)) {
              ?#Err(#Unauthorized);
            } else if (arg.to.owner.isAnonymous()) {
              ?#Err(#InvalidRecipient);
            } else {
              tokenOwners.add(arg.token_id, arg.to);
              ?#Ok(arg.token_id);
            };
          };
        };
      }
    );
  };

  // ── Admin: Mint ───────────────────────────────────────────────────────────

  public shared ({ caller }) func mint(to : Account, metadata : NFTMetadata) : async Nat {
    if (not isAdminPrincipal(caller)) {
      Runtime.trap("Unauthorized: Only admins can mint NFTs");
    };
    let tokenId = nextTokenId;
    nextTokenId += 1;
    tokenMetadata.add(tokenId, metadata);
    tokenOwners.add(tokenId, to);
    tokenId;
  };

  // ── Admin: isAdmin query ──────────────────────────────────────────────────

  public query ({ caller }) func isAdmin() : async Bool {
    isAdminPrincipal(caller);
  };

  // ── Admin: clearAllNFTs ───────────────────────────────────────────────────

  public shared ({ caller }) func clearAllNFTs() : async { #ok : Text; #err : Text } {
    if (not isAdminPrincipal(caller)) {
      return #err("Unauthorized: Only admins can clear NFTs");
    };
    tokenMetadata.clear();
    tokenOwners.clear();
    nextTokenId := 0;
    #ok("All NFTs cleared");
  };

  // ── Newsletter ────────────────────────────────────────────────────────────

  public shared func subscribeEmail(email : Text) : async Text {
    let trimmed = email.trim(#char ' ');
    if (trimmed.size() == 0) {
      Runtime.trap("E-Mail darf nicht leer sein");
    };
    if (subscribers.containsKey(trimmed)) {
      return "already_subscribed";
    };
    subscribers.add(trimmed, Time.now());
    "subscribed";
  };

  public query ({ caller }) func getSubscribers() : async [Text] {
    if (not isAdminPrincipal(caller)) {
      Runtime.trap("Unauthorized: Only admins can view subscribers");
    };
    subscribers.keys().toArray();
  };

  public shared ({ caller }) func deleteSubscriber(email : Text) : async () {
    if (not isAdminPrincipal(caller)) {
      Runtime.trap("Unauthorized: Only admins can delete subscribers");
    };
    subscribers.remove(email);
  };

  // ── Categories ────────────────────────────────────────────────────────────

  public query func getCategories() : async [Category] {
    // Deduplicate by BOTH id and name — guards against any duplicate seeding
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
    // Sort by order ascending
    deduped.toArray().sort(func(a : Category, b : Category) : Order.Order = Nat.compare(a.order, b.order));
  };

  public shared ({ caller }) func addCategory(name : Text, description : Text) : async Nat {
    if (not isAdminPrincipal(caller)) {
      Runtime.trap("Unauthorized: Only admins can add categories");
    };
    let id = nextCategoryId;
    let ord = categories.size();
    nextCategoryId += 1;
    categories.add({ id = id; name = name; description = description; order = ord });
    id;
  };

  public shared ({ caller }) func updateCategory(id : Nat, newName : Text, newDescription : Text) : async Bool {
    if (not isAdminPrincipal(caller)) {
      Runtime.trap("Unauthorized: Only admins can update categories");
    };
    switch (categories.findIndex(func(c : Category) : Bool { c.id == id })) {
      case null { false };
      case (?idx) {
        let existing = categories.at(idx);
        categories.put(idx, { existing with name = newName; description = newDescription });
        true;
      };
    };
  };

  public shared ({ caller }) func deleteCategory(id : Nat) : async Bool {
    if (not isAdminPrincipal(caller)) {
      Runtime.trap("Unauthorized: Only admins can delete categories");
    };
    switch (categories.findIndex(func(c : Category) : Bool { c.id == id })) {
      case null { false };
      case (?idx) {
        // Rebuild list without the deleted category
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

  public shared ({ caller }) func assignCategories(tokenId : Nat, categoryIds : [Nat]) : async Bool {
    if (not isAdminPrincipal(caller)) {
      Runtime.trap("Unauthorized: Only admins can assign categories");
    };
    switch (tokenMetadata.get(tokenId)) {
      case null { false };
      case (?meta) {
        tokenMetadata.add(tokenId, { meta with categories = categoryIds });
        true;
      };
    };
  };

  public query func getNFTsByCategory(categoryId : Nat) : async [Nat] {
    var result : [Nat] = [];
    for ((id, meta) in tokenMetadata.entries()) {
      for (cId in meta.categories.vals()) {
        if (cId == categoryId) {
          result := result.concat([id]);
        };
      };
    };
    result;
  };

  // ── Admin: reorder categories ─────────────────────────────────────────────
  // orderedIds: full list of category ids in the desired display order
  public shared ({ caller }) func updateCategoryOrder(orderedIds : [Nat]) : async Bool {
    if (not isAdminPrincipal(caller)) {
      Runtime.trap("Unauthorized: Only admins can reorder categories");
    };
    categories.mapInPlace(
      func(cat : Category) : Category {
        switch (orderedIds.findIndex(func(n : Nat) : Bool { n == cat.id })) {
          case null { cat };
          case (?pos) { { cat with order = pos } };
        };
      }
    );
    true;
  };

};
