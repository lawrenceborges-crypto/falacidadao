# Fala Cidadao - Data Safety / App Privacy Draft

Date: 2026-07-09

This document maps the current app behavior to store privacy questionnaires. It must be reviewed against the final production build before submission.

## Data Collection

The app collects or may collect user-provided data:

- Name
- Email address
- Phone / WhatsApp
- Date of birth
- Neighborhood or location reference
- Password credential, stored only as a server-side hash
- Report text
- Optional images, videos or documents sent by the user
- Marketing and communication preferences

The app collects or may collect technical data:

- Authentication token
- Email confirmation records
- Access/security logs
- Advertisement impressions and clicks
- Device/browser technical signals when processed by hosting infrastructure

## Purpose

Data is used for:

- Account creation and authentication
- Email confirmation
- Citizen report submission and follow-up
- Journalistic triage and editorial handling
- User communication
- Security and fraud prevention
- Legal/privacy preference management
- Advertising measurement
- Product/service operation

## Sharing

Possible sharing or access:

- Jornal de Uberaba authorized staff
- Technical service providers for hosting, database, e-mail delivery and infrastructure
- Public/editorial use of user-submitted content when applicable under the accepted terms

## Advertising

The app displays advertisements and records:

- impression event;
- click event;
- campaign/ad identifier;
- deduplication event key.

No third-party ad SDK is currently integrated in the repository.

## Sensitive Data

The app can receive sensitive information inside user-submitted reports or media. Users must be instructed not to submit unnecessary third-party personal data. Editorial handling must follow applicable law and internal policy.

## Children

The app is not designed as a child-directed product. Store age rating forms must be answered according to the final content and target audience.

## Security Practices

Implemented:

- API authentication token
- Password hashing
- Email confirmation
- PostgreSQL persistence
- Admin permission checks
- Production configuration checks
- HTTPS-ready deployment configuration

Pending for real production:

- Public HTTPS deployment
- Real SMTP provider
- Production secrets
- Final backup policy
- Operational incident process

## Store Answers To Confirm

- Data collection: Yes
- Data encrypted in transit: Yes, after HTTPS deployment
- User account creation: Yes
- Account deletion request path: TODO_DEFINE_ACCOUNT_DELETION_PROCESS
- Privacy policy URL: TODO_PUBLIC_PRIVACY_POLICY_URL
- Data deletion request email: `falacidadao@jornaldeuberaba.com.br`
- Third-party advertising SDK: No, unless added later
- Government/COVID/financial/medical claims: No, unless app content changes

## Mandatory Review Before Submission

Review this file after:

- final API URL is configured;
- final privacy policy is published;
- screenshots are generated from release build;
- production SMTP and hosting are active;
- legal/privacy owner approves the declarations.
