# Integration and Credentials Checklist

Before a product launch, obtain only the integrations its verified owner needs; store secrets in managed environment settings, never Git or Vite variables.

| Integration | Current state | Needed before launch |
|---|---|---|
| PostgreSQL | Local Compose | Managed production instance, TLS, backups, restore test |
| Hosting/domain/HTTPS | Not configured | Owner-selected provider, domain, DNS, TLS |
| Email/SMS | Not configured | Verified sender, templates, consent, delivery monitoring |
| Payments | Not configured | Merchant account, webhook/signature validation, refund and tax policy |
| Media storage | Local product upload directories | Durable private/public bucket policy, limits, backup/retention |
| Analytics/CRM/calendar | Not configured | Product owner approval, privacy review, least-privilege credentials |
| Healthcare operations | Not configured | Clinic identity, verified clinicians, privacy/retention/security review |

Never substitute invented credentials, live business details, or fake production results.
