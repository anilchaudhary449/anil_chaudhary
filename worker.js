import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { basicAuth } from 'hono/basic-auth'

/**
 * @typedef {import('./worker').Env} Env
 */

const app = /** @type {import('hono').Hono<{ Bindings: Env }>} */ (new Hono())

// 1. Logger Middleware
app.use('*', async (c, next) => {
    console.log(`[${c.req.method}] ${c.req.url}`);
    await next();
})

// 2. Global CORS - Simplified
app.use('*', cors())
app.options('*', (c) => c.body(null, 204))

// Health check
app.get('/health', (c) => c.json({ status: 'ok' }))

// 2. Admin Route with Auth
app.get('/api/contacts', async (c, next) => {
    const authHandler = basicAuth({
        username: c.env.ADMIN_USER || 'admin',
        password: c.env.ADMIN_PASS || 'password',
    })
    return authHandler(c, next)
}, async (c) => {
    try {
        const { results } = await c.env.DB.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all()
        return c.json({ success: true, count: results.length, data: results })
    } catch (err) {
        return c.json({ success: false, error: err.message }, 500)
    }
})

// 3. Public Contact Submission
app.post('/submit-contact', async (c) => {
    try {
        const { name, email, subject, message } = await c.req.json()

        if (!name || !email || !message) {
            return c.json({ success: false, message: 'All fields are required' }, 400)
        }

        await c.env.DB.prepare(
            'INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)'
        ).bind(name.trim(), email.trim(), (subject || 'New Contact').trim(), message.trim()).run()

        // Email logic
        if (c.env.RESEND_API_KEY) {
            await fetch('https://api.resend.com/emails', {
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
        }

        return c.json({ success: true, message: 'Your message has been sent successfully!' }, 201)
    } catch (err) {
        return c.json({ success: false, message: 'Error: ' + err.message }, 500)
    }
})

export default {
    async fetch(request, env, ctx) {
        return app.fetch(request, env, ctx)
    }
}
