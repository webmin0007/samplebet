import Image from 'next/image';
import Link from 'next/link';

const footerLogos = [
  { name: 'UPI', src: '/assets/extractpics-files/upi-icon-CqXq5Mo6-extractpics.svg', width: 85, height: 28 },
  { name: 'Bank Transfer', src: '/assets/extractpics-files/bank-transfer-icon-7O74h-u5-extractpics.svg', width: 95, height: 28 },
  { name: 'BeGambleAware', src: '/assets/extractpics-files/be-gamble-aware-icon-B44fWZ8T-extractpics.svg', width: 110, height: 28 },
  { name: 'Malta Gaming Authority', src: '/assets/extractpics-files/malta-gaming-authority-BFnFA_pf-extractpics.svg', width: 95, height: 28 },
  { name: 'eCOGRA', src: '/assets/extractpics-files/e-cogra-icon-ClrIrN8g-extractpics.svg', width: 85, height: 28 },
  { name: 'Gambling Commission', src: '/assets/extractpics-files/gambling-commission-icon-By8rxeDP-extractpics.svg', width: 115, height: 28 },
];

export function Footer() {
  return (
    <footer className="border-t border-[#dee2e6] bg-[#f8f9fa] px-4 py-6">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-center justify-center gap-6 border-b border-[#dee2e6] pb-5 md:justify-between">
          {footerLogos.map((item) => (
            <div key={item.name} className="flex items-center opacity-85 transition hover:opacity-100">
              <Image
                src={item.src}
                alt={item.name}
                width={item.width}
                height={item.height}
                loading="eager"
                className="h-7 w-auto object-contain grayscale transition hover:grayscale-0"
              />
            </div>
          ))}
        </div>

        <div className="flex justify-center pt-4 pb-2">
          <Image
            src="/assets/extractpics-files/gaming-curacao-icon-SsaB65an-extractpics.svg"
            alt="Gaming Curacao"
            width={130}
            height={36}
            loading="eager"
            className="h-8 w-auto object-contain"
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-[11px] font-bold text-[#0f2462]">
          <Link href="/rules" className="hover:underline">Rules &amp; Regulations</Link>
          <Link href="/responsible-gambling" className="hover:underline">Responsible Gambling</Link>
          <Link href="/privacy-policy" className="hover:underline">Privacy Policy</Link>
          <Link href="/promotions" className="hover:underline">Promotions</Link>
        </div>

        <div className="pt-3 text-center">
          <p className="text-xs text-[#343a40]">
            Rudra777 Sports Exchange &amp; Live Casino • Play Responsibly (18+)
          </p>
          <p className="mt-1 text-[10px] text-[#6c757d]">
            © 2026 Rudra777. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
