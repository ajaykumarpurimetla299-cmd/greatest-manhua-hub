
import Link from "next/link";

export const metadata = {
  title: "Terms of Service | Greatest Manhua Hub",
  description:
    "Read the terms and conditions for using Greatest Manhua Hub.",
};

export default function TermsPage() {
  return (
    <main className="legal-page">
      <div className="legal-content">
        <div className="eyebrow">WEBSITE GUIDELINES</div>

        <h1>
          Terms of <span>Service</span>
        </h1>

        <p>Last updated: December 5, 2026</p>

        <p>
          Welcome to Greatest Manhua Hub. By accessing or using
          this website, you agree to these Terms of Service.
          If you do not agree, please discontinue using the website.
        </p>

        <h2>1. Use of the Website</h2>

        <p>
          You agree to use this website only for lawful purposes
          and in accordance with these terms and applicable laws.
        </p>

        <h2>2. User Accounts</h2>

        <ul>
          <li>You are responsible for maintaining your account credentials.</li>
          <li>You must provide accurate information when registering.</li>
          <li>You must not misuse or attempt to compromise another account.</li>
          <li>We may restrict accounts involved in abuse or violations.</li>
        </ul>

        <h2>3. Content and Intellectual Property</h2>

        <p>
          Website content may include original works and works
          distributed under appropriate authorization.
          Copyright and other intellectual property rights
          remain with their respective owners.
        </p>

        <p>
          You must not copy, reproduce, redistribute or commercially
          exploit content without the necessary permission.
        </p>

        <h2>4. Prohibited Activities</h2>

        <ul>
          <li>Attempting unauthorized access to the website or its systems.</li>
          <li>Uploading malicious files or harmful code.</li>
          <li>Scraping or extracting content in violation of applicable rights.</li>
          <li>Interfering with website availability or security.</li>
          <li>Using the website for unlawful purposes.</li>
        </ul>

        <h2>5. Third-Party Services and Links</h2>

        <p>
          The website may use third-party services or contain
          links to external websites. We are not responsible
          for the content, policies or availability of external
          services.
        </p>

        <h2>6. Advertising</h2>

        <p>
          The website may display advertisements provided by
          third-party advertising services. Interactions with
          those advertisements may be subject to the respective
          provider's terms and privacy policies.
        </p>

        <h2>7. Availability and Changes</h2>

        <p>
          We may modify, suspend or discontinue website features
          or content at any time. We aim to maintain availability
          but do not guarantee uninterrupted access.
        </p>

        <h2>8. Disclaimer</h2>

        <p>
          The website is provided on an as-available basis.
          To the extent permitted by applicable law, we disclaim
          warranties that are not expressly provided.
        </p>

        <h2>9. Limitation of Liability</h2>

        <p>
          To the extent permitted by applicable law, Greatest
          Manhua Hub will not be liable for indirect or
          consequential losses arising from use of the website.
        </p>

        <h2>10. Changes to These Terms</h2>

        <p>
          We may update these terms from time to time. Changes
          will be published on this page with a revised date.
        </p>

        <h2>11. Contact</h2>

        <p>
          For questions about these terms, please visit our
          <Link href="/contact"> Contact Us </Link>
          page.
        </p>

        <div className="legal-links">
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact Us</Link>
          <Link href="/privacy">Privacy Policy</Link>
        </div>
      </div>
    </main>
  );
}
