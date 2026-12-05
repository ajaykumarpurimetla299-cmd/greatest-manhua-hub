
import Link from "next/link";

export const metadata = {
  title: "Copyright and Content Policy | Greatest Manhua Hub",
  description:
    "Learn about content ownership, distribution authorization and copyright complaints at Greatest Manhua Hub.",
};

export default function CopyrightPage() {
  return (
    <main className="legal-page">
      <div className="legal-content">
        <div className="eyebrow">CREATOR RIGHTS MATTER</div>

        <h1>
          Copyright and <span>Content Policy</span>
        </h1>

        <p>Last updated: December 5, 2026</p>

        <p>
          Greatest Manhua Hub respects the intellectual property
          rights of authors, artists, publishers, creators and
          other rights holders.
        </p>

        <h2>1. Content Ownership</h2>

        <p>
          All stories, illustrations, characters, artwork,
          translations and other creative materials belong
          to their respective copyright owners unless
          otherwise stated.
        </p>

        <h2>2. Authorized Content</h2>

        <p>
          We aim to make available only original content,
          content owned by us, or content for which appropriate
          publishing and distribution authorization has been
          obtained.
        </p>

        <h2>3. Creator and Publisher Submissions</h2>

        <p>
          Creators and publishers who wish to distribute
          content through our platform must provide evidence
          of ownership or appropriate authorization.
        </p>

        <p>
          Submissions may remain unpublished while authorization
          is reviewed. Submission alone does not grant
          permission to distribute content.
        </p>

        <h2>4. Language Editions and Translations</h2>

        <p>
          Translations and localized editions may involve
          separate rights. Permission to distribute an original
          work does not automatically establish permission
          to distribute every translation or adaptation.
        </p>

        <h2>5. Reporting Copyright Concerns</h2>

        <p>
          Rights holders or their authorized representatives
          may contact us if they believe material on our
          platform infringes their rights.
        </p>

        <p>Please provide:</p>

        <ul>
          <li>Your full name and contact information.</li>
          <li>Identification of the copyrighted work.</li>
          <li>The exact URL of the material being reported.</li>
          <li>An explanation of your ownership or authority to report.</li>
          <li>A statement that the information provided is accurate.</li>
          <li>Your requested action.</li>
        </ul>

        <h2>6. Review and Action</h2>

        <p>
          We will review reports and may request additional
          information. Where appropriate, we may restrict
          access to reported material while reviewing a claim.
        </p>

        <p>
          Appropriate action may include removing material,
          disabling distribution or requesting proof of
          authorization from the relevant provider.
        </p>

        <h2>7. Repeat Violations</h2>

        <p>
          We may suspend or terminate accounts or provider
          access where repeated or serious copyright violations
          are established.
        </p>

        <h2>8. Contact</h2>

        <p>
          To submit a copyright concern, visit our
          <Link href="/contact"> Contact Us </Link>
          page.
        </p>

        <div className="legal-links">
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact Us</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
        </div>
      </div>
    </main>
  );
}
