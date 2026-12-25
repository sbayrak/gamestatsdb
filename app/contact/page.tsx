import Layout from "@/components/layout/Layout";
import Link from "next/link";

export default function ContactPage() {
  return (
    <Layout className="w-full py-10 sm:py-14">
      <article className="max-w-3xl rounded-xl border border-border/60 bg-card p-6 sm:p-10">
        <h1 className="text-brand-gradient mb-6 pb-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Contact</h1>
        <div className="space-y-4 text-base leading-relaxed text-foreground/80">
          <p>Thank you for checking out GamestatsDB!</p>
          <p>
            My name is{" "}
            <strong className="font-semibold text-primary hover:text-primary/80">
              Suat Bayrak
            </strong>
            , and I am the creator of this platform.
          </p>
          <p>
            If you have any questions, feedback, or inquiries, you can learn
            more about me and get in touch through my personal website:
          </p>
          <p>
            <Link
              href="https://suatbayrak.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 hover:underline transition-colors"
            >
              https://suatbayrak.com
            </Link>
          </p>
        </div>
      </article>
    </Layout>
  );
}
