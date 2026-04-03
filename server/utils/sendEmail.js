const { Resend } = require('resend');
const nodemailer = require('nodemailer');

const getMailProvider = () => {
    const provider = String(process.env.MAIL_PROVIDER || '').toLowerCase().trim();
    if (provider === 'smtp' || provider === 'resend') return provider;

    if (process.env.SMTP_USER && process.env.SMTP_PASS) return 'smtp';
    return 'resend';
};

const getResendConfig = () => {
    const { RESEND_API_KEY, RESEND_FROM_EMAIL } = process.env;
    if (!RESEND_API_KEY) {
        throw new Error('Mail config error: Missing RESEND_API_KEY in server environment');
    }

    return {
        resendApiKey: RESEND_API_KEY,
        fromEmail: RESEND_FROM_EMAIL || 'onboarding@resend.dev',
    };
};

const getSmtpConfig = () => {
    const smtpUser = String(process.env.SMTP_USER || '').trim();
    const smtpPass = String(process.env.SMTP_PASS || '').trim();
    if (!smtpUser || !smtpPass) {
        throw new Error('Mail config error: Missing SMTP_USER or SMTP_PASS in server environment');
    }

    return {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 587),
        secure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
        user: smtpUser,
        pass: smtpPass,
        fromEmail: process.env.SMTP_FROM_EMAIL || smtpUser,
        fromName: process.env.SMTP_FROM_NAME || 'Skill Nest Support',
    };
};

const createResendClient = () => {
    const { resendApiKey } = getResendConfig();
    return new Resend(resendApiKey);
};

const createSmtpTransporter = () => {
    const smtp = getSmtpConfig();
    return nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.secure,
        auth: {
            user: smtp.user,
            pass: smtp.pass,
        },
    });
};

const verifyEmailTransporter = async () => {
    const provider = getMailProvider();
    if (provider === 'smtp') {
        const transporter = createSmtpTransporter();
        await transporter.verify();
        return { provider: 'smtp' };
    }

    createResendClient();
    return { provider: 'resend' };
};

const sendEmail = async ({ to, subject, html }) => {
    if (!to || !subject || !html) {
        throw new Error('Email payload error: to, subject, and html are required');
    }

    const provider = getMailProvider();

    if (provider === 'smtp') {
        const transporter = createSmtpTransporter();
        const smtp = getSmtpConfig();
        const response = await transporter.sendMail({
            from: `${smtp.fromName} <${smtp.fromEmail}>`,
            to,
            subject,
            html,
        });

        if (!response?.messageId) {
            throw new Error('SMTP email send failed');
        }

        return response;
    }

    const resend = createResendClient();
    const { fromEmail } = getResendConfig();
    const response = await resend.emails.send({
        from: `Skill Nest Support <${fromEmail}>`,
        to,
        subject,
        html,
    });

    if (response?.error) {
        throw new Error(response.error.message || 'Resend email send failed');
    }

    return response;
};

module.exports = {
    sendEmail,
    verifyEmailTransporter,
};
