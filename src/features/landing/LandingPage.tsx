import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { PublicNavbar } from '@/components/layout/PublicNavbar';

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8F5] text-[#46574D]">
      <PublicNavbar />

      <main className="relative flex flex-1 items-center overflow-hidden">
        {/* Subtle decorative background geometry */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute top-1/4 left-12 h-20 w-20 rotate-12 rounded-2xl border border-[#C5E0CE]/70" />
          <div className="absolute bottom-16 left-1/3 h-12 w-12 rotate-45 rounded-lg border border-[#C5E0CE]/60" />
          <div className="absolute top-20 right-1/3 h-6 w-6 rounded-full border border-[#2F6B4F]/25" />
        </div>

        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2 lg:gap-16 lg:px-8">
          {/* Left Content */}
          <div className="max-w-xl space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#C5E0CE] bg-[#E5F1E8] px-4 py-1.5 text-xs font-semibold tracking-widest text-[#163B2B] uppercase">
              Retail Operations Platform
            </p>

            <h1 className="font-heading text-4xl leading-[1.12] font-bold tracking-tight text-[#172B21] sm:text-5xl lg:text-6xl">
              Grow Your Business with Confidence
            </h1>

            <p className="text-base leading-relaxed text-[#46574D] sm:text-lg">
              Streamline your inventory, sales, suppliers, and daily operations in one unified
              workspace built for modern retail businesses.
            </p>

            <div className="pt-2">
              <Link
                to="/register"
                className="sf-hero-offset-btn group inline-flex items-center gap-4 px-6 text-[15px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F8F5]"
              >
                <span>Create Your Business</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#E5F1E8] text-[#163B2B] transition-transform duration-[180ms] ease-out group-hover:translate-x-[3px]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </div>

          {/* Right Geometric 3D-Inspired Illustration */}
          <div className="flex items-center justify-center lg:justify-end" aria-hidden="true">
            <div className="relative flex h-80 w-80 items-center justify-center sm:h-96 sm:w-96 lg:h-[26rem] lg:w-[26rem]">
              {/* Outer orbital ring */}
              <div className="absolute inset-4 rounded-full border border-[#C5E0CE]" />
              <div className="absolute inset-12 rounded-full border border-dashed border-[#2F6B4F]/30" />

              {/* Isometric 3D-inspired layered cubes SVG */}
              <svg
                viewBox="0 0 360 360"
                className="h-full w-full drop-shadow-lg"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Base pedestal */}
                <polygon
                  points="180,295 280,240 180,185 80,240"
                  fill="#E5F1E8"
                  stroke="#C5E0CE"
                  strokeWidth="2"
                />
                <polygon
                  points="80,240 180,295 180,320 80,265"
                  fill="#2F6B4F"
                  stroke="#163B2B"
                  strokeWidth="1.5"
                />
                <polygon
                  points="280,240 180,295 180,320 280,265"
                  fill="#163B2B"
                  stroke="#163B2B"
                  strokeWidth="1.5"
                />

                {/* Left floating block */}
                <polygon
                  points="125,180 180,150 125,120 70,150"
                  fill="#E5F1E8"
                  stroke="#2F6B4F"
                  strokeWidth="1.5"
                />
                <polygon
                  points="70,150 125,180 125,225 70,195"
                  fill="#163B2B"
                  stroke="#163B2B"
                  strokeWidth="1.5"
                />
                <polygon
                  points="180,150 125,180 125,225 180,195"
                  fill="#2F6B4F"
                  stroke="#163B2B"
                  strokeWidth="1.5"
                />

                {/* Right floating block */}
                <polygon
                  points="235,180 290,150 235,120 180,150"
                  fill="#FFFFFF"
                  stroke="#C5E0CE"
                  strokeWidth="1.5"
                />
                <polygon
                  points="180,150 235,180 235,225 180,195"
                  fill="#2F6B4F"
                  stroke="#163B2B"
                  strokeWidth="1.5"
                />
                <polygon
                  points="290,150 235,180 235,225 290,195"
                  fill="#163B2B"
                  stroke="#163B2B"
                  strokeWidth="1.5"
                />

                {/* Top crown cube */}
                <polygon
                  points="180,125 235,95 180,65 125,95"
                  fill="#E5F1E8"
                  stroke="#2F6B4F"
                  strokeWidth="2"
                />
                <polygon
                  points="125,95 180,125 180,175 125,145"
                  fill="#2F6B4F"
                  stroke="#163B2B"
                  strokeWidth="1.5"
                />
                <polygon
                  points="235,95 180,125 180,175 235,145"
                  fill="#163B2B"
                  stroke="#163B2B"
                  strokeWidth="1.5"
                />

                {/* Accent diamonds */}
                <polygon points="180,32 190,42 180,52 170,42" fill="#D66A45" />
                <polygon points="50,115 58,123 50,131 42,123" fill="#2F6B4F" opacity="0.7" />
                <polygon points="310,115 318,123 310,131 302,123" fill="#C5E0CE" />
              </svg>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
