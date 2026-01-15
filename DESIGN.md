# Example App: Mini-CRM

> A contact and deal management app designed to exercise ALL proto-form edge cases.

## Why This App?

A CRM naturally requires every validation pattern we need to test:
- Complex nested forms (contact with addresses)
- Money fields (int64 precision)
- Status enums with transitions
- Repeated items (products in a deal)
- Discriminated unions (activity types)
- Maps (custom fields)
- Various string formats (email, phone, URL)

---

## Edge Cases Covered

### 1. Scalar Types

| Proto Type | Example Field | Validation |
|------------|---------------|------------|
| `string` | `contact.name` | `min_len=2, max_len=100` |
| `string` | `contact.email` | `email=true` |
| `string` | `contact.id` | `uuid=true` |
| `string` | `company.website` | `uri=true` |
| `string` | `contact.phone` | `pattern="^\\+?[0-9]{10,15}$"` |
| `int32` | `deal.probability` | `gte=0, lte=100` |
| `int64` | `deal.value_cents` | `gte=0` (money precision) |
| `float` | `product.discount_percent` | `gte=0, lte=100` |
| `bool` | `contact.is_active` | const validation |
| `bytes` | `attachment.data` | `max_len=10485760` (10MB) |

### 2. Enums

```protobuf
enum ContactStatus {
  CONTACT_STATUS_UNSPECIFIED = 0;
  CONTACT_STATUS_LEAD = 1;
  CONTACT_STATUS_PROSPECT = 2;
  CONTACT_STATUS_CUSTOMER = 3;
  CONTACT_STATUS_CHURNED = 4;
}

enum DealStage {
  DEAL_STAGE_UNSPECIFIED = 0;
  DEAL_STAGE_QUALIFICATION = 1;
  DEAL_STAGE_PROPOSAL = 2;
  DEAL_STAGE_NEGOTIATION = 3;
  DEAL_STAGE_CLOSED_WON = 4;
  DEAL_STAGE_CLOSED_LOST = 5;
}
```

### 3. Nested Messages

```protobuf
message Contact {
  Address billing_address = 10;   // optional nested
  Address shipping_address = 11;  // optional nested
}

message Address {
  string street = 1;
  string city = 2 [(buf.validate.field).required = true];
  string state = 3;
  string postal_code = 4 [(buf.validate.field).string.pattern = "^[0-9]{5}(-[0-9]{4})?$"];
  string country = 5 [(buf.validate.field).string = {in: ["US", "CA", "UK", "DE", "FR"]}];
}
```

### 4. Repeated Fields

```protobuf
message Contact {
  repeated string tags = 7 [(buf.validate.field).repeated = {
    min_items: 0,
    max_items: 10,
    unique: true
  }];
}

message Deal {
  repeated Product products = 6 [(buf.validate.field).repeated = {
    min_items: 1,
    max_items: 50
  }];
}
```

### 5. Maps

```protobuf
message Contact {
  map<string, string> custom_fields = 12 [(buf.validate.field).map = {
    max_pairs: 20,
    keys: {string: {min_len: 1, max_len: 50}},
    values: {string: {max_len: 500}}
  }];
}
```

### 6. Oneofs (Discriminated Unions)

```protobuf
message Activity {
  string id = 1;
  string contact_id = 2;
  google.protobuf.Timestamp created_at = 3;

  oneof activity_type {
    option (buf.validate.oneof).required = true;

    CallActivity call = 10;
    EmailActivity email = 11;
    MeetingActivity meeting = 12;
    NoteActivity note = 13;
  }
}

message CallActivity {
  int32 duration_seconds = 1 [(buf.validate.field).int32.gt = 0];
  CallOutcome outcome = 2;
}

message EmailActivity {
  string subject = 1 [(buf.validate.field).string = {min_len: 1, max_len: 200}];
  string body = 2 [(buf.validate.field).string.max_len = 50000];
  repeated string recipient_emails = 3 [(buf.validate.field).repeated = {
    min_items: 1,
    items: {cel: [{id: "email", expression: "this.isEmail()"}]}
  }];
}

message MeetingActivity {
  string location = 1;
  repeated string attendee_emails = 2 [(buf.validate.field).repeated.min_items = 1];
  google.protobuf.Duration duration = 3;
  google.protobuf.Timestamp scheduled_at = 4 [(buf.validate.field).required = true];
}

message NoteActivity {
  string content = 1 [(buf.validate.field).string = {min_len: 1, max_len: 10000}];
}
```

