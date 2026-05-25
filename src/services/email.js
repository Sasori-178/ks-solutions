import nodemailer from 'nodemailer'

let transporter

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  }
  return transporter
}

export async function sendContactNotification(contact) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#0b0b0b;padding:24px 32px">
        <h1 style="color:#f2f0e8;font-size:20px;margin:0;letter-spacing:0.05em">NEW CONTACT MESSAGE</h1>
        <p style="color:#555;font-size:12px;margin:4px 0 0;font-family:monospace">KS Solutions · ${new Date().toLocaleString('en-ZA')}</p>
      </div>
      <div style="border:1px solid #e5e5e5;border-top:none;padding:32px">
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          <tr><td style="padding:8px 0;color:#888;width:120px;font-family:monospace;font-size:11px">NAME</td><td style="padding:8px 0;font-weight:600">${contact.name}</td></tr>
          <tr><td style="padding:8px 0;color:#888;font-family:monospace;font-size:11px">EMAIL</td><td style="padding:8px 0"><a href="mailto:${contact.email}" style="color:#0b0b0b">${contact.email}</a></td></tr>
          ${contact.phone ? `<tr><td style="padding:8px 0;color:#888;font-family:monospace;font-size:11px">PHONE</td><td style="padding:8px 0">${contact.phone}</td></tr>` : ''}
          ${contact.company ? `<tr><td style="padding:8px 0;color:#888;font-family:monospace;font-size:11px">COMPANY</td><td style="padding:8px 0">${contact.company}</td></tr>` : ''}
        </table>
        <div style="margin-top:20px;padding:16px;background:#f9f9f9;border-left:3px solid #0b0b0b">
          <p style="font-family:monospace;font-size:11px;color:#888;margin:0 0 8px">MESSAGE</p>
          <p style="margin:0;line-height:1.6">${contact.message.replace(/\n/g, '<br>')}</p>
        </div>
        <div style="margin-top:24px;text-align:center">
          <a href="mailto:${contact.email}" style="display:inline-block;background:#0b0b0b;color:#f2f0e8;padding:12px 28px;font-family:monospace;font-size:11px;letter-spacing:0.1em;text-decoration:none">REPLY NOW →</a>
        </div>
      </div>
    </div>
  `

  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM,
    to: process.env.EMAIL_NOTIFY,
    subject: `New Contact: ${contact.name} — KS Solutions`,
    html,
  })
}

export async function sendEnquiryNotification(enquiry) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#0b0b0b;padding:24px 32px">
        <h1 style="color:#f2f0e8;font-size:20px;margin:0;letter-spacing:0.05em">NEW PROJECT ENQUIRY</h1>
        <p style="color:#555;font-size:12px;margin:4px 0 0;font-family:monospace">KS Solutions · ${new Date().toLocaleString('en-ZA')}</p>
      </div>
      <div style="border:1px solid #e5e5e5;border-top:none;padding:32px">
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          <tr><td style="padding:8px 0;color:#888;width:140px;font-family:monospace;font-size:11px">NAME</td><td style="padding:8px 0;font-weight:600">${enquiry.name}</td></tr>
          <tr><td style="padding:8px 0;color:#888;font-family:monospace;font-size:11px">EMAIL</td><td style="padding:8px 0"><a href="mailto:${enquiry.email}" style="color:#0b0b0b">${enquiry.email}</a></td></tr>
          <tr><td style="padding:8px 0;color:#888;font-family:monospace;font-size:11px">PROJECT TYPE</td><td style="padding:8px 0">${enquiry.projectType}</td></tr>
          <tr><td style="padding:8px 0;color:#888;font-family:monospace;font-size:11px">BUDGET</td><td style="padding:8px 0">${enquiry.budget}</td></tr>
          ${enquiry.timeline ? `<tr><td style="padding:8px 0;color:#888;font-family:monospace;font-size:11px">TIMELINE</td><td style="padding:8px 0">${enquiry.timeline}</td></tr>` : ''}
        </table>
        <div style="margin-top:20px;padding:16px;background:#f9f9f9;border-left:3px solid #0b0b0b">
          <p style="font-family:monospace;font-size:11px;color:#888;margin:0 0 8px">PROJECT DESCRIPTION</p>
          <p style="margin:0;line-height:1.6">${enquiry.description.replace(/\n/g, '<br>')}</p>
        </div>
      </div>
    </div>
  `

  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM,
    to: process.env.EMAIL_NOTIFY,
    subject: `New Enquiry: ${enquiry.projectType} — ${enquiry.name}`,
    html,
  })
}

export async function sendAutoReply(to, name) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return

  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: 'We received your message — KS Solutions',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <div style="background:#0b0b0b;padding:24px 32px">
          <h1 style="color:#f2f0e8;font-size:20px;margin:0;letter-spacing:0.05em">KS SOLUTIONS</h1>
        </div>
        <div style="border:1px solid #e5e5e5;border-top:none;padding:32px">
          <p>Hi ${name},</p>
          <p style="line-height:1.7">Thanks for reaching out. We've received your message and will get back to you within <strong>24 hours</strong>.</p>
          <p style="line-height:1.7">In the meantime, feel free to browse our work or follow us on LinkedIn.</p>
          <p style="margin-top:32px;color:#888;font-size:13px">— The KS Solutions Team<br>hello@kssolutions.co.za</p>
        </div>
      </div>
    `,
  })
}
