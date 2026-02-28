import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function DocsPage() {
  return (
    <div className="space-y-6 pb-20 lg:pb-0 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Docs</h1>
        <p className="text-muted-foreground">
          Key policies and technical terms for using T&amp;S Data.
        </p>
      </div>

      <div className="premium-card p-6">
        <Accordion type="single" collapsible defaultValue="knowledge-base">
          <AccordionItem value="knowledge-base">
            <AccordionTrigger>Knowledge Base</AccordionTrigger>
            <AccordionContent>
              <p className="mb-2">
                Learn how T&amp;S Data works day-to-day: points, tiers, data pools, chat and coverage.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground mb-3">
                <li>
                  <span className="font-medium">Uptime Points</span> – rewards for consistent usage and on-time renewals.
                  Higher points can help you qualify for better tiers and offers.
                </li>
                <li>
                  <span className="font-medium">User Tiers</span> – your tier (Essential, Pro, Elite, Executive) is
                  automatically calculated from your purchase behaviour and unlocks different benefits.
                </li>
                <li>
                  <span className="font-medium">Data Pools</span> – shared data balances you can create or join with
                  friends, so multiple users can draw from one pool.
                </li>
                <li>
                  <span className="font-medium">Chat</span> – built-in messaging lets you talk to contacts and manage
                  data-related conversations without leaving the app.
                </li>
                <li>
                  <span className="font-medium">System Flow</span> – fund wallet → buy or schedule data → track usage
                  and history → manage contacts, calls and messages.
                </li>
                <li>
                  <span className="font-medium">Region Coverage</span> – T&amp;S Data currently supports users in{" "}
                  <span className="font-semibold">Nigeria only</span>. Other regions may be added in future updates.
                </li>
              </ul>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="about">
            <AccordionTrigger>About</AccordionTrigger>
            <AccordionContent>
              <p className="mb-2">
                T&amp;S Data is built for people and teams that rely on stable, predictable data access and
                communication.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground mb-3">
                <li>
                  <span className="font-medium">The System</span> – a unified platform for data bundles, virtual
                  accounts, wallets, shared pools, and in-app messaging.
                </li>
                <li>
                  <span className="font-medium">The Team</span> – T&amp;S is maintained by a small engineering team
                  focused on reliability, transparency, and clear user experiences.
                </li>
                <li>
                  <span className="font-medium">How to Reach Us</span> – support/contact details can be provided in-app
                  or via the website as we expand.
                </li>
              </ul>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="data-security">
            <AccordionTrigger>User Data &amp; Security Policy</AccordionTrigger>
            <AccordionContent>
              <p className="mb-2">
                We collect only the data required to provide secure data services, payments, and communication features.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                <li>Authentication is handled via secure tokens; never share your credentials.</li>
                <li>Sensitive information (like passwords and PINs) is stored using industry-standard hashing.</li>
                <li>We use encrypted connections (HTTPS) between the app and our APIs.</li>
              </ul>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="activity-policy">
            <AccordionTrigger>User Activity Policy</AccordionTrigger>
            <AccordionContent>
              <p className="mb-2">
                Activity and usage data helps us keep your account safe and improve product experience.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                <li>We log sign-in events and critical actions (like wallet operations) for security and audits.</li>
                <li>Abusive, fraudulent, or spam behaviour may lead to restrictions or account suspension.</li>
                <li>You are responsible for actions taken from your logged-in sessions and devices.</li>
              </ul>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="business-policy">
            <AccordionTrigger>Business &amp; Enterprise Policy</AccordionTrigger>
            <AccordionContent>
              <p className="mb-2">
                Business and enterprise users may have additional terms, SLAs, and onboarding requirements.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                <li>Enterprise features (like higher limits and team management) may require verification.</li>
                <li>Pricing and discounts for large volumes are governed by separate commercial agreements.</li>
                <li>Support response times and uptime targets are defined in your service-level agreement (SLA), if applicable.</li>
              </ul>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="technical-terms">
            <AccordionTrigger>Technical Terms</AccordionTrigger>
            <AccordionContent>
              <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                <li>
                  <span className="font-medium">Token</span> – a secure credential used by the app to authenticate API
                  requests on your behalf.
                </li>
                <li>
                  <span className="font-medium">Tier</span> – your usage level on T&amp;S Data, which may unlock additional
                  benefits or limits.
                </li>
                <li>
                  <span className="font-medium">Virtual Account</span> – a dedicated bank account number used for funding
                  your wallet.
                </li>
                <li>
                  <span className="font-medium">Webhook</span> – a secure callback from our systems to notify us of
                  external payment or provider events.
                </li>
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}