### 7. Well-Known Types

| Type | Example Field | Notes |
|------|---------------|-------|
| `google.protobuf.Timestamp` | `contact.created_at` | → JS Date |
| `google.protobuf.Duration` | `meeting.duration` | → JS number (ms) or object |
| `google.protobuf.StringValue` | `contact.middle_name` | → nullable string |

### 8. Optional vs Required

```protobuf
message Contact {
  // Required (no optional keyword, has validation)
  string name = 2 [(buf.validate.field).required = true];
  string email = 3 [(buf.validate.field).required = true];

  // Optional (explicit)
  optional string company = 5;
  optional string website = 6;

  // Optional nested (message fields are optional by default in proto3)
  Address billing_address = 10;
}
```

### 9. Int64 Precision (Money)

```protobuf
message Deal {
  // Store money as cents to avoid float precision issues
  // int64 can represent up to ~$92 quadrillion in cents
  int64 value_cents = 4 [(buf.validate.field).int64.gte = 0];

  string currency = 5 [(buf.validate.field).string = {
    in: ["USD", "EUR", "GBP", "INR", "JPY"]
  }];
}

message Product {
  int64 unit_price_cents = 3 [(buf.validate.field).int64.gte = 0];
}
```

**Form Handling:** Display as dollars, store as cents. Transform on submit.

### 10. Cross-Field Validation (CEL)

```protobuf
message Deal {
  option (buf.validate.message).cel = {
    id: "closed_deal_requires_outcome",
    message: "Closed deals must have a close reason",
    expression: "this.stage != DEAL_STAGE_CLOSED_WON && this.stage != DEAL_STAGE_CLOSED_LOST || this.close_reason != ''"
  };

  DealStage stage = 3;
  string close_reason = 8;
}
```

### 11. Bulk/Import Operations

```protobuf
message ImportContactsRequest {
  repeated Contact contacts = 1 [(buf.validate.field).repeated = {
    min_items: 1,
    max_items: 1000
  }];

  ImportOptions options = 2;
}

message ImportOptions {
  bool skip_duplicates = 1;
  bool update_existing = 2;
  repeated string fields_to_update = 3;
}
```

---

## App Structure

```
example-app/
├── proto/
│   ├── buf.yaml
│   ├── buf.gen.yaml
│   ├── common/
│   │   └── types.proto          # Shared types (Address, Money, etc.)
│   └── crm/
│       ├── contact.proto        # Contact messages
│       ├── deal.proto           # Deal messages
│       ├── activity.proto       # Activity with oneof
│       └── service.proto        # RPC definitions
│
├── server/                      # Go backend
│   ├── go.mod
│   ├── cmd/api/main.go
│   └── internal/
│       ├── gen/                 # Generated Go code
│       └── handlers/            # HTTP handlers
│
└── client/                      # React frontend
    ├── package.json
    ├── src/
    │   ├── gen/                 # Generated TypeScript + Zod
    │   ├── components/          # Form components
    │   ├── hooks/               # useProtoForm, etc.
    │   └── pages/               # Contact, Deal forms
    └── vite.config.ts
```

---

## Forms to Build

### 1. Contact Form
- Basic info (name, email, phone)
- Tags (array field with add/remove)
- Status dropdown (enum)
- Billing/Shipping addresses (nested, collapsible)
- Custom fields (dynamic key-value pairs)

### 2. Deal Form
- Basic info (title, value, currency)
- Stage dropdown with probability auto-fill
- Products (field array with quantity, price, discount)
- Expected close date (date picker → Timestamp)

### 3. Activity Form
- Activity type selector (shows different fields per type)
- Call: duration, outcome
- Email: recipients (array), subject, body
- Meeting: location, attendees, duration, scheduled time
- Note: content

### 4. Import Form
- File upload / paste JSON
- Bulk validation preview
- Options checkboxes

---

## Validation Flow

```
User fills form
       │
       ▼
Zod schema validates (generated from proto)
       │
       ▼
Transform form data → Proto message
       │
       ▼
(Optional) protovalidate-es runtime check
       │
       ▼
Submit to Go API
       │
       ▼
protovalidate-go validates (same rules!)
       │
       ▼
Process and respond
```

---

## Success Criteria

1. **Type Safety**: No `any` types, full inference from proto
2. **Validation Parity**: Same error messages from Zod and protovalidate
3. **Form UX**: Proper error display, field-level validation
4. **Edge Cases**: All patterns from the table above working
5. **Code Generation**: `buf generate` produces working Zod schemas
