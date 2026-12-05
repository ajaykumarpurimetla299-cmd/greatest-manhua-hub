
import Link from "next/link";

export const metadata = {
  title: "Contact Us | Greatest Manhua Hub",
  description:
    "Contact the Greatest Manhua Hub team for general questions, support and copyright concerns.",
};

export default function ContactPage() {
  return (
    <main className="legal-page">
      <div className="legal-content">
        <div className="eyebrow">GET IN TOUCH</div>

        <h1>
          Contact <span>Us</span>
        </h1>

        <p>
          Have a question, suggestion or issue with the website?
          We welcome your feedback.
        </p>

        <h2>General Enquiries</h2>

        <p>
          For website questions, technical issues or suggestions,
          contact our support team using our official contact email.
        </p>

        <h2>Copyright and Content Concerns</h2>

        <p>
          If you are a creator, author, artist, publisher or
          authorized representative and believe that content
          available on our website infringes your rights, please
          contact us with the relevant details.
        </p>

        <p>Please include:</p>

        <ul>
          <li>Your name and contact information.</li>
          <li>The title and URL of the content concerned.</li>
          <li>An explanation of your rights or authorization.</li>
          <li>The action you are requesting.</li>
        </ul>

        <h2>Business and Licensing Enquiries</h2>

        <p>
          Creators and publishers interested in authorized
          content distribution or collaboration are welcome
          to contact us.
        </p>

        <div className="legal-links">
          <Link href="/about">About Us</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
        </div>
      </div>
    </main>
  );
}
