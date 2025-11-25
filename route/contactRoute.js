const router = require("express").Router();
const nodemailer = require("nodemailer");

// NOTE: Ensure dotenv is configured and GMAIL_USER/GMAIL_APP_PASS are set in your server environment.
// GMAIL_APP_PASS is a security measure required by Google, not your regular password.

router.post("/contact", async (req, res) => {
    const data = req.body;

    // 1. Basic Input Validation
    if (!data.name || !data.email || !data.message) {
        // Use 400 Bad Request for client-side missing data
        return res.status(400).json({ msg: "Please fill all required fields!" });
    }

    // 2. Configure Nodemailer Transporter
    const smtpTransporter = nodemailer.createTransport({
        service: "Gmail",
        // Setting port to 465 and using secure: true is often default/handled by service:'Gmail'
        // For explicit configuration: port: 465, secure: true,
        auth: {
            user: process.env.GMAIL_USER,      // Your sender/recipient email
            pass: process.env.GMAIL_APP_PASS,  // Your App Password
        },
    });

    // 3. Define Email Options
    const mailOptions = {
        // Use the sender's name and email in the "From" header for easy reply
        from: `Portfolio Contact Form <${data.email}>`, 
        to: process.env.GMAIL_USER, // The recipient (your email)
        subject: `New Contact from Portfolio: ${data.name}`,
        html: `
            <h3>Contact Information</h3>
            <ul>
                <li><strong>Name:</strong> ${data.name}</li>
                <li><strong>Email:</strong> ${data.email}</li>
            </ul>
            <hr>
            <h3>Message:</h3>
            <p>${data.message}</p>
        `,
    };

    // 4. Send Email using async/await
    try {
        await smtpTransporter.sendMail(mailOptions);

        // Successful response
        return res.status(200).json({ 
            msg: "Thank You For Contacting Nathan. Your email has been successfully sent." 
        });
    } catch (error) {
        // Error handling for nodemailer failure (e.g., authentication, connection issues)
        console.error("Nodemailer Error:", error.message || error);
        
        // Use 500 Internal Server Error for server-side mailing failure
        return res.status(500).json({ 
            msg: "Email failed to send. Please ensure server environment variables are correct or contact me directly via email." 
        });
    }
});

module.exports = router;