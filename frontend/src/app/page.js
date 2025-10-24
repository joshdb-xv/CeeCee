"use client";

import Link from "next/link";

export default function Landing() {
  return (
    <div className="relative bg-gray-light h-screen w-full flex flex-col items-center justify-center overflow-hidden">
      {/* Content */}
      <div className="relative z-10 text-center px-4">
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-primary font-semibold tracking-tight leading-tight">
          CeeCee will lead the way!
        </h1>
        <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-black font-medium mt-4">
          Because your first weeks shouldn&apos;t be stressful ;)
        </p>

        <Link
          href="/auth"
          className="inline-block px-8 py-3 bg-primary text-xl text-white rounded-full my-8 
                    hover:bg-primary-dark active:bg-primary-darker transition-all duration-200 ease-in-out"
        >
          Get Started
        </Link>

        {/* <p className="text-base sm:text-lg md:text-xl text-gray-dark font-medium italic tracking-wide">
          Learn more below
        </p> */}
      </div>
    </div>
  );
}
