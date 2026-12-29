export type DbTable = {
  name: string;
  /** Place in the picture: three columns (0-2) by two rows (0-1). */
  col: 0 | 1 | 2;
  row: 0 | 1;
  /** Main fields only, as [name, type]. The first is the table's key. */
  fields: [name: string, type: string][];
};

export type DbLink = {
  /** The "one" side, as "table.field". */
  from: string;
  to: string;
  /** Can the `to` side have several rows for one `from`? */
  isMany: boolean;
  /** Details copied or an id kept as text, with no reference the database knows about. */
  isLoose?: boolean;
};

export type DatabaseStory = {
  engine: string;
  intro: string;
  tables: DbTable[];
  links: DbLink[];
  points: { title: string; body: string }[];
};

/** Taken from db/migrations in the CiteVault repo. */
export const CITEVAULT_DB: DatabaseStory = {
  engine: "PostgreSQL + pgvector",
  intro:
    "Everything hangs off the user. A document belongs to one user and is split into chunks, the short passages that get searched and cited. The search vectors live in the same database, so there is no second store to keep in sync.",
  tables: [
    { name: "user_identities", col: 0, row: 0, fields: [["id", "uuid"], ["user_id", "uuid"], ["provider", "github | google"], ["provider_user_id", "text"]] },
    { name: "users", col: 1, row: 0, fields: [["id", "uuid"], ["email", "text"], ["password_hash", "text"], ["display_name", "text"]] },
    { name: "documents", col: 2, row: 0, fields: [["id", "uuid"], ["user_id", "uuid"], ["title", "text"], ["status", "text"], ["storage_key", "text"], ["page_count", "integer"]] },
    { name: "token_budgets", col: 0, row: 1, fields: [["user_id", "uuid"], ["day", "date"], ["kind", "text"], ["tokens", "bigint"]] },
    { name: "usage_logs", col: 1, row: 1, fields: [["id", "bigint"], ["user_id", "uuid"], ["doc_id", "uuid"], ["operation", "text"], ["prompt_tokens", "integer"], ["latency_ms", "integer"]] },
    { name: "document_chunks", col: 2, row: 1, fields: [["id", "uuid"], ["doc_id", "uuid"], ["user_id", "uuid"], ["page_number", "integer"], ["content", "text"], ["tsv", "tsvector"], ["embedding", "vector(1536)"]] },
  ],
  links: [
    { from: "users.id", to: "user_identities.user_id", isMany: true },
    { from: "users.id", to: "documents.user_id", isMany: true },
    { from: "users.id", to: "token_budgets.user_id", isMany: true },
    { from: "users.id", to: "usage_logs.user_id", isMany: true },
    { from: "documents.id", to: "usage_logs.doc_id", isMany: true },
    { from: "documents.id", to: "document_chunks.doc_id", isMany: true },
  ],
  points: [
    {
      title: "One row, two kinds of search",
      body: "Each chunk stores its text, a keyword index and an embedding, plus the page it came from. That one row is enough to find a passage and cite it.",
    },
    {
      title: "Ownership is checked by the database",
      body: "A chunk points to its document and its user together, so it can never belong to a different user than its document. Deleting a user removes their documents and chunks too.",
    },
    {
      title: "Limits kept apart from logs",
      body: "Usage logs keep the detail of every AI call. Token budgets hold one running total per user, day and kind, which stays correct when requests arrive at the same moment.",
    },
  ],
};

/** Taken from src/db/schema.sql in the AuditLens repo. */
export const AUDITLENS_DB: DatabaseStory = {
  engine: "SQLite",
  intro:
    "The audit sits in the middle. It belongs to a page, and to whoever started it. Each audit has one result per check, and each check has the issues it found.",
  tables: [
    { name: "users", col: 0, row: 0, fields: [["id", "integer"], ["email", "text, unique"], ["password_hash", "text"], ["created_at", "text"]] },
    { name: "sites", col: 1, row: 0, fields: [["id", "integer"], ["url", "text, unique"], ["created_at", "text"]] },
    { name: "checks", col: 2, row: 0, fields: [["id", "integer"], ["audit_id", "text"], ["type", "text"], ["status", "text"], ["score", "0 to 100"], ["error", "text"]] },
    { name: "sessions", col: 0, row: 1, fields: [["token_hash", "text"], ["user_id", "integer"], ["expires_at", "text"]] },
    { name: "audits", col: 1, row: 1, fields: [["id", "text"], ["site_id", "integer"], ["owner_id", "integer, optional"], ["status", "text"], ["progress", "0 to 100"], ["finished_at", "text"]] },
    { name: "issues", col: 2, row: 1, fields: [["id", "integer"], ["check_id", "integer"], ["title", "text"], ["severity", "text"], ["how_to_fix", "text"], ["priority", "integer"]] },
  ],
  links: [
    { from: "users.id", to: "sessions.user_id", isMany: true },
    { from: "users.id", to: "audits.owner_id", isMany: true },
    { from: "sites.id", to: "audits.site_id", isMany: true },
    { from: "audits.id", to: "checks.audit_id", isMany: true },
    { from: "checks.id", to: "issues.check_id", isMany: true },
  ],
  points: [
    {
      title: "The audits table is the queue",
      body: "A new audit is saved as queued. The worker finds the oldest one and marks it as running in a single statement, so no audit is picked up twice.",
    },
    {
      title: "Pages are stored once",
      body: "Every audit of the same address points to the same site. That makes it easy to find the previous audit and show what changed.",
    },
    {
      title: "Secrets are only stored as hashes",
      body: "Passwords are salted and hashed with scrypt, and login tokens are hashed too. Reading the database is not enough to log in as someone.",
    },
  ],
};

