import { Link } from "wouter";
import { GraduationCap, ArrowLeft } from "lucide-react";

function LegalLayout({ title, lastUpdated, children }: { title: string; lastUpdated: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="border-b border-slate-100 bg-white/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="bg-blue-900 w-9 h-9 rounded-xl flex items-center justify-center shadow-sm">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg text-slate-900 tracking-tight">MySchoolspace</span>
          </Link>
          <Link href="/" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors font-medium">
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-14 w-full">
        <div className="mb-10">
          <h1 className="text-4xl font-black text-slate-900 mb-2">{title}</h1>
          <p className="text-sm text-slate-400">Last updated: {lastUpdated}</p>
        </div>
        <div className="prose prose-slate max-w-none text-slate-600 space-y-8">
          {children}
        </div>
      </main>

      <footer className="border-t border-slate-100 py-6 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-400">&copy; {new Date().getFullYear()} MySchoolspace. Nairobi, Kenya.</p>
          <div className="flex gap-5 text-xs text-slate-400">
            <Link href="/privacy-policy" className="hover:text-slate-700 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-slate-700 transition-colors font-medium text-slate-600">Terms of Service</Link>
            <a href="mailto:hello@myschoolspace.co.ke" className="hover:text-slate-700 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-bold text-slate-800 mb-3 pb-2 border-b border-slate-100">{title}</h2>
      <div className="space-y-3 text-slate-600 leading-relaxed text-sm">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Service" lastUpdated="7 April 2026">
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 text-sm text-amber-800 leading-relaxed">
        <strong>Please read these Terms carefully.</strong> By registering your school on MySchoolspace or using any part of our platform, you agree to be bound by these Terms of Service. If you do not agree, do not use the platform.
      </div>

      <Section title="1. About MySchoolspace">
        <p>
          MySchoolspace is a school management software platform operated as a sole proprietorship based in Nairobi, Kenya.
          We provide software tools for managing students, staff, fee collection, CBC grading, and parent communication.
        </p>
        <p>
          Contact: <a href="mailto:hello@myschoolspace.co.ke" className="text-blue-700 hover:underline">hello@myschoolspace.co.ke</a> — Nairobi, Kenya.
        </p>
      </Section>

      <Section title="2. What we are — and are not">
        <p>
          <strong className="text-slate-700">MySchoolspace is a software provider, not a financial institution or payment processor.</strong>
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>We do <strong className="text-slate-700">not</strong> hold, collect, process, or disburse school fees or any other funds.</li>
          <li>All payments facilitated through our platform are processed entirely by <strong className="text-slate-700">Safaricom M-Pesa</strong>. Funds are deposited directly into the school's own registered M-Pesa Till or Paybill account.</li>
          <li>We solely initiate STK Push requests via Safaricom's Daraja API on behalf of schools, and record payment confirmations received from Safaricom.</li>
          <li>Schools are solely responsible for maintaining a valid Safaricom Daraja API integration (Consumer Key, Consumer Secret, Shortcode, and Passkey) and for their own M-Pesa account compliance with Safaricom's terms.</li>
        </ul>
      </Section>

      <Section title="3. Eligibility and account registration">
        <p>To use MySchoolspace, you must:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Be a duly registered or authorised school, educational institution, or school administrator in Kenya.</li>
          <li>Provide accurate and complete information during registration.</li>
          <li>Have the legal authority to enter into this agreement on behalf of your school.</li>
          <li>Be at least 18 years old.</li>
        </ul>
        <p>
          You are responsible for maintaining the confidentiality of your login credentials. You must notify us immediately at
          <a href="mailto:hello@myschoolspace.co.ke" className="text-blue-700 hover:underline ml-1">hello@myschoolspace.co.ke</a> if you suspect any unauthorised access to your account.
        </p>
      </Section>

      <Section title="4. School responsibilities">
        <p>By using MySchoolspace, each registered school agrees to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong className="text-slate-700">Data accuracy:</strong> Ensure all student, parent, and staff data entered into the platform is accurate, current, and lawfully obtained.</li>
          <li><strong className="text-slate-700">Consent:</strong> Obtain valid informed consent from parents, guardians, and staff before entering their personal data into the platform, in compliance with the Kenya Data Protection Act 2019.</li>
          <li><strong className="text-slate-700">Lawful use:</strong> Use the platform only for lawful school management purposes.</li>
          <li><strong className="text-slate-700">M-Pesa compliance:</strong> Ensure your school's M-Pesa Shortcode/Paybill configuration is valid and compliant with Safaricom's terms. We are not liable for failed or delayed payments due to M-Pesa configuration errors.</li>
          <li><strong className="text-slate-700">Staff supervision:</strong> Ensure that all staff members with access to your school's account use the platform appropriately and in accordance with these Terms.</li>
          <li><strong className="text-slate-700">No misuse:</strong> Not use the platform to store unlawful content, harass individuals, or conduct activities prohibited by Kenyan law.</li>
        </ul>
      </Section>

      <Section title="5. SMS and communication features">
        <p>
          The bulk SMS feature allows schools to send messages to parents and guardians. By using this feature, schools agree to:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Send only lawful, relevant, and school-related communications.</li>
          <li>Comply with applicable laws on unsolicited communications.</li>
          <li>Obtain necessary consent from recipients before sending messages.</li>
        </ul>
        <p>
          MySchoolspace is not liable for any costs arising from SMS usage billed by third-party SMS gateway providers. SMS costs are the responsibility of the school.
        </p>
      </Section>

      <Section title="6. Data ownership">
        <p>
          <strong className="text-slate-700">You own your data.</strong> All student, staff, and school data you enter into MySchoolspace remains the property of your school.
          MySchoolspace does not claim ownership of any data you provide.
        </p>
        <p>
          You grant MySchoolspace a limited licence to process your data solely for the purpose of providing the platform's services to your school.
          We will not use your school's data for any purpose other than operating and improving the platform.
        </p>
        <p>
          Upon account termination, you may request a data export. After 30 days following account closure, we will delete your data from our systems unless required by law to retain it.
        </p>
      </Section>

      <Section title="7. Availability and service levels">
        <p>
          We aim to keep MySchoolspace available at all times, but we do not guarantee uninterrupted access. The platform may be temporarily unavailable due to maintenance, upgrades, or events beyond our control (including Safaricom API downtime).
        </p>
        <p>
          We will make reasonable efforts to notify schools of planned maintenance in advance.
        </p>
      </Section>

      <Section title="8. Disclaimer of warranties">
        <p>
          MySchoolspace is provided <strong className="text-slate-700">"as is"</strong> and <strong className="text-slate-700">"as available"</strong>, without warranty of any kind, express or implied. To the fullest extent permitted by Kenyan law, we disclaim:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Any warranty of fitness for a particular purpose or merchantability.</li>
          <li>Responsibility for M-Pesa transaction failures, delays, or errors caused by Safaricom's systems.</li>
          <li>Responsibility for data loss caused by events outside our reasonable control (e.g. natural disasters, cyberattacks).</li>
          <li>Responsibility for any errors, omissions, or inaccuracies in CBC grading computations, report card generation, or any academic output generated by the platform.</li>
        </ul>
        <p>
          Schools are solely responsible for verifying all academic records, grades, and reports generated by the platform before using them for official purposes.
        </p>
      </Section>

      <Section title="9. Limitation of liability">
        <p>
          To the fullest extent permitted by applicable law, MySchoolspace's total liability for any claim arising out of or relating to these Terms or the platform shall not exceed the total fees paid by your school to MySchoolspace in the 12 months preceding the claim.
        </p>
        <p>
          In no event shall MySchoolspace be liable for indirect, incidental, consequential, or punitive damages, including loss of data, loss of revenue, or reputational harm.
        </p>
      </Section>

      <Section title="10. Termination">
        <p>
          Either party may terminate the school's account at any time. Grounds for immediate termination by MySchoolspace include:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Breach of these Terms.</li>
          <li>Use of the platform for unlawful purposes.</li>
          <li>Non-payment of applicable subscription fees (if any).</li>
        </ul>
        <p>
          Upon termination, your access to the platform will be revoked. You may request a data export within 30 days of termination.
        </p>
      </Section>

      <Section title="11. Governing law and disputes">
        <p>
          These Terms are governed by the laws of the Republic of Kenya. Any disputes arising from or relating to these Terms shall first be resolved through good-faith negotiation. If unresolved, disputes shall be subject to the exclusive jurisdiction of the courts of Nairobi, Kenya.
        </p>
      </Section>

      <Section title="12. Changes to these Terms">
        <p>
          We may update these Terms from time to time. We will notify registered schools of material changes via email at least 14 days before the changes take effect.
          Continued use of the platform after the effective date constitutes acceptance of the updated Terms.
        </p>
      </Section>

      <Section title="13. Contact">
        <p>For questions about these Terms, please contact us:</p>
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 mt-3">
          <p className="font-semibold text-slate-800 mb-1">MySchoolspace</p>
          <p>Email: <a href="mailto:hello@myschoolspace.co.ke" className="text-blue-700 hover:underline">hello@myschoolspace.co.ke</a></p>
          <p>Location: Nairobi, Kenya</p>
        </div>
      </Section>
    </LegalLayout>
  );
}
