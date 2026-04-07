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
            <Link href="/privacy-policy" className="hover:text-slate-700 transition-colors font-medium text-slate-600">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-slate-700 transition-colors">Terms of Service</Link>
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

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout title="Privacy Policy" lastUpdated="7 April 2026">
      <Section title="1. Who we are">
        <p>
          MySchoolspace is a school management software platform operated as a sole proprietorship based in Nairobi, Kenya.
          We provide software tools to schools for managing students, staff, fee collection, CBC grading, and parent communication.
        </p>
        <p>
          Contact us at: <a href="mailto:hello@myschoolspace.co.ke" className="text-blue-700 hover:underline">hello@myschoolspace.co.ke</a>
        </p>
      </Section>

      <Section title="2. What data we collect">
        <p>We collect and process the following categories of personal data on behalf of schools that use our platform:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong className="text-slate-700">Student data:</strong> Name, admission number, date of birth, gender, class, and academic records (grades, attendance).</li>
          <li><strong className="text-slate-700">Parent/guardian data:</strong> Name, phone number, and email address (if provided), used for fee reminders and portal access.</li>
          <li><strong className="text-slate-700">Staff data:</strong> Name, email address, role, and contact details used to manage school staff accounts.</li>
          <li><strong className="text-slate-700">School administrator data:</strong> Name, email address, and school details used to manage administrative accounts.</li>
          <li><strong className="text-slate-700">Payment confirmation data:</strong> M-Pesa transaction reference numbers and amounts received from Safaricom's confirmation callbacks. We do not process, hold, or intermediate any funds.</li>
          <li><strong className="text-slate-700">Usage data:</strong> Log data such as IP addresses, browser type, and pages accessed, used solely for security and service improvement.</li>
        </ul>
      </Section>

      <Section title="3. How we use your data">
        <p>We process personal data for the following purposes:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>To provide and operate the MySchoolspace platform for registered schools.</li>
          <li>To enable fee collection via M-Pesa STK Push (payment facilitation only — funds go directly to the school's M-Pesa account).</li>
          <li>To generate CBC report cards, attendance records, and academic reports.</li>
          <li>To send fee reminder SMS messages and school communications to parents, on instruction from the school.</li>
          <li>To manage school staff accounts and access controls.</li>
          <li>To maintain audit logs for school compliance and accountability.</li>
          <li>To diagnose and resolve technical issues with the platform.</li>
        </ul>
        <p>
          We act as a <strong className="text-slate-700">data processor</strong> on behalf of each school (the data controller).
          Schools are responsible for obtaining lawful consent from parents, students, and staff for the data they enter into the platform.
        </p>
      </Section>

      <Section title="4. M-Pesa and payment data">
        <p>
          MySchoolspace integrates with Safaricom's M-Pesa Daraja API solely to initiate STK Push payment requests on behalf of schools.
          <strong className="text-slate-700"> We do not hold, process, or intermediate any school fees.</strong>
          All payments are processed entirely by Safaricom, and funds are deposited directly into the school's registered M-Pesa Till or Paybill account.
        </p>
        <p>
          We receive and store only the payment confirmation data (transaction reference, amount, and timestamp) that Safaricom sends to our callback URL.
          This data is stored securely and used solely to update invoice records within the school's account.
        </p>
        <p>
          Safaricom's own privacy policy governs all payment transaction data: <a href="https://www.safaricom.co.ke/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">safaricom.co.ke/privacy-policy</a>
        </p>
      </Section>

      <Section title="5. Data storage and security">
        <p>
          All data is stored on secure, cloud-hosted servers. We implement industry-standard security measures including:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Encrypted connections (HTTPS/TLS) for all data in transit.</li>
          <li>Database encryption at rest.</li>
          <li>Session-based authentication with secure, httpOnly cookies.</li>
          <li>Multi-school data isolation — each school's data is logically separated and inaccessible to other schools.</li>
          <li>Complete audit logs for all administrative actions within the platform.</li>
        </ul>
        <p>
          Despite our security measures, no system is completely secure. We encourage schools to use strong passwords and report any suspected security incidents to us immediately.
        </p>
      </Section>

      <Section title="6. Data sharing and third parties">
        <p>We do not sell, rent, or share your personal data with third parties for marketing purposes. We may share data with:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong className="text-slate-700">Safaricom M-Pesa:</strong> Phone numbers and invoice amounts are shared when initiating STK Push requests, as required for payment facilitation.</li>
          <li><strong className="text-slate-700">SMS gateway providers:</strong> Parent phone numbers may be shared with our SMS provider solely for sending school-authorised messages.</li>
          <li><strong className="text-slate-700">Cloud infrastructure providers:</strong> Our hosting providers store data on our behalf under strict data processing agreements.</li>
          <li><strong className="text-slate-700">Legal authorities:</strong> We may disclose data if required by Kenyan law or a valid court order.</li>
        </ul>
      </Section>

      <Section title="7. Data retention">
        <p>
          We retain personal data for as long as a school's account is active, or as required by Kenyan law. Schools may request
          deletion of their account and associated data by contacting us at <a href="mailto:hello@myschoolspace.co.ke" className="text-blue-700 hover:underline">hello@myschoolspace.co.ke</a>.
          Upon account closure, data will be deleted within 30 days unless retention is required by law.
        </p>
      </Section>

      <Section title="8. Your rights under the Kenya Data Protection Act 2019">
        <p>Under the Kenya Data Protection Act (KDPA) 2019 and related regulations, you have the right to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Access the personal data we hold about you.</li>
          <li>Request correction of inaccurate personal data.</li>
          <li>Request deletion of your personal data (subject to legal retention requirements).</li>
          <li>Object to the processing of your personal data.</li>
          <li>Lodge a complaint with the Office of the Data Protection Commissioner (ODPC) if you believe your rights have been violated.</li>
        </ul>
        <p>
          To exercise any of these rights, contact us at <a href="mailto:hello@myschoolspace.co.ke" className="text-blue-700 hover:underline">hello@myschoolspace.co.ke</a>.
          We will respond within 21 days as required by the KDPA.
        </p>
      </Section>

      <Section title="9. Cookies">
        <p>
          We use only essential session cookies required for authentication and platform security. We do not use tracking,
          advertising, or analytics cookies. No third-party cookies are set by our platform.
        </p>
      </Section>

      <Section title="10. Changes to this policy">
        <p>
          We may update this Privacy Policy from time to time. Schools will be notified of material changes via email.
          Continued use of the platform after changes take effect constitutes acceptance of the updated policy.
        </p>
      </Section>

      <Section title="11. Contact us">
        <p>
          If you have questions about this Privacy Policy or how we handle your data, please contact:
        </p>
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 mt-3">
          <p className="font-semibold text-slate-800 mb-1">MySchoolspace</p>
          <p>Email: <a href="mailto:hello@myschoolspace.co.ke" className="text-blue-700 hover:underline">hello@myschoolspace.co.ke</a></p>
          <p>Location: Nairobi, Kenya</p>
        </div>
      </Section>
    </LegalLayout>
  );
}