/** Taken from db.js and models/ in the DocBook backend. */
export const DOCBOOK_DB: DatabaseStory = {
  engine: "MongoDB + Mongoose",
  intro:
    "The booking sits in the middle. It belongs to the user who paid, and keeps its own copy of the hospital, doctor and patient details from the moment of booking.",
  tables: [
    { name: "DoctorProfile", col: 0, row: 0, fields: [["_id", "ObjectId"], ["user", "ObjectId"], ["specialization", "String"], ["onlineFee", "Number"], ["timings", "[String]"], ["approval", "String"]] },
    { name: "User", col: 1, row: 0, fields: [["_id", "ObjectId"], ["email", "String"], ["password", "String, hashed"], ["isVerified", "Boolean"]] },
    { name: "Hospital", col: 2, row: 0, fields: [["_id", "ObjectId"], ["name", "String"], ["state", "String"], ["district", "String"], ["location", "GeoJSON point"]] },
    { name: "DoctorDocument", col: 0, row: 1, fields: [["_id", "ObjectId"], ["profile", "ObjectId"], ["kind", "ug | pg"], ["mimeType", "String"], ["data", "Buffer"]] },
    { name: "Booking", col: 1, row: 1, fields: [["_id", "ObjectId"], ["user", "ObjectId"], ["hospitalId", "String"], ["doctorId", "String"], ["patient", "copied details"], ["date, time", "String"], ["fee", "Number"], ["paymentId", "String, unique"]] },
    { name: "Patient", col: 2, row: 1, fields: [["_id", "ObjectId"], ["patientNo", "Number"], ["fullname", "String"], ["age", "Number"], ["contact", "String"]] },
  ],
  links: [
    { from: "User._id", to: "DoctorProfile.user", isMany: false },
    { from: "User._id", to: "Booking.user", isMany: true },
    { from: "DoctorProfile._id", to: "DoctorDocument.profile", isMany: true },
    { from: "DoctorProfile._id", to: "Booking.doctorId", isMany: true, isLoose: true },
    { from: "Hospital._id", to: "Booking.hospitalId", isMany: true, isLoose: true },
    { from: "Patient.fullname", to: "Booking.patient", isMany: true, isLoose: true },
  ],
  points: [
    {
      title: "Bookings remember what was agreed",
      body: "Names and the fee are copied into the booking, so an old appointment still reads correctly if a doctor or hospital changes later.",
    },
    {
      title: "One payment, one booking",
      body: "The Razorpay payment id is unique. If the same payment is confirmed twice, the database can't end up with two bookings.",
    },
    {
      title: "Files stay out of the way",
      body: "Degree certificates have their own collection, so listing doctors never loads them. Hospitals carry a map point with a geo index, which makes finding the nearest ones quick.",
    },
  ],
};

/** Taken from prisma/schema.prisma in the PrintMyCase repo. */
export const PRINTMYCASE_DB: DatabaseStory = {
  engine: "PostgreSQL + Prisma",
  intro:
    "The order ties everything together: who bought it, which case they designed, and where it goes. The design is its own table, because it exists before there is anything to pay for.",
  tables: [
    { name: "User", col: 0, row: 0, fields: [["id", "String"], ["email", "String"], ["phoneNumber", "String?"], ["city", "String?"], ["country", "String?"]] },
    { name: "Order", col: 1, row: 0, fields: [["id", "String"], ["userId", "String"], ["configurationId", "String"], ["shippingAddressId", "String?"], ["billingAddressId", "String?"], ["amount", "Float"], ["isPaid", "Boolean"], ["status", "OrderStatus"], ["createdAt", "DateTime"]] },
    { name: "ShippingAddress", col: 2, row: 0, fields: [["id", "String"], ["name", "String"], ["street", "String"], ["city", "String"], ["postalCode", "String"]] },
    { name: "Configuration", col: 0, row: 1, fields: [["id", "String"], ["imageUrl", "String"], ["croppedImageUrl", "String?"], ["model", "PhoneModel?"], ["material", "CaseMaterial?"], ["finish", "CaseFinish?"], ["color", "CaseColor?"]] },
    { name: "BillingAddress", col: 2, row: 1, fields: [["id", "String"], ["name", "String"], ["street", "String"], ["city", "String"], ["postalCode", "String"]] },
  ],
  links: [
    { from: "User.id", to: "Order.userId", isMany: true },
    { from: "Configuration.id", to: "Order.configurationId", isMany: true },
    { from: "ShippingAddress.id", to: "Order.shippingAddressId", isMany: true },
    { from: "BillingAddress.id", to: "Order.billingAddressId", isMany: true },
  ],
  points: [
    {
      title: "A design fills in step by step",
      body: "The configuration is created when the photo is uploaded. Model, material, finish and colour start empty and are saved as the customer chooses them.",
    },
    {
      title: "Only valid options get in",
      body: "Phone models, materials, finishes, colours and order statuses are fixed lists in the database, so a typo or a made-up option is rejected.",
    },
    {
      title: "Addresses arrive with the payment",
      body: "An order starts unpaid with no address. When Stripe confirms the payment, one update marks it paid and adds the shipping and billing addresses.",
    },
  ],
};
