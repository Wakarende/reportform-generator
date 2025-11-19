"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { auth } from "../firebase";
import Footer from "./components/index/Footer";
import Button from "./components/ui/button";
import Image from "next/image";
import { ArrowRight, ClipboardCheck, Download, LineChart } from "lucide-react";
import FeatureCard from "./components/index/FeatureCard";
import { signInAnonymously } from "firebase/auth";
import { motion } from "framer-motion";

const heroIntro = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: "easeOut" },
  },
};

const heroImage = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { delay: 0.2, duration: 0.8, ease: "easeOut" },
  },
};

const scrollReveal = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: "easeOut" },
  },
};

const cardReveal = {
  hidden: { opacity: 0, y: 25 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut", delay: i * 0.1 },
  }),
};

const viewport = { once: true, amount: 0.2 };

const featureData = [
  {
    icon: ClipboardCheck,
    title: "Easy Report Creation",
    description:
      "Fill in report forms manually with a clean, intuitive interface designed specifically for music tutors.",
  },
  {
    icon: Download,
    title: "Multiple Export Formats",
    description:
      "Download your completed reports in PDF or Word format, ready to share with students or parents.",
  },
  {
    icon: LineChart,
    title: "Track Progress",
    description:
      "Access all your past reports from one dashboard to monitor student progress over time.",
  },
];

export default function Home() {
  const router = useRouter();

  const handleGuestLogin = async () => {
    try {
      const result = await signInAnonymously(auth);
      console.log("Guest login result", result.user.uid);

      router.push("/dashboard");
    } catch (error) {
      console.error("Error signing in as guest", error);
    }
  };

  // console.log("Clipboard check", ClipboardCheck);
  return (
    <div className="flex flex-col min-h-screen w-screen">
      {/* <Navbar /> */}
      {/* Hero Section */}
      <motion.section
        className="py-16 md:py-24 px-4 "
        initial="hidden"
        animate="visible"
        variants={heroIntro}
      >
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <motion.div className="space-y-6" variants={heroIntro}>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-grey-900 ">
                Generate Professional Music Tutor Reports
              </h1>
              <p className="text-lg md:text-xl text-grey-500">
                Create comprehensive student progress reports quickly and
                easily. Download in PDF or Word format for your records.
              </p>
              <div className="flex flex-col gap-4 pt-4">
                <Link href="/login">
                  <button className="flex gap-2 items-center justify-center px-6 py-3 bg-grey-900  text-white rounded-md font-medium text-lg hover:bg-grey-500 transition-colors text-center text-nowrap">
                    Get Started <ArrowRight />
                  </button>
                </Link>
                <Link href={"/#"}>
                  <button
                    onClick={handleGuestLogin}
                    className="flex gap-2 items-center justify-center px-6 py-3 bg-grey-900  text-white rounded-md font-medium text-lg hover:bg-grey-500 transition-colors text-center text-nowrap"
                  >
                    Try Demo <ArrowRight />
                  </button>
                </Link>
              </div>
            </motion.div>
            <motion.div className="relative" variants={heroImage}>
              <div className="aspect-video   overflow-hidden">
                <Image
                  src="/assets/img/preview.png"
                  alt="Report Form Generator Preview"
                  className="w-full h-full object-cover"
                  width={800}
                  height={500}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>
      {/* How It Works Section */}
      <motion.section
        className="py-16 px-4 "
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
        variants={scrollReveal}
      >
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-grey-900 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-grey-500 max-w-3xl mx-auto">
              A simple three-step process to create professional music tutor
              reports.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              className=" bg-white shadow-lg p-8 rounded-lg shadow-sm border border-beige-500"
              variants={cardReveal}
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              custom={0}
            >
              <div className="w-12 h-12 bg-slate-900 text-white rounded-full flex items-center justify-center text-xl font-bold mb-6">
                1
              </div>
              <h3 className="text-xl font-bold text-grey-900 mb-3">
                Login & Access Dashboard
              </h3>
              <p className="text-grey-500">
                Sign in to your account and access your personal dashboard with
                all your reporting tools.
              </p>
            </motion.div>

            <motion.div
              className="bg-white shadow-lg p-8 rounded-lg shadow-sm border border-beige-500"
              variants={cardReveal}
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              custom={1}
            >
              <div className="w-12 h-12 bg-slate-900 text-white rounded-full flex items-center justify-center text-xl font-bold mb-6">
                2
              </div>
              <h3 className="text-xl font-bold text-grey-900 mb-3">
                Create Your Report
              </h3>
              <p className="text-grey-500">
                Fill in the report form with student details, progress notes,
                and recommendations.
              </p>
            </motion.div>

            <motion.div
              className="bg-white shadow-lg p-8 rounded-lg shadow-sm border border-beige-500"
              variants={cardReveal}
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              custom={2}
            >
              <div className="w-12 h-12 bg-slate-900 text-white rounded-full flex items-center justify-center text-xl font-bold mb-6">
                3
              </div>
              <h3 className="text-xl font-bold text-grey-900 mb-3">
                Download or Create More
              </h3>
              <p className="text-grey-500">
                Download your report in your preferred format or continue
                creating reports for other students.
              </p>
            </motion.div>
          </div>
        </div>
      </motion.section>
      {/* Features Section */}
      <motion.section
        className="py-16 px-4"
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
        variants={scrollReveal}
      >
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-grey-900 mb-4">
              Simple Workflow, Professional Results
            </h2>
            <p className="text-lg text-grey-500 max-w-3xl mx-auto">
              Our music tutor report generator streamlines your administrative
              tasks, giving you more time to focus on teaching.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featureData.map((feature, index) => (
              <motion.div
                key={feature.title}
                variants={cardReveal}
                initial="hidden"
                whileInView="visible"
                viewport={viewport}
                custom={index}
              >
                <FeatureCard {...feature} />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      {/* <CtaSectionCl
        title="Ready to streamline your reporting process?"
        description="Join music tutors who save hours on administrative tasks."
        buttonText="Get Started Now"
        buttonHref="/signup"
      /> */}

      {/* <Footer /> */}

      {/* Add some custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .feature-card {
          animation: fadeIn 0.6s ease forwards;
        }
      `}</style>
    </div>
  );
}
