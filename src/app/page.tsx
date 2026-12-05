
import { connection } from "next/server";
import { getPublishedComics } from "@/lib/catalog/comics";
import HomeCatalog from "@/components/comic/HomeCatalog";

export const instant = false;

function HomeAdPlaceholder() {
  return (
    <div
      className="home-ad-slot"
      role="complementary"
      aria-label="Advertisement placeholder"
    >
      <span>ADVERTISEMENT</span>
      <strong>Homepage banner</strong>
      <small>Advertisement space reserved</small>
    </div>
  );
}

export default async function Home() {
  await connection();

  const comics = await getPublishedComics();

  const genres = Array.from(
    new Set(comics.flatMap((comic) => comic.genre))
  ).sort();

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow">
            ✦ YOUR NEXT OBSESSION STARTS HERE
          </div>

          <h1>
            ENTER A WORLD
            <br />
            BEYOND <span>IMAGINATION.</span>
          </h1>

          <p>
            Discover incredible manhua, manhwa and manga.
            Explore new worlds, legendary heroes and unforgettable stories.
          </p>

          <div className="hero-actions">
            <a href="#catalog" className="primary-button">
              Explore Library →
            </a>

            <a href="/latest" className="secondary-button">
              Latest updates
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>Discover</strong>
              <span>Stories by genre</span>
            </div>

            <div>
              <strong>Anytime</strong>
              <span>Track new chapters</span>
            </div>

            <div>
              <strong>Your way</strong>
              <span>Two reader modes</span>
            </div>
          </div>
        </div>

        <div className="hero-art">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-symbol">龍</div>

          <div className="hero-caption">
            <span>THE WORLD IS YOURS</span>
            <strong>READ. DISCOVER. REPEAT.</strong>
          </div>
        </div>
      </section>

      <section className="feature-strip">
        <div>
          <span>✦</span>
          <strong>Discover</strong>
          <small>Explore stories by genre</small>
        </div>

        <div>
          <span>◉</span>
          <strong>Latest updates</strong>
          <small>Follow new chapters</small>
        </div>

        <div>
          <span>◤</span>
          <strong>Flexible reading</strong>
          <small>Scroll or page by page</small>
        </div>

        <div>
          <span>♡</span>
          <strong>Your library</strong>
          <small>Build your reading list</small>
        </div>
      </section>

      <HomeAdPlaceholder />

      <HomeCatalog items={comics} genres={genres} />

      <section className="updates-section">
        <div>
          <div className="eyebrow">NEVER MISS A CHAPTER</div>

          <h2>
            Stories keep moving.
            <br />
            <span>Stay up to date.</span>
          </h2>

          <p>
            Follow your favorite series and discover new releases
            as authorized sources become available.
          </p>
        </div>

        <a href="/latest" className="primary-button">
          Browse latest →
        </a>
      </section>
    </main>
  );
}
