# Future Creative Group Website

Official website source code for **Future Creative Group (Pty) Ltd**, a South African IT, security, networking, communications and digital solutions company.

## Overview

The project powers the Future Creative Group corporate website and its related customer-facing web services. It is built primarily with HTML, CSS and JavaScript and includes dedicated pages for services, packages, contact, downloads and the FCG customer portal.

## Technology

- HTML5
- CSS3
- JavaScript
- Responsive web design
- Server-side integrations where required

## Key Areas

- Corporate website and service catalogue
- IT, networking and infrastructure services
- CCTV, access control and security solutions
- VoIP, business email and cloud services
- Website design and digital solutions
- Customer portal
- Contact and support workflows

## Project Structure

```text
/
├── assets/          # CSS, JavaScript, images and shared assets
├── auth/             # Authentication-related pages and resources
├── contact/          # Contact and enquiry pages
├── downloads/        # Customer downloads and resources
├── fcgportal/        # Customer portal application
├── index.html        # Main website entry point
└── packages.html     # Service and package information
```

## Purpose

This repository is maintained for the development, maintenance and controlled deployment of the Future Creative Group website.

## Company

**Future Creative Group (Pty) Ltd**  
South Africa  
Website: https://futurecreativegroup.co.za/

## Repository Notes

### Local preview and checks

Open the repository folder (the folder containing `index.html` and `package.json`) directly in VS Code and start Live Server. Visit `http://127.0.0.1:5500/`.

The site uses root-relative asset and page URLs. Serving a parent folder and opening `/future-creative-group/index.html` will cause missing images and broken links. If working from a parent workspace, set `liveServer.settings.root` to `/future-creative-group` in that workspace's `.vscode/settings.json`, then restart Live Server.

Install development dependencies with `npm ci` and run `npm run check` for the homepage, portfolio, SEO, and estimator checks. Use `npm.cmd` on Windows if PowerShell blocks the npm script wrapper. Live Server previews static pages; PHP-backed forms and portal features require a PHP-enabled development server.

- The `main` branch is the primary production code branch.
- Keep credentials, API keys, private configuration and other secrets out of source control.
- Use descriptive commits and review significant production changes before deployment.

## License

The source code and design assets in this repository are proprietary to Future Creative Group (Pty) Ltd unless otherwise stated.
