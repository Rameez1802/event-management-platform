
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export const sendConfirmationEmail = async (registration, event) => {
    const mailOptions = {
        from: `"Event Platform" <${process.env.EMAIL_USER}>`,
        to: registration.attendeeEmail,
        subject: `Registration Confirmed - ${event.name}`,

        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; border: 1px solid #e5e7eb; border-radius: 12px;">

                <h2 style="color: #16a34a;">Registration Confirmed!</h2>

                <p>Hello <strong>${registration.attendeeName}</strong>,</p>

                <p>Your registration has been successfully confirmed.</p>

                <hr />

                <h3>Event Details</h3>

                <p><strong>Event:</strong> ${event.name}</p>
                <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString("en-IN")}</p>
                <p><strong>Ticket:</strong> ${registration.ticketCategoryName}</p>

                <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin-top: 20px;">
                    <p><strong>Registration ID</strong></p>
                    <h2 style="color: #4f46e5;">${registration.registrationId}</h2>
                </div>

                <p style="margin-top: 25px;">
                    Please keep your registration ID for future reference.
                </p>

                <p>Thank you for registering!</p>
                <p><strong>Event Platform Team</strong></p>

            </div>
        `
    };

    return transporter.sendMail(mailOptions);
};
