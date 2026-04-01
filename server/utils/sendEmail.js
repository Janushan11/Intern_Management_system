const { Resend } = require('resend');

const getEmailConfig = () => {
    const { RESEND_API_KEY, RESEND_FROM_EMAIL } = process.env;

    if (!RESEND_API_KEY) {
        throw new Error('Mail config error: Missing RESEND_API_KEY in server environment');
    }

    return {
        resendApiKey: RESEND_API_KEY,
        fromEmail: RESEND_FROM_EMAIL || 'onboarding@resend.dev',
    };
};

const createResendClient = () => {
    const { resendApiKey } = getEmailConfig();
    return new Resend(resendApiKey);
};

const verifyEmailTransporter = async () => createResendClient();

const sendEmail = async ({ to, subject, html }) => {
    if (!to || !subject || !html) {
        throw new Error('Email payload error: to, subject, and html are required');
    }

    const resend = createResendClient();
    const { fromEmail } = getEmailConfig();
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
