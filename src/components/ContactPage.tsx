import { useState } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Section } from '@astryxdesign/core/Section';
import { Selector } from '@astryxdesign/core/Selector';
import { StackItem } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';

const INQUIRY_TOPICS = [
  'Sponsorship / Partnership',
  'Joining the Team',
  'Competition / Media',
  'General Inquiry',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormErrors {
  fullName?: string;
  email?: string;
  topic?: string;
  message?: string;
}

interface SubmissionFeedback {
  status: 'info' | 'success' | 'error';
  title: string;
  description: string;
  mailtoUrl?: string;
}

export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [shakeTick, setShakeTick] = useState(0);
  const [feedback, setFeedback] = useState<SubmissionFeedback | null>(null);
  const shakeVariant = shakeTick % 2 === 0 ? 'a' : 'b';

  function clearFieldError(field: keyof FormErrors) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validateForm(): FormErrors {
    const nextErrors: FormErrors = {};
    if (!fullName.trim()) {
      nextErrors.fullName = 'Full name is required';
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = 'Email is required';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (!topic) {
      nextErrors.topic = 'Please select an inquiry type';
    }
    if (!message.trim()) {
      nextErrors.message = 'Message is required';
    }
    return nextErrors;
  }

  async function handleSubmit() {
    const nextErrors = validateForm();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShakeTick((prev) => prev + 1);
      setFeedback(null);
      return;
    }

    setErrors({});
    const endpoint = import.meta.env.PUBLIC_CONTACT_ENDPOINT as string | undefined;

    if (endpoint && endpoint.trim()) {
      setSubmitting(true);
      setFeedback(null);
      try {
        const res = await fetch(endpoint.trim(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim(),
            company: company.trim(),
            phone: phone.trim(),
            topic,
            message: message.trim(),
          }),
        });

        if (res.ok) {
          setFullName('');
          setEmail('');
          setCompany('');
          setPhone('');
          setTopic('');
          setMessage('');
          setFeedback({
            status: 'success',
            title: 'Message sent',
            description:
              'Thank you for reaching out. Our team will get back to you soon.',
          });
        } else {
          setFeedback({
            status: 'error',
            title: 'Could not send message',
            description:
              'Please try again in a moment or email us directly at mecc@mastcomputing.com.',
          });
        }
      } catch {
        setFeedback({
          status: 'error',
          title: 'Could not send message',
          description:
            'A network error occurred. Please try again or email us directly at mecc@mastcomputing.com.',
        });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const subject = `[${topic}] Inquiry from ${fullName.trim()}`;
    const bodyLines = [
      `Name: ${fullName.trim()}`,
      `Email: ${email.trim()}`,
      ...(company.trim() ? [`Company / Organization: ${company.trim()}`] : []),
      ...(phone.trim() ? [`Phone: ${phone.trim()}`] : []),
      `Inquiry Type: ${topic}`,
      '',
      message.trim(),
    ];
    const mailtoUrl = `mailto:mecc@mastcomputing.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

    window.location.href = mailtoUrl;
    setFeedback({
      status: 'info',
      title: 'Email draft prepared',
      description:
        'Your email client should open with your message pre-filled for mecc@mastcomputing.com.',
      mailtoUrl,
    });
  }

  return (
    <VStack gap={0} height="100%">
      <StackItem size="fill">
        <Section
          variant="transparent"
          padding={8}
          height="100%"
          className="mecc-page-section"
        >
          <Grid
            columns={2}
            gap={8}
            align="start"
            className="mecc-contact-layout"
          >
            <VStack gap={4}>
              <Heading level={1} type="display-1" className="mecc-hero-title">
                Contact Us
              </Heading>
              <Text type="body" color="secondary" as="p">
                Reach out about sponsorships, partnerships, competition inquiries, or joining the team.
              </Text>
              <VStack gap={1}>
                <Text type="label" color="primary">
                  mecc@mastcomputing.com
                </Text>
                <Text type="supporting" color="secondary">
                  Kingsbury Hall, 33 Academic Way, Durham, NH 03824
                </Text>
              </VStack>
            </VStack>

            <VStack gap={4}>
              {feedback && (
                <Banner
                  status={feedback.status}
                  title={feedback.title}
                  description={feedback.description}
                  isDismissable={feedback.status !== 'error'}
                  onDismiss={() => setFeedback(null)}
                  endContent={
                    feedback.mailtoUrl ? (
                      <Button
                        label="Open Email Client"
                        href={feedback.mailtoUrl}
                        variant="secondary"
                        size="sm"
                      />
                    ) : undefined
                  }
                />
              )}

              <Card padding={6} className="mecc-contact-card">
                <VStack gap={4}>
                  <Grid columns={{ minWidth: 260 }} gap={4} className="mecc-contact-grid">
                    <TextInput
                      label="Full Name"
                      placeholder="Full Name"
                      value={fullName}
                      onChange={(value) => {
                        setFullName(value);
                        clearFieldError('fullName');
                      }}
                      isRequired
                      autoComplete="name"
                      data-field-error={errors.fullName ? 'true' : undefined}
                      data-shake={errors.fullName ? shakeVariant : undefined}
                      aria-invalid={Boolean(errors.fullName) || undefined}
                    />
                    <TextInput
                      label="Email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(value) => {
                        setEmail(value);
                        clearFieldError('email');
                      }}
                      isRequired
                      autoComplete="email"
                      data-field-error={errors.email ? 'true' : undefined}
                      data-shake={errors.email ? shakeVariant : undefined}
                      aria-invalid={Boolean(errors.email) || undefined}
                    />
                  </Grid>

                  <Grid columns={{ minWidth: 260 }} gap={4} className="mecc-contact-grid">
                    <TextInput
                      label="Company / Organization"
                      placeholder="Company or organization"
                      value={company}
                      onChange={setCompany}
                      isOptional
                      autoComplete="organization"
                    />
                    <TextInput
                      label="Phone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={phone}
                      onChange={setPhone}
                      isOptional
                      autoComplete="tel"
                    />
                  </Grid>

                  <Selector
                    label="Inquiry Type"
                    placeholder="Select an inquiry type"
                    options={INQUIRY_TOPICS}
                    value={topic || undefined}
                    onChange={(value) => {
                      setTopic(value);
                      clearFieldError('topic');
                    }}
                    isRequired
                    placement="below"
                    data-empty={!topic ? 'true' : undefined}
                    data-field-error={errors.topic ? 'true' : undefined}
                    data-shake={errors.topic ? shakeVariant : undefined}
                    aria-invalid={Boolean(errors.topic) || undefined}
                  />

                  <TextArea
                    label="Message"
                    placeholder="Tell us how we can help..."
                    value={message}
                    onChange={(value) => {
                      setMessage(value);
                      clearFieldError('message');
                    }}
                    rows={5}
                    isRequired
                    data-field-error={errors.message ? 'true' : undefined}
                    data-shake={errors.message ? shakeVariant : undefined}
                    aria-invalid={Boolean(errors.message) || undefined}
                  />

                  <HStack gap={3} vAlign="center" className="mecc-contact-actions">
                    <Button
                      className="mecc-contact-submit"
                      label="Send Message"
                      variant="primary"
                      size="lg"
                      isDisabled={submitting}
                      isLoading={submitting}
                      onClick={handleSubmit}
                    />
                  </HStack>
                </VStack>
              </Card>
            </VStack>
          </Grid>
        </Section>
      </StackItem>
    </VStack>
  );
}
