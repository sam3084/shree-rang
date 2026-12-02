import { Clock, ExternalLink, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { MerchantSettings } from '../utils/ordering';

interface KitchenAboutSectionProps {
  merchant: MerchantSettings;
}

const COUNTER_SPECIALS_GALLERY = [
  {
    src: './assets/shreerang/food1.jpeg',
    title: 'Panipuri',
    subtitle: 'Fresh crispy puris & chilled teekha-meetha pani',
  },
  {
    src: './assets/shreerang/food3.jpeg',
    title: 'Dahipuri & Sevpuri',
    subtitle: 'Loaded with sweet curd, chutneys & pomegranate',
  },
  {
    src: './assets/shreerang/food4.jpeg',
    title: 'Bhel',
    subtitle: 'Crunchy puffed rice tossed with fresh veggies & sev',
  },
];

export function KitchenAboutSection({ merchant }: KitchenAboutSectionProps) {
  const telHref = `tel:${merchant.phone.replace(/\s+/g, '')}`;

  return (
    <section
      id="visit-us"
      className="border-t border-[#E5E2DA] bg-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Stall & Owners Photo */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-[#E5E2DA] bg-[#F2F0EB]">
              <img
                src="./assets/shreerang/banner.jpeg"
                alt={`${merchant.owners} at ${merchant.shopName} counter in Jahangirpura, Surat`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Business Details & Contact */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex items-center gap-4">
                <img
                  src="./assets/shreerang/logo.jpeg"
                  alt={`${merchant.shopName} emblem`}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-xl border border-[#E5E2DA] object-cover"
                />
                <div>
                  <p className="text-xs font-medium text-[#1B4D3E]">
                    Fresh · Tasty · Hygienic
                  </p>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#141817] sm:text-3xl">
                    Visit {merchant.shopName}
                  </h2>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#4A4F4D]">
                Run by <strong className="font-semibold text-[#141817]">{merchant.owners}</strong>,
                serving hygienic, freshly made sandwiches, Kutchi Dabeli, and Surat-style
                chaat every evening.
              </p>

              <dl className="mt-6 space-y-3.5 border-t border-[#E5E2DA] pt-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4D3E]" aria-hidden="true" />
                  <div>
                    <dt className="sr-only">Shop Address</dt>
                    <dd className="text-[#141817]">{merchant.address}</dd>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-[#1B4D3E]" aria-hidden="true" />
                  <div>
                    <dt className="sr-only">Business Hours</dt>
                    <dd className="text-[#141817]">{merchant.hours}</dd>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#1B4D3E]" aria-hidden="true" />
                  <div>
                    <dt className="sr-only">Phone Number</dt>
                    <dd>
                      <a
                        href={telHref}
                        className="font-medium text-[#141817] tabular-nums hover:text-[#1B4D3E] hover:underline"
                      >
                        {merchant.phone}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#1B4D3E]" aria-hidden="true" />
                  <div>
                    <dt className="sr-only">Email</dt>
                    <dd>
                      <a
                        href={`mailto:${merchant.email}`}
                        className="text-[#4A4F4D] hover:text-[#141817] hover:underline"
                      >
                        {merchant.email}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Instagram className="h-4 w-4 shrink-0 text-[#1B4D3E]" aria-hidden="true" />
                  <div>
                    <dt className="sr-only">Instagram</dt>
                    <dd>
                      <a
                        href={merchant.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#141817] hover:text-[#1B4D3E] hover:underline"
                      >
                        <span>{merchant.instagramHandle}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={merchant.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1B4D3E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#153C30]"
              >
                <span>Open Google Maps</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={merchant.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D4D0C8] bg-[#FAF9F6] px-4 py-2 text-sm font-semibold text-[#141817] transition-colors hover:bg-[#F2F0EB]"
              >
                <Instagram className="h-4 w-4 text-[#1B4D3E]" aria-hidden="true" />
                <span>Follow on Instagram</span>
              </a>
            </div>
          </div>
        </div>

        {/* Counter Chaat Gallery from GitHub Virtual Card */}
        <div className="mt-12 border-t border-[#E5E2DA] pt-10">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h3 className="font-display text-xl font-bold text-[#141817]">
                From Our Counter Gallery
              </h3>
              <p className="mt-0.5 text-sm text-[#5C615E]">
                Freshly prepared Panipuri, Dahipuri, Sevpuri &amp; Bhel also served daily at {merchant.shopName}.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {COUNTER_SPECIALS_GALLERY.map((photo) => (
              <figure
                key={photo.title}
                className="overflow-hidden rounded-xl border border-[#E5E2DA] bg-[#FAF9F6]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE4]">
                  <img
                    src={photo.src}
                    alt={`${photo.title} served at ${merchant.shopName}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="p-4">
                  <p className="font-display text-base font-semibold text-[#141817]">
                    {photo.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5C615E]">{photo.subtitle}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
