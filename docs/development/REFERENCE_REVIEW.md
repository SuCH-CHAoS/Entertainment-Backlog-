# Workspace and architectural reference review

On 16 December 2026 the workspace contained unrelated projects with their own Git repositories and instructions. No parent-level AGENTS.md applied. The existing projects were left unchanged.

Created a separate `media-library` directory. The workstation had PowerShell 5.1, Node 26.15.0, npm 11.21.3 and Git 2.56.1.windows.2. Use repository-local tools through npm scripts. No media-library dependencies or configuration existed at inspection.

[CHAOS-OS](https://github.com/SuCH-CHAoS/CHAoS-OS) and its [README](https://raw.githubusercontent.com/SuCH-CHAoS/CHAoS-OS/main/README.md) were reviewed read-only. Its documented separation of UI components, services, shared contracts, Cloudflare helpers, backend functions and migrations informs the new boundaries. Its desktop/window system and effects are unrelated to this product and are not copied. The reference's described always-on motion behavior also does not override this project's reduced-motion requirement.

The reference README contains a website link, but the owner explicitly marked the intended creator URL as pending. Do not auto-fill it from the reference. No creator biography, logo, production URL or donation link was inferred. The brief is preserved separately as the initial requirements source.
