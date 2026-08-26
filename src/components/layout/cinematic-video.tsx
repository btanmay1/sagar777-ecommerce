import Image from "next/image";

export function CinematicVideo() {
  return (
    <section className="relative w-full aspect-video overflow-hidden">
      {/* Background: video with image poster fallback */}
      <video
        autoPlay
        loop
        muted
        playsInline
        poster="/media/editorial/regal-heritage.jpg"
        className="absolute inset-0 w-full h-full object-cover object-center"
      >
        <source src="/media/video/4O8A6022.mp4" type="video/mp4" />
      </video>

      {/* Fallback image for when video cannot load */}
      <Image
        src="/media/editorial/regal-heritage.jpg"
        alt="SAGAR777 Campaign"
        fill
        sizes="100vw"
        className="object-cover object-center -z-10"
        priority={false}
      />

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/25 to-ink/10" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        <p className="sagar-eyebrow text-gold-100 mb-4 drop-shadow-md">
          The Runway
        </p>
        <h2 className="font-[family-name:var(--font-display)] text-display-xl md:text-display-2xl font-light italic text-white tracking-display drop-shadow-lg">
          Poetry in Motion
        </h2>
      </div>
    </section>
  );
}
