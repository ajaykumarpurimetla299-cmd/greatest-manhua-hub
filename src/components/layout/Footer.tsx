
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <Link href="/" className="brand">
        <span className="brand-icon">G</span> GREATEST{" "}
        <span>MANHUA</span>
      </Link>

      <p>A world of stories, waiting to be discovered.</p>

      <nav className="footer-links" aria-label="Footer navigation">
        <Link href="/about">About Us</Link>
        <Link href="/contact">Contact Us</Link>
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/terms">Terms of Service</Link>
        <Link href="/copyright">Copyright Policy</Link>
      </nav>

      <small>
        © 2026 Greatest Manhua Hub. Publish only content you
        own or are authorized to distribute.
      </small>
    </footer>
  );
}
