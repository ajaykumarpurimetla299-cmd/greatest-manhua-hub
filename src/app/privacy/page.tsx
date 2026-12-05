
import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | Greatest Manhua Hub",
  description:
    "Read the privacy policy of Greatest Manhua Hub and learn how information, cookies and advertising are handled.",
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <div className="legal-content">
        <div className="eyebrow">YOUR PRIVACY MATTERS</div>

        <h1>
          Privacy <span>Policy</span>
        </h1>

        <p>
          Last updated: December 5, 2026
        </p>

        <p>
          Greatest Manhua Hub respects your privacy. This policy
          explains what information may be collected and how it
          may be used when you visit our website.
        </p>

        <h2>1. Information We May Collect</h2>

        <p>
          Depending on how you use the website, we may collect
          information such as account details, email addresses,
          reading preferences and technical information.
        </p>

        <p>
          Technical information may include browser type, device
          information, IP address and website usage data.
        </p>

        <h2>2. How We Use Information</h2>

        <ul>
          <li>To operate and maintain the website.</li>
          <li>To provide account and reading features.</li>
          <li>To improve website performance and user experience.</li>
          <li>To respond to enquiries and support requests.</li>
          <li>To protect the website against misuse and abuse.</li>
        </ul>

        <h2>3. Cookies and Similar Technologies</h2>

        <p>
          Our website and its service providers may use cookies
          or similar technologies to support essential functionality,
          remember preferences, analyze usage and provide services.
        </p>

        <h2>4. Advertising and Third-Party Services</h2>

        <p>
          We may use third-party advertising services, including
          Google AdSense, in the future. If enabled, these services
          may use cookies or similar technologies to display,
          measure and personalize advertisements, subject to
          applicable settings and consent requirements.
        </p>

        <p>
          Third-party providers process information according
          to their own privacy policies and applicable laws.
        </p>

        <h2>5. Data Sharing</h2>

        <p>
          We do not sell personal information. Information may
          be processed by service providers who help us operate
          the website, or disclosed where legally required.
        </p>

        <h2>6. Data Security</h2>

        <p>
          We use reasonable technical and organizational measures
          designed to protect information. However, no internet
          transmission or storage system can be guaranteed to be
          completely secure.
        </p>

        <h2>7. Data Retention</h2>

        <p>
          Information is retained only for as long as reasonably
          necessary for the purposes described in this policy,
          subject to applicable legal requirements.
        </p>

        <h2>8. Your Choices and Rights</h2>

        <p>
          Depending on applicable law, you may have rights to
          access, correct or request deletion of personal
          information. You may also manage cookies through
          your browser settings.
        </p>

        <h2>9. Children's Privacy</h2>

        <p>
          Our website is not intended to knowingly collect
          personal information from children in violation
          of applicable laws.
        </p>

        <h2>10. Changes to This Policy</h2>

        <p>
          We may update this policy when our services or
          practices change. Updates will be published on
          this page with a revised date.
        </p>

        <h2>11. Contact</h2>

        <p>
          For privacy-related questions, please visit our
          <Link href="/contact"> Contact Us </Link>
          page.
        </p>

        <div className="legal-links">
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact Us</Link>
          <Link href="/terms">Terms of Service</Link>
        </div>
      </div>
    </main>
  );
}
