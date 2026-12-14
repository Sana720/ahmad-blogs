interface FooterProps {
  noMargin?: boolean;
  bgColor?: string;
}

export default function Footer({ noMargin = false, bgColor = "bg-[#181f2a]" }: FooterProps) {
  return (
    <footer className={`${bgColor} text-gray-100 pt-12 pb-8 ${noMargin ? "mt-0" : "mt-24"} w-full max-w-full overflow-x-hidden`}>
      <div className="max-w-5xl mx-auto flex flex-col items-center justify-center px-4 w-full">
        <div className="flex flex-col sm:flex-row flex-wrap gap-4 sm:gap-12 text-lg font-medium mb-8 w-full justify-center items-center">
          <a href="/about" className="hover:text-[#3CB371]" title="About">About</a>
          <a href="/contact" className="hover:text-[#3CB371]" title="Contact">Contact</a>
          <a href="/privacy-policy" className="hover:text-[#3CB371]" title="Privacy Policy">Privacy Policy</a>
          <a href="/terms" className="hover:text-[#3CB371]" title="Terms & Conditions">Terms & Conditions</a>
        </div>
        <div className="mb-8 text-center text-sm sm:text-base text-gray-300">
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-white/5 border border-white/10 shadow-sm backdrop-blur-sm">
            <span>Free Tool: Create trackable dynamic QR codes at</span>
            <a
              href="https://www.getyourqranalytics.com"
              target="_blank"
              rel="noopener"
              className="text-[#3CB371] hover:underline font-semibold transition-colors"
              title="GetYourQRAnalytics"
            >
              GetYourQRAnalytics
            </a>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 sm:gap-6 mb-8 justify-center">
          <a href="https://www.facebook.com/profile.php?id=61580138300975" className="rounded-lg border border-gray-400 w-12 h-12 flex items-center justify-center text-xl text-gray-100 hover:text-[#3CB371] hover:border-[#3CB371] transition-colors" title="Facebook">
            {/* Facebook */}
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><rect width="22" height="22" x="1" y="1" rx="6" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M15.5 8.5h-2a1 1 0 0 0-1 1v2h3l-.5 2h-2.5v6h-2v-6H8.5v-2h2v-2a3 3 0 0 1 3-3h2v2z" fill="currentColor" /></svg>
          </a>
          <a href="https://www.instagram.com/ahmed_web_developer/" className="rounded-lg border border-gray-400 w-12 h-12 flex items-center justify-center text-xl text-gray-100 hover:text-[#3CB371] hover:border-[#3CB371] transition-colors" title="Instagram">
            {/* Instagram */}
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><rect width="22" height="22" x="1" y="1" rx="6" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2" /><circle cx="17" cy="7" r="1.5" fill="currentColor" /></svg>
          </a>
          <a href="https://www.linkedin.com/in/sana-ahmad-73b263177/" className="rounded-lg border border-gray-400 w-12 h-12 flex items-center justify-center text-xl text-gray-100 hover:text-[#3CB371] hover:border-[#3CB371] transition-colors" title="LinkedIn">
            {/* LinkedIn */}
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><rect width="22" height="22" x="1" y="1" rx="6" fill="none" stroke="currentColor" strokeWidth="2" /><rect x="7" y="10" width="2" height="7" fill="currentColor" /><rect x="11" y="13" width="2" height="4" fill="currentColor" /><circle cx="8" cy="8" r="1" fill="currentColor" /></svg>
          </a>
        </div>
        <div className="text-center text-base text-gray-400">Copyright © {new Date().getFullYear()} || Ahmad Blogs</div>
      </div>
    </footer>
  );
}
