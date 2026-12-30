# Contributing to Company Policy Assistant

Thanks for helping improve the project. Documentation fixes, reproducible bug reports and examples using fictional data are especially welcome.

## Make a change

1. Fork [the repository](https://github.com/Aakashpathak805/rag-company-policy-assistant/fork) on GitHub.
2. Replace `YOUR_USERNAME` with your GitHub username and run the following commands.

   ```bash
   git clone https://github.com/YOUR_USERNAME/rag-company-policy-assistant.git
   cd rag-company-policy-assistant
   git switch -c docs/clarify-setup
   ```

3. Choose a descriptive branch name for your own change. Keep each pull request focused on one issue.
4. For documentation, preview the Markdown and check links and diagrams. For code changes, follow the [quick start](README.md#quick-start) and run the affected scripts with approved sample data. There is no automated test suite yet.
5. Stage only the files you intended to change. For a README update, use the following example.

   ```bash
   git add README.md
   git diff --cached
   git commit -m "docs: clarify local setup"
   git push -u origin HEAD
   ```

## Open a pull request

On GitHub, select **Compare & pull request** and target the original project's `main` branch. Explain what changed, why it helps and how you checked it. Link related issues and mention any checks you could not run.

Keep API keys, local environment files, confidential PDFs and raw ingestion logs out of commits, issues and screenshots.
