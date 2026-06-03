const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');

const app = express();
const SECRET_KEY = 'your-secret-key';

app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'] 
}));
app.use(express.json());

const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: { user: 'test@ethereal.email', pass: 'password' }
});

let mailPlans = []; 

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (username === 'admin' && password === 'admin') {
        const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: '1h' });
        res.json({ token });
    } else {
        res.status(401).send('Invalid credentials');
    }
});

app.post('/api/plans', authenticateToken, (req, res) => {
    const plan = { 
        ...req.body, 
        id: Date.now(), 
        status: 'pending',
        tag: req.body.tag || 'general' 
    };
    mailPlans.push(plan);
    console.log("Plan created:", plan);
    res.status(201).json(plan);
});

app.get('/api/plans', authenticateToken, (req, res) => {
    const filterTag = req.query.tag;
    if (filterTag) {
        const filtered = mailPlans.filter(p => p.tag === filterTag);
        res.json(filtered);
    } else {
        res.json(mailPlans);
    }
});

app.delete('/api/plans/:id', authenticateToken, (req, res) => {
    mailPlans = mailPlans.filter(p => p.id != req.params.id);
    res.status(200).send("Plan deleted");
});

cron.schedule('* * * * *', () => {
    console.log("Checking for emails to send...");
    mailPlans.forEach(async (plan) => {
        if (plan.status === 'pending' && new Date(plan.scheduled_time) <= new Date()) {
            try {
                await transporter.sendMail({ 
                    to: plan.recipient_email, 
                    subject: plan.subject, 
                    text: plan.message 
                });
                plan.status = 'sent';
                console.log(`Email sent for plan ID: ${plan.id}`);
            } catch (error) {
                console.error(`Failed to send email for plan ID: ${plan.id}`, error.message);
            }
        }
    });
});

app.listen(5000, () => console.log("Server running on port 5000"));