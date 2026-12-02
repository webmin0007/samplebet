import Image from 'next/image';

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
    <footer className="mt-8 border-t border-gray-200 bg-white px-4 py-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Main Trust & Payment Strip */}
        <div className="flex flex-wrap items-center justify-center gap-8 border-b border-gray-100 pb-6 md:justify-between">
          {footerLogos.map((item) => (
            <div key={item.name} className="flex items-center opacity-80 hover:opacity-100 transition">
              <Image
                src={item.src}
                alt={item.name}
                width={item.width}
                height={item.height}
                className="h-7 w-auto object-contain grayscale hover:grayscale-0 transition"
              />
            </div>
          ))}
        </div>

        {/* Centered Curacao Gaming Logo (Matching Screenshot 1) */}
        <div className="flex justify-center pt-5 pb-3">
          <Image
            src="/assets/extractpics-files/gaming-curacao-icon-SsaB65an-extractpics.svg"
            alt="Gaming Curacao"
            width={130}
            height={36}
            className="h-8 w-auto object-contain"
          />
        </div>

        <div className="pt-3 text-center">
          <p className="text-xs text-gray-500">
            Demo UI with dummy data. No real money involved.
          </p>
          <p className="mt-1 text-[10px] text-gray-400">
            © 2026 Lotus777. Frontend sports exchange demo.
          </p>
        </div>
      </div>
    </footer>
  );
}
