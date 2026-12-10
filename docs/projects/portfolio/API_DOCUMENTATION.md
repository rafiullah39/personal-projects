# Personal Projects — API documentation

Base path `/api/portfolio`.

- `POST /inquiries`: `name`, valid `email`, optional `organization`, `subject`, and `message`. Returns a private persisted inquiry reference and `NEW` state; the public frontend only confirms receipt.

Invalid fields return 400; throttling returns 429. There is no public inquiry-list endpoint, email-send adapter, or deployment URL service.
