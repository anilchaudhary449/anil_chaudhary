import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { basicAuth } from 'hono/basic-auth'

const app = new Hono()

// Middleware
app.use('*', cors())

// Explicit CORS for all responses (including errors/preflights)
app.options('*', (c) => {
    return c.text('', 204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    })
})

// Basic Auth for Admin - Skip for OPTIONS preflight
app.use('/api/contacts/*', async (c, next) => {
    if (c.req.method === 'OPTIONS') {
        return await next()
    }
    const auth = basicAuth({
        username: c.env.ADMIN_USER || 'admin',
        password: c.env.ADMIN_PASS || 'password',
    })
    return auth(c, next)
})

// Database Helper
const getContacts = async (db) => {
    return await db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all()
}

// Routes
app.get('/health', (c) => c.json({ status: 'ok' }))

app.get('/api/contacts', async (c) => {
    try {
        const { results } = await getContacts(c.env.DB)
        return c.json({ success: true, count: results.length, data: results })
    } catch (err) {
        return c.json({ success: false, error: err.message }, 500)
    }
})

app.post('/submit-contact', async (c) => {
    try {
        const { name, email, subject, message } = await c.req.json()

        // Validation
        if (!name || !email || !message) {
            return c.json({ success: false, message: 'All fields are required' }, 400)
        }

        // Insert into D1
        await c.env.DB.prepare(
            'INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)'
        ).bind(name.trim(), email.trim(), (subject || 'New Contact').trim(), message.trim()).run()

        // Send Email via Resend API
        if (c.env.RESEND_API_KEY) {
            const resendResponse = await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${c.env.RESEND_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    from: 'Portfolio <onboarding@resend.dev>',
                    to: c.env.EMAIL_TO || 'anil.bhumal@gmail.com',
                    subject: `🚀 ${subject || 'New Contact'} from ${name}`,
                    html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Message:</strong> ${message}</p>`
                })
            })

            if (!resendResponse.ok) console.error('Resend failed:', await resendResponse.text())
        }

        return c.json({ success: true, message: 'Your message has been sent successfully!' }, 201)
    } catch (err) {
        return c.json({ success: false, message: 'Error saving message: ' + err.message }, 500)
    }
})

export default app
