# Form & Space — Database design

- `ArchitectureProject`: unique slug, project category, title, client only if approved, location, year, area, short summary, brief/story, materials, specifications JSON, publication/archive flags and SEO metadata.
- `ArchitectureImage`: project relation, approved URL/storage reference, descriptive alt, sort order and visibility.
- `ArchitectureService`: unique slug, title, summary/body, ordering and publication.
- `ArchitectureTeamMember`: name, role, approved biography/portrait URL and publication.
- `ArchitectureInquiry`: name, email, phone, project type, optional project relation, quote/consultation intent, scope, budget/timeframe, preferred date, lifecycle status and timestamps.

Use soft archive for projects to retain inquiry history. Index public publication/category/year and staff inquiry status/creation time. Never automatically seed fictitious commissions.
