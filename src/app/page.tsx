import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Navbar } from "@/components/layout/navbar";
import { Hero } from "@/components/layout/hero";
import { TrustStrip } from "@/components/layout/trust-strip";
import { OccasionShop, type OccasionCard } from "@/components/layout/occasion-shop";
import { FeaturedCollections } from "@/components/layout/featured-collections";
import { NewArrivals } from "@/components/layout/new-arrivals";
import { EditorialCampaign } from "@/components/layout/editorial-campaign";
import { BrandStory, Newsletter } from "@/components/layout/brand-story";
import { Craftsmanship } from "@/components/layout/craftsmanship";
import { Bestsellers } from "@/components/layout/bestsellers";
import { ShopFromInstagram } from "@/components/layout/shop-instagram";
import { Footer } from "@/components/layout/footer";
import { CinematicVideo } from "@/components/layout/cinematic-video";

const brideCards: OccasionCard[] = [
  { label: "Bridal Lehengas", href: "/collections/lehengas?occasion=wedding", tone: "wine", image: "/media/occasion/bride-banner.jpg" },
  { label: "Bridal Sarees", href: "/collections/sarees?occasion=wedding", tone: "bright", image: "/media/products/magenta-saree.webp" },
  { label: "Engagement", href: "/collections/lehengas?occasion=engagement", tone: "ink", image: "/media/occasion/pastel-bridal.webp" },
  { label: "Reception", href: "/collections/sarees?occasion=reception", tone: "wine", image: "/media/occasion/royal-blue.jpg" },
];

const attendeeCards: OccasionCard[] = [
  { label: "Reception", href: "/collections/sarees?occasion=reception", tone: "ink", image: "/media/occasion/purple-saree.webp" },
  { label: "Mehendi", href: "/collections/suits?occasion=mehendi", tone: "wine", image: "/media/occasion/mehendi.jpg" },
  { label: "Haldi", href: "/collections/suits?occasion=haldi", tone: "bright", image: "/media/editorial/festive-joy.jpg" },
  { label: "Sangeet", href: "/collections/lehengas?occasion=sangeet", tone: "ink", image: "/media/occasion/pastel-lehenga.webp" },
  { label: "Cocktail", href: "/collections/anarkalis?occasion=party", tone: "wine", image: "/media/products/skyblue-gown.webp" },
];

const lookCards: OccasionCard[] = [
  { label: "The Bride", sub: "Bridal", href: "/collections/lehengas?occasion=wedding", tone: "wine", image: "/media/occasion/bride-banner.jpg" },
  { label: "The Statement Maker", sub: "Bold & festive", href: "/collections/lehengas?occasion=festive", tone: "bright", image: "/media/editorial/heritage-arch.jpg" },
  { label: "The Modern Muse", sub: "Contemporary", href: "/collections/suits", tone: "ink", image: "/media/products/skyblue-gown.webp" },
  { label: "The Classic", sub: "Timeless drapes", href: "/collections/sarees", tone: "wine", image: "/media/products/magenta-saree.webp" },
  { label: "The Elegant One", sub: "Understated", href: "/collections/anarkalis", tone: "bright", image: "/media/products/fuchsia-anarkali.webp" },
  { label: "The Minimalist", sub: "Everyday", href: "/collections/suits?occasion=everyday", tone: "ink", image: "/media/products/mustard-gown.webp" },
];

const functionCards: OccasionCard[] = [
  { label: "Haldi", href: "/collections/suits?occasion=haldi", tone: "bright", image: "/media/editorial/festive-joy.jpg" },
  { label: "Mehendi", href: "/collections/anarkalis?occasion=mehendi", tone: "wine", image: "/media/occasion/mehendi.jpg" },
  { label: "Sangeet", href: "/collections/lehengas?occasion=sangeet", tone: "ink", image: "/media/occasion/pastel-lehenga.webp" },
  { label: "Wedding", href: "/collections/lehengas?occasion=wedding", tone: "wine", image: "/media/occasion/bride-banner.jpg" },
  { label: "Reception", href: "/collections/sarees?occasion=reception", tone: "bright", image: "/media/occasion/royal-blue.jpg" },
  { label: "Festive", href: "/collections/sarees?occasion=festive", tone: "ink", image: "/media/products/crimson-dancing-lehenga.jpg" },
];

export default function Home() {
  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <main>
        <Hero />
        <TrustStrip />

        {/* 1. Core Aspirational Entry */}
        <OccasionShop
          eyebrow="Shop As A Bride"
          title="SHOP AS A BRIDE"
          subtitle="Everything for the moments that lead to “I do.”"
          cards={brideCards}
        />

        {/* 2. Visual Break: Category Mosaic */}
        <FeaturedCollections />

        {/* 3. Secondary Aspirational Entry */}
        <OccasionShop
          eyebrow="Shop As A Wedding Attendee"
          title="SHOP AS A WEDDING ATTENDEE"
          subtitle="Fashionable, aspirational picks for every function on the card."
          cards={attendeeCards}
        />

        {/* 4. Product Focus */}
        <NewArrivals />
        
        {/* 5. Editorial Video Break */}
        <CinematicVideo />

        {/* 6. Functional Discovery */}
        <OccasionShop
          eyebrow="Shop By Look"
          title="SHOP BY LOOK"
          subtitle="Not sure what you want yet? Start with the style, not the silhouette."
          cards={lookCards}
          tinted
        />

        <BrandStory />

        {/* 7. Last Discovery Grid */}
        <OccasionShop
          eyebrow="Shop By Function"
          title="SHOP BY FUNCTION"
          subtitle="A fast shortcut from the celebration to the edit built for it."
          cards={functionCards}
          tinted
        />

        <Craftsmanship />
        <EditorialCampaign />
        <Bestsellers />
        <ShopFromInstagram />
        <Newsletter />
      </main>
      <Footer />
    </>
  );
}
