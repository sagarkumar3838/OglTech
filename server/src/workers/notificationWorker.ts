import { Worker } from 'bullmq';
import nodemailer from 'nodemailer';
import * as Sentry from '@sentry/node';
import redis from '../lib/redis';

export interface NotificationJobData {
  type: 'daily_reminder' | 'score_update';
  to: string;
  userName: string;
  // score_update
  score?: number;
  careerName?: string;
}

// Resend SMTP transport
const transporter = nodemailer.createTransport({
  host: 'smtp.resend.com',
  port: 465,
  secure: true,
  auth: {
    user: 'resend',
    pass: process.env.RESEND_API_KEY || '',
  },
});

function buildEmail(data: NotificationJobData): { subject: string; html: string } {
  if (data.type === 'daily_reminder') {
    return {
      subject: '🎯 Keep your streak alive — take a quick assessment today',
      html: `<p>Hi ${data.userName},</p>
<p>You haven't taken an assessment today. Log in and keep your CRI score growing!</p>
<a href="${process.env.APP_URL || 'https://skillevaluate.com'}/assessment/career">Start Assessment</a>`,
    };
  }
  return {
    subject: `📊 Your CRI score updated — ${data.score?.toFixed(1)}`,
    html: `<p>Hi ${data.userName},</p>
<p>Your CRI score for <strong>${data.careerName}</strong> has been updated to <strong>${data.score?.toFixed(1)}</strong>.</p>
<a href="${process.env.APP_URL || 'https://skillevaluate.com'}/dashboard/cri">View Details</a>`,
  };
}

export const notificationWorker = new Worker<NotificationJobData>(
  'notifications',
  async (job) => {
    const { subject, html } = buildEmail(job.data);
    await transporter.sendMail({
      from: `"SkillEvaluate" <noreply@${process.env.RESEND_DOMAIN || 'skillevaluate.com'}>`,
      to: job.data.to,
      subject,
      html,
    });
    console.log(`[notificationWorker] email sent to ${job.data.to}`);
  },
  {
    connection: redis,
    concurrency: 5,
  }
);

notificationWorker.on('failed', (job, err) => {
  console.error(`[notificationWorker] job ${job?.id} failed:`, err.message);
  Sentry.captureException(err, { extra: { jobId: job?.id } });
});
