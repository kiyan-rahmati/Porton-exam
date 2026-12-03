# Proton Exam Website

This is the static product website and documentation built with Ruby and Jekyll.

## Local development

Requirements: Ruby and Bundler.

```bash
cd website
bundle install
bundle exec jekyll serve
```

Open `http://127.0.0.1:4000/Porton-exam/`.

Build the static output:

```bash
bundle exec jekyll build
```

The generated site is written to `_site/`. It contains static files only.

## GitHub Pages

The repository workflow at `.github/workflows/pages.yml` builds this directory with Jekyll and deploys it to GitHub Pages. In the repository, enable Pages with **GitHub Actions** as the build and deployment source.

The website is separate from the Proton Exam application. It does not host the Node.js API, user accounts, or the live exam system.
