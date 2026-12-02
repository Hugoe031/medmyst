# Security Policy

## Supported versions

MedMyst is shipped from `master`. Only the latest published build and the current
`master` branch receive security fixes.

## Reporting a vulnerability

Please use GitHub's private vulnerability reporting:

1. Open the **Security** tab of this repository.
2. Choose **Report a vulnerability**.
3. Include the affected screen or file, reproduction steps, and impact.

Do not open a public issue for a suspected vulnerability. You should receive an
initial response within a few days. Please allow time for a fix before public
disclosure.

## Secrets and signing material

This repository must never contain real signing or service secrets.

- `android/keystore.properties`, `*.jks`, `*.keystore`, `*.p12`, `*.pfx`,
  `google-services.json`, and `.env*` are ignored by Git.
- `android/keystore.properties.example` contains placeholders only.
- The Android upload key must be stored outside the repository and backed up in
  an encrypted vault. It is never committed, attached to a release, or pasted
  into an issue.
- GitHub secret scanning and push protection are enabled for this repository.

If signing material is ever exposed:

1. Treat the key and password as compromised immediately.
2. Generate a new upload key and password, then rebuild and re-sign the release.
3. Reset the upload key in Play Console if the app is already published.
4. Rewrite Git history to remove the secret, force-push, and ask GitHub Support
   to purge cached views of the old commits.
5. Rotate the same password anywhere else it was reused.

## Dependency and build hygiene

- CI runs `npm ci --ignore-scripts` and `npm audit --audit-level=high`.
- GitHub Actions are pinned to full commit SHAs.
- Dependabot checks npm and GitHub Actions weekly.
- Android release builds disable backups, cleartext traffic, and debugging.
