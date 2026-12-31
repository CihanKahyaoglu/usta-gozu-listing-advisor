# Security Policy

## Reporting a vulnerability

Please do not open a public issue. Use **Security → Report a vulnerability** on the GitHub repository, if it is enabled, or contact the maintainer through the [GitHub profile](https://github.com/CihanKahyaoglu). Describe the steps to reproduce and the impact. Never include real API keys in a report.

Only the latest commit on `main` is maintained.

## If an API key leaks

1. Revoke the key in the provider's console and create a new one. Deleting it from a file does not remove it from Git history.
2. Update `.env`, or the "API anahtarı" dialog in the app, with the new key.
3. Check the provider's usage page for calls you did not make.

The measures in place and their known limits are listed under [Security Considerations](README.md#security-considerations).
