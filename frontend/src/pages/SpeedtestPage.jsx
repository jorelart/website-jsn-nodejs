import React from "react";
import { ExternalLink } from "lucide-react";

const SPEEDTEST_URL = "https://spd-cgkjsnnetid.speedtestcustom.com/";

const SpeedtestPage = () => (
  <section className="min-h-[75vh] bg-gray-50 py-10 sm:py-14">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="rounded-2xl bg-brand-gradient p-8 sm:p-12 text-white shadow-brand relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
        <span className="inline-block rounded-full bg-white/20 backdrop-blur-sm px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
          JSN Speedtest
        </span>
        <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight">
          Internet Upload & Download Speedtester
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-white/90">
          We are here to help to make sure you are getting the best connection
          download and upload your internet speed with accuracy 99,99% for your
          internet connection.
        </p>
      </div>
      {/* Speedtest Iframe */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <iframe
          title="JSN Internet Speedtest"
          src={SPEEDTEST_URL}
          className="block h-[75vh] min-h-[580px] w-full"
          loading="lazy"
          allow="clipboard-write"
          referrerPolicy="strict-origin-when-cross-origin"
        />

        {/* <iframe
          width="100%"
          height="650px"
          frameborder="0"
          src={SPEEDTEST_URL}
        ></iframe> */}
      </div>
    </div>
  </section>
);

export default SpeedtestPage;
