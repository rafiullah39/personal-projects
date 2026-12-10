# Project DOCX handbooks

Nine handbooks in this directory are generated from the current Markdown documents under `docs/projects/`. Each includes a cover, implementation-status note, project summary table, requirements, architecture, data model, API, testing/security, deployment and user-guide chapters. Mermaid source diagrams are preserved in monospaced blocks.

Regenerate them from the repository root with:

```bash
python3 scripts/generate_project_docx.py
```

The source Markdown remains authoritative. Review and regenerate these files whenever a product's requirements or implemented scope changes. The generated date is UTC; no handbook implies a production deployment.
