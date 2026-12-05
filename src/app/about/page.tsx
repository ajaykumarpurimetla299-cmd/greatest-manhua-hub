
import Link from "next/link";

export const metadata = {
  title: "About Us | Greatest Manhua Hub",
  description:
    "Learn about Greatest Manhua Hub, our reading experience, and our commitment to authorized content.",
};

export default function AboutPage() {
  return (
    <main className="legal-page">
      <div className="legal-content">
        <div className="eyebrow">ABOUT OUR PLATFORM</div>

        <h1>
          About <span>Greatest Manhua Hub</span>
        </h1>

        <p>
          Welcome to Greatest Manhua Hub, a platform created for
          readers who enjoy discovering manhua, manhwa and manga.
        </p>

        <h2>Our Purpose</h2>

        <p>
          Our goal is to provide a simple and enjoyable reading
          experience where readers can explore stories, discover
          different genres and follow their favorite series.
        </p>

        <h2>What We Offer</h2>

        <ul>
          <li>A catalog of stories organized by genre.</li>
          <li>Multiple language editions where available.</li>
          <li>Vertical scrolling and page-by-page reading modes.</li>
          <li>Chapter updates and discovery features.</li>
          <li>A reading experience accessible across devices.</li>
        </ul>

        <h2>Content and Copyright</h2>

        <p>
          We aim to publish original content or content for which
          appropriate publishing and distribution authorization
          has been obtained. We respect the intellectual property
          rights of creators, authors, artists and publishers.
        </p>

        <p>
          If you believe content on this platform infringes your
          rights, please contact us through our Contact Us page.
        </p>

        <h2>Our Commitment</h2>

        <p>
          We aim to maintain a user-friendly, transparent and
          responsible platform. We continue to improve the
          website and its features to make discovering and
          reading stories easier.
        </p>

        <div className="legal-links">
          <Link href="/contact">Contact Us</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
        </div>
      </div>
    </main>
  );
}
